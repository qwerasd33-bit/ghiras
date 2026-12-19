import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarHeart,
  Check,
  CheckCircle2,
  Sparkles,
  Star,
  XCircle,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import {
  getDailySeerahQuestion,
  getGroupSeerahDifficulty,
  getLocalDateKey,
  isProgramDaySaturday,
  SEERAH_DAILY_POINTS,
  SEERAH_DIFFICULTY_META,
} from '../data/seerahQuestions';
import { GROUP_MAP } from '../data/seedData';
import { Student } from '../types/ghiras';

interface DailySeerahCardProps {
  student: Student;
}

export const DailySeerahCard: React.FC<DailySeerahCardProps> = ({ student }) => {
  const { seerahDailyAnswers, answerDailySeerahQuestion } = useGhiras();
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const isSaturday = isProgramDaySaturday();
  const dateKey = getLocalDateKey();
  const difficulty = getGroupSeerahDifficulty(student.groupId);
  const diffMeta = SEERAH_DIFFICULTY_META[difficulty];
  const group = GROUP_MAP[student.groupId];

  const todayQuestion = useMemo(
    () => getDailySeerahQuestion(student.groupId),
    [student.groupId]
  );

  const answerKey = `${student.id}:${dateKey}`;
  const todayAnswer = seerahDailyAnswers[answerKey];

  const hijriTodayLabel = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }).format(new Date());
    } catch {
      return new Intl.DateTimeFormat('ar-SA', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }).format(new Date());
    }
  }, []);

  const handleSubmit = () => {
    if (selectedIdx === null || isSaturday || todayAnswer) return;
    answerDailySeerahQuestion(student.id, selectedIdx);
    setSelectedIdx(null);
  };

  return (
    <section className="glass-panel rounded-3xl p-6 sm:p-7 space-y-4 border border-amber-500/25 bg-gradient-to-br from-amber-50/75 via-white/75 to-emerald-50/60">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 border-b glass-divider">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display font-bold text-xl text-[#0b261d] flex items-center gap-2">
              <BookOpen size={20} className="text-amber-700" />
              <span>سؤال السيرة النبوية اليومي ﷺ</span>
            </h3>
            <span
              className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg border ${diffMeta.badgeClass}`}
            >
              {diffMeta.label} · {group.name}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#466357]">{hijriTodayLabel}</p>
        </div>

        <span className="inline-flex items-center gap-1 text-xs font-extrabold px-3 py-1 rounded-xl bg-amber-500/18 text-amber-950 border border-amber-600/30 tabular-nums shrink-0">
          <Star size={13} className="fill-amber-500 text-amber-600" />
          <span>+{SEERAH_DAILY_POINTS} نقطتين يومياً</span>
        </span>
      </div>

      {isSaturday ? (
        <div className="rounded-2xl bg-emerald-600/10 border border-emerald-700/20 p-5 flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
            <CalendarHeart size={22} />
          </div>
          <div className="space-y-1">
            <p className="font-display font-extrabold text-base text-[#0b261d]">
              اليوم هو يوم البرنامج (السبت)!
            </p>
            <p className="text-xs sm:text-sm text-[#355548] leading-relaxed">
              يتوقف سؤال السيرة اليومي في يوم السبت حتى تتفرغ للقاء غراس والأنشطة المباشرة مع مجموعتك. يعود السؤال الجديد غداً الأحد بإذن الله!
            </p>
          </div>
        </div>
      ) : todayAnswer ? (
        <div className="space-y-3">
          <p className="font-display font-bold text-base text-[#0b261d] leading-relaxed">
            {todayQuestion.prompt}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {todayQuestion.options.map((opt, idx) => {
              const isCorrectChoice = idx === todayQuestion.correctOptionIndex;
              const isPicked = idx === todayAnswer.selectedOptionIndex;
              return (
                <div
                  key={idx}
                  className={`rounded-xl px-3.5 py-2.5 border text-sm font-bold flex items-center gap-2 ${
                    isCorrectChoice
                      ? 'bg-emerald-500/15 border-emerald-700/35 text-emerald-950'
                      : isPicked
                        ? 'bg-rose-500/12 border-rose-600/30 text-rose-900'
                        : 'bg-white/55 border-[#0b261d]/8 text-[#5a7468]'
                  }`}
                >
                  {isCorrectChoice ? (
                    <CheckCircle2 size={16} className="text-emerald-700 shrink-0" />
                  ) : isPicked ? (
                    <XCircle size={16} className="text-rose-600 shrink-0" />
                  ) : (
                    <span className="w-4 h-4 rounded-full border border-[#0b261d]/20 shrink-0" />
                  )}
                  <span className="flex-1">{opt}</span>
                </div>
              );
            })}
          </div>

          <div
            className={`rounded-2xl p-4 border flex items-start gap-3 ${
              todayAnswer.isCorrect
                ? 'bg-emerald-50/90 border-emerald-700/25 text-emerald-950'
                : 'bg-amber-50/90 border-amber-600/25 text-amber-950'
            }`}
          >
            <Sparkles
              size={18}
              className={`shrink-0 mt-0.5 ${
                todayAnswer.isCorrect ? 'text-emerald-700' : 'text-amber-700'
              }`}
            />
            <div className="space-y-1 text-xs sm:text-sm">
              <p className="font-extrabold">
                {todayAnswer.isCorrect
                  ? `إجابة صحيحة! أُضيفت +${SEERAH_DAILY_POINTS} نقطتين إلى رصيدك اليوم.`
                  : 'إجابة غير صحيحة هذه المرة — إليك الفائدة اليوم، وغداً تحدٍّ جديد!'}
              </p>
              <p className="leading-relaxed opacity-95">
                <strong className="font-bold">فائدة اليوم: </strong>
                {todayQuestion.benefit}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3.5">
          <p className="font-display font-bold text-base sm:text-[17px] text-[#0b261d] leading-relaxed">
            {todayQuestion.prompt}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {todayQuestion.options.map((opt, idx) => {
              const picked = selectedIdx === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`w-full text-right rounded-xl px-3.5 py-3 border text-sm font-bold transition-all flex items-center gap-2.5 cursor-pointer ${
                    picked
                      ? 'bg-amber-500/18 border-amber-700 text-[#0b261d] shadow-xs'
                      : 'bg-white/85 border-[#0b261d]/10 text-[#28473b] hover:bg-white'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center ${
                      picked ? 'border-amber-700 bg-amber-600' : 'border-[#0b261d]/25'
                    }`}
                  >
                    {picked && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </span>
                  <span className="leading-snug">{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-[11px] font-medium text-[#567165]">
              فرصة واحدة يومياً (متاح من الأحد إلى الجمعة)
            </span>
            <button
              type="button"
              disabled={selectedIdx === null}
              onClick={handleSubmit}
              className={`min-h-[42px] px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 transition-all ${
                selectedIdx !== null
                  ? 'bg-[#0b5d44] text-white hover:bg-[#084c37] cursor-pointer shadow-sm'
                  : 'bg-[#0b261d]/12 text-[#5b7569] cursor-not-allowed'
              }`}
            >
              <Check size={16} />
              <span>تأكيد الإجابة (+{SEERAH_DAILY_POINTS} نقطتين)</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
