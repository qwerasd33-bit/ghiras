import React, { useMemo, useState } from 'react';
import {
  CalendarRange,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  ListTodo,
  MapPin,
  Plus,
  Send,
  Settings2,
  Sparkles,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { GROUP_MAP } from '../data/seedData';
import {
  GroupId,
  TripBudgetItem,
  TripCostCategory,
  TripCostTemplate,
  TripScheduleCell,
  TripSlotType,
  TripStatus,
} from '../types/ghiras';
import {
  buildTripStudentCountOptions,
  calculateTripFeeForCount,
} from '../utils/financeRules';

interface SupervisorTripsTabProps {
  groupId: GroupId;
}

export const TRIP_SLOT_META: Record<
  TripSlotType,
  { label: string; bg: string; text: string; dot: string }
> = {
  qimi: {
    label: 'قيمي',
    bg: 'bg-amber-400/28 border-amber-500/45 hover:bg-amber-400/40',
    text: 'text-amber-950',
    dot: 'bg-amber-500',
  },
  sports: {
    label: 'رياضي',
    bg: 'bg-emerald-500/24 border-emerald-600/40 hover:bg-emerald-500/36',
    text: 'text-emerald-950',
    dot: 'bg-emerald-600',
  },
  sports_comp: {
    label: 'مسابقة رياضية',
    bg: 'bg-lime-500/26 border-lime-600/45 hover:bg-lime-500/38',
    text: 'text-lime-950',
    dot: 'bg-lime-600',
  },
  cultural_comp: {
    label: 'مسابقة ثقافية',
    bg: 'bg-sky-400/26 border-sky-500/45 hover:bg-sky-400/38',
    text: 'text-sky-950',
    dot: 'bg-sky-600',
  },
  skills: {
    label: 'مهاري',
    bg: 'bg-violet-400/24 border-violet-500/40 hover:bg-violet-400/36',
    text: 'text-violet-950',
    dot: 'bg-violet-600',
  },
  meal: {
    label: 'وجبة / ضيافة',
    bg: 'bg-orange-400/24 border-orange-500/40 hover:bg-orange-400/36',
    text: 'text-orange-950',
    dot: 'bg-orange-500',
  },
  prayer_rest: {
    label: 'صلاة / راحة',
    bg: 'bg-cyan-400/24 border-cyan-500/40 hover:bg-cyan-400/36',
    text: 'text-cyan-950',
    dot: 'bg-cyan-600',
  },
  transit: {
    label: 'تنقل / انطلاق',
    bg: 'bg-slate-400/22 border-slate-500/35 hover:bg-slate-400/34',
    text: 'text-slate-900',
    dot: 'bg-slate-600',
  },
  other: {
    label: 'برنامج آخر',
    bg: 'bg-white/80 border-emerald-900/18 hover:bg-white',
    text: 'text-[#0b261d]',
    dot: 'bg-[#0b5d44]',
  },
};

export const TRIP_STATUS_META: Record<TripStatus, { label: string; badgeClass: string }> = {
  draft: {
    label: 'مسودة قيد الإعداد',
    badgeClass: 'bg-slate-500/15 text-slate-800 border-slate-500/25',
  },
  pending: {
    label: 'مرفوعة بانتظار اعتماد الإدارة',
    badgeClass: 'bg-amber-500/18 text-amber-950 border-amber-600/30',
  },
  approved: {
    label: 'معتمدة من الإدارة ✓',
    badgeClass: 'bg-emerald-600/16 text-emerald-950 border-emerald-700/30',
  },
  needs_revision: {
    label: 'تحتاج تعديل حسب ملاحظات الإدارة',
    badgeClass: 'bg-rose-500/16 text-rose-950 border-rose-600/30',
  },
};

const COST_CATEGORIES: TripCostCategory[] = [
  'سكن واستراحة',
  'مواصلات ونقل',
  'تغذية وضيافة',
  'برامج ومسابقات',
  'سلامة واحتياطي',
  'أخرى',
];

export const SupervisorTripsTab: React.FC<SupervisorTripsTabProps> = ({ groupId }) => {
  const {
    students,
    tripPlans,
    tripCostTemplates,
    createTripPlan,
    updateTripPlan,
    deleteTripPlan,
    submitTripForApproval,
    getGroupFamilyGoals,
    competitions,
  } = useGhiras();

  const group = GROUP_MAP[groupId];
  const groupStudentsCount = useMemo(
    () => students.filter((s) => s.groupId === groupId).length,
    [students, groupId]
  );

  const groupTrips = useMemo(
    () => tripPlans.filter((t) => t.groupId === groupId),
    [tripPlans, groupId]
  );

  const [selectedTripId, setSelectedTripId] = useState<string>('');
  const activeTrip = useMemo(() => {
    if (groupTrips.length === 0) return null;
    return groupTrips.find((t) => t.id === selectedTripId) ?? groupTrips[0];
  }, [groupTrips, selectedTripId]);

  // Schedule Grid Editor controls
  const [showGridSettings, setShowGridSettings] = useState(false);
  const [newDayLabel, setNewDayLabel] = useState('');
  const [newSlotFrom, setNewSlotFrom] = useState('10:00');
  const [newSlotTo, setNewSlotTo] = useState('11:00');

  // Schedule Cell Modal
  const [editingCell, setEditingCell] = useState<{
    dayId: string;
    dayLabel: string;
    slotId: string;
    slotRange: string;
  } | null>(null);
  const [cellType, setCellType] = useState<TripSlotType>('qimi');
  const [cellTitle, setCellTitle] = useState('');
  const [cellAssignee, setCellAssignee] = useState('');
  const [cellNotes, setCellNotes] = useState('');

  // Quick-fill options (curriculum goals + competitions)
  const familyGoals = useMemo(() => getGroupFamilyGoals(groupId), [getGroupFamilyGoals, groupId]);

  // Custom budget item form
  const [customTitle, setCustomTitle] = useState('');
  const [customCategory, setCustomCategory] = useState<TripCostCategory>('أخرى');
  const [customUnit, setCustomUnit] = useState('وحدة');
  const [customQty, setCustomQty] = useState<number>(1);
  const [customCost, setCustomCost] = useState<number>(100);
  const [customNote, setCustomNote] = useState('');

  const handleCreateNewTrip = () => {
    const id = createTripPlan(groupId);
    setSelectedTripId(id);
  };

  const openCellModal = (dayId: string, dayLabel: string, slotId: string, slotRange: string) => {
    if (!activeTrip) return;
    const existing = activeTrip.scheduleCells[`${dayId}:${slotId}`];
    setCellType(existing?.type ?? 'qimi');
    setCellTitle(existing?.title ?? '');
    setCellAssignee(existing?.assignee ?? '');
    setCellNotes(existing?.notes ?? '');
    setEditingCell({ dayId, dayLabel, slotId, slotRange });
  };

  const handleSaveCell = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTrip || !editingCell || !cellTitle.trim()) return;
    const key = `${editingCell.dayId}:${editingCell.slotId}`;
    const nextEntry: TripScheduleCell = {
      type: cellType,
      title: cellTitle.trim(),
      assignee: cellAssignee.trim() || undefined,
      notes: cellNotes.trim() || undefined,
    };
    updateTripPlan(activeTrip.id, {
      scheduleCells: {
        ...activeTrip.scheduleCells,
        [key]: nextEntry,
      },
    });
    setEditingCell(null);
  };

  const handleClearCell = () => {
    if (!activeTrip || !editingCell) return;
    const key = `${editingCell.dayId}:${editingCell.slotId}`;
    const copy = { ...activeTrip.scheduleCells };
    delete copy[key];
    updateTripPlan(activeTrip.id, { scheduleCells: copy });
    setEditingCell(null);
  };

  // Day CRUD
  const handleAddDay = () => {
    if (!activeTrip) return;
    const label = newDayLabel.trim() || `اليوم ${activeTrip.days.length + 1}`;
    updateTripPlan(activeTrip.id, {
      days: [...activeTrip.days, { id: `day-${Date.now()}`, label }],
    });
    setNewDayLabel('');
  };

  const handleRenameDay = (dayId: string, label: string) => {
    if (!activeTrip) return;
    updateTripPlan(activeTrip.id, {
      days: activeTrip.days.map((d) => (d.id === dayId ? { ...d, label } : d)),
    });
  };

  const handleRemoveDay = (dayId: string) => {
    if (!activeTrip || activeTrip.days.length <= 1) return;
    updateTripPlan(activeTrip.id, {
      days: activeTrip.days.filter((d) => d.id !== dayId),
    });
  };

  // Time Slot CRUD
  const handleAddTimeSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTrip) return;
    updateTripPlan(activeTrip.id, {
      timeSlots: [
        ...activeTrip.timeSlots,
        { id: `ts-${Date.now()}`, from: newSlotFrom.trim() || '10:00', to: newSlotTo.trim() || '11:00' },
      ],
    });
  };

  const handleUpdateTimeSlot = (slotId: string, patch: { from?: string; to?: string }) => {
    if (!activeTrip) return;
    updateTripPlan(activeTrip.id, {
      timeSlots: activeTrip.timeSlots.map((ts) => (ts.id === slotId ? { ...ts, ...patch } : ts)),
    });
  };

  const handleRemoveTimeSlot = (slotId: string) => {
    if (!activeTrip || activeTrip.timeSlots.length <= 1) return;
    updateTripPlan(activeTrip.id, {
      timeSlots: activeTrip.timeSlots.filter((ts) => ts.id !== slotId),
    });
  };

  // Tasks Table CRUD
  const handleAddTaskRow = () => {
    if (!activeTrip) return;
    updateTripPlan(activeTrip.id, {
      tasks: [
        ...activeTrip.tasks,
        { id: `tt-${Date.now()}`, taskOrProgram: '', assignees: '', ideaAndExecution: '' },
      ],
    });
  };

  const handleUpdateTaskRow = (
    taskId: string,
    patch: { taskOrProgram?: string; assignees?: string; ideaAndExecution?: string }
  ) => {
    if (!activeTrip) return;
    updateTripPlan(activeTrip.id, {
      tasks: activeTrip.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t)),
    });
  };

  const handleRemoveTaskRow = (taskId: string) => {
    if (!activeTrip) return;
    updateTripPlan(activeTrip.id, {
      tasks: activeTrip.tasks.filter((t) => t.id !== taskId),
    });
  };

  // Open-time programs CRUD
  const handleUpdateOpenProgram = (idx: number, val: string) => {
    if (!activeTrip) return;
    const next = [...activeTrip.openTimePrograms];
    next[idx] = val;
    updateTripPlan(activeTrip.id, { openTimePrograms: next });
  };

  const handleAddOpenProgram = () => {
    if (!activeTrip) return;
    updateTripPlan(activeTrip.id, { openTimePrograms: [...activeTrip.openTimePrograms, ''] });
  };

  const handleRemoveOpenProgram = (idx: number) => {
    if (!activeTrip) return;
    updateTripPlan(activeTrip.id, {
      openTimePrograms: activeTrip.openTimePrograms.filter((_, i) => i !== idx),
    });
  };

  // Budget Helpers
  const handleAddTemplateToBudget = (tpl: TripCostTemplate) => {
    if (!activeTrip) return;
    const defaultQty =
      tpl.defaultQuantityMode === 'per_day'
        ? Math.max(1, activeTrip.daysCount || 1)
        : tpl.defaultQuantityMode === 'per_student'
        ? Math.max(1, activeTrip.beneficiariesCount || 1)
        : 1;
    const newItem: TripBudgetItem = {
      id: `tbi-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      templateId: tpl.id,
      title: tpl.label,
      category: tpl.category,
      unitLabel: tpl.unitLabel,
      quantity: defaultQty,
      unitCost: tpl.suggestedUnitCost,
      notes: tpl.notes,
    };
    updateTripPlan(activeTrip.id, {
      budgetItems: [...activeTrip.budgetItems, newItem],
    });
  };

  const handleAddCustomBudgetItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTrip || !customTitle.trim()) return;
    const newItem: TripBudgetItem = {
      id: `tbi-${Date.now()}`,
      title: customTitle.trim(),
      category: customCategory,
      unitLabel: customUnit.trim() || 'وحدة',
      quantity: Math.max(1, Number(customQty) || 1),
      unitCost: Math.max(0, Number(customCost) || 0),
      notes: customNote.trim() || undefined,
    };
    updateTripPlan(activeTrip.id, {
      budgetItems: [...activeTrip.budgetItems, newItem],
    });
    setCustomTitle('');
    setCustomQty(1);
    setCustomCost(100);
    setCustomNote('');
  };

  const handleUpdateBudgetItem = (
    itemId: string,
    patch: Partial<Omit<TripBudgetItem, 'id'>>
  ) => {
    if (!activeTrip) return;
    updateTripPlan(activeTrip.id, {
      budgetItems: activeTrip.budgetItems.map((b) => (b.id === itemId ? { ...b, ...patch } : b)),
    });
  };

  const handleRemoveBudgetItem = (itemId: string) => {
    if (!activeTrip) return;
    updateTripPlan(activeTrip.id, {
      budgetItems: activeTrip.budgetItems.filter((b) => b.id !== itemId),
    });
  };

  const budgetTotals = useMemo(() => {
    if (!activeTrip) {
      return {
        totalBudget: 0,
        perStudent: 0,
        totalContributions: 0,
        netOnFund: 0,
        maxFeeStudents: 15,
        feeOptions: [] as ReturnType<typeof calculateTripFeeForCount>[],
        selectedFeeOption: calculateTripFeeForCount(0, 15),
      };
    }
    const totalBudget = activeTrip.budgetItems.reduce(
      (sum, item) => sum + item.quantity * item.unitCost,
      0
    );
    const count = Math.max(1, activeTrip.beneficiariesCount || 1);
    const perStudent = Math.round(totalBudget / count);
    const totalContributions = Math.max(0, activeTrip.studentContribution || 0) * count;
    const netOnFund = Math.max(0, totalBudget - totalContributions);
    const maxFeeStudents = Math.max(15, groupStudentsCount, count);
    const feeCounts = buildTripStudentCountOptions(maxFeeStudents, 15);
    const feeOptions = feeCounts.map((n) => calculateTripFeeForCount(totalBudget, n));
    const selectedFeeOption = calculateTripFeeForCount(totalBudget, Math.max(15, count));

    return {
      totalBudget,
      perStudent,
      totalContributions,
      netOnFund,
      maxFeeStudents,
      feeOptions,
      selectedFeeOption,
    };
  }, [activeTrip, groupStudentsCount]);

  const scheduledCellsCount = activeTrip ? Object.keys(activeTrip.scheduleCells).length : 0;

  return (
    <div className="space-y-6">
      {/* Top Trips Switcher & Create Header */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#0b5d44] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Compass size={22} />
            </div>
            <div>
              <h2 className="font-display font-extrabold text-xl text-[#0b261d]">
                إقامة رحلة — ورقة تخطيط رحلة المبيت (سفرة)
              </h2>
              <p className="text-xs sm:text-sm text-[#4a695c]">
                تخطيط متكامل لرحلات مجموعة {group.name}: البيانات الأساسية، جدول المهام، جدول الرحلة
                المرسوم، والموازنة ثم الرفع للإدارة للاعتماد.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCreateNewTrip}
            className="min-h-[42px] px-4 py-2 rounded-2xl bg-[#0b5d44] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 hover:bg-[#084c37] transition-colors cursor-pointer shrink-0"
          >
            <Plus size={16} />
            <span>إقامة رحلة جديدة</span>
          </button>
        </div>

        {groupTrips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t glass-divider">
            {groupTrips.map((t, idx) => {
              const isSelected = activeTrip?.id === t.id;
              const statusMeta = TRIP_STATUS_META[t.status];
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTripId(t.id)}
                  className={`px-3.5 py-2 rounded-2xl text-xs font-bold border inline-flex items-center gap-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#0b5d44] text-white border-[#0b5d44] shadow-sm'
                      : 'bg-white/70 text-[#28473b] border-white/90 hover:bg-white'
                  }`}
                >
                  <span>{t.destination || `رحلة ${group.name} #${idx + 1}`}</span>
                  <span
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold ${
                      isSelected ? 'bg-white/20 text-white' : statusMeta.badgeClass
                    }`}
                  >
                    {t.status === 'approved'
                      ? 'معتمدة ✓'
                      : t.status === 'pending'
                      ? 'بانتظار الإدارة'
                      : t.status === 'needs_revision'
                      ? 'تحتاج تعديل'
                      : 'مسودة'}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {!activeTrip ? (
        <section className="glass-panel rounded-3xl p-10 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-700/12 text-emerald-800 flex items-center justify-center">
            <Compass size={28} />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="font-display font-extrabold text-lg text-[#0b261d]">
              لا توجد خطط رحلات لمجموعة {group.name} حالياً
            </h3>
            <p className="text-xs sm:text-sm text-[#4a695c] leading-relaxed">
              ابدأ بإنشاء ورقة تخطيط رحلة جديدة تتضمن البيانات الأساسية وجدول المهام والجدول الزمني
              التفاعلي وموازنة التكاليف ثم ارفعها للإدارة لاعتمادها.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCreateNewTrip}
            className="min-h-[44px] px-6 py-2.5 rounded-2xl bg-[#0b5d44] text-white text-sm font-extrabold inline-flex items-center gap-2 hover:bg-[#084c37] cursor-pointer"
          >
            <Plus size={17} />
            <span>إنشاء ورقة تخطيط رحلة جديدة</span>
          </button>
        </section>
      ) : (
        <div className="space-y-6">
          {/* Status & Admin Review Banner */}
          <div
            className={`rounded-3xl border px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              TRIP_STATUS_META[activeTrip.status].badgeClass
            }`}
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-extrabold">
                <span>حالة خطة الرحلة: {TRIP_STATUS_META[activeTrip.status].label}</span>
                {activeTrip.submittedAt && (
                  <span className="text-[11px] opacity-80">· آخر رفع: {activeTrip.submittedAt}</span>
                )}
              </div>
              {activeTrip.adminNote && (
                <p className="text-xs font-bold leading-relaxed">
                  ملاحظة الإدارة ({activeTrip.reviewedBy}): {activeTrip.adminNote}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => deleteTripPlan(activeTrip.id)}
              className="px-3 py-1.5 rounded-xl bg-white/75 hover:bg-white text-rose-700 text-xs font-bold inline-flex items-center gap-1 self-start sm:self-center cursor-pointer"
            >
              <Trash2 size={14} />
              <span>حذف الرحلة</span>
            </button>
          </div>

          {/* SECTION 1: Trip Basic Details (Page 1 Header from PDF) */}
          <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
            <div className="pb-3 border-b glass-divider flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <MapPin size={19} className="text-emerald-700" />
                <h3 className="font-display font-extrabold text-lg sm:text-xl text-[#0b261d]">
                  ١. البيانات الأساسية للرحلة
                </h3>
              </div>
              <span className="text-xs font-bold text-[#4a695c]">
                وفق نموذج ورقة تخطيط رحلة المبيت (سفرة)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="font-bold text-[#375549] block mb-1">الوجهة</label>
                <input
                  type="text"
                  value={activeTrip.destination}
                  onChange={(e) => updateTripPlan(activeTrip.id, { destination: e.target.value })}
                  placeholder="مثال: منتجع ومخيم الثمامة / مزرعة العمارية..."
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                />
              </div>

              <div>
                <label className="font-bold text-[#375549] block mb-1">الشعار</label>
                <input
                  type="text"
                  value={activeTrip.slogan}
                  onChange={(e) => updateTripPlan(activeTrip.id, { slogan: e.target.value })}
                  placeholder="مثال: صحبة ترتقي.. وهمّة تبني"
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                />
              </div>

              <div>
                <label className="font-bold text-[#375549] block mb-1">قائد الرحلة</label>
                <input
                  type="text"
                  value={activeTrip.tripLeader}
                  onChange={(e) => updateTripPlan(activeTrip.id, { tripLeader: e.target.value })}
                  placeholder="اسم قائد الرحلة"
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                />
              </div>

              <div className="md:col-span-2 lg:col-span-3">
                <label className="font-bold text-[#375549] block mb-1">الهدف من الرحلة</label>
                <input
                  type="text"
                  value={activeTrip.objective}
                  onChange={(e) => updateTripPlan(activeTrip.id, { objective: e.target.value })}
                  placeholder="الأهداف التربوية والأخوية المرجو تحقيقها خلال الرحلة..."
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                />
              </div>

              <div>
                <label className="font-bold text-[#375549] block mb-1">وقت الانطلاق</label>
                <input
                  type="text"
                  value={activeTrip.departureTime}
                  onChange={(e) => updateTripPlan(activeTrip.id, { departureTime: e.target.value })}
                  placeholder="الخميس ٤:٠٠ عصراً"
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                />
              </div>

              <div>
                <label className="font-bold text-[#375549] block mb-1">وقت العودة</label>
                <input
                  type="text"
                  value={activeTrip.returnTime}
                  onChange={(e) => updateTripPlan(activeTrip.id, { returnTime: e.target.value })}
                  placeholder="السبت ٨:٠٠ مساءً"
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-bold text-[#375549] block mb-1">عدد الأيام</label>
                  <input
                    type="number"
                    min={1}
                    max={14}
                    value={activeTrip.daysCount}
                    onChange={(e) =>
                      updateTripPlan(activeTrip.id, {
                        daysCount: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="w-full glass-input rounded-xl px-3 py-2.5 text-sm font-extrabold tabular-nums text-[#0b261d]"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#375549] block mb-1">عدد المستفيدين</label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={activeTrip.beneficiariesCount}
                    onChange={(e) =>
                      updateTripPlan(activeTrip.id, {
                        beneficiariesCount: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="w-full glass-input rounded-xl px-3 py-2.5 text-sm font-extrabold tabular-nums text-[#0b261d]"
                  />
                </div>
              </div>

              <div className="md:col-span-1 lg:col-span-2">
                <label className="font-bold text-[#375549] block mb-1">المشرفون المتواجدون</label>
                <input
                  type="text"
                  value={activeTrip.attendingSupervisors}
                  onChange={(e) =>
                    updateTripPlan(activeTrip.id, { attendingSupervisors: e.target.value })
                  }
                  placeholder="أسماء المشرفين المرافقين في الرحلة"
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                />
              </div>

              <div>
                <label className="font-bold text-[#375549] block mb-1">
                  المرحلة ووصف المستفيدين
                </label>
                <input
                  type="text"
                  value={activeTrip.stageAndBeneficiaries}
                  onChange={(e) =>
                    updateTripPlan(activeTrip.id, { stageAndBeneficiaries: e.target.value })
                  }
                  placeholder="مثال: المرحلة الابتدائية · ١٨ طالباً"
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                />
              </div>
            </div>
          </section>

          {/* SECTION 2: Tasks & Programs Table (Page 1 Table from PDF) */}
          <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b glass-divider">
              <div>
                <h3 className="font-display font-extrabold text-lg sm:text-xl text-[#0b261d] flex items-center gap-2">
                  <ListTodo size={19} className="text-emerald-700" />
                  <span>٢. جدول المهام والبرامج ({activeTrip.tasks.length})</span>
                </h3>
                <p className="text-xs text-[#4a695c] mt-1 leading-relaxed">
                  من المهم عقد اجتماع بين فريق العمل قبل الرحلة بوقت كافٍ ليطرح كل مكلف فكرة برنامجه
                  وآلية تنفيذه، لتتلاقح الأفكار وتُضاف الملاحظات ويتأكد الفريق من جاهزية كل برنامج.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddTaskRow}
                className="px-3.5 py-2 rounded-xl bg-[#0b5d44] text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#084c37] cursor-pointer shrink-0 self-start"
              >
                <Plus size={14} />
                <span>إضافة مهمة / برنامج</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-white/85 bg-white/55">
              <table className="w-full min-w-[700px] text-right text-xs border-collapse">
                <thead>
                  <tr className="bg-[#0b5d44]/90 text-white font-display text-xs sm:text-sm">
                    <th className="py-3 px-3.5 w-[26%]">المهمة – البرنامج</th>
                    <th className="py-3 px-3.5 w-[22%]">المكلف – المكلفون</th>
                    <th className="py-3 px-3.5">الفكرة وآلية التنفيذ</th>
                    <th className="py-3 px-2 w-[48px] text-center">حذف</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0b261d]/10">
                  {activeTrip.tasks.map((task) => (
                    <tr key={task.id} className="bg-white/40 hover:bg-white/75 transition-colors">
                      <td className="p-2 align-top">
                        <input
                          type="text"
                          value={task.taskOrProgram}
                          onChange={(e) =>
                            handleUpdateTaskRow(task.id, { taskOrProgram: e.target.value })
                          }
                          placeholder="اسم المهمة أو البرنامج..."
                          className="w-full glass-input rounded-xl px-2.5 py-2 text-xs font-bold text-[#0b261d]"
                        />
                      </td>
                      <td className="p-2 align-top">
                        <input
                          type="text"
                          value={task.assignees}
                          onChange={(e) =>
                            handleUpdateTaskRow(task.id, { assignees: e.target.value })
                          }
                          placeholder="المشرف المكلف..."
                          className="w-full glass-input rounded-xl px-2.5 py-2 text-xs text-[#0b261d]"
                        />
                      </td>
                      <td className="p-2 align-top">
                        <textarea
                          rows={2}
                          value={task.ideaAndExecution}
                          onChange={(e) =>
                            handleUpdateTaskRow(task.id, { ideaAndExecution: e.target.value })
                          }
                          placeholder="شرح الفكرة وخطوات التنفيذ والأدوات اللازمة..."
                          className="w-full glass-input rounded-xl px-2.5 py-2 text-xs text-[#0b261d] resize-none"
                        />
                      </td>
                      <td className="p-2 text-center align-middle">
                        <button
                          type="button"
                          onClick={() => handleRemoveTaskRow(task.id)}
                          aria-label="حذف الصف"
                          className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-500/12 cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* SECTION 3: Interactive Drawn Trip Schedule Matrix (Page 2 Grid — Full Control) */}
          <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b glass-divider">
              <div>
                <h3 className="font-display font-extrabold text-lg sm:text-xl text-[#0b261d] flex items-center gap-2">
                  <CalendarRange size={19} className="text-emerald-700" />
                  <span>٣. جدول الرحلة الزمني ({scheduledCellsCount} برنامج مجدول)</span>
                </h3>
                <p className="text-xs sm:text-sm text-[#4a695c] mt-0.5">
                  انقر على أي خانة لإضافة أو تعديل برنامج مثل الجدول الأسبوعي المعتاد، مع تحكم كامل
                  بالأيام والأوقات.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowGridSettings((v) => !v)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    showGridSettings
                      ? 'bg-[#0b5d44] text-white'
                      : 'glass-control text-[#0b261d]'
                  }`}
                >
                  <Settings2 size={14} />
                  <span>التحكم بالأيام والأوقات</span>
                </button>
              </div>
            </div>

            {/* Days & Time Columns Management Drawer */}
            {showGridSettings && (
              <div className="rounded-2xl bg-white/70 border border-white/90 p-4 sm:p-5 space-y-5 text-xs">
                {/* Manage Days */}
                <div className="space-y-2.5">
                  <span className="font-display font-bold text-sm text-[#0b261d] block">
                    أيام الرحلة (الصفوف):
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {activeTrip.days.map((d) => (
                      <div
                        key={d.id}
                        className="flex items-center gap-1 rounded-xl bg-white border border-[#0b261d]/12 px-2 py-1"
                      >
                        <input
                          type="text"
                          value={d.label}
                          onChange={(e) => handleRenameDay(d.id, e.target.value)}
                          className="w-24 text-xs font-bold text-[#0b261d] focus:outline-none bg-transparent"
                        />
                        {activeTrip.days.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveDay(d.id)}
                            aria-label={`حذف ${d.label}`}
                            className="text-rose-700 hover:bg-rose-500/12 p-1 rounded-lg cursor-pointer"
                          >
                            <X size={13} />
                          </button>
                        )}
                      </div>
                    ))}
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={newDayLabel}
                        onChange={(e) => setNewDayLabel(e.target.value)}
                        placeholder="يوم جديد (مثال: الإثنين)"
                        className="glass-input rounded-xl px-2.5 py-1.5 text-xs w-36"
                      />
                      <button
                        type="button"
                        onClick={handleAddDay}
                        className="px-3 py-1.5 rounded-xl bg-[#0b5d44] text-white font-bold inline-flex items-center gap-1 cursor-pointer hover:bg-[#084c37]"
                      >
                        <Plus size={13} />
                        إضافة يوم
                      </button>
                    </div>
                  </div>
                </div>

                {/* Manage Time Columns */}
                <div className="pt-4 border-t glass-divider space-y-2.5">
                  <span className="font-display font-bold text-sm text-[#0b261d] block">
                    الفترات الزمنية (الأعمدة):
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    {activeTrip.timeSlots.map((ts) => (
                      <div
                        key={ts.id}
                        className="flex items-center justify-between gap-1.5 rounded-xl bg-white border border-[#0b261d]/12 px-2.5 py-1.5"
                      >
                        <div className="flex items-center gap-1" dir="ltr">
                          <input
                            type="text"
                            value={ts.from}
                            onChange={(e) => handleUpdateTimeSlot(ts.id, { from: e.target.value })}
                            className="w-12 text-center font-bold tabular-nums glass-input rounded-md px-1 py-0.5 text-[11px]"
                          />
                          <span className="text-[#4a695c]">–</span>
                          <input
                            type="text"
                            value={ts.to}
                            onChange={(e) => handleUpdateTimeSlot(ts.id, { to: e.target.value })}
                            className="w-12 text-center font-bold tabular-nums glass-input rounded-md px-1 py-0.5 text-[11px]"
                          />
                        </div>
                        {activeTrip.timeSlots.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveTimeSlot(ts.id)}
                            aria-label="حذف الفترة"
                            className="text-rose-700 hover:bg-rose-500/12 p-1 rounded-lg cursor-pointer"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleAddTimeSlot} className="flex flex-wrap items-center gap-2 pt-2">
                    <span className="font-bold text-emerald-800">إضافة عمود وقت جديد:</span>
                    <input
                      type="text"
                      dir="ltr"
                      value={newSlotFrom}
                      onChange={(e) => setNewSlotFrom(e.target.value)}
                      className="w-16 glass-input rounded-lg px-2 py-1 text-center font-bold tabular-nums"
                      required
                    />
                    <span>إلى</span>
                    <input
                      type="text"
                      dir="ltr"
                      value={newSlotTo}
                      onChange={(e) => setNewSlotTo(e.target.value)}
                      className="w-16 glass-input rounded-lg px-2 py-1 text-center font-bold tabular-nums"
                      required
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-xl bg-[#0b5d44] text-white font-bold inline-flex items-center gap-1 hover:bg-[#084c37] cursor-pointer"
                    >
                      <Plus size={13} />
                      إضافة وقت
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* Color Legend */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[#375549]">
              <span className="font-extrabold text-[#0b261d]">أنواع البرامج:</span>
              {(Object.keys(TRIP_SLOT_META) as TripSlotType[]).map((type) => (
                <span key={type} className="inline-flex items-center gap-1.5 font-bold">
                  <span className={`w-2.5 h-2.5 rounded-full ${TRIP_SLOT_META[type].dot}`} />
                  {TRIP_SLOT_META[type].label}
                </span>
              ))}
            </div>

            {/* The Drawn Interactive Day × Time Matrix (Matching PDF Page 2) */}
            <div className="overflow-x-auto rounded-2xl border border-white/85 bg-white/50 shadow-inner">
              <table className="w-full min-w-[920px] border-collapse text-center">
                <thead>
                  <tr className="bg-[#0b5d44]/92 text-white text-xs font-display">
                    <th className="py-3.5 px-3 border-l border-white/20 w-[108px] font-extrabold whitespace-nowrap">
                      اليوم / الوقت
                    </th>
                    {activeTrip.timeSlots.map((ts) => (
                      <th
                        key={ts.id}
                        className="py-3 px-2 border-l last:border-l-0 border-white/20 font-extrabold whitespace-nowrap tabular-nums"
                        dir="ltr"
                      >
                        {ts.from} – {ts.to}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0b261d]/10 text-xs">
                  {activeTrip.days.map((day) => (
                    <tr key={day.id}>
                      <td className="py-3 px-3 bg-[#0b5d44]/8 border-l border-[#0b261d]/10 font-display font-extrabold text-sm text-[#0b261d] whitespace-nowrap">
                        {day.label}
                      </td>
                      {activeTrip.timeSlots.map((ts) => {
                        const key = `${day.id}:${ts.id}`;
                        const entry = activeTrip.scheduleCells[key];
                        const meta = entry ? TRIP_SLOT_META[entry.type] : null;
                        return (
                          <td
                            key={ts.id}
                            className="p-1.5 border-l last:border-l-0 border-[#0b261d]/10 align-middle"
                          >
                            {entry && meta ? (
                              <button
                                type="button"
                                onClick={() =>
                                  openCellModal(day.id, day.label, ts.id, `${ts.from} – ${ts.to}`)
                                }
                                className={`w-full min-h-[72px] rounded-xl border p-2 flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${meta.bg} ${meta.text}`}
                              >
                                <span className="text-[10px] font-extrabold opacity-80">
                                  {meta.label}
                                </span>
                                <span className="font-bold text-[11px] leading-snug line-clamp-2">
                                  {entry.title}
                                </span>
                                {entry.assignee && (
                                  <span className="text-[10px] opacity-75 truncate max-w-full">
                                    {entry.assignee}
                                  </span>
                                )}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  openCellModal(day.id, day.label, ts.id, `${ts.from} – ${ts.to}`)
                                }
                                className="w-full min-h-[68px] rounded-xl border border-dashed border-[#0b261d]/16 text-[#5b7569] hover:bg-white/80 hover:border-emerald-600/45 hover:text-emerald-800 flex items-center justify-center text-[11px] font-bold transition-colors cursor-pointer"
                              >
                                + إضافة
                              </button>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Open-Time, Road & Transit Programs (Bottom of Page 2 in PDF) */}
            <div className="pt-4 border-t glass-divider space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-display font-bold text-base text-[#0b261d] flex items-center gap-1.5">
                    <Sparkles size={16} className="text-amber-600" />
                    <span>البرامج للأوقات المفتوحة والطريق والتنقلات</span>
                  </h4>
                  <p className="text-xs text-[#4a695c]">
                    أفكار ومسابقات خفيفة للطريق والباص والأوقات الحرة بين الفقرات
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddOpenProgram}
                  className="px-3 py-1.5 rounded-xl glass-control text-xs font-bold text-[#0b261d] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} />
                  <span>إضافة فقرة</span>
                </button>
              </div>

              <div className="space-y-2">
                {activeTrip.openTimePrograms.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-emerald-700/12 text-emerald-900 text-xs font-extrabold flex items-center justify-center shrink-0 tabular-nums">
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => handleUpdateOpenProgram(idx, e.target.value)}
                      placeholder="مثال: مسابقة ألغاز في الباص، ألعاب خفيفة وقت الاستراحة..."
                      className="flex-1 glass-input rounded-xl px-3.5 py-2 text-xs sm:text-sm text-[#0b261d]"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveOpenProgram(idx)}
                      aria-label="حذف الفقرة"
                      className="p-2 rounded-xl text-rose-700 hover:bg-rose-500/12 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 4: Trip Budget & Admin Suggested Usual Costs (موازنة الرحلة) */}
          <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
            <div className="pb-4 border-b glass-divider flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-display font-extrabold text-lg sm:text-xl text-[#0b261d] flex items-center gap-2">
                  <Wallet size={19} className="text-emerald-700" />
                  <span>٤. موازنة الرحلة والتكاليف التقديرية</span>
                </h3>
                <p className="text-xs sm:text-sm text-[#4a695c] mt-0.5">
                  اختر من اقتراحات التكاليف المعتادة المحددة من الإدارة أو أضف بنوداً خاصة برحلتك.
                </p>
              </div>

              <div className="rounded-2xl bg-[#0b5d44] text-white px-4 py-2.5 text-left shrink-0">
                <span className="text-[11px] text-emerald-100 block">إجمالي الموازنة التقديرية</span>
                <span className="font-display font-extrabold text-xl tabular-nums">
                  {budgetTotals.totalBudget.toLocaleString('ar-SA')} ر.س
                </span>
              </div>
            </div>

            {/* Admin-Defined Suggested Usual Costs Strip */}
            <div className="rounded-2xl bg-emerald-700/6 border border-emerald-700/18 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-emerald-950">
                  اقتراحات التكاليف المعتادة من الإدارة (انقر على أي بند لإضافته للموازنة):
                </span>
                <span className="text-[11px] text-emerald-800 font-bold tabular-nums">
                  {tripCostTemplates.length} بند مقترح
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {tripCostTemplates.map((tpl) => {
                  const alreadyAdded = activeTrip.budgetItems.some(
                    (b) => b.templateId === tpl.id
                  );
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleAddTemplateToBudget(tpl)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                        alreadyAdded
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-white/85 text-[#0b261d] border-emerald-700/20 hover:bg-white hover:border-emerald-700/45'
                      }`}
                    >
                      {alreadyAdded ? <Check size={13} /> : <Plus size={13} />}
                      <span>{tpl.label}</span>
                      <span
                        className={`text-[11px] tabular-nums ${
                          alreadyAdded ? 'text-emerald-100' : 'text-emerald-800'
                        }`}
                      >
                        ({tpl.suggestedUnitCost} ر.س/{tpl.unitLabel})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Budget Items Table */}
            {activeTrip.budgetItems.length > 0 ? (
              <div className="overflow-x-auto rounded-2xl border border-white/85 bg-white/60">
                <table className="w-full min-w-[780px] text-right text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#0b5d44]/10 text-[#0b261d] font-bold border-b border-[#0b261d]/10">
                      <th className="py-3 px-3">البند</th>
                      <th className="py-3 px-2.5 w-[135px]">الفئة</th>
                      <th className="py-3 px-2 w-[90px]">الوحدة</th>
                      <th className="py-3 px-2 w-[82px]">الكمية</th>
                      <th className="py-3 px-2 w-[108px]">تكلفة الوحدة</th>
                      <th className="py-3 px-3 w-[110px]">الإجمالي</th>
                      <th className="py-3 px-2.5">ملاحظة</th>
                      <th className="py-3 px-2 w-[44px] text-center">حذف</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0b261d]/8">
                    {activeTrip.budgetItems.map((item) => {
                      const rowTotal = item.quantity * item.unitCost;
                      return (
                        <tr key={item.id} className="hover:bg-white/75">
                          <td className="p-2">
                            <input
                              type="text"
                              value={item.title}
                              onChange={(e) =>
                                handleUpdateBudgetItem(item.id, { title: e.target.value })
                              }
                              className="w-full glass-input rounded-lg px-2.5 py-1.5 font-bold text-[#0b261d]"
                            />
                          </td>
                          <td className="p-2">
                            <select
                              value={item.category}
                              onChange={(e) =>
                                handleUpdateBudgetItem(item.id, {
                                  category: e.target.value as TripCostCategory,
                                })
                              }
                              className="w-full glass-input rounded-lg px-2 py-1.5 font-bold text-[#0b261d]"
                            >
                              {COST_CATEGORIES.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="p-2">
                            <input
                              type="text"
                              value={item.unitLabel}
                              onChange={(e) =>
                                handleUpdateBudgetItem(item.id, { unitLabel: e.target.value })
                              }
                              className="w-full glass-input rounded-lg px-2 py-1.5 text-[#0b261d]"
                            />
                          </td>
                          <td className="p-2">
                            <input
                              type="number"
                              min={1}
                              value={item.quantity}
                              onChange={(e) =>
                                handleUpdateBudgetItem(item.id, {
                                  quantity: Math.max(1, Number(e.target.value) || 1),
                                })
                              }
                              className="w-full glass-input rounded-lg px-2 py-1.5 text-center font-extrabold tabular-nums text-[#0b261d]"
                            />
                          </td>
                          <td className="p-2">
                            <input
                              type="number"
                              min={0}
                              value={item.unitCost}
                              onChange={(e) =>
                                handleUpdateBudgetItem(item.id, {
                                  unitCost: Math.max(0, Number(e.target.value) || 0),
                                })
                              }
                              className="w-full glass-input rounded-lg px-2 py-1.5 text-center font-extrabold tabular-nums text-[#0b261d]"
                            />
                          </td>
                          <td className="p-2.5 font-display font-extrabold text-sm text-emerald-900 tabular-nums whitespace-nowrap">
                            {rowTotal.toLocaleString('ar-SA')} ر.س
                          </td>
                          <td className="p-2">
                            <input
                              type="text"
                              value={item.notes ?? ''}
                              onChange={(e) =>
                                handleUpdateBudgetItem(item.id, { notes: e.target.value })
                              }
                              placeholder="تفصيل..."
                              className="w-full glass-input rounded-lg px-2 py-1.5 text-[#4a695c]"
                            />
                          </td>
                          <td className="p-2 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveBudgetItem(item.id)}
                              aria-label="حذف البند"
                              className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-500/12 cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-[#4a695c] text-center py-4 bg-white/45 rounded-2xl border border-dashed border-[#0b261d]/15">
                لم تُضف بنود موازنة بعد — انقر على أي بند مقترح أعلاه أو أضف بنداً مخصصاً أدناه.
              </p>
            )}

            {/* Add Custom Budget Row Form */}
            <form
              onSubmit={handleAddCustomBudgetItem}
              className="rounded-2xl bg-white/65 border border-white/90 p-3.5 space-y-2.5 text-xs"
            >
              <span className="font-bold text-[#375549] block">إضافة بند تكلفة مخصص:</span>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  required
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="اسم البند (مثال: تذاكر دخول فعالية)"
                  className="sm:col-span-4 glass-input rounded-xl px-3 py-2 text-xs text-[#0b261d]"
                />
                <select
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value as TripCostCategory)}
                  className="sm:col-span-2 glass-input rounded-xl px-2 py-2 text-xs font-bold text-[#0b261d]"
                >
                  {COST_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={customUnit}
                  onChange={(e) => setCustomUnit(e.target.value)}
                  placeholder="الوحدة"
                  className="sm:col-span-1 glass-input rounded-xl px-2 py-2 text-xs text-[#0b261d]"
                />
                <input
                  type="number"
                  min={1}
                  value={customQty}
                  onChange={(e) => setCustomQty(Math.max(1, Number(e.target.value) || 1))}
                  placeholder="الكمية"
                  className="sm:col-span-1 glass-input rounded-xl px-2 py-2 text-center font-bold tabular-nums text-[#0b261d]"
                />
                <input
                  type="number"
                  min={0}
                  value={customCost}
                  onChange={(e) => setCustomCost(Math.max(0, Number(e.target.value) || 0))}
                  placeholder="السعر"
                  className="sm:col-span-2 glass-input rounded-xl px-2 py-2 text-center font-bold tabular-nums text-[#0b261d]"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 rounded-xl bg-[#0b5d44] text-white font-bold py-2 px-3 hover:bg-[#084c37] cursor-pointer"
                >
                  + إضافة بند
                </button>
              </div>
              <input
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="ملاحظة اختيارية على البند..."
                className="w-full glass-input rounded-xl px-3 py-1.5 text-xs text-[#0b261d]"
              />
            </form>

            {/* Financial Summary & Independent Overnight Trip Fee Calculator */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs pt-1">
              <div className="rounded-2xl bg-white/70 border border-white/90 p-3.5">
                <span className="text-[#4a695c] font-bold block">إجمالي تكلفة الرحلة</span>
                <strong className="font-display text-xl text-[#0b261d] tabular-nums block mt-1">
                  {budgetTotals.totalBudget.toLocaleString('ar-SA')} ر.س
                </strong>
              </div>

              <div className="rounded-2xl bg-emerald-600/12 border border-emerald-700/25 p-3.5">
                <span className="text-emerald-950 font-bold block">
                  رسوم الطالب بعد الضريبة وتكوين ({Math.max(15, activeTrip.beneficiariesCount)} طالباً)
                </span>
                <strong className="font-display text-xl text-emerald-900 tabular-nums block mt-1">
                  {budgetTotals.selectedFeeOption.feePerStudent.toLocaleString('ar-SA')} ر.س
                </strong>
                <span className="text-[11px] text-emerald-800 block">
                  يغطي ١٥٪ ضريبة + ٢٠٪ تكوين من الباقي
                </span>
              </div>

              <div className="rounded-2xl bg-white/70 border border-white/90 p-3.5 space-y-1">
                <label
                  htmlFor="trip-student-contrib"
                  className="text-[#4a695c] font-bold block"
                >
                  الرسوم المعتمدة للطالب (ر.س)
                </label>
                <input
                  id="trip-student-contrib"
                  type="number"
                  min={0}
                  value={activeTrip.studentContribution}
                  onChange={(e) =>
                    updateTripPlan(activeTrip.id, {
                      studentContribution: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full glass-input rounded-xl px-2.5 py-1.5 text-sm font-extrabold tabular-nums text-[#0b261d]"
                />
              </div>

              <div className="rounded-2xl bg-sky-500/10 border border-sky-600/25 p-3.5">
                <span className="text-sky-950 font-bold block">ميزانية غراس</span>
                <strong className="font-display text-base text-sky-900 block mt-1">
                  مستقلة تماماً (٠ ر.س على غراس)
                </strong>
                <span className="text-[11px] text-sky-800 block mt-0.5">
                  رحلات المبيت لا تدخل بميزانية غراس
                </span>
              </div>
            </div>

            {/* Interactive Student Count Options Table (All students down to 15) */}
            {budgetTotals.totalBudget > 0 && (
              <div className="rounded-2xl bg-emerald-700/6 border border-emerald-700/20 p-4 space-y-3 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="font-display font-extrabold text-sm text-[#0b261d]">
                      حاسبة رسوم الطلاب للرحلة (من كل الطلاب {budgetTotals.maxFeeStudents} وحتى ١٥ طالباً)
                    </h4>
                    <p className="text-[11px] text-[#4a695c] mt-0.5">
                      يُخصم من إجمالي الرسوم ١٥٪ ضريبة القيمة المضافة ثم ٢٠٪ رسوم شركة تكوين من
                      الباقي. اضغط على أي خيار لاعتماد العدد والرسوم مباشرة.
                    </p>
                  </div>
                  <span className="text-[11px] font-extrabold text-emerald-900 bg-white/80 border border-emerald-700/20 px-2.5 py-1 rounded-lg tabular-nums shrink-0">
                    صافي مطلوب: {budgetTotals.totalBudget.toLocaleString('ar-SA')} ر.س
                  </span>
                </div>

                <div className="overflow-x-auto max-h-72 overflow-y-auto rounded-2xl border border-white/85 bg-white/75">
                  <table className="w-full min-w-[660px] text-right text-xs border-collapse">
                    <thead className="sticky top-0 bg-[#0b5d44] text-white font-bold">
                      <tr>
                        <th className="py-2.5 px-3">عدد الطلاب</th>
                        <th className="py-2.5 px-3">رسوم الطالب</th>
                        <th className="py-2.5 px-3">إجمالي المحصّل</th>
                        <th className="py-2.5 px-3">الضريبة (١٥٪)</th>
                        <th className="py-2.5 px-3">تكوين (٢٠٪ من الباقي)</th>
                        <th className="py-2.5 px-3">الصافي للرحلة</th>
                        <th className="py-2.5 px-3 text-center">اعتماد</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#0b261d]/8 tabular-nums">
                      {budgetTotals.feeOptions.map((opt) => {
                        const isSelected = activeTrip.beneficiariesCount === opt.studentCount;
                        return (
                          <tr
                            key={opt.studentCount}
                            className={`transition-colors ${
                              isSelected ? 'bg-emerald-600/14 font-bold' : 'hover:bg-white'
                            }`}
                          >
                            <td className="py-2.5 px-3 font-extrabold text-[#0b261d]">
                              {opt.studentCount} طالب
                              {opt.studentCount === budgetTotals.maxFeeStudents && (
                                <span className="mr-1.5 text-[10px] font-bold text-emerald-800">
                                  (الكل)
                                </span>
                              )}
                              {opt.studentCount === 15 && (
                                <span className="mr-1.5 text-[10px] font-bold text-amber-800">
                                  (الحد الأدنى)
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 font-display font-extrabold text-sm text-emerald-800">
                              {opt.feePerStudent.toLocaleString('ar-SA')} ر.س
                            </td>
                            <td className="py-2.5 px-3 text-[#28473b]">
                              {opt.grossCollected.toLocaleString('ar-SA')} ر.س
                            </td>
                            <td className="py-2.5 px-3 text-rose-700">
                              -{opt.vatDeduction.toLocaleString('ar-SA')} ر.س
                            </td>
                            <td className="py-2.5 px-3 text-rose-700">
                              -{opt.takweenDeduction.toLocaleString('ar-SA')} ر.س
                            </td>
                            <td className="py-2.5 px-3 font-bold text-emerald-900">
                              {opt.netAvailable.toLocaleString('ar-SA')} ر.س
                            </td>
                            <td className="py-2 px-3 text-center">
                              <button
                                type="button"
                                onClick={() =>
                                  updateTripPlan(activeTrip.id, {
                                    beneficiariesCount: opt.studentCount,
                                    studentContribution: opt.feePerStudent,
                                  })
                                }
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#0b5d44] text-white'
                                    : 'bg-emerald-700/12 text-emerald-900 hover:bg-emerald-700 hover:text-white'
                                }`}
                              >
                                {isSelected ? 'مختار ✓' : 'اختيار'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>

          {/* SECTION 5: Submit Trip Plan & Budget to Admin for Approval */}
          <section className="glass-emerald-focal rounded-3xl p-6 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-bold text-emerald-100">
                الخطوة الأخيرة · الاعتماد الإداري والمالي
              </p>
              <h3 className="font-display font-extrabold text-xl">
                رفع خطة وموازنة الرحلة للإدارة للاعتماد
              </h3>
              <p className="text-xs text-emerald-100/90 tabular-nums">
                {activeTrip.destination || 'رحلة بدون وجهة محددة بعد'} · {scheduledCellsCount} برنامج
                في الجدول · الموازنة: {budgetTotals.totalBudget.toLocaleString('ar-SA')} ر.س
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {activeTrip.status === 'approved' ? (
                <div className="px-4 py-2.5 rounded-2xl bg-white/20 border border-white/30 text-sm font-extrabold inline-flex items-center gap-2">
                  <CheckCircle2 size={18} />
                  <span>معتمدة من الإدارة ✓</span>
                </div>
              ) : null}

              <button
                type="button"
                onClick={() => submitTripForApproval(activeTrip.id)}
                className="min-h-[48px] px-6 py-3 rounded-2xl bg-white text-[#0b5d44] hover:bg-emerald-50 text-sm font-extrabold inline-flex items-center gap-2 shadow-md transition-colors cursor-pointer"
              >
                <Send size={16} />
                <span>
                  {activeTrip.status === 'pending'
                    ? 'تحديث الطلب المرفوع للإدارة'
                    : activeTrip.status === 'needs_revision'
                    ? 'إعادة الرفع للإدارة بعد التعديل'
                    : activeTrip.status === 'approved'
                    ? 'إعادة رفع التعديلات للإدارة'
                    : 'رفع خطة وموازنة الرحلة للإدارة'}
                </span>
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Modal: Add / Edit Program inside Trip Schedule Cell */}
      {editingCell && (
        <div
          className="fixed inset-0 z-50 bg-[#0b261d]/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEditingCell(null)}
        >
          <div
            className="glass-modal rounded-3xl max-w-lg w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-emerald-800 inline-flex items-center gap-1.5">
                  <Clock size={13} />
                  <span>
                    {editingCell.dayLabel} · <span dir="ltr">{editingCell.slotRange}</span>
                  </span>
                </p>
                <h3 className="font-display font-extrabold text-xl text-[#0b261d] mt-0.5">
                  تحديد برنامج في جدول الرحلة
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingCell(null)}
                aria-label="إغلاق"
                className="w-9 h-9 rounded-xl glass-control flex items-center justify-center cursor-pointer"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleSaveCell} className="space-y-4 text-xs">
              <div>
                <span className="font-bold text-[#375549] block mb-1.5">نوع البرنامج / الفترة</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(Object.keys(TRIP_SLOT_META) as TripSlotType[]).map((type) => {
                    const active = cellType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setCellType(type)}
                        className={`py-2 px-2 rounded-xl font-bold border transition-all cursor-pointer ${
                          active
                            ? 'bg-[#0b5d44] text-white border-[#0b5d44]'
                            : `${TRIP_SLOT_META[type].bg} ${TRIP_SLOT_META[type].text}`
                        }`}
                      >
                        {TRIP_SLOT_META[type].label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Quick-Pick from Group Curriculum or Competitions */}
              {(cellType === 'qimi' ||
                cellType === 'cultural_comp' ||
                cellType === 'sports_comp') && (
                <div>
                  <label className="font-bold text-[#375549] block mb-1">
                    اختيار سريع من الحقيبة أو المسابقات الجاهزة (اختياري)
                  </label>
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) setCellTitle(e.target.value);
                    }}
                    className="w-full glass-input rounded-xl px-3 py-2 text-xs font-bold text-[#0b261d]"
                  >
                    <option value="">— اختر لتعبئة العنوان تلقائياً —</option>
                    {cellType === 'qimi'
                      ? familyGoals.map((g) => (
                          <option key={g.id} value={g.title}>
                            {g.domain}: {g.title}
                          </option>
                        ))
                      : competitions
                          .filter((c) =>
                            cellType === 'cultural_comp'
                              ? c.type === 'cultural'
                              : c.type === 'sports'
                          )
                          .map((c) => (
                            <option key={c.id} value={c.title}>
                              {c.title}
                            </option>
                          ))}
                  </select>
                </div>
              )}

              <div>
                <label htmlFor="trip-cell-title" className="font-bold text-[#375549] block mb-1">
                  اسم البرنامج / الفقرة
                </label>
                <input
                  id="trip-cell-title"
                  type="text"
                  required
                  value={cellTitle}
                  onChange={(e) => setCellTitle(e.target.value)}
                  placeholder="مثال: سمرة القيم، دوري التحديات، صلاة الفجر والأذكار..."
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                />
              </div>

              <div>
                <label htmlFor="trip-cell-assignee" className="font-bold text-[#375549] block mb-1">
                  المكلف بالتنفيذ (اختياري)
                </label>
                <input
                  id="trip-cell-assignee"
                  type="text"
                  value={cellAssignee}
                  onChange={(e) => setCellAssignee(e.target.value)}
                  placeholder="اسم المشرف أو الفريق المكلف..."
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                />
              </div>

              <div>
                <label htmlFor="trip-cell-notes" className="font-bold text-[#375549] block mb-1">
                  ملاحظات سريعة (اختياري)
                </label>
                <textarea
                  id="trip-cell-notes"
                  rows={2}
                  value={cellNotes}
                  onChange={(e) => setCellNotes(e.target.value)}
                  placeholder="الأدوات المطلوبة أو مكان التنفيذ..."
                  className="w-full glass-input rounded-2xl p-3 text-sm text-[#0b261d] resize-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleClearCell}
                  className="px-3.5 py-2 rounded-xl bg-rose-500/12 text-rose-800 font-bold hover:bg-rose-500/20 cursor-pointer"
                >
                  تفريغ الخلية
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingCell(null)}
                    className="px-4 py-2 rounded-xl glass-control text-[#375549] font-bold cursor-pointer"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#0b5d44] text-white font-extrabold hover:bg-[#084c37] cursor-pointer"
                  >
                    حفظ في جدول الرحلة
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
