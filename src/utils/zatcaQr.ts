import jsQR from 'jsqr';
import { InvoiceCategory } from '../types/ghiras';

export interface ZatcaInvoiceData {
  vendor: string;
  vatNumber: string;
  timestamp: string;
  date: string; // YYYY-MM-DD
  amount: number;
  vatAmount: number;
  category: InvoiceCategory;
  summary: string;
}

export type ReceiptQrScanResult =
  | { status: 'zatca'; data: ZatcaInvoiceData }
  | { status: 'non_zatca_qr'; rawText: string }
  | { status: 'not_found' };

/**
 * Infers the closest Ghiras expense category from a Saudi merchant / vendor name.
 */
export function guessInvoiceCategoryFromVendor(vendor: string): InvoiceCategory {
  const v = vendor.toLowerCase();
  if (
    /(مكتبة|جرير|قرطاس|أدوات|العبيكان|ورق|أقلام|book|stationery|jarir)/.test(v)
  ) {
    return 'أدوات قرطاسية وأنشطة';
  }
  if (
    /(مطبعة|طباعة|دعاية|إعلان|تصميم|لافتات|بنر|print|press|sign)/.test(v)
  ) {
    return 'مطبوعات وتصاميم';
  }
  if (
    /(رياض|ملعب|كرة|سبورت|الفالح|النصر|sport|decathlon|stadium|ball)/.test(v)
  ) {
    return 'مستلزمات رياضية';
  }
  if (
    /(هدايا|هدية|ألعاب|جوائز|ورد|عطور|توزيعات|gift|toy|prize)/.test(v)
  ) {
    return 'جوائز وهدايا';
  }
  if (
    /(مطعم|مخبز|تموين|بقالة|سوبرماركت|أسواق|العثيم|الدانوب|بنده|لولو|كافيه|قهوة|عصير|مياه|حلويات|شاورما|بيك|البيك|برجر|بيتزا|فطائر|فوال|تغذية|طعام|بوفيه|market|panda|othaim|danube|cafe|coffee|bakery|restaurant|food|water|albaik)/.test(
      v
    )
  ) {
    return 'ضيافة وتغذية';
  }
  return 'ضيافة وتغذية';
}

/**
 * Normalizes a ZATCA timestamp (e.g. "2026-03-14T15:22:10Z" or "2026/03/14 15:22") into "YYYY-MM-DD".
 */
