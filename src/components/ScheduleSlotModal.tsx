import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  Dumbbell,
  Lightbulb,
  MapPin,
  MoreHorizontal,
  Sparkles,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { GROUP_MAP, MAX_COMPETITIONS_PER_SLOT } from '../data/seedData';
import {
  GroupId,
  ProgramSlotType,
  ScheduleCellEntry,
  ScheduleFieldId,
  TimeSlotDef,
} from '../types/ghiras';

interface ScheduleSlotModalProps {
  open: boolean;
  weekNumber: number;
  groupId: GroupId;
  slot: TimeSlotDef | null;
  existingEntry?: ScheduleCellEntry;
  onClose: () => void;
}

const PROGRAM_OPTIONS: {
  id: ProgramSlotType;
  label: string;
  desc: string;
  icon: React.FC<{ size?: number; className?: string }>;
}[] = [
  {
    id: 'qimi',
    label: 'برنامج قيمي',
    desc: 'يسحب تلقائياً الهدف التربوي الموزّع للأسبوع وطريقة تقديمه',
    icon: Sparkles,
  },
  {
    id: 'cultural_comp',
    label: 'مسابقة ثقافية',
    desc: 'يظهر تلقائياً اسم المسابقة الجاهزة من اللجنة الثقافية',
    icon: BookOpen,
  },
  {
    id: 'sports_comp',
    label: 'مسابقة رياضية',
    desc: 'مسابقة رياضية من اللجنة مع حجز ملعب ١ أو ٢',
    icon: Trophy,
  },
  {
    id: 'sports',
    label: 'برنامج رياضي',
    desc: 'نشاط رياضي أو حركي مع حجز ملعب ١ أو ٢',
    icon: Dumbbell,
  },
  {
    id: 'skills',
    label: 'برنامج مهاري',
    desc: 'ورشة مهارية، إلقاء، قيادة، أو عمل جماعي',
    icon: Lightbulb,
  },
  {
    id: 'other',
    label: 'غير ذلك',
    desc: 'فقرة مخصصة (مثل: ماذا تعلمنا، حفظ، ضيافة)',
    icon: MoreHorizontal,
  },
];

