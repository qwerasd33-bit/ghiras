import React, { useState } from 'react';
import {
  CalendarRange,
  Clock,
  Lock,
  Plus,
  Settings2,
  Star,
  Trash2,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { GROUPS } from '../data/seedData';
import {
  EvaluatorRole,
  GroupId,
  ProgramSlotType,
  ScheduleCellEntry,
  TimeSlotDef,
} from '../types/ghiras';
import { ProgramEvaluationModal } from './ProgramEvaluationModal';
import { ScheduleSlotModal } from './ScheduleSlotModal';

interface MasterScheduleMatrixProps {
  editable?: boolean;
  allowTimeConfig?: boolean;
  evaluatorRole?: EvaluatorRole;
}

const CELL_STYLES: Record<
  ProgramSlotType,
  { bg: string; text: string; typeLabel: string }
> = {
  qimi: {
    bg: 'bg-amber-400/28 border-amber-500/45 hover:bg-amber-400/40',
    text: 'text-amber-950',
    typeLabel: 'قيمي',
  },
  sports: {
    bg: 'bg-emerald-500/25 border-emerald-600/40 hover:bg-emerald-500/38',
    text: 'text-emerald-950',
    typeLabel: 'رياضي',
  },
  sports_comp: {
    bg: 'bg-lime-500/28 border-lime-600/45 hover:bg-lime-500/40',
    text: 'text-lime-950',
    typeLabel: 'مسابقة رياضية',
  },
  cultural_comp: {
    bg: 'bg-sky-400/26 border-sky-500/45 hover:bg-sky-400/38',
    text: 'text-sky-950',
    typeLabel: 'مسابقة ثقافية',
  },
  skills: {
    bg: 'bg-violet-400/24 border-violet-500/40 hover:bg-violet-400/36',
    text: 'text-violet-950',
    typeLabel: 'مهاري',
  },
  other: {
    bg: 'bg-white/75 border-emerald-900/15 hover:bg-white',
    text: 'text-[#0b261d]',
    typeLabel: 'برنامج',
  },
};

export const MasterScheduleMatrix: React.FC<MasterScheduleMatrixProps> = ({
  editable = false,
  allowTimeConfig = false,
  evaluatorRole,
}) => {
  const {
    semesterWeeks,
    activeWeek,
    setActiveWeek,
    timeSlots,
    updateTimeSlot,
    addTimeSlot,
    removeTimeSlot,
    applySchedulePreset,
    scheduleGrid,
    programEvaluations,
  } = useGhiras();

  const [showTimeConfig, setShowTimeConfig] = useState(false);
  const [modalTarget, setModalTarget] = useState<{
    groupId: GroupId;
    slot: TimeSlotDef;
  } | null>(null);
  const [evalTarget, setEvalTarget] = useState<{
    groupId: GroupId;
    slot: TimeSlotDef;
    entry: ScheduleCellEntry;
  } | null>(null);

  const canEvaluateCell = (entry: ScheduleCellEntry): boolean => {
    if (!evaluatorRole) return false;
    if (evaluatorRole === 'admin') return true;
    if (evaluatorRole === 'committee') {
      return (
        entry.type === 'cultural_comp' ||
        entry.type === 'sports_comp' ||
        entry.type === 'sports'
      );
    }
    return false;
  };

  // Add new custom slot inputs
  const [newFrom, setNewFrom] = useState('06:30');
  const [newTo, setNewTo] = useState('07:00');
  const [newIsFixed, setNewIsFixed] = useState(false);
  const [newFixedLabel, setNewFixedLabel] = useState('');

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    addTimeSlot({
      from: newFrom,
      to: newTo,
      isFixed: newIsFixed,
      fixedLabel: newIsFixed ? newFixedLabel.trim() || 'فترة ثابتة' : undefined,
      fixedKind: newIsFixed ? 'prayer' : undefined,
    });
    setNewFixedLabel('');
  };

  return (
    <div className="space-y-5">
      {/* Top Week Switcher & Time Settings Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="text-xs font-bold text-[#375549] inline-flex items-center gap-1.5 whitespace-nowrap ml-1">
            <CalendarRange size={15} className="text-emerald-700" />
            اللقاء:
          </span>
          {Array.from({ length: semesterWeeks }, (_, i) => i + 1).map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setActiveWeek(w)}
              className={`min-w-[40px] h-9 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                activeWeek === w
                  ? 'bg-[#0b5d44] text-white shadow-sm'
                  : 'bg-white/55 text-[#28473b] border border-white/80 hover:bg-white'
              }`}
            >
              الأسبوع {w}
            </button>
          ))}
        </div>

        {allowTimeConfig && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => applySchedulePreset('default_2_to_7')}
              className="glass-control px-3 py-2 rounded-xl text-xs font-bold text-[#0b261d] cursor-pointer whitespace-nowrap"
            >
              توقيت ٢:٠٠ – ٧:٠٠
            </button>
            <button
              type="button"
              onClick={() => applySchedulePreset('attached_image')}
              className="glass-control px-3 py-2 rounded-xl text-xs font-bold text-[#0b261d] cursor-pointer whitespace-nowrap"
            >
              توقيت الجدول المرفق (١:٤٥ – ٧:٠٠)
            </button>
            <button
              type="button"
              onClick={() => setShowTimeConfig((v) => !v)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                showTimeConfig
                  ? 'bg-[#0b5d44] text-white'
                  : 'glass-control text-[#0b261d]'
              }`}
            >
              <Settings2 size={14} />
              <span>تعديل أوقات الفترات الثابتة</span>
            </button>
          </div>
        )}
      </div>

      {/* Admin Time Slots Configuration Panel */}
      {allowTimeConfig && showTimeConfig && (
        <div className="rounded-2xl bg-white/60 border border-white/85 p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-display font-bold text-base text-[#0b261d] flex items-center gap-2">
              <Clock size={16} className="text-emerald-700" />
              إعدادات الفترات الزمنية وأوقات الصلاة والغداء
            </h4>
            <span className="text-xs text-[#4a695c]">
              أي تعديل هنا ينعكس مباشرة على جدول المشرفين والجدول العام
            </span>
          </div>

          <div className="divide-y divide-[#0b261d]/8">
            {timeSlots.map((slot) => (
              <div
                key={slot.id}
                className="py-2.5 flex flex-wrap items-center gap-2.5 text-xs"
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-[#4a695c] font-bold">من</span>
                  <input
                    type="text"
                    value={slot.from}
                    onChange={(e) => updateTimeSlot(slot.id, { from: e.target.value })}
                    dir="ltr"
                    className="w-16 glass-input rounded-lg px-2 py-1 text-center font-bold tabular-nums"
                  />
                  <span className="text-[#4a695c] font-bold">إلى</span>
                  <input
                    type="text"
                    value={slot.to}
                    onChange={(e) => updateTimeSlot(slot.id, { to: e.target.value })}
                    dir="ltr"
                    className="w-16 glass-input rounded-lg px-2 py-1 text-center font-bold tabular-nums"
                  />
                </div>

                <label className="inline-flex items-center gap-1.5 font-bold text-[#0b261d] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={slot.isFixed}
                    onChange={(e) =>
                      updateTimeSlot(slot.id, {
                        isFixed: e.target.checked,
                        fixedLabel: e.target.checked ? slot.fixedLabel || 'فترة ثابتة' : undefined,
                      })
                    }
                    className="accent-emerald-700 w-4 h-4"
                  />
                  فترة ثابتة
                </label>

                {slot.isFixed ? (
                  <input
                    type="text"
                    value={slot.fixedLabel ?? ''}
                    onChange={(e) => updateTimeSlot(slot.id, { fixedLabel: e.target.value })}
                    placeholder="مسمى الفترة الثابتة (مثل: صلاة العصر والغداء)"
                    className="flex-1 min-w-[180px] glass-input rounded-lg px-3 py-1 font-bold text-[#0b261d]"
                  />
                ) : (
                  <span className="flex-1 text-[#4a695c]">
                    فترة برنامج مرنة (يختار المشرف: قيمي، رياضي، مسابقة...)
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => removeTimeSlot(slot.id)}
                  aria-label="حذف الفترة"
                  className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-500/10 cursor-pointer"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          {/* Add New Time Slot Row */}
          <form onSubmit={handleAddSlot} className="pt-3 border-t glass-divider flex flex-wrap items-center gap-2.5 text-xs">
            <span className="font-bold text-emerald-800">إضافة فترة جديدة:</span>
            <input
              type="text"
              value={newFrom}
              onChange={(e) => setNewFrom(e.target.value)}
              dir="ltr"
              className="w-16 glass-input rounded-lg px-2 py-1.5 text-center font-bold tabular-nums"
              required
            />
            <span>إلى</span>
            <input
              type="text"
              value={newTo}
              onChange={(e) => setNewTo(e.target.value)}
              dir="ltr"
              className="w-16 glass-input rounded-lg px-2 py-1.5 text-center font-bold tabular-nums"
              required
            />
            <label className="inline-flex items-center gap-1.5 font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={newIsFixed}
                onChange={(e) => setNewIsFixed(e.target.checked)}
                className="accent-emerald-700 w-4 h-4"
              />
              ثابتة
            </label>
            {newIsFixed && (
              <input
                type="text"
                value={newFixedLabel}
                onChange={(e) => setNewFixedLabel(e.target.value)}
                placeholder="اسم الفترة الثابتة"
                className="glass-input rounded-lg px-3 py-1.5 min-w-[160px]"
              />
            )}
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-xl bg-[#0b5d44] text-white font-bold inline-flex items-center gap-1 hover:bg-[#084c37] cursor-pointer"
            >
              <Plus size={14} />
              إضافة
            </button>
          </form>
        </div>
      )}

      {/* Color Key Legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#375549]">
        <span className="font-bold text-[#0b261d]">دليل الألوان:</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-amber-400/70 border border-amber-600/40" />
          قيمي (تلقائي من الحقيبة)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-sky-400/70 border border-sky-600/40" />
          مسابقة ثقافية (اللجنة)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-lime-500/70 border border-lime-700/40" />
          مسابقة رياضية (اللجنة)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-emerald-500/65 border border-emerald-700/40" />
          برنامج رياضي
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-violet-400/65 border border-violet-600/40" />
          برنامج مهاري
        </span>
      </div>

      {/* Combined 8-Group Master Schedule Matrix (Matching Attached Image Layout) */}
      <div className="overflow-x-auto rounded-2xl border border-white/80 bg-white/45 shadow-inner">
        <table className="w-full min-w-[1040px] border-collapse text-center">
          <thead>
            <tr className="bg-[#0b5d44]/90 text-white text-xs sm:text-sm font-display">
              <th className="py-3.5 px-2.5 border-l border-white/20 w-[72px]">من</th>
              <th className="py-3.5 px-2.5 border-l border-white/20 w-[72px]">إلى</th>
              {GROUPS.map((g) => (
                <th
                  key={g.id}
                  className="py-3.5 px-2 border-l last:border-l-0 border-white/20 font-extrabold whitespace-nowrap"
                >
                  {g.name}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[#0b261d]/10 text-xs">
            {timeSlots.map((slot) => {
              if (slot.isFixed) {
                const fixedTone =
                  slot.fixedKind === 'prayer'
                    ? 'bg-cyan-400/30 text-cyan-950'
                    : slot.fixedKind === 'lunch' || slot.fixedKind === 'prayer_lunch'
                    ? 'bg-amber-400/35 text-amber-950'
                    : slot.fixedKind === 'closing'
                    ? 'bg-amber-300/35 text-amber-950'
                    : 'bg-white/75 text-[#0b261d]';

                return (
                  <tr key={slot.id} className="font-bold">
                    <td className="py-3 px-2 bg-white/65 border-l border-[#0b261d]/10 tabular-nums text-[#0b261d]">
                      {slot.from}
                    </td>
                    <td className="py-3 px-2 bg-white/65 border-l border-[#0b261d]/10 tabular-nums text-[#0b261d]">
                      {slot.to}
                    </td>
                    <td
                      colSpan={GROUPS.length}
                      className={`py-3 px-4 font-display text-sm ${fixedTone}`}
                    >
                      <span className="inline-flex items-center justify-center gap-2">
                        <Lock size={13} className="opacity-65" />
                        <span>{slot.fixedLabel}</span>
                      </span>
                    </td>
                  </tr>
                );
              }

              return (
                <tr key={slot.id}>
                  <td className="py-3 px-2 bg-white/65 border-l border-[#0b261d]/10 font-bold tabular-nums text-[#0b261d]">
                    {slot.from}
                  </td>
                  <td className="py-3 px-2 bg-white/65 border-l border-[#0b261d]/10 font-bold tabular-nums text-[#0b261d]">
                    {slot.to}
                  </td>

                  {GROUPS.map((g) => {
                    const key = `${activeWeek}:${g.id}:${slot.id}`;
                    const entry = scheduleGrid[key];
                    const style = entry ? CELL_STYLES[entry.type] : null;
                    const cellEvals = entry
                      ? programEvaluations.filter(
                          (ev) =>
                            ev.weekNumber === activeWeek &&
                            ev.groupId === g.id &&
                            ev.slotId === slot.id
                        )
                      : [];
                    const avgPrep =
                      cellEvals.length > 0
                        ? (
                            cellEvals.reduce((sum, ev) => sum + ev.prepQualityRating, 0) /
                            cellEvals.length
                          ).toFixed(1)
                        : null;
                    const avgExec =
                      cellEvals.length > 0
                        ? (
                            cellEvals.reduce((sum, ev) => sum + ev.executionRating, 0) /
                            cellEvals.length
                          ).toFixed(1)
                        : null;
                    const evalSummaryLabel =
                      avgPrep && avgExec ? `إعداد ${avgPrep} · تنفيذ ${avgExec}` : null;
                    const showEvalBtn = entry ? canEvaluateCell(entry) : false;

                    return (
                      <td
                        key={g.id}
                        className="p-1.5 border-l last:border-l-0 border-[#0b261d]/10 align-middle"
                      >
                        {entry && style ? (
                          <div
                            className={`w-full min-h-[70px] rounded-xl border p-2 flex flex-col items-center justify-center gap-1 transition-all ${style.bg} ${style.text}`}
                          >
                            <button
                              type="button"
                              disabled={!editable}
                              onClick={() => editable && setModalTarget({ groupId: g.id, slot })}
                              className={`w-full flex flex-col items-center justify-center gap-0.5 ${
                                editable ? 'cursor-pointer' : 'cursor-default'
                              }`}
                            >
                              <span className="text-[10px] font-extrabold opacity-80">
                                {style.typeLabel}
                              </span>
                              <span className="font-bold text-[11px] leading-snug line-clamp-2">
                                {entry.title}
                              </span>
                              {entry.fieldId && (
                                <span className="mt-0.5 px-1.5 py-0.5 rounded-md bg-white/75 text-[10px] font-extrabold text-emerald-950">
                                  {entry.fieldId === 'field1' ? 'ملعب ١' : 'ملعب ٢'}
                                </span>
                              )}
                            </button>

                            {(showEvalBtn || evalSummaryLabel) && (
                              <div className="flex items-center justify-center gap-1 pt-0.5">
                                {showEvalBtn ? (
                                  <button
                                    type="button"
                                    onClick={() => setEvalTarget({ groupId: g.id, slot, entry })}
                                    className="px-2 py-0.5 rounded-lg bg-white/85 hover:bg-white text-[10px] font-extrabold text-amber-800 border border-amber-500/35 inline-flex items-center gap-0.5 cursor-pointer tabular-nums"
                                  >
                                    <Star size={10} className="fill-amber-500 text-amber-600 shrink-0" />
                                    <span>{evalSummaryLabel ?? 'تقييم'}</span>
                                  </button>
                                ) : (
                                  evalSummaryLabel && (
                                    <span className="px-1.5 py-0.5 rounded-md bg-white/80 text-[10px] font-extrabold text-amber-800 inline-flex items-center gap-0.5 tabular-nums">
                                      <Star size={10} className="fill-amber-500 text-amber-600 shrink-0" />
                                      {evalSummaryLabel}
                                    </span>
                                  )
                                )}
                              </div>
                            )}
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={!editable}
                            onClick={() => editable && setModalTarget({ groupId: g.id, slot })}
                            className={`w-full min-h-[62px] rounded-xl border border-dashed border-[#0b261d]/15 text-[#5b7569] flex items-center justify-center text-[11px] transition-colors ${
                              editable
                                ? 'hover:bg-white/75 hover:border-emerald-600/40 hover:text-emerald-800 cursor-pointer'
                                : 'bg-white/25 cursor-default'
                            }`}
                          >
                            {editable ? '+ تحديد' : 'فارغ'}
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Slot Assignment Modal for Admin Direct Edits */}
      {modalTarget && (
        <ScheduleSlotModal
          open={Boolean(modalTarget)}
          weekNumber={activeWeek}
          groupId={modalTarget.groupId}
          slot={modalTarget.slot}
          existingEntry={scheduleGrid[`${activeWeek}:${modalTarget.groupId}:${modalTarget.slot.id}`]}
          onClose={() => setModalTarget(null)}
        />
      )}

      {/* Program Evaluation Modal */}
      {evalTarget && evaluatorRole && (
        <ProgramEvaluationModal
          open={Boolean(evalTarget)}
          weekNumber={activeWeek}
          groupId={evalTarget.groupId}
          slot={evalTarget.slot}
          entry={evalTarget.entry}
          evaluatorRole={evaluatorRole}
          onClose={() => setEvalTarget(null)}
        />
      )}
    </div>
  );
};