function extractDateYYYYMMDD(rawTimestamp: string): string {
  const trimmed = rawTimestamp.trim();
  const isoMatch = trimmed.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (isoMatch) {
    const y = isoMatch[1];
    const m = isoMatch[2].padStart(2, '0');
    const d = isoMatch[3].padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  const dmyMatch = trimmed.match(/(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (dmyMatch) {
    const d = dmyMatch[1].padStart(2, '0');
    const m = dmyMatch[2].padStart(2, '0');
    const y = dmyMatch[3];
    return `${y}-${m}-${d}`;
  }
  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

/**
 * Decodes a Saudi ZATCA (هيئة الزكاة والضريبة والجمارك) Phase 1 or Phase 2 Base64 TLV QR payload.
 * Tags:
 *  1 = Seller Name (UTF-8)
 *  2 = VAT Registration Number
 *  3 = Timestamp
 *  4 = Invoice Total (with VAT)
 *  5 = VAT Total
 */
export function decodeZatcaTlv(rawQrText: string): ZatcaInvoiceData | null {
  const cleaned = rawQrText.trim().replace(/\s+/g, '');
  if (!cleaned || cleaned.length < 16) return null;

  // Must look like valid Base64
  if (!/^[A-Za-z0-9+/=_-]+$/.test(cleaned)) return null;

  let bytes: Uint8Array;
  try {
    const standardB64 = cleaned.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (standardB64.length % 4)) % 4;
    const binary = atob(standardB64 + '='.repeat(padLen));
    bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
  } catch {
    return null;
  }

  const decoder = new TextDecoder('utf-8');
  const tags: Record<number, string> = {};
  let offset = 0;

  while (offset + 2 <= bytes.length) {
    const tag = bytes[offset];
    const length = bytes[offset + 1];
    offset += 2;

    if (tag < 1 || tag > 12 || offset + length > bytes.length) {
      // Stop parsing if remaining bytes don't match TLV (some Phase 2 tags can be binary)
      if (Object.keys(tags).length >= 4) break;
      return null;
    }

    const slice = bytes.slice(offset, offset + length);
    offset += length;

    // Tags 1..5 are UTF-8 text fields in ZATCA spec
    if (tag >= 1 && tag <= 5) {
      tags[tag] = decoder.decode(slice).trim();
    }
  }

  const vendor = tags[1] || '';
  const vatNumber = tags[2] || '';
  const timestamp = tags[3] || '';
  const amountNum = Number((tags[4] || '').replace(/[^0-9.]/g, ''));
  const vatNum = Number((tags[5] || '').replace(/[^0-9.]/g, ''));

  if (!vendor || !Number.isFinite(amountNum) || amountNum <= 0) {
    return null;
  }

  const date = extractDateYYYYMMDD(timestamp);
  const safeVat = Number.isFinite(vatNum) && vatNum >= 0 ? vatNum : 0;
  const category = guessInvoiceCategoryFromVendor(vendor);

  const summaryParts = ['فاتورة إلكترونية موثقة عبر QR'];
  if (safeVat > 0) summaryParts.push(`ضريبة القيمة المضافة: ${safeVat.toFixed(2)} ر.س`);
  if (vatNumber) summaryParts.push(`الرقم الضريبي: ${vatNumber}`);

  return {
    vendor,
    vatNumber,
    timestamp,
    date,
    amount: Math.round(amountNum * 100) / 100,
    vatAmount: Math.round(safeVat * 100) / 100,
    category,
    summary: summaryParts.join(' · '),
  };
}

function tryJsQrOnCanvas(canvas: HTMLCanvasElement, enhanceContrast = false): string | null {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx || canvas.width < 20 || canvas.height < 20) return null;

  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);

  if (enhanceContrast) {
    const d = imgData.data;
    // Adaptive contrast boost for faded thermal receipts
    for (let i = 0; i < d.length; i += 4) {
      const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      const boosted = gray > 145 ? 255 : gray < 95 ? 0 : (gray - 95) * 5.1;
      d[i] = boosted;
      d[i + 1] = boosted;
      d[i + 2] = boosted;
    }
  }

  const code = jsQR(imgData.data, imgData.width, imgData.height, {
    inversionAttempts: 'attemptBoth',
  });
  return code?.data?.trim() || null;
}

function drawRegionToCanvas(
  img: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  maxSide: number
): HTMLCanvasElement {
  let targetW = sw;
  let targetH = sh;
  if (targetW > maxSide || targetH > maxSide) {
    if (targetW >= targetH) {
      targetH = Math.round((targetH * maxSide) / targetW);
      targetW = maxSide;
    } else {
      targetW = Math.round((targetW * maxSide) / targetH);
      targetH = maxSide;
    }
  }
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, targetW);
  canvas.height = Math.max(1, targetH);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (ctx) {
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  }
  return canvas;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = src;
  });
}

async function tryNativeBarcodeDetector(img: HTMLImageElement): Promise<string | null> {
  try {
    const BarcodeDetectorCtor = (
      window as unknown as {
        BarcodeDetector?: new (opts?: { formats?: string[] }) => {
          detect: (src: ImageBitmapSource) => Promise<Array<{ rawValue?: string }>>;
        };
      }
    ).BarcodeDetector;
    if (!BarcodeDetectorCtor) return null;
    const detector = new BarcodeDetectorCtor({ formats: ['qr_code'] });
    const results = await detector.detect(img);
    const val = results.find((r) => r.rawValue)?.rawValue?.trim();
    return val || null;
  } catch {
    return null;
  }
}

/**
 * Scans an uploaded or captured receipt image completely offline inside the browser (100% free, zero API cost).
 * Uses native BarcodeDetector when available + multi-scale & cropped jsQR passes for long thermal receipts.
 */