export const ScheduleSlotModal: React.FC<ScheduleSlotModalProps> = ({
  open,
  weekNumber,
  groupId,
  slot,
  existingEntry,
  onClose,
}) => {
  const {
    curriculumPlans,
    getAgreedWeekGoals,
    getReadyCompetitionsForGroupWeek,
    getFieldOccupant,
    getQimiConflict,
    getCompetitionsInSlot,
    setScheduleCell,
  } = useGhiras();

  const [selectedType, setSelectedType] = useState<ProgramSlotType>('qimi');
  const [customTitle, setCustomTitle] = useState('');
  const [selectedCompId, setSelectedCompId] = useState('');
  const [selectedGoalId, setSelectedGoalId] = useState('');
  const [selectedField, setSelectedField] = useState<ScheduleFieldId | ''>('');

  const weekGoals = getAgreedWeekGoals(groupId, weekNumber);
  const planStatus = curriculumPlans[groupId]?.status;
  const readyCultural = getReadyCompetitionsForGroupWeek(groupId, weekNumber, 'cultural');
  const readySports = getReadyCompetitionsForGroupWeek(groupId, weekNumber, 'sports');

  const slotId = slot?.id ?? '';
  const field1Occupant = slot ? getFieldOccupant(weekNumber, slotId, 'field1', groupId) : null;
  const field2Occupant = slot ? getFieldOccupant(weekNumber, slotId, 'field2', groupId) : null;
  const bothFieldsOccupied = Boolean(field1Occupant && field2Occupant);

  const qimiConflictGroup = slot ? getQimiConflict(weekNumber, slotId, groupId) : null;
  const compHolders = slot ? getCompetitionsInSlot(weekNumber, slotId, groupId) : [];
  const compLimitReached = compHolders.length >= MAX_COMPETITIONS_PER_SLOT;

  useEffect(() => {
    if (!open || !slot) return;
    if (existingEntry) {
      setSelectedType(existingEntry.type);
      setCustomTitle(existingEntry.title);
      setSelectedCompId(existingEntry.competitionId ?? '');
      setSelectedGoalId(existingEntry.valueId ?? '');
      setSelectedField(existingEntry.fieldId ?? '');
    } else {
      const initialType: ProgramSlotType = qimiConflictGroup ? 'skills' : 'qimi';
      setSelectedType(initialType);
      if (initialType === 'qimi' && weekGoals[0]) {
        setSelectedGoalId(weekGoals[0].id);
        setCustomTitle(weekGoals[0].programName || weekGoals[0].title);
      } else {
        setSelectedGoalId('');
        setCustomTitle('');
      }
      setSelectedCompId('');
      setSelectedField(!field1Occupant ? 'field1' : !field2Occupant ? 'field2' : '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, existingEntry, slot]);

  useEffect(() => {
    if (!open) return;
    if (selectedType === 'qimi') {
      const firstGoal = weekGoals[0];
      if (firstGoal && !weekGoals.some((g) => g.id === selectedGoalId)) {
        setSelectedGoalId(firstGoal.id);
        if (!existingEntry || existingEntry.type !== 'qimi') {
          setCustomTitle(firstGoal.programName || firstGoal.title);
        }
      }
    } else if (selectedType === 'cultural_comp') {
      const first = readyCultural[0];
      if (first && !readyCultural.some((c) => c.id === selectedCompId)) {
        setSelectedCompId(first.id);
        if (!existingEntry || existingEntry.type !== 'cultural_comp') {
          setCustomTitle(first.title);
        }
      }
    } else if (selectedType === 'sports_comp') {
      const first = readySports[0];
      if (first && !readySports.some((c) => c.id === selectedCompId)) {
        setSelectedCompId(first.id);
        if (!existingEntry || existingEntry.type !== 'sports_comp') {
          setCustomTitle(first.title);
        }
      }
    }
  }, [
    open,
    selectedType,
    weekGoals,
    selectedGoalId,
    readyCultural,
    readySports,
    selectedCompId,
    existingEntry,
  ]);

  useEffect(() => {
    if (!open) return;
    if (selectedType === 'sports' || selectedType === 'sports_comp') {
      if (
        (selectedField === 'field1' && field1Occupant) ||
        (selectedField === 'field2' && field2Occupant) ||
        !selectedField
      ) {
        if (!field1Occupant) setSelectedField('field1');
        else if (!field2Occupant) setSelectedField('field2');
        else setSelectedField('');
      }
    }
  }, [open, selectedType, selectedField, field1Occupant, field2Occupant]);

  if (!open || !slot) return null;

  const group = GROUP_MAP[groupId];
  const needsField = selectedType === 'sports' || selectedType === 'sports_comp';
  const isCompetition = selectedType === 'cultural_comp' || selectedType === 'sports_comp';

  const blockingError: string | null =
    selectedType === 'qimi' && qimiConflictGroup
      ? `لا يمكن اختيار "قيمي" في هذا الوقت لأنه محجوز لمجموعة ${GROUP_MAP[qimiConflictGroup].name} (يمنع تزامن القيمي بين قبس ومجد).`
      : isCompetition && compLimitReached
      ? `اكتمل الحد الأقصى للمسابقات في هذه الفترة (${MAX_COMPETITIONS_PER_SLOT}/${MAX_COMPETITIONS_PER_SLOT} مجموعات).`
      : needsField && bothFieldsOccupied
      ? `كلا الملعبين محجوزان في هذا الوقت (ملعب ١: ${GROUP_MAP[field1Occupant!].name}، ملعب ٢: ${GROUP_MAP[field2Occupant!].name}).`
      : needsField && !selectedField
      ? 'يرجى اختيار ملعب ١ أو ملعب ٢ قبل الحفظ.'
      : null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (blockingError) return;

    let saved = false;

    if (selectedType === 'qimi') {
      const chosenGoal = weekGoals.find((g) => g.id === selectedGoalId) ?? weekGoals[0];
      const defaultTitle =
        chosenGoal?.programName ||
        chosenGoal?.title ||
        'برنامج قيمي (لم يُوزّع هدف لهذا الأسبوع بعد)';
      saved = setScheduleCell(weekNumber, groupId, slot.id, {
        type: 'qimi',
        title: customTitle.trim() || defaultTitle,
        valueId: chosenGoal?.id,
        customNote: chosenGoal?.deliveryMethod || undefined,
      });
    } else if (selectedType === 'cultural_comp') {
      const chosen = readyCultural.find((c) => c.id === selectedCompId) ?? readyCultural[0];
      saved = setScheduleCell(weekNumber, groupId, slot.id, {
        type: 'cultural_comp',
        title: customTitle.trim() || chosen?.title || 'مسابقة ثقافية عامة',
        competitionId: chosen?.id,
      });
    } else if (selectedType === 'sports_comp') {
      const chosen = readySports.find((c) => c.id === selectedCompId) ?? readySports[0];
      saved = setScheduleCell(weekNumber, groupId, slot.id, {
        type: 'sports_comp',
        title: customTitle.trim() || chosen?.title || 'مسابقة رياضية عامة',
        competitionId: chosen?.id,
        fieldId: selectedField as ScheduleFieldId,
      });
    } else {
      const fallbackLabel =
        selectedType === 'sports'
          ? 'برنامج رياضي'
          : selectedType === 'skills'
          ? 'برنامج مهاري'
          : 'فقرة خاصة';

      saved = setScheduleCell(weekNumber, groupId, slot.id, {
        type: selectedType,
        title: customTitle.trim() || fallbackLabel,
        fieldId: selectedType === 'sports' ? (selectedField as ScheduleFieldId) : undefined,
      });
    }

    if (saved) {
      onClose();
    }
  };

  const handleClear = () => {
    setScheduleCell(weekNumber, groupId, slot.id, null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0b261d]/35 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="glass-modal rounded-3xl max-w-xl w-full p-6 sm:p-7 space-y-5 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b glass-divider">
          <div>
            <p className="text-xs font-bold text-emerald-800 tabular-nums">
              مجموعة {group.name} · الأسبوع {weekNumber} · من {slot.from} إلى {slot.to}
            </p>
            <h3 className="font-display font-extrabold text-xl text-[#0b261d] mt-0.5">
              تحديد برنامج الفترة الزمنية
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-9 h-9 rounded-xl glass-control flex items-center justify-center cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Live Slot Availability Strip */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
          <span
            className={`px-2.5 py-1 rounded-lg border tabular-nums ${
              field1Occupant
                ? 'bg-rose-500/10 text-rose-800 border-rose-500/25'
                : 'bg-emerald-600/10 text-emerald-800 border-emerald-600/20'
            }`}
          >
            ملعب ١: {field1Occupant ? `محجوز (${GROUP_MAP[field1Occupant].name})` : 'متاح'}
          </span>
          <span
            className={`px-2.5 py-1 rounded-lg border tabular-nums ${
              field2Occupant
                ? 'bg-rose-500/10 text-rose-800 border-rose-500/25'
                : 'bg-emerald-600/10 text-emerald-800 border-emerald-600/20'
            }`}
          >
            ملعب ٢: {field2Occupant ? `محجوز (${GROUP_MAP[field2Occupant].name})` : 'متاح'}
          </span>
          <span
            className={`px-2.5 py-1 rounded-lg border tabular-nums ${
              compLimitReached
                ? 'bg-rose-500/10 text-rose-800 border-rose-500/25'
                : 'bg-sky-600/10 text-sky-900 border-sky-600/20'
            }`}
          >
            المسابقات: {compHolders.length} / {MAX_COMPETITIONS_PER_SLOT}
          </span>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          {/* Program Type Selection Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {PROGRAM_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = selectedType === opt.id;

              const disabledReason =
                opt.id === 'qimi' && qimiConflictGroup
                  ? `محجوز لـ ${GROUP_MAP[qimiConflictGroup].name}`
                  : (opt.id === 'cultural_comp' || opt.id === 'sports_comp') && compLimitReached
                  ? 'اكتمل الحد (٥/٥)'
                  : (opt.id === 'sports' || opt.id === 'sports_comp') && bothFieldsOccupied
                  ? 'الملاعب ممتلئة'
                  : null;

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedType(opt.id)}
                  className={`p-3.5 rounded-2xl text-right border transition-all flex items-start gap-3 cursor-pointer ${
                    active
                      ? 'bg-[#0b5d44] text-white border-emerald-700 shadow-sm'
                      : disabledReason
                      ? 'bg-rose-50/70 text-[#4a695c] border-rose-300/60 opacity-85'
                      : 'bg-white/65 text-[#0b261d] border-white/85 hover:bg-white'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      active ? 'bg-white/15 text-amber-200' : 'bg-emerald-700/10 text-emerald-800'
                    }`}
                  >
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-bold text-sm">{opt.label}</span>
                      {disabledReason && (
                        <span
                          className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${
                            active ? 'bg-rose-500/80 text-white' : 'bg-rose-500/15 text-rose-800'
                          }`}
                        >
                          {disabledReason}
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-[11px] leading-snug block mt-0.5 ${
                        active ? 'text-emerald-100/90' : 'text-[#4a695c]'
                      }`}
                    >
                      {opt.desc}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Blocking Conflict Warning */}
          {blockingError && (
            <div className="rounded-2xl bg-rose-500/12 border border-rose-500/35 p-3.5 flex items-start gap-2.5 text-xs font-bold text-rose-900">
              <AlertTriangle size={16} className="shrink-0 mt-0.5 text-rose-700" />
              <span className="leading-relaxed">{blockingError}</span>
            </div>
          )}

          {/* Sports Field Picker (ملعب 1 أو ملعب 2) */}
          {needsField && (
            <div className="rounded-2xl bg-emerald-600/8 border border-emerald-700/20 p-4 space-y-2.5">
              <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                <MapPin size={14} className="text-emerald-700" />
                اختيار الملعب (يوجد ملعبان فقط — يُمنع التزامن في نفس الوقت)
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {(
                  [
                    { id: 'field1', label: 'ملعب ١', occupant: field1Occupant },
                    { id: 'field2', label: 'ملعب ٢', occupant: field2Occupant },
                  ] as const
                ).map((f) => {
                  const occupied = Boolean(f.occupant);
                  const active = selectedField === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      disabled={occupied}
                      onClick={() => setSelectedField(f.id)}
                      className={`p-3 rounded-xl border text-right transition-all flex items-center justify-between gap-2 ${
                        occupied
                          ? 'bg-rose-500/10 border-rose-400/35 text-rose-900/75 cursor-not-allowed'
                          : active
                          ? 'bg-[#0b5d44] text-white border-emerald-800 shadow-xs cursor-pointer'
                          : 'bg-white/80 text-[#0b261d] border-white hover:bg-white cursor-pointer'
                      }`}
                    >
                      <div>
                        <span className="font-bold text-sm block">{f.label}</span>
                        <span
                          className={`text-[11px] block mt-0.5 ${
                            occupied
                              ? 'text-rose-800 font-bold'
                              : active
                              ? 'text-emerald-100'
                              : 'text-emerald-700 font-bold'
                          }`}
                        >
                          {occupied ? `محجوز لـ ${GROUP_MAP[f.occupant!].name}` : 'متاح للحجز'}
                        </span>
                      </div>
                      {active && !occupied && <Check size={16} className="shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Dynamic Auto-Populated Preview Based on Selection */}
          {selectedType === 'qimi' && !qimiConflictGroup && (
            <div className="rounded-2xl bg-amber-500/12 border border-amber-600/25 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-amber-900">
                <span>الأهداف التربوية الموزّعة للأسبوع {weekNumber} (من الحقيبة الرسمية)</span>
                <span>
                  {planStatus === 'approved'
                    ? 'معتمدة من الإدارة ✓'
                    : planStatus === 'pending'
                    ? 'بانتظار الاعتماد'
                    : 'مسودة'}
                </span>
              </div>

              {weekGoals.length > 0 ? (
                <div className="space-y-2">
                  {weekGoals.map((goal) => {
                    const isSelected = (selectedGoalId || weekGoals[0]?.id) === goal.id;
                    return (
                      <button
                        key={goal.id}
                        type="button"
                        onClick={() => {
                          setSelectedGoalId(goal.id);
                          setCustomTitle(goal.programName || goal.title);
                        }}
                        className={`w-full text-right p-3 rounded-xl border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-amber-600 text-white border-amber-700'
                            : 'bg-white/80 text-[#0b261d] border-white hover:bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-0.5">
                            <span
                              className={`text-[11px] font-bold block ${
                                isSelected ? 'text-amber-100' : 'text-amber-800'
                              }`}
                            >
                              المجال {goal.domain} · {goal.standard}
                            </span>
                            {goal.programName && (
                              <span className="font-display font-extrabold text-sm sm:text-base block">
                                {goal.programName}
                              </span>
                            )}
                            <span
                              className={
                                goal.programName
                                  ? `text-xs block ${
                                      isSelected ? 'text-amber-50' : 'text-[#375549]'
                                    }`
                                  : 'font-display font-extrabold text-sm sm:text-base block'
                              }
                            >
                              {goal.title}
                            </span>
                            <div
                              className={`text-[11px] pt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 ${
                                isSelected ? 'text-amber-50' : 'text-[#4a695c]'
                              }`}
                            >
                              <span>
                                طريقة التقديم: <strong>{goal.deliveryMethod || 'غير محددة'}</strong>
                              </span>
                              {goal.notes && <span>ملاحظة: {goal.notes}</span>}
                            </div>
                          </div>
                          {isSelected && <Check size={16} className="shrink-0 mt-1" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-[#4a695c]">
                  لم يتم تعيين هدف تربوي للأسبوع {weekNumber} بعد من تبويب «توزيع الحقيبة التربوية».
                </p>
              )}
            </div>
          )}

          {selectedType === 'cultural_comp' && !compLimitReached && (
            <div className="rounded-2xl bg-sky-500/12 border border-sky-600/25 p-4 space-y-2.5">
              <span className="block text-xs font-bold text-sky-900">
                المسابقات الثقافية الجاهزة من لجنة البرامج والمسابقات
              </span>
              {readyCultural.length > 0 ? (
                <div className="space-y-2">
                  {readyCultural.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setSelectedCompId(c.id);
                        setCustomTitle(c.title);
                      }}
                      className={`w-full text-right p-3 rounded-xl border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        selectedCompId === c.id
                          ? 'bg-sky-700 text-white border-sky-800'
                          : 'bg-white/80 text-[#0b261d] border-white hover:bg-white'
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <span className="font-bold text-sm block">{c.title}</span>
                        {c.description && (
                          <span
                            className={`text-[11px] block leading-snug ${
                              selectedCompId === c.id ? 'text-sky-50' : 'text-[#375549]'
                            }`}
                          >
                            {c.description}
                          </span>
                        )}
                        <span
                          className={`text-[11px] flex flex-wrap items-center gap-x-2 ${
                            selectedCompId === c.id ? 'text-sky-100' : 'text-[#4a695c]'
                          }`}
                        >
                          <span>الأسبوع {c.weekNumber} · +{c.pointsReward} نقطة</span>
                          {c.embeddedValue && <span>· القيمة: {c.embeddedValue}</span>}
                          {c.executorName && <span>· المنفّذ: {c.executorName}</span>}
                        </span>
                      </div>
                      {selectedCompId === c.id && <Check size={16} className="shrink-0" />}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#4a695c]">
                  لم تضف اللجنة مسابقة ثقافية بعد؛ يمكنك كتابة عنوان المسابقة يدوياً بالأسفل.
                </p>
              )}
            </div>
          )}

          {selectedType === 'sports_comp' && !compLimitReached && (
            <div className="rounded-2xl bg-emerald-500/12 border border-emerald-600/25 p-4 space-y-2.5">
              <span className="block text-xs font-bold text-emerald-900">
                المسابقات الرياضية الجاهزة من لجنة البرامج والمسابقات
              </span>
              {readySports.length > 0 ? (
                <div className="space-y-2">
                  {readySports.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setSelectedCompId(c.id);
                        setCustomTitle(c.title);
                      }}
                      className={`w-full text-right p-3 rounded-xl border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        selectedCompId === c.id
                          ? 'bg-emerald-700 text-white border-emerald-800'
                          : 'bg-white/80 text-[#0b261d] border-white hover:bg-white'
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <span className="font-bold text-sm block">{c.title}</span>
                        {c.description && (
                          <span
                            className={`text-[11px] block leading-snug ${
                              selectedCompId === c.id ? 'text-emerald-50' : 'text-[#375549]'
                            }`}
                          >
                            {c.description}
                          </span>
                        )}
                        <span
                          className={`text-[11px] flex flex-wrap items-center gap-x-2 ${
                            selectedCompId === c.id ? 'text-emerald-100' : 'text-[#4a695c]'
                          }`}
                        >
                          <span>الأسبوع {c.weekNumber} · +{c.pointsReward} نقطة</span>
                          {c.embeddedValue && <span>· القيمة: {c.embeddedValue}</span>}
                          {c.executorName && <span>· المنفّذ: {c.executorName}</span>}
                        </span>
                      </div>
                      {selectedCompId === c.id && <Check size={16} className="shrink-0" />}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#4a695c]">
                  لم تضف اللجنة مسابقة رياضية بعد؛ يمكنك كتابة عنوان المسابقة يدوياً بالأسفل.
                </p>
              )}
            </div>
          )}

          {/* Editable Program Title for ALL types (auto-populated for qimi/competitions, freely overridable manually) */}
          <div className="space-y-1.5">
            <label htmlFor="slot-custom-title" className="block text-xs font-bold text-[#375549]">
              {selectedType === 'qimi'
                ? 'اسم البرنامج القيمي في الجدول (معبّأ تلقائياً ويمكن تعديله يدوياً)'
                : selectedType === 'cultural_comp' || selectedType === 'sports_comp'
                ? 'اسم المسابقة في الجدول (معبّأ تلقائياً ويمكن تعديله يدوياً)'
                : 'عنوان البرنامج أو النشاط'}
            </label>
            <input
              id="slot-custom-title"
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder={
                selectedType === 'qimi'
                  ? 'يمكنك كتابة اسم مخصص للبرنامج القيمي...'
                  : selectedType === 'cultural_comp'
                  ? 'يمكنك تعديل اسم المسابقة الثقافية...'
                  : selectedType === 'sports_comp'
                  ? 'يمكنك تعديل اسم المسابقة الرياضية...'
                  : selectedType === 'sports'
                  ? 'مثال: دوري كرة قدم / ألعاب تلي ماتش'
                  : selectedType === 'skills'
                  ? 'مثال: مهارة الإلقاء / ورشة العمل الجماعي'
                  : 'مثال: ماذا تعلمنا وتكريم النقاط'
              }
              className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#0b261d]"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 border-t glass-divider">
            {existingEntry ? (
              <button
                type="button"
                onClick={handleClear}
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-rose-500/12 text-rose-800 text-xs font-bold flex items-center gap-1.5 hover:bg-rose-500/20 cursor-pointer"
              >
                <Trash2 size={15} />
                <span>تفريغ الفترة</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-4 py-2 rounded-xl glass-control text-sm font-bold text-[#375549] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={Boolean(blockingError)}
                className={`min-h-[42px] px-5 py-2 rounded-xl text-sm font-bold transition-colors ${
                  blockingError
                    ? 'bg-emerald-900/25 text-white/80 cursor-not-allowed'
                    : 'bg-[#0b5d44] text-white hover:bg-[#084c37] cursor-pointer'
                }`}
              >
                حفظ في الجدول
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
