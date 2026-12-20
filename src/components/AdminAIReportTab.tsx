import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  Copy,
  Lightbulb,
  Loader2,
  Printer,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { GROUPS } from '../data/seedData';
import { AIWeeklyReportData, AIWeeklyReportRecord } from '../types/ghiras';
import { evaluateStudentAttendanceAlerts } from '../utils/studentAlerts';

export const AdminAIReportTab: React.FC = () => {
  const {
    activeWeek,
    semesterWeeks,
    students,
    weeklyAttendance,
    notes,
    purchaseRequests,
    designRequests,
    programEvaluations,
    supervisorActivityLogs,
    invoices,
    aiWeeklyReports,
    saveAIWeeklyReport,
    deleteAIWeeklyReport,
    notify,
  } = useGhiras();

  const [selectedWeek, setSelectedWeek] = useState<number>(activeWeek);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [viewingId, setViewingId] = useState<string | null>(aiWeeklyReports[0]?.id ?? null);

  const activeRecord: AIWeeklyReportRecord | null = useMemo(() => {
    if (viewingId) {
      return aiWeeklyReports.find((r) => r.id === viewingId) ?? aiWeeklyReports[0] ?? null;
    }
    return aiWeeklyReports[0] ?? null;
  }, [aiWeeklyReports, viewingId]);

  const buildSnapshot = (week: number) => {
    const groupSummaries = GROUPS.map((g) => {
      const gStudents = students.filter((s) => s.groupId === g.id);
      let present = 0;
      let late = 0;
      let absent = 0;
      let alerts = 0;
      gStudents.forEach((s) => {
        const st = weeklyAttendance[`${week}:${s.id}`];
        if (st === 'present') present += 1;
        else if (st === 'late') late += 1;
        else if (st === 'absent') absent += 1;
        if (evaluateStudentAttendanceAlerts(s, st).hasConsecutiveAbsenceAlert) alerts += 1;
      });
      return {
        group: g.name,
        totalStudents: gStudents.length,
        present,
        late,
        absent,
        consecutiveAbsenceAlerts: alerts,
        avgPoints:
          gStudents.length > 0
            ? Math.round(gStudents.reduce((a, b) => a + b.points, 0) / gStudents.length)
            : 0,
      };
    });

    const supActivityMap = new Map<string, number>();
    supervisorActivityLogs.forEach((log) => {
      supActivityMap.set(log.supervisorName, (supActivityMap.get(log.supervisorName) ?? 0) + 1);
    });

    return {
      weekNumber: week,
      totalStudents: students.length,
      groups: groupSummaries,
      totalNotes: notes.length,
      referredToConsultant: notes.filter((n) => n.referredToConsultant).length,
      pendingPurchases: purchaseRequests.filter((p) => p.status === 'pending').length,
      pendingDesigns: designRequests.filter((d) => d.status === 'pending').length,
      pendingInvoices: invoices.filter((i) => i.status === 'pending').length,
      evaluationsCount: programEvaluations.filter((e) => e.weekNumber === week).length,
      supervisorActionsTotal: supervisorActivityLogs.length,
      topActiveSupervisors: Array.from(supActivityMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([name, actions]) => ({ name, actions })),
    };
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setError('');
    try {
      const snapshot = buildSnapshot(selectedWeek);
      const res = await fetch('/api/ai/weekly-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ weekNumber: selectedWeek, snapshot }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'تعذّر توليد التقرير الأسبوعي الذكي.');
        return;
      }
      const report = data.report as AIWeeklyReportData;
      const saved = saveAIWeeklyReport(selectedWeek, report);
      setViewingId(saved.id);
    } catch {
      setError('تعذّر الاتصال بخدمة التقرير الذكي على الخادم.');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = (rec: AIWeeklyReportRecord) => {
    const r = rec.report;
    const text = [
      `تقرير غراس الأسبوعي (الأسبوع ${rec.weekNumber})`,
      r.headline,
      '',
      r.executiveSummary,
      '',
      'أبرز نقاط القوة:',
      ...(r.strengths ?? []).map((x) => `• ${x}`),
      '',
      'التنبيهات ومواضع المتابعة:',
      ...(r.risksAndAlerts ?? []).map((x) => `• ${x}`),
      '',
      'توصيات الأسبوع القادم:',
      ...(r.recommendations ?? []).map((x) => `• ${x}`),
      '',
      `إضاءة المشرفين: ${r.supervisorSpotlight}`,
    ].join('\n');
    navigator.clipboard?.writeText(text).then(() => {
      notify('تم نسخ التقرير الأسبوعي للحافظة.');
    });
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-[26px] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-800 bg-emerald-500/12 px-3 py-1 rounded-full">
            <BrainCircuit size={14} />
            <span>تحليل ذكي فعلي عبر الخادم</span>
          </div>
          <h2 className="font-display font-extrabold text-xl text-[#0b261d]">
            التقرير الأسبوعي بالذكاء الاصطناعي
          </h2>
          <p className="text-xs text-[#4a695c]">
            يجمع أرقام الحضور، الغياب المتكرر، الفواتير، الطلبات، وتفاعل المشرفين ويولّد تقريراً تنفيذياً محفوظاً بالأرشيف.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <select
            value={selectedWeek}
            onChange={(e) => setSelectedWeek(Number(e.target.value))}
            className="rounded-xl bg-white/85 border border-[#0b261d]/12 px-3 py-2.5 text-xs font-bold text-[#0b261d] tabular-nums"
          >
            {Array.from({ length: semesterWeeks }, (_, i) => i + 1).map((w) => (
              <option key={w} value={w}>
                الأسبوع {w}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating}
            className="px-4 py-2.5 rounded-xl bg-[#0b5d44] hover:bg-[#084c37] text-white text-xs font-extrabold flex items-center gap-2 cursor-pointer shadow-sm disabled:opacity-60"
          >
            {generating ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
            <span>{generating ? 'جارٍ التحليل...' : 'توليد وحفظ التقرير'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-amber-50 border border-amber-300/70 p-4 text-xs font-bold text-amber-950 leading-relaxed">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Saved History Sidebar */}
        <div className="lg:col-span-4 glass-panel rounded-[26px] p-4 space-y-3">
          <h3 className="font-display font-extrabold text-sm text-[#0b261d] px-1">
            أرشيف التقارير المحفوظة ({aiWeeklyReports.length})
          </h3>
          {aiWeeklyReports.length === 0 ? (
            <p className="text-xs text-[#567165] px-1 py-4 text-center">
              لم يتم توليد أي تقرير أسبوعي بعد.
            </p>
          ) : (
            <div className="space-y-2 max-h-[520px] overflow-y-auto">
              {aiWeeklyReports.map((rec) => {
                const isSelected = activeRecord?.id === rec.id;
                return (
                  <div
                    key={rec.id}
                    className={`rounded-2xl p-3 border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0b5d44] text-white border-[#0b5d44]'
                        : 'bg-white/70 text-[#0b261d] border-white hover:bg-white'
                    }`}
                    onClick={() => setViewingId(rec.id)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold truncate">{rec.report.headline}</p>
                        <p
                          className={`text-[11px] mt-0.5 tabular-nums ${
                            isSelected ? 'text-emerald-100' : 'text-[#567165]'
                          }`}
                        >
                          الأسبوع {rec.weekNumber} · {new Date(rec.generatedAt).toLocaleDateString('ar-SA')}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteAIWeeklyReport(rec.id);
                        }}
                        className={`p-1 rounded-lg cursor-pointer ${
                          isSelected ? 'hover:bg-white/15 text-emerald-100' : 'hover:bg-rose-50 text-rose-600'
                        }`}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Active Report Viewer */}
        <div className="lg:col-span-8">
          {!activeRecord ? (
            <div className="glass-panel rounded-[26px] p-10 text-center space-y-2">
              <BrainCircuit size={36} className="mx-auto text-emerald-600/60" />
              <p className="font-display font-bold text-base text-[#0b261d]">
                اختر الأسبوع واضغط «توليد وحفظ التقرير»
              </p>
              <p className="text-xs text-[#4a695c]">
                سيُبنى التحليل حصراً على بيانات منصتك الفعلية للأسبوع المختار.
              </p>
            </div>
          ) : (
            <article className="glass-panel rounded-[28px] p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#0b261d]/10 pb-4">
                <div className="space-y-1">
                  <span className="text-[11px] font-extrabold text-emerald-800 bg-emerald-500/12 px-2.5 py-0.5 rounded-full">
                    الأسبوع {activeRecord.weekNumber} · {activeRecord.generatedBy}
                  </span>
                  <h3 className="font-display font-extrabold text-xl text-[#0b261d]">
                    {activeRecord.report.headline}
                  </h3>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(activeRecord)}
                    className="px-3 py-2 rounded-xl bg-white/80 border border-[#0b261d]/10 text-xs font-bold text-[#0b261d] flex items-center gap-1.5 cursor-pointer hover:bg-white"
                  >
                    <Copy size={13} />
                    نسخ
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-3 py-2 rounded-xl bg-white/80 border border-[#0b261d]/10 text-xs font-bold text-[#0b261d] flex items-center gap-1.5 cursor-pointer hover:bg-white"
                  >
                    <Printer size={13} />
                    طباعة
                  </button>
                </div>
              </div>

              <p className="text-sm text-[#1b3a2e] leading-relaxed bg-white/60 border border-white rounded-2xl p-4">
                {activeRecord.report.executiveSummary}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-emerald-50/75 border border-emerald-500/20 p-4 space-y-2">
                  <h4 className="font-display font-extrabold text-sm text-emerald-900 flex items-center gap-1.5">
                    <CheckCircle2 size={15} />
                    أبرز نقاط القوة
                  </h4>
                  <ul className="space-y-1.5 text-xs text-emerald-950 list-disc list-inside leading-relaxed">
                    {(activeRecord.report.strengths ?? []).map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl bg-amber-50/80 border border-amber-400/30 p-4 space-y-2">
                  <h4 className="font-display font-extrabold text-sm text-amber-900 flex items-center gap-1.5">
                    <AlertTriangle size={15} />
                    تنبيهات ومواضع متابعة
                  </h4>
                  <ul className="space-y-1.5 text-xs text-amber-950 list-disc list-inside leading-relaxed">
                    {(activeRecord.report.risksAndAlerts ?? []).map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-2xl bg-sky-50/75 border border-sky-400/25 p-4 space-y-2">
                <h4 className="font-display font-extrabold text-sm text-sky-900 flex items-center gap-1.5">
                  <Lightbulb size={15} />
                  التوصيات العملية للأسبوع القادم
                </h4>
                <ul className="space-y-1.5 text-xs text-sky-950 list-disc list-inside leading-relaxed">
                  {(activeRecord.report.recommendations ?? []).map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-white/70 border border-white p-4 flex items-start gap-3">
                <UserCheck size={18} className="text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-extrabold text-[#0b261d] mb-0.5">
                    إضاءة تحليلية على تفاعل المشرفين
                  </p>
                  <p className="text-xs text-[#375549] leading-relaxed">
                    {activeRecord.report.supervisorSpotlight}
                  </p>
                </div>
              </div>
            </article>
          )}
        </div>
      </div>
    </div>
  );
};
