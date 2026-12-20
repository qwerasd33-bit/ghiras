import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Fingerprint,
  Link2,
  RefreshCw,
  WifiOff,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { GROUPS } from '../data/seedData';
import { BiometricSyncLogItem } from '../types/ghiras';

export const BiometricSyncPanel: React.FC = () => {
  const {
    activeWeek,
    students,
    biometricIdMap,
    setBiometricMapping,
    applyBiometricPunches,
    notify,
  } = useGhiras();

  const [logs] = useState<BiometricSyncLogItem[]>([]);
  const [infoMessage, setInfoMessage] = useState('');

  // Local visual mapping inputs (no external API calls)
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

  const handlePreviewSync = () => {
    setInfoMessage(
      'الربط البرمجي بجهاز البصمة متوقف حالياً (واجهة عرض فقط). سيتم تفعيل المزامنة التلقائية لاحقاً عند الحاجة.'
    );
    notify('الربط البرمجي بجهاز البصمة متوقف حالياً — واجهة عرض فقط.', 'amber');
  };

  const handleAddMapping = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBioId.trim() || !newTargetKey) return;
    setBiometricMapping(newBioId.trim(), newTargetKey);
    notify('تم حفظ ربط رقم البصمة محلياً (جاهز للتفعيل مستقبلاً).');
    setNewBioId('');
    setNewTargetKey('');
  };

  return (
    <div className="space-y-5">
      <div className="glass-panel rounded-[26px] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-amber-900 bg-amber-500/15 px-3 py-1 rounded-full">
            <Clock size={12} />
            <span>واجهة عرض جاهزة للتفعيل لاحقاً</span>
          </div>
          <h2 className="font-display font-extrabold text-xl text-[#0b261d] flex items-center gap-2">
            <Fingerprint size={20} className="text-emerald-700" />
            <span>جهاز البصمة</span>
          </h2>
          <p className="text-xs text-[#4a695c]">
            تم إيقاف الربط البرمجي مؤقتاً مع إبقاء الواجهة جاهزة للتجهيز أو التفعيل في أي وقت لاحق.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePreviewSync}
            className="px-4 py-2.5 rounded-xl bg-[#0b5d44] hover:bg-[#084c37] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw size={14} />
            <span>مزامنة من الجهاز الآن</span>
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

      {/* Status Summary Cards (Visual Only) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel rounded-2xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-amber-500/15 text-amber-700">
            <WifiOff size={18} />
          </div>
          <div>
            <p className="text-[11px] font-bold text-[#4a695c]">حالة الربط البرمجي</p>
            <p className="font-extrabold text-sm text-[#0b261d]">متوقف مؤقتاً (عرض فقط)</p>
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <p className="text-[11px] font-bold text-[#4a695c]">الاستقبال المباشر</p>
          <p className="font-extrabold text-sm text-[#0b261d] mt-0.5">مؤجّل لحين التفعيل</p>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <p className="text-[11px] font-bold text-[#4a695c]">الحركات المستلمة</p>
          <p className="font-display font-extrabold text-2xl text-[#0b261d] tabular-nums">
            {logs.length}
          </p>
        </div>
      </div>

      {infoMessage && (
        <div className="rounded-2xl bg-amber-50 border border-amber-300/70 px-4 py-3 text-xs font-bold text-amber-950">
          {infoMessage}
        </div>
      )}

      {/* ID Mapping Section (Saved locally only) */}
      <div className="glass-panel rounded-[26px] p-5 space-y-4">
        <h3 className="font-display font-extrabold text-base text-[#0b261d] flex items-center gap-2">
          <Link2 size={16} className="text-emerald-700" />
          <span>تجهيز أرقام البصمة للطلاب والمشرفين</span>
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

      {/* Punch Logs Preview Table */}
      <div className="glass-panel rounded-[26px] p-5 space-y-3">
        <h3 className="font-display font-extrabold text-base text-[#0b261d]">
          سجل حركات البصمة
        </h3>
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
            <tbody>
              <tr>
                <td colSpan={4} className="py-6 text-center text-[#567165]">
                  لا توجد حركات بصمة حالياً — الربط المباشر مع الجهاز متوقف مؤقتاً.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
