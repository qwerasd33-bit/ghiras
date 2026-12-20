import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Plus,
  RotateCcw,
  Settings2,
  Trash2,
  Wallet,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { GROUP_MAP } from '../data/seedData';
import { TripCostCategory, TripStatus } from '../types/ghiras';
import { calculateTripFeeForCount } from '../utils/financeRules';
import { TRIP_SLOT_META, TRIP_STATUS_META } from './SupervisorTripsTab';

const COST_CATEGORIES: TripCostCategory[] = [
  'سكن واستراحة',
  'مواصلات ونقل',
  'تغذية وضيافة',
  'برامج ومسابقات',
  'سلامة واحتياطي',
  'أخرى',
];

export const AdminTripsTab: React.FC = () => {
  const {
    tripPlans,
    tripCostTemplates,
    reviewTripPlan,
    addTripCostTemplate,
    updateTripCostTemplate,
    deleteTripCostTemplate,
  } = useGhiras();

  const [subTab, setSubTab] = useState<'requests' | 'cost_templates'>('requests');
  const [statusFilter, setStatusFilter] = useState<'all' | TripStatus>('all');
  const [expandedTripId, setExpandedTripId] = useState<string | null>(tripPlans[0]?.id ?? null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  // New usual trip cost suggestion form state
  const [tplLabel, setTplLabel] = useState('');
  const [tplCategory, setTplCategory] = useState<TripCostCategory>('تغذية وضيافة');
  const [tplUnit, setTplUnit] = useState('وحدة');
  const [tplCost, setTplCost] = useState<number>(300);
  const [tplMode, setTplMode] = useState<'fixed' | 'per_day' | 'per_student'>('fixed');
  const [tplNotes, setTplNotes] = useState('');

  const pendingCount = useMemo(
    () => tripPlans.filter((t) => t.status === 'pending').length,
    [tripPlans]
  );

  const filteredTrips = useMemo(() => {
    if (statusFilter === 'all') return tripPlans;
    return tripPlans.filter((t) => t.status === statusFilter);
  }, [tripPlans, statusFilter]);

  const handleAddTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplLabel.trim()) return;
    addTripCostTemplate({
      label: tplLabel.trim(),
      category: tplCategory,
      unitLabel: tplUnit.trim() || 'وحدة',
      suggestedUnitCost: Math.max(0, Number(tplCost) || 0),
      defaultQuantityMode: tplMode,
      notes: tplNotes.trim() || undefined,
    });
    setTplLabel('');
    setTplUnit('وحدة');
    setTplCost(300);
    setTplMode('fixed');
    setTplNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Header & Sub-Tabs inside the same Admin Trips section */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#0b5d44] text-white flex items-center justify-center shrink-0">
            <Compass size={22} />
          </div>
          <div>
            <h2 className="font-display font-extrabold text-xl text-[#0b261d]">
              إدارة رحلات المجموعات ومقترحات التكاليف المعتادة
            </h2>
            <p className="text-xs sm:text-sm text-[#4a695c]">
              مراجعة واعتماد خطط وجداول وموازنات الرحلات، وتحديد التكاليف المعتادة المقترحة للمجموعات
              من نفس القائمة.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-white/65 border border-white/90 shrink-0">
          <button
            type="button"
            onClick={() => setSubTab('requests')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
              subTab === 'requests'
                ? 'bg-[#0b5d44] text-white shadow-sm'
                : 'text-[#28473b] hover:bg-white'
            }`}
          >
            <CheckCircle2 size={15} />
            <span>
              طلبات اعتماد الرحلات ({tripPlans.length}
              {pendingCount > 0 ? ` · ${pendingCount} جديدة` : ''})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('cost_templates')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
              subTab === 'cost_templates'
                ? 'bg-[#0b5d44] text-white shadow-sm'
                : 'text-[#28473b] hover:bg-white'
            }`}
          >
            <Settings2 size={15} />
            <span>التكاليف المعتادة المقترحة ({tripCostTemplates.length})</span>
          </button>
        </div>
      </section>

      {/* SUB-TAB 1: Group Trip Approval Requests */}
      {subTab === 'requests' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: `الكل (${tripPlans.length})` },
                {
                  id: 'pending',
                  label: `بانتظار الاعتماد (${pendingCount})`,
                },
                {
                  id: 'approved',
                  label: `معتمدة (${tripPlans.filter((t) => t.status === 'approved').length})`,
                },
                {
                  id: 'needs_revision',
                  label: `تحتاج تعديل (${tripPlans.filter((t) => t.status === 'needs_revision').length})`,
                },
                {
                  id: 'draft',
                  label: `مسودات (${tripPlans.filter((t) => t.status === 'draft').length})`,
                },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors tabular-nums ${
                  statusFilter === f.id
                    ? 'bg-[#0b5d44] text-white'
                    : 'bg-white/65 text-[#28473b] border border-white/85 hover:bg-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredTrips.length === 0 ? (
            <div className="glass-panel rounded-3xl p-8 text-center text-sm font-bold text-[#4a695c]">
              لا توجد خطط رحلات ضمن هذا التصنيف حالياً.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTrips.map((trip) => {
                const group = GROUP_MAP[trip.groupId];
                const statusMeta = TRIP_STATUS_META[trip.status];
                const isExpanded = expandedTripId === trip.id;
                const totalBudget = trip.budgetItems.reduce(
                  (sum, item) => sum + item.quantity * item.unitCost,
                  0
                );
                const count = Math.max(1, trip.beneficiariesCount || 1);
                const totalContributions = Math.max(0, trip.studentContribution || 0) * count;
                const netOnFund = Math.max(0, totalBudget - totalContributions);
                const scheduledCount = Object.keys(trip.scheduleCells).length;

                return (
                  <article
                    key={trip.id}
                    className="glass-panel rounded-3xl p-5 sm:p-6 space-y-5"
                  >
                    {/* Card Header Summary */}
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="px-2.5 py-0.5 rounded-lg bg-[#0b5d44] text-white font-extrabold">
                            مجموعة {group.name}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-lg font-extrabold border ${statusMeta.badgeClass}`}
                          >
                            {statusMeta.label}
                          </span>
                          <span className="text-[#4a695c] font-bold">
                            القائد: {trip.tripLeader}
                          </span>
                        </div>
                        <h3 className="font-display font-extrabold text-xl text-[#0b261d]">
                          {trip.destination || `خطة رحلة مجموعة ${group.name}`}
                        </h3>
                        {trip.slogan && (
                          <p className="text-xs font-bold text-emerald-800">
                            الشعار: «{trip.slogan}»
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <div className="rounded-2xl bg-white/75 border border-white/90 px-3.5 py-2 text-xs">
                          <span className="text-[#4a695c] block">الموازنة التقديرية</span>
                          <strong className="font-display text-base text-[#0b5d44] tabular-nums">
                            {totalBudget.toLocaleString('ar-SA')} ر.س
                          </strong>
                        </div>
                        <div className="rounded-2xl bg-white/75 border border-white/90 px-3.5 py-2 text-xs">
                          <span className="text-[#4a695c] block">المدة والمستفيدون</span>
                          <strong className="font-display text-base text-[#0b261d] tabular-nums">
                            {trip.daysCount} أيام · {trip.beneficiariesCount} طالباً
                          </strong>
                        </div>
                        <button
                          type="button"
                          onClick={() => setExpandedTripId(isExpanded ? null : trip.id)}
                          className="min-h-[42px] px-3.5 py-2 rounded-xl glass-control text-xs font-bold text-[#0b261d] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>{isExpanded ? 'طي التفاصيل' : 'عرض الجدول والموازنة'}</span>
                          {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                        </button>
                      </div>
                    </div>

                    {/* Expanded Full Details (Basic Info + Tasks + Schedule Matrix + Budget) */}
                    {isExpanded && (
                      <div className="space-y-5 pt-4 border-t glass-divider">
                        {/* Basic Details Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                          <div className="rounded-2xl bg-white/65 border border-white/90 p-3">
                            <span className="text-[#4a695c] font-bold block">الهدف</span>
                            <p className="font-bold text-[#0b261d] mt-0.5 leading-relaxed">
                              {trip.objective || '—'}
                            </p>
                          </div>
                          <div className="rounded-2xl bg-white/65 border border-white/90 p-3">
                            <span className="text-[#4a695c] font-bold block">الانطلاق والعودة</span>
                            <p className="font-bold text-[#0b261d] mt-0.5">
                              الانطلاق: {trip.departureTime || '—'}
                              <br />
                              العودة: {trip.returnTime || '—'}
                            </p>
                          </div>
                          <div className="rounded-2xl bg-white/65 border border-white/90 p-3">
                            <span className="text-[#4a695c] font-bold block">
                              المشرفون المتواجدون والمستفيدون
                            </span>
                            <p className="font-bold text-[#0b261d] mt-0.5">
                              {trip.attendingSupervisors || '—'}
                              <br />
                              <span className="text-[#4a695c]">{trip.stageAndBeneficiaries}</span>
                            </p>
                          </div>
                        </div>

                        {/* Tasks Table Preview */}
                        {trip.tasks.length > 0 && (
                          <div className="space-y-2">
                            <h4 className="font-display font-bold text-sm text-[#0b261d]">
                              جدول المهام والبرامج ({trip.tasks.length})
                            </h4>
                            <div className="overflow-x-auto rounded-2xl border border-white/85 bg-white/60">
                              <table className="w-full min-w-[600px] text-right text-xs border-collapse">
                                <thead>
                                  <tr className="bg-[#0b5d44]/10 text-[#0b261d] font-bold">
                                    <th className="py-2.5 px-3">المهمة – البرنامج</th>
                                    <th className="py-2.5 px-3">المكلف</th>
                                    <th className="py-2.5 px-3">الفكرة وآلية التنفيذ</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-[#0b261d]/8">
                                  {trip.tasks.map((t) => (
                                    <tr key={t.id}>
                                      <td className="py-2.5 px-3 font-bold text-[#0b261d]">
                                        {t.taskOrProgram || '—'}
                                      </td>
                                      <td className="py-2.5 px-3 text-[#375549]">
                                        {t.assignees || '—'}
                                      </td>
                                      <td className="py-2.5 px-3 text-[#4a695c]">
                                        {t.ideaAndExecution || '—'}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        )}

                        {/* Schedule Matrix Preview */}
                        <div className="space-y-2">
                          <h4 className="font-display font-bold text-sm text-[#0b261d]">
                            جدول الرحلة المرسوم ({scheduledCount} برنامج مجدول)
                          </h4>
                          <div className="overflow-x-auto rounded-2xl border border-white/85 bg-white/55">
                            <table className="w-full min-w-[820px] border-collapse text-center text-[11px]">
                              <thead>
                                <tr className="bg-[#0b5d44]/90 text-white">
                                  <th className="py-2.5 px-2.5 border-l border-white/20">اليوم / الوقت</th>
                                  {trip.timeSlots.map((ts) => (
                                    <th
                                      key={ts.id}
                                      className="py-2.5 px-1.5 border-l last:border-l-0 border-white/20 tabular-nums"
                                      dir="ltr"
                                    >
                                      {ts.from} – {ts.to}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#0b261d]/10">
                                {trip.days.map((day) => (
                                  <tr key={day.id}>
                                    <td className="py-2.5 px-2.5 bg-[#0b5d44]/8 font-extrabold text-[#0b261d] border-l border-[#0b261d]/10">
                                      {day.label}
                                    </td>
                                    {trip.timeSlots.map((ts) => {
                                      const cell = trip.scheduleCells[`${day.id}:${ts.id}`];
                                      const meta = cell ? TRIP_SLOT_META[cell.type] : null;
                                      return (
                                        <td
                                          key={ts.id}
                                          className="p-1 border-l last:border-l-0 border-[#0b261d]/10 align-middle"
                                        >
                                          {cell && meta ? (
                                            <div
                                              className={`rounded-lg border px-1.5 py-1.5 ${meta.bg} ${meta.text}`}
                                            >
                                              <span className="font-bold block leading-tight">
                                                {cell.title}
                                              </span>
                                              {cell.assignee && (
                                                <span className="text-[10px] opacity-75 block">
                                                  {cell.assignee}
                                                </span>
                                              )}
                                            </div>
                                          ) : (
                                            <span className="text-[#5b7569]/50">—</span>
                                          )}
                                        </td>
                                      );
                                    })}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* Open-Time Programs */}
                        {trip.openTimePrograms.filter((p) => p.trim()).length > 0 && (
                          <div className="rounded-2xl bg-white/65 border border-white/90 p-3.5 text-xs space-y-1.5">
                            <span className="font-extrabold text-[#0b261d] block">
                              البرامج للأوقات المفتوحة والطريق والتنقلات:
                            </span>
                            <ul className="list-disc list-inside space-y-1 text-[#375549]">
                              {trip.openTimePrograms
                                .filter((p) => p.trim())
                                .map((p, i) => (
                                  <li key={i}>{p}</li>
                                ))}
                            </ul>
                          </div>
                        )}

                        {/* Itemized Budget Breakdown */}
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="font-display font-bold text-sm text-[#0b261d] flex items-center gap-1.5">
                              <Wallet size={15} className="text-emerald-700" />
                              <span>موازنة الرحلة التفصيلية</span>
                            </h4>
                            <div className="flex flex-wrap items-center gap-3 text-xs font-extrabold tabular-nums">
                              <span className="text-[#0b261d]">
                                الإجمالي: {totalBudget.toLocaleString('ar-SA')} ر.س
                              </span>
                              <span className="text-emerald-800">
                                رسوم الطالب ({Math.max(15, count)} طلاب):{' '}
                                {calculateTripFeeForCount(totalBudget, Math.max(15, count)).feePerStudent.toLocaleString('ar-SA')}{' '}
                                ر.س
                              </span>
                              <span className="text-amber-800">
                                عند ١٥ طالباً:{' '}
                                {calculateTripFeeForCount(totalBudget, 15).feePerStudent.toLocaleString('ar-SA')}{' '}
                                ر.س
                              </span>
                              <span className="text-sky-900 bg-sky-500/12 border border-sky-600/20 px-2 py-0.5 rounded-lg">
                                مستقلة خارج ميزانية غراس
                              </span>
                            </div>
                          </div>

                          {trip.budgetItems.length > 0 ? (
                            <div className="overflow-x-auto rounded-2xl border border-white/85 bg-white/60">
                              <table className="w-full min-w-[600px] text-right text-xs border-collapse">
                                <thead>
                                  <tr className="bg-[#0b5d44]/10 text-[#0b261d] font-bold">
                                    <th className="py-2 px-3">البند</th>
                                    <th className="py-2 px-3">الفئة</th>
                                    <th className="py-2 px-2">الكمية</th>
                                    <th className="py-2 px-2">سعر الوحدة</th>
                                    <th className="py-2 px-3">الإجمالي</th>
                                    <th className="py-2 px-3">ملاحظة</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-[#0b261d]/8">
                                  {trip.budgetItems.map((b) => (
                                    <tr key={b.id}>
                                      <td className="py-2 px-3 font-bold text-[#0b261d]">
                                        {b.title}
                                      </td>
                                      <td className="py-2 px-3 text-[#4a695c]">{b.category}</td>
                                      <td className="py-2 px-2 tabular-nums font-bold">
                                        {b.quantity} {b.unitLabel}
                                      </td>
                                      <td className="py-2 px-2 tabular-nums">
                                        {b.unitCost.toLocaleString('ar-SA')} ر.س
                                      </td>
                                      <td className="py-2 px-3 font-extrabold text-emerald-900 tabular-nums">
                                        {(b.quantity * b.unitCost).toLocaleString('ar-SA')} ر.س
                                      </td>
                                      <td className="py-2 px-3 text-[#4a695c]">
                                        {b.notes || '—'}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ) : (
                            <p className="text-xs text-[#5b7569]">لا توجد بنود مالية مضافة بعد.</p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Admin Decision Action Bar */}
                    <div className="pt-4 border-t glass-divider flex flex-col sm:flex-row sm:items-center gap-3">
                      <input
                        type="text"
                        value={noteDrafts[trip.id] ?? trip.adminNote ?? ''}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({ ...prev, [trip.id]: e.target.value }))
                        }
                        placeholder="ملاحظة أو توجيه الإدارة على خطة أو موازنة الرحلة (اختياري)..."
                        className="flex-1 glass-input rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#0b261d]"
                      />
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            reviewTripPlan(
                              trip.id,
                              'needs_revision',
                              noteDrafts[trip.id] ?? trip.adminNote
                            )
                          }
                          className="min-h-[42px] px-4 py-2 rounded-xl bg-amber-600/15 text-amber-950 border border-amber-600/30 hover:bg-amber-600/25 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <RotateCcw size={14} />
                          <span>طلب تعديل</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            reviewTripPlan(
                              trip.id,
                              'approved',
                              noteDrafts[trip.id] ?? trip.adminNote
                            )
                          }
                          className="min-h-[42px] px-5 py-2 rounded-xl bg-[#0b5d44] text-white hover:bg-[#084c37] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <CheckCircle2 size={15} />
                          <span>اعتماد الرحلة والموازنة ✓</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* SUB-TAB 2: Admin Usual Trip Cost Suggestions Management */}
      {subTab === 'cost_templates' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Add New Cost Suggestion Form (5 cols) */}
          <section className="lg:col-span-5 glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="pb-3 border-b glass-divider">
              <h3 className="font-display font-extrabold text-lg text-[#0b261d]">
                إضافة بند تكلفة مقترح للرحلات
              </h3>
              <p className="text-xs text-[#4a695c] mt-0.5">
                يظهر هذا البند تلقائياً كاقتراح جاهز لجميع المجموعات الثمان عند إعداد موازنة أي رحلة.
              </p>
            </div>

            <form onSubmit={handleAddTemplate} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-[#375549] block mb-1">اسم البند المقترح</label>
                <input
                  type="text"
                  required
                  value={tplLabel}
                  onChange={(e) => setTplLabel(e.target.value)}
                  placeholder="مثال: إيجار ملاعب خارجية، وجبات خفيفة..."
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#375549] block mb-1">الفئة</label>
                  <select
                    value={tplCategory}
                    onChange={(e) => setTplCategory(e.target.value as TripCostCategory)}
                    className="w-full glass-input rounded-xl px-3 py-2.5 text-xs font-bold text-[#0b261d]"
                  >
                    {COST_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-[#375549] block mb-1">وحدة القياس</label>
                  <input
                    type="text"
                    value={tplUnit}
                    onChange={(e) => setTplUnit(e.target.value)}
                    placeholder="ليلة / رحلة / طالب..."
                    className="w-full glass-input rounded-xl px-3 py-2.5 text-sm text-[#0b261d]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#375549] block mb-1">
                    التكلفة المقترحة للوحدة (ر.س)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={tplCost}
                    onChange={(e) => setTplCost(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full glass-input rounded-xl px-3 py-2.5 text-sm font-extrabold tabular-nums text-[#0b261d]"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#375549] block mb-1">الكمية الافتراضية</label>
                  <select
                    value={tplMode}
                    onChange={(e) =>
                      setTplMode(e.target.value as 'fixed' | 'per_day' | 'per_student')
                    }
                    className="w-full glass-input rounded-xl px-2.5 py-2.5 text-xs font-bold text-[#0b261d]"
                  >
                    <option value="fixed">ثابتة (١)</option>
                    <option value="per_day">حسب عدد الأيام</option>
                    <option value="per_student">حسب عدد المستفيدين</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-[#375549] block mb-1">
                  ملاحظة إرشادية للمشرف (اختياري)
                </label>
                <input
                  type="text"
                  value={tplNotes}
                  onChange={(e) => setTplNotes(e.target.value)}
                  placeholder="مثال: يُفضل الحجز قبل موعد الرحلة بأسبوعين..."
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] rounded-2xl bg-[#0b5d44] text-white text-sm font-extrabold inline-flex items-center justify-center gap-1.5 hover:bg-[#084c37] cursor-pointer"
              >
                <Plus size={16} />
                <span>إضافة لقائمة التكاليف المقترحة</span>
              </button>
            </form>
          </section>

          {/* Existing Editable Cost Suggestions List (7 cols) */}
          <section className="lg:col-span-7 glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="pb-3 border-b glass-divider">
              <h3 className="font-display font-extrabold text-lg text-[#0b261d]">
                التكاليف المعتادة المعتمدة حالياً ({tripCostTemplates.length})
              </h3>
              <p className="text-xs text-[#4a695c] mt-0.5">
                يمكنك تعديل الأسعار المقترحة أو طريقة الحساب أو حذف أي بند، وسينعكس ذلك فوراً في
                شاشة الموازنة عند المجموعات.
              </p>
            </div>

            <div className="space-y-2.5">
              {tripCostTemplates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="rounded-2xl bg-white/75 border border-white/90 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display font-extrabold text-sm text-[#0b261d]">
                        {tpl.label}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-emerald-700/10 text-emerald-900 text-[10px] font-bold">
                        {tpl.category}
                      </span>
                    </div>
                    {tpl.notes && <p className="text-[#4a695c]">{tpl.notes}</p>}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min={0}
                        value={tpl.suggestedUnitCost}
                        onChange={(e) =>
                          updateTripCostTemplate(tpl.id, {
                            suggestedUnitCost: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        aria-label={`السعر المقترح لـ ${tpl.label}`}
                        className="w-20 glass-input rounded-lg px-2 py-1 text-center font-extrabold tabular-nums text-emerald-900"
                      />
                      <span className="font-bold text-[#4a695c]">ر.س / {tpl.unitLabel}</span>
                    </div>

                    <select
                      value={tpl.defaultQuantityMode}
                      onChange={(e) =>
                        updateTripCostTemplate(tpl.id, {
                          defaultQuantityMode: e.target.value as
                            | 'fixed'
                            | 'per_day'
                            | 'per_student',
                        })
                      }
                      aria-label={`طريقة حساب ${tpl.label}`}
                      className="glass-input rounded-lg px-2 py-1 text-[11px] font-bold text-[#0b261d]"
                    >
                      <option value="fixed">ثابتة</option>
                      <option value="per_day">× الأيام</option>
                      <option value="per_student">× الطلاب</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => deleteTripCostTemplate(tpl.id)}
                      aria-label={`حذف ${tpl.label}`}
                      className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-500/12 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