export async function scanReceiptImageForZatcaQr(
  imageDataUrl: string
): Promise<ReceiptQrScanResult> {
  try {
    const img = await loadImage(imageDataUrl);
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;

    const evaluateRaw = (raw: string | null): ReceiptQrScanResult | null => {
      if (!raw) return null;
      const zatca = decodeZatcaTlv(raw);
      if (zatca) return { status: 'zatca', data: zatca };
      return { status: 'non_zatca_qr', rawText: raw };
    };

    // Pass 1: Native BarcodeDetector (super fast on Chrome/Android/Edge)
    const nativeRaw = await tryNativeBarcodeDetector(img);
    const nativeRes = evaluateRaw(nativeRaw);
    if (nativeRes) return nativeRes;

    // Pass 2: Full image at multiple scales + contrast enhancement
    const passes: Array<{
      sx: number;
      sy: number;
      sw: number;
      sh: number;
      maxSide: number;
      contrast?: boolean;
    }> = [
      { sx: 0, sy: 0, sw: w, sh: h, maxSide: 1400 },
      { sx: 0, sy: 0, sw: w, sh: h, maxSide: 900 },
      { sx: 0, sy: 0, sw: w, sh: h, maxSide: 1200, contrast: true },
      // Bottom half (most common spot for Saudi ZATCA thermal receipt QR codes)
      { sx: 0, sy: Math.floor(h * 0.45), sw: w, sh: Math.ceil(h * 0.55), maxSide: 1100 },
      { sx: 0, sy: Math.floor(h * 0.45), sw: w, sh: Math.ceil(h * 0.55), maxSide: 1100, contrast: true },
      // Top half (common on A4 / digital PDF receipts)
      { sx: 0, sy: 0, sw: w, sh: Math.ceil(h * 0.52), maxSide: 1100 },
      // Center crop
      {
        sx: Math.floor(w * 0.15),
        sy: Math.floor(h * 0.2),
        sw: Math.ceil(w * 0.7),
        sh: Math.ceil(h * 0.6),
        maxSide: 1000,
      },
      // Bottom-left & bottom-right quadrants
      { sx: 0, sy: Math.floor(h * 0.5), sw: Math.ceil(w * 0.6), sh: Math.ceil(h * 0.5), maxSide: 900 },
      {
        sx: Math.floor(w * 0.4),
        sy: Math.floor(h * 0.5),
        sw: Math.ceil(w * 0.6),
        sh: Math.ceil(h * 0.5),
        maxSide: 900,
      },
    ];

    let nonZatcaFallback: string | null = null;

    for (const p of passes) {
      const canvas = drawRegionToCanvas(img, p.sx, p.sy, p.sw, p.sh, p.maxSide);
      const raw = tryJsQrOnCanvas(canvas, Boolean(p.contrast));
      if (raw) {
        const zatca = decodeZatcaTlv(raw);
        if (zatca) return { status: 'zatca', data: zatca };
        if (!nonZatcaFallback) nonZatcaFallback = raw;
      }
    }

    if (nonZatcaFallback) {
      return { status: 'non_zatca_qr', rawText: nonZatcaFallback };
    }
    return { status: 'not_found' };
  } catch {
    return { status: 'not_found' };
  }
}

/**
 * Reads a QR code directly from a live <video> element frame.
 */
export function scanVideoFrameForQr(
  video: HTMLVideoElement,
  canvas: HTMLCanvasElement
): { rawText: string; frameDataUrl: string } | null {
  if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) return null;

  const maxSide = 960;
  let w = video.videoWidth;
  let h = video.videoHeight;
  if (w > maxSide || h > maxSide) {
    if (w >= h) {
      h = Math.round((h * maxSide) / w);
      w = maxSide;
    } else {
      w = Math.round((w * maxSide) / h);
      h = maxSide;
    }
  }

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.drawImage(video, 0, 0, w, h);
  const rawText = tryJsQrOnCanvas(canvas, false);
  if (!rawText) return null;

  return {
    rawText,
    frameDataUrl: canvas.toDataURL('image/jpeg', 0.82),
  };
}
