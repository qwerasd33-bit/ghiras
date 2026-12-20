import 'dotenv/config';
import express from 'express';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface BiometricPunchLog {
  id: string;
  biometricId: string;
  timestamp: string;
  deviceSn?: string;
  punchState?: 'in' | 'out' | 'check';
  source: 'sync' | 'webhook';
  receivedAt: string;
}

const biometricPunches: BiometricPunchLog[] = [];
let lastBiometricSyncAt: string | null = null;
let lastBiometricSyncStatus: 'idle' | 'ok' | 'error' = 'idle';
let lastBiometricSyncError: string | null = null;

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getValidatedDeviceBaseUrl(): URL | null {
  const raw = (process.env.ZKTECO_BASE_URL || '').trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function getGeminiClient(): GoogleGenAI | null {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function normalizePunchRecord(
  item: Record<string, unknown>,
  source: 'sync' | 'webhook'
): BiometricPunchLog | null {
  const rawBio =
    item.biometricId ?? item.emp_code ?? item.user_id ?? item.pin ?? item.employeeId;
  if (rawBio === undefined || rawBio === null || String(rawBio).trim() === '') {
    return null;
  }
  const biometricId = String(rawBio).trim().slice(0, 64);
  const rawTime =
    item.timestamp ?? item.punch_time ?? item.time ?? item.datetime ?? new Date().toISOString();
  const timestamp = String(rawTime).trim().slice(0, 64);
  const deviceSn = item.deviceSn || item.terminal_sn || item.sn
    ? String(item.deviceSn ?? item.terminal_sn ?? item.sn).trim().slice(0, 64)
    : undefined;
  const punchRaw = String(item.punchState ?? item.punch_state ?? item.state ?? 'in').toLowerCase();
  const punchState: 'in' | 'out' | 'check' =
    punchRaw === '1' || punchRaw === 'out'
      ? 'out'
      : punchRaw === '2' || punchRaw === 'check'
      ? 'check'
      : 'in';

  return {
    id: `bio-${biometricId}-${timestamp}-${crypto.randomBytes(2).toString('hex')}`,
    biometricId,
    timestamp,
    deviceSn,
    punchState,
    source,
    receivedAt: new Date().toISOString(),
  };
}

function appendPunches(records: BiometricPunchLog[]): number {
  const existingKeys = new Set(biometricPunches.map((p) => `${p.biometricId}|${p.timestamp}`));
  let added = 0;
  for (const rec of records) {
    const key = `${rec.biometricId}|${rec.timestamp}`;
    if (!existingKeys.has(key)) {
      existingKeys.add(key);
      biometricPunches.unshift(rec);
      added += 1;
    }
  }
  if (biometricPunches.length > 500) {
    biometricPunches.length = 500;
  }
  return added;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  /* === Gemini Weekly AI Report (Server-Side Interactions API) === */
  app.post('/api/ai/weekly-report', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'مفتاح الذكاء الاصطناعي غير مضبوط على الخادم. يرجى إعداده في لوحة Settings > Secrets.',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const weekNumber = Number(body?.weekNumber);
    const snapshot = body?.snapshot;

    if (!Number.isFinite(weekNumber) || weekNumber < 1 || !snapshot || typeof snapshot !== 'object') {
      res.status(400).json({ error: 'بيانات الأسبوع غير مكتملة لتوليد التقرير.' });
      return;
    }

    const serialized = JSON.stringify(snapshot).slice(0, 18000);

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'أنت مستشار تربوي وإداري خبير في مشروع غراس تحت مظلة شركة تكوين القيم. اكتب تقريراً أسبوعياً عربياً تنفيذياً واضحاً ومباشراً يستند فقط إلى الأرقام المرسلة دون اختلاق أرقام غير موجودة. أعد النتيجة بصيغة JSON مطابقة للمخطط المطلوب فقط.',
        input: `حلّل بيانات الأسبوع رقم ${weekNumber} من مشروع غراس وأخرج تقريراً تنفيذياً موجزاً وعملياً:\n${serialized}`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              headline: { type: 'string', description: 'عنوان تنفيذي موجز للتقرير الأسبوعي' },
              executiveSummary: { type: 'string', description: 'ملخص تنفيذي من 3 إلى 4 جمل' },
              strengths: {
                type: 'array',
                items: { type: 'string' },
                description: '3 إلى 5 نقاط قوة بارزة هذا الأسبوع',
              },
              risksAndAlerts: {
                type: 'array',
                items: { type: 'string' },
                description: 'التنبيهات أو مواضع الاحتياج للمتابعة (الغياب المتكرر، الفواتير، الملاحظات، ضعف التفاعل)',
              },
              recommendations: {
                type: 'array',
                items: { type: 'string' },
                description: '3 إلى 5 توصيات عملية للأسبوع القادم مع الجهة المسؤولة',
              },
              supervisorSpotlight: {
                type: 'string',
                description: 'ملاحظة تحليلية حول تفاعل المشرفين وإدارتهم للبرامج والخطط',
              },
            },
            required: [
              'headline',
              'executiveSummary',
              'strengths',
              'risksAndAlerts',
              'recommendations',
              'supervisorSpotlight',
            ],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'لم يُرجع نموذج الذكاء الاصطناعي نصاً قابلاً للقراءة.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({
        weekNumber,
        generatedAt: new Date().toISOString(),
        report: parsed,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'خطأ غير متوقع في الاتصال بالذكاء الاصطناعي';
      res.status(502).json({
        error: `تعذّر توليد التقرير الأسبوعي عبر الذكاء الاصطناعي: ${msg}`,
      });
    }
  });

  /* === ZKTeco Biometric Attendance API Bridge === */
  app.get('/api/zkteco/status', (_req, res) => {
    const baseUrl = getValidatedDeviceBaseUrl();
    const hasToken = Boolean((process.env.ZKTECO_API_TOKEN || '').trim());
    const hasWebhookSecret = Boolean((process.env.ZKTECO_WEBHOOK_SECRET || '').trim());

    res.json({
      configured: Boolean(baseUrl),
      deviceHost: baseUrl ? baseUrl.host : null,
      hasToken,
      hasWebhookSecret,
      lastSyncAt: lastBiometricSyncAt,
      lastSyncStatus: lastBiometricSyncStatus,
      lastSyncError: lastBiometricSyncError,
      bufferedCount: biometricPunches.length,
    });
  });

  app.get('/api/zkteco/logs', (_req, res) => {
    res.json({ logs: biometricPunches.slice(0, 150) });
  });

  app.post('/api/zkteco/sync', async (_req, res) => {
    const baseUrl = getValidatedDeviceBaseUrl();
    if (!baseUrl) {
      lastBiometricSyncStatus = 'error';
      lastBiometricSyncError = 'متغير ZKTECO_BASE_URL غير مضبوط على الخادم.';
      res.status(400).json({
        error:
          'عنوان جهاز البصمة (ZKTECO_BASE_URL) غير مضبوط في إعدادات الخادم (Settings > Secrets). يمكنك أيضاً استقبال الحركات عبر Webhook.',
      });
      return;
    }

    const token = (process.env.ZKTECO_API_TOKEN || '').trim();
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const target = new URL('/iclock/api/transactions/', baseUrl);
      target.searchParams.set('page_size', '100');

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const upstream = await fetch(target.toString(), {
        method: 'GET',
        headers,
        signal: controller.signal,
      }).finally(() => clearTimeout(timeout));

      if (!upstream.ok) {
        lastBiometricSyncStatus = 'error';
        lastBiometricSyncError = `استجابة الجهاز غير ناجحة (HTTP ${upstream.status})`;
        res.status(502).json({
          error: `تعذّر سحب الحركات من جهاز البصمة (رمز الحالة: ${upstream.status}).`,
        });
        return;
      }

      const payload = (await upstream.json()) as Record<string, unknown>;
      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload.data)
        ? payload.data
        : Array.isArray(payload.logs)
        ? payload.logs
        : [];

      const normalized = list
        .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
        .map((item) => normalizePunchRecord(item, 'sync'))
        .filter((x): x is BiometricPunchLog => x !== null);

      const added = appendPunches(normalized);
      lastBiometricSyncAt = new Date().toISOString();
      lastBiometricSyncStatus = 'ok';
      lastBiometricSyncError = null;

      res.json({
        ok: true,
        fetched: normalized.length,
        added,
        logs: biometricPunches.slice(0, 150),
        lastSyncAt: lastBiometricSyncAt,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'تعذّر الاتصال بجهاز البصمة';
      lastBiometricSyncStatus = 'error';
      lastBiometricSyncError = msg;
      res.status(502).json({
        error: `تعذّر الاتصال بخادم/جهاز البصمة ZKTeco: ${msg}`,
      });
    }
  });

  app.post('/api/zkteco/webhook', (req, res) => {
    const expectedSecret = (process.env.ZKTECO_WEBHOOK_SECRET || '').trim();
    if (!expectedSecret) {
      res.status(503).json({
        error: 'مفتاح ZKTECO_WEBHOOK_SECRET غير مضبوط على الخادم لحماية نقطة استقبال البصمات.',
      });
      return;
    }

    const headerSecret = String(
      req.header('x-webhook-secret') ||
        req.header('authorization')?.replace(/^Bearer\s+/i, '') ||
        ''
    ).trim();

    if (!headerSecret || !safeEqual(headerSecret, expectedSecret)) {
      res.status(401).json({ error: 'رمز التحقق من جهاز البصمة غير صحيح.' });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const rawItems = Array.isArray(body?.logs)
      ? body.logs
      : Array.isArray(body)
      ? body
      : body && typeof body === 'object'
      ? [body]
      : [];

    const normalized = rawItems
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
      .map((item) => normalizePunchRecord(item, 'webhook'))
      .filter((x): x is BiometricPunchLog => x !== null);

    if (normalized.length === 0) {
      res.status(400).json({ error: 'لم تُرسل أي سجلات بصمة صالحة (يجب تضمين biometricId).' });
      return;
    }

    const added = appendPunches(normalized);
    lastBiometricSyncAt = new Date().toISOString();
    lastBiometricSyncStatus = 'ok';
    lastBiometricSyncError = null;

    res.json({ ok: true, received: normalized.length, added });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ghiras server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
