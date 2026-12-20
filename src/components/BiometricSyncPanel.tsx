import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Fingerprint,
  Link2,
  RefreshCw,
  ServerCrash,
  Wifi,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { GROUPS } from '../data/seedData';
import { BiometricSyncLogItem } from '../types/ghiras';

interface ZkStatus {
  configured: boolean;
  hasWebhookSecret?: boolean;
  deviceHost?: string | null;
  bufferedLogs?: number;
}

export const BiometricSyncPanel: React.FC = () => {
  const {
    activeWeek,
    students,
    biometricIdMap,
    setBiometricMapping,
    applyBiometricPunches,
    notify,
  } = useGhiras();

  const [status, setStatus] = useState<ZkStatus | null>(null);
  const [logs, setLogs] = useState<BiometricSyncLogItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Quick mapping inputs
  const [newBioId, setNewBioId] = useState('');
  const [newTargetKey, setNewTargetKey] = useState('');

  const allTargets = useMemo(() => {
    const supOpts = GROUPS.flatMap((g) =>
      g.supervisors.map((sup) => ({
        key: `sup:${sup.id}`,
        label: `مشرف: ${sup.name} (${g.name})`,
      }))
    );
    const stOpts = students.map((st) => ({
      key: `student:${st.id}`,
      label: `طالب: ${st.name}`,
    }));
    return [...supOpts, ...stOpts];
  }, [students]);

  const targetLabelByKey = useMemo(
    () => new Map(allTargets.map((t) => [t.key, t.label])),
    [allTargets]
  );

  const loadStatusAndLogs = async () => {
    setError('');
    try {
      const [sRes, lRes] = await Promise.all([
        fetch('/api/zkteco/status'),
        fetch('/api/zkteco/logs'),
      ]);
      if (sRes.ok) {
        setStatus((await sRes.json()) as ZkStatus);
      }
      if (lRes.ok) {
        const data = (await lRes.json()) as { logs?: BiometricSyncLogItem[] };
        setLogs(Array.isArray(data.logs) ? data.logs : []);
      }
    } catch {
      setError('تعذّر الاتصال بجسر البصمة على الخادم.');
    }
  };

  useEffect(() => {
    loadStatusAndLogs();
  }, []);

  const handleSync = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/zkteco/sync', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'تعذّرت مزامنة جهاز البصمة.');
      } else {
        notify(`تمت مزامنة ${data.synced ?? 0} حركة بصمة من الجهاز.`);
        await loadStatusAndLogs();
      }
    } catch {
      setError('تعذّر الاتصال بخادم المزامنة.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMapping = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBioId.trim() || !newTargetKey) return;
    setBiometricMapping(newBioId.trim(), newTargetKey);
    notify('تم ربط رقم البصمة بالحساب بنجاح.');
    setNewBioId('');
    setNewTargetKey('');
  };

  return (
    <div className="space-y-5">
      <div className="glass-panel rounded-[26px] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display font-extrabold text-xl text-[#0b261d] flex items-center gap-2">
            <Fingerprint size={20} className="text-emerald-700" />
            <span>ربط جهاز البصمة (ZKTeco API)</span>
          </h2>
          <p className="text-xs text-[#4a695c]">
            مزامنة مباشرة عبر الخادم دون كشف أي مفاتيح أو كلمات مرور في المتصفح.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSync}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl bg-[#0b5d44] hover:bg-[#084c37] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>{loading ? 'جارٍ السحب...' : 'مزامنة من الجهاز الآن'}</span>
          </button>
          <button
            type="button"
            onClick={() => applyBiometricPunches(logs, activeWeek)}
            disabled={logs.length === 0}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 size={14} />
            <span>تطبيق البصمات على تحضير الأسبوع {activeWeek}</span>
          </button>
        </div>
      </div>

      {/* Connection Status Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel rounded-2xl p-4 flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              status?.configured
                ? 'bg-emerald-500/15 text-emerald-700'
                : 'bg-amber-500/15 text-amber-700'
            }`}
          >
            {status?.configured ? <Wifi size={18} /> : <ServerCrash size={18} />}
          </div>
          <div>
            <p className="text-[11px] font-bold text-[#4a695c]">حالة اتصال API</p>
            <p className="font-extrabold text-sm text-[#0b261d]">
              {status?.configured ? 'مهيأ ومتصل عبر الخادم' : 'بانتظار تهيئة ZKTECO_BASE_URL'}
            </p>
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <p className="text-[11px] font-bold text-[#4a695c]">استقبال Webhook</p>
          <p className="font-extrabold text-sm text-[#0b261d] mt-0.5">
            {status?.hasWebhookSecret ? 'مفعّل ومؤمّن بسر تحقق' : 'غير مفعّل بعد'}
          </p>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <p className="text-[11px] font-bold text-[#4a695c]">الحركات المستلمة</p>
          <p className="font-display font-extrabold text-2xl text-[#0b261d] tabular-nums">
            {logs.length}
          </p>
        </div>
      </div>

      {!status?.configured && (
        <div className="rounded-2xl bg-amber-50/90 border border-amber-300/60 p-4 text-xs text-amber-950 leading-relaxed">
          <p className="font-extrabold mb-1">خطوة الربط الفني على الخادم (للمشرف التقني):</p>
          <p>
            اضبط المتغيرات البيئية <code className="font-mono bg-white/70 px-1 rounded">ZKTECO_BASE_URL</code>{' '}
            و<code className="font-mono bg-white/70 px-1 rounded">ZKTECO_API_TOKEN</code>{' '}
            (أو <code className="font-mono bg-white/70 px-1 rounded">ZKTECO_WEBHOOK_SECRET</code> للاستقبال المباشر)
            داخل إعدادات الخادم — لن يتم طلب أي مفاتيح سرية داخل واجهة المتصفح.
          </p>
        </div>
      )}

      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-bold text-rose-800">
          {error}
        </div>
      )}

      {/* ID Mapping Section */}
      <div className="glass-panel rounded-[26px] p-5 space-y-4">
        <h3 className="font-display font-extrabold text-base text-[#0b261d] flex items-center gap-2">
          <Link2 size={16} className="text-emerald-700" />
          <span>ربط أرقام البصمة بالطلاب والمشرفين</span>
        </h3>
        <form onSubmit={handleAddMapping} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="رقم البصمة في الجهاز (مثال: 1042)"
            value={newBioId}
            onChange={(e) => setNewBioId(e.target.value)}
            className="rounded-xl bg-white/85 border border-[#0b261d]/12 px-3 py-2 text-xs font-bold text-[#0b261d]"
          />
          <select
            value={newTargetKey}
            onChange={(e) => setNewTargetKey(e.target.value)}
            className="rounded-xl bg-white/85 border border-[#0b261d]/12 px-3 py-2 text-xs font-bold text-[#0b261d]"
          >
            <option value="">اختر الطالب أو المشرف...</option>
            {allTargets.map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-xl bg-[#0b5d44] text-white text-xs font-extrabold py-2 px-4 cursor-pointer"
          >
            حفظ الربط
          </button>
        </form>

        {Object.keys(biometricIdMap).length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {Object.entries(biometricIdMap).map(([bioId, key]) => (
              <div
                key={bioId}
                className="rounded-xl bg-white/75 border border-white px-3 py-2 flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-extrabold text-emerald-800 tabular-nums" dir="ltr">
                    #{bioId}
                  </span>
                  <span className="mx-1.5 text-[#567165]">←</span>
                  <span className="font-bold text-[#0b261d] truncate">
                    {targetLabelByKey.get(key) ?? key}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setBiometricMapping(bioId, null)}
                  className="text-rose-600 text-[11px] font-bold cursor-pointer shrink-0"
                >
                  إزالة
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Punch Logs */}
      <div className="glass-panel rounded-[26px] p-5 space-y-3">
        <h3 className="font-display font-extrabold text-base text-[#0b261d]">
          أحدث حركات البصمة المستلمة
        </h3>
        {logs.length === 0 ? (
          <p className="text-xs text-[#567165] py-4 text-center">
            لا توجد حركات بصمة مسجّلة حتى الآن — اضغط «مزامنة من الجهاز الآن» بعد تهيئة الاتصال.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="border-b border-[#0b261d]/10 text-[#375549]">
                  <th className="py-2 px-3 font-extrabold">رقم البصمة</th>
                  <th className="py-2 px-3 font-extrabold">الحساب المرتبط</th>
                  <th className="py-2 px-3 font-extrabold">الوقت</th>
                  <th className="py-2 px-3 font-extrabold">الجهاز</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0b261d]/6">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2 px-3 font-extrabold tabular-nums" dir="ltr">
                      {log.biometricId}
                    </td>
                    <td className="py-2 px-3 font-bold text-[#0b261d]">
                      {biometricIdMap[log.biometricId]
                        ? targetLabelByKey.get(biometricIdMap[log.biometricId])
                        : 'غير مربوط بعد'}
                    </td>
                    <td className="py-2 px-3 text-[#4a695c] tabular-nums" dir="ltr">
                      {log.timestamp}
                    </td>
                    <td className="py-2 px-3 text-[#4a695c]">
                      {log.deviceSn || (log.source === 'webhook' ? 'Webhook' : 'ZKTeco')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
