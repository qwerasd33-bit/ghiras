import React, { useEffect, useMemo, useState } from 'react';
import { Award, Save, Star, X } from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { GROUP_MAP } from '../data/seedData';
import {
  EvaluatorRole,
  GroupId,
  ProgramSlotType,
  ScheduleCellEntry,
  TimeSlotDef,
} from '../types/ghiras';

interface ProgramEvaluationModalProps {
  open: boolean;
  weekNumber: number;
  groupId: GroupId;
  slot: TimeSlotDef | null;
  entry: ScheduleCellEntry | null;
  evaluatorRole: EvaluatorRole;
  onClose: () => void;
}

const ROLE_LABELS: Record<EvaluatorRole, { label: string; tone: string }> = {
  admin: { label: 'الإدارة', tone: 'bg-emerald-700/12 text-emerald-900' },
  supervisor: { label: 'مشرف المجموعة', tone: 'bg-sky-600/12 text-sky-900' },
  committee: { label: 'لجنة الفعاليات', tone: 'bg-amber-500/15 text-amber-900' },
};

const TYPE_LABELS: Record<ProgramSlotType, string> = {
  qimi: 'برنامج قيمي',
  sports: 'برنامج رياضي',
  cultural_comp: 'مسابقة ثقافية',
  sports_comp: 'مسابقة رياضية',
  skills: 'برنامج مهاري',
  other: 'فقرة مخصصة',
};

export const ProgramEvaluationModal: React.FC<ProgramEvaluationModalProps> = ({
  open,
  weekNumber,
  groupId,
  slot,
  entry,
  evaluatorRole,
  onClose,
}) => {
  const { programEvaluations, saveProgramEvaluation } = useGhiras();

  const slotEvaluations = useMemo(() => {
    if (!slot) return [];
    return programEvaluations.filter(
      (ev) => ev.weekNumber === weekNumber && ev.groupId === groupId && ev.slotId === slot.id
    );
  }, [programEvaluations, weekNumber, groupId, slot]);

  const myExisting = useMemo(
    () => slotEvaluations.find((ev) => ev.evaluatorRole === evaluatorRole) ?? null,
    [slotEvaluations, evaluatorRole]
  );

  const [prepQualityRating, setPrepQualityRating] = useState(5);
  const [executionRating, setExecutionRating] = useState(5);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    if (myExisting) {
      setPrepQualityRating(myExisting.prepQualityRating);
      setExecutionRating(myExisting.executionRating);
      setNotes(myExisting.notes);
    } else {
      setPrepQualityRating(5);
      setExecutionRating(5);
      setNotes('');
    }
  }, [open, myExisting]);

  if (!open || !slot || !entry) return null;

  const groupName = GROUP_MAP[groupId].name;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveProgramEvaluation({
      weekNumber,
      groupId,
      slotId: slot.id,
      programTitle: entry.title,
      programType: entry.type,
      evaluatorRole,
      prepQualityRating,
      executionRating,
      notes,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0b261d]/35 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="glass-modal rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b glass-divider">
          <div>
            <span className="text-[11px] font-extrabold text-emerald-800 inline-flex items-center gap-1">
              <Award size={12} />
              تقييم البرنامج ({ROLE_LABELS[evaluatorRole].label})
            </span>
            <h3 className="font-display font-extrabold text-xl text-[#0b261d] mt-0.5">
              {entry.title}
            </h3>
            <p className="text-xs text-[#4a695c] mt-0.5 tabular-nums">
              مجموعة {groupName} · الأسبوع {weekNumber} · {slot.from} – {slot.to} ·{' '}
              {TYPE_LABELS[entry.type]}
            </p>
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

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Score 1: الإعداد وجودة الفكرة */}
          <div className="rounded-2xl bg-white/60 border border-white/85 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#0b261d]">
                ١. الإعداد وجودة الفكرة
              </span>
              <span className="text-sm font-display font-extrabold text-amber-700 tabular-nums">
                {prepQualityRating} / 5
              </span>
            </div>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPrepQualityRating(n)}
                  className={`flex-1 py-2 rounded-xl border flex items-center justify-center gap-1 text-xs font-bold transition-all cursor-pointer ${
                    n <= prepQualityRating
                      ? 'bg-amber-500/20 border-amber-500/45 text-amber-900'
                      : 'bg-white/60 border-white text-[#567165]'
                  }`}
                >
                  <Star
                    size={15}
                    className={
                      n <= prepQualityRating ? 'fill-amber-500 text-amber-600' : 'text-[#90a69c]'
                    }
                  />
                  <span className="tabular-nums">{n}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Score 2: الأداء والتنفيذ */}
          <div className="rounded-2xl bg-white/60 border border-white/85 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#0b261d]">
                ٢. الأداء والتنفيذ
              </span>
              <span className="text-sm font-display font-extrabold text-emerald-800 tabular-nums">
                {executionRating} / 5
              </span>
            </div>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setExecutionRating(n)}
                  className={`flex-1 py-2 rounded-xl border flex items-center justify-center gap-1 text-xs font-bold transition-all cursor-pointer ${
                    n <= executionRating
                      ? 'bg-emerald-600/18 border-emerald-600/40 text-emerald-950'
                      : 'bg-white/60 border-white text-[#567165]'
                  }`}
                >
                  <Star
                    size={15}
                    className={
                      n <= executionRating ? 'fill-emerald-600 text-emerald-700' : 'text-[#90a69c]'
                    }
                  />
                  <span className="tabular-nums">{n}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Qualitative Notes */}
          <div className="space-y-1.5">
            <label htmlFor="eval-notes" className="block text-xs font-bold text-[#375549]">
              ملاحظات التقييم ومقترحات التحسين (اختياري)
            </label>
            <textarea
              id="eval-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="مثال: تفاعل مميز من الطلاب، يُقترح زيادة وقت التطبيق العملي..."
              className="w-full glass-input rounded-2xl p-3 text-sm text-[#0b261d] resize-none leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t glass-divider">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 py-2 rounded-xl glass-control text-sm font-bold text-[#375549] cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-5 py-2 rounded-xl bg-[#0b5d44] text-white text-sm font-bold inline-flex items-center gap-1.5 hover:bg-[#084c37] cursor-pointer"
            >
              <Save size={15} />
              <span>{myExisting ? 'تحديث التقييم' : 'اعتماد التقييم'}</span>
            </button>
          </div>
        </form>

        {/* Existing Evaluations on This Slot */}
        {slotEvaluations.length > 0 && (
          <div className="pt-3 border-t glass-divider space-y-2.5">
            <h4 className="text-xs font-extrabold text-[#375549]">
              التقييمات المسجّلة لهذا البرنامج ({slotEvaluations.length})
            </h4>
            <div className="space-y-2">
              {slotEvaluations.map((ev) => (
                <div
                  key={ev.id}
                  className="p-3 rounded-2xl bg-white/55 border border-white/80 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold ${ROLE_LABELS[ev.evaluatorRole].tone}`}
                      >
                        {ROLE_LABELS[ev.evaluatorRole].label}
                      </span>
                      <span className="font-bold text-[#0b261d]">{ev.evaluatorName}</span>
                    </div>
                    <span className="font-extrabold text-amber-800 tabular-nums">
                      الإعداد {ev.prepQualityRating}/5 · التنفيذ {ev.executionRating}/5
                    </span>
                  </div>
                  {ev.notes && <p className="text-xs text-[#375549] leading-relaxed">{ev.notes}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
