import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  BookOpen,
  CalendarHeart,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flame,
  MapPin,
  PlayCircle,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react';
import { PasswordGameCard } from './PasswordGameCard';
import { useGhiras } from '../context/GhirasContext';
import { getStaffGreeting } from '../utils/staffGreeting';
import { GROUP_MAP } from '../data/seedData';
import {
  getSupervisorDaysSinceJoin,
  getSupervisorWeeklyBundle,
} from '../data/supervisorWeeklyHub';
import { GroupId } from '../types/ghiras';

interface SupervisorPersonalHomeProps {
  groupId: GroupId;
  supervisorId?: string;
  supervisorName: string;
}

export const SupervisorPersonalHome: React.FC<SupervisorPersonalHomeProps> = ({
  groupId,
  supervisorId,
  supervisorName,
}) => {
  const {
    activeWeek,
    supervisorAttendance,
    scheduleGrid,
    timeSlots,
    groupPrograms,
    programEvaluations,
    meetingChecklistItems,
    meetingChecklistDone,
    addMeetingChecklistItem,
    deleteMeetingChecklistItem,
    toggleMeetingChecklistItem,
  } = useGhiras();

  const [newTaskLabel, setNewTaskLabel] = useState('');

  const [articleOpen, setArticleOpen] = useState(false);

  const group = GROUP_MAP[groupId];
  const resolvedSupId =
    supervisorId ||
    group.supervisors.find((s) => s.name === supervisorName)?.id ||
    group.supervisors[0]?.id ||
    'sup-default';

  const weeklyBundle = useMemo(
    () => getSupervisorWeeklyBundle(activeWeek),
    [activeWeek]
  );

  const joinMeta = useMemo(
    () => getSupervisorDaysSinceJoin(resolvedSupId),
    [resolvedSupId]
  );

  // Personal attendance stats from supervisorAttendance across 1..activeWeek
  const attendanceStats = useMemo(() => {
    let attended = 0;
    let streak = 0;
    let streakBroken = false;

    for (let w = activeWeek; w >= 1; w--) {
      const status = supervisorAttendance[`${w}:${resolvedSupId}`];
      if (!status) {
        if (attended > 0 || streak > 0) streakBroken = true;
        continue;
      }
      if (status === 'present' || status === 'late') {
        attended += 1;
        if (!streakBroken) streak += 1;
      } else {
        streakBroken = true;
      }
    }

    return { attended, streak };
  }, [activeWeek, supervisorAttendance, resolvedSupId]);

  // Programs delivered by this supervisor / group across the semester
  const programsDeliveredCount = useMemo(() => {
    let scheduleSlotsCount = 0;
    for (let w = 1; w <= activeWeek; w++) {
      timeSlots.forEach((slot) => {
        if (slot.isFixed) return;
        const entry = scheduleGrid[`${w}:${groupId}:${slot.id}`];
        if (entry && entry.title?.trim()) {
          scheduleSlotsCount += 1;
        }
      });
    }
    const createdInteractive = groupPrograms.filter(
      (p) => p.groupId === groupId && p.createdBy === supervisorName
    ).length;
    const evalsDone = programEvaluations.filter(
      (e) => e.groupId === groupId && e.evaluatorName === supervisorName
    ).length;
    return scheduleSlotsCount + createdInteractive + (evalsDone > 0 ? 0 : 0);
  }, [activeWeek, timeSlots, scheduleGrid, groupId, groupPrograms, programEvaluations, supervisorName]);

  return (
    <div className="space-y-6 lg:space-y-7">
      {/* Personal Welcome Focal Hero + 4 Personal Stats */}
      <section className="glass-emerald-focal rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden">
        <svg
          viewBox="0 0 600 220"
          className="absolute inset-0 w-full h-full opacity-15 pointer-events-none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <circle cx="90" cy="40" r="130" fill="none" stroke="#fde68a" strokeWidth="1.2" />
          <path d="M420 220 C460 110, 520 55, 600 30" fill="none" stroke="#ffffff" strokeWidth="1.5" />
        </svg>

        <div className="relative z-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-xs sm:text-sm font-bold text-amber-200 mb-1 flex items-center gap-1.5">
                <Sparkles size={15} />
                <span>صفحتك الشخصية · مشرف مجموعة {group.name}</span>
              </p>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
                {getStaffGreeting(supervisorName)}
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100/90 mt-1">
                {supervisorName} · شكراً لبذلك وأثرك المستمر في غراس — إليك ملخص مسيرتك ومختارات الأسبوع {activeWeek}
              </p>
            </div>
            <span className="text-xs font-extrabold px-3.5 py-1.5 rounded-xl bg-white/15 border border-white/25 text-amber-100 w-fit shrink-0">
              انضمامك منذ {joinMeta.hijriJoinLabel}
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="rounded-2xl bg-white/14 backdrop-blur-md border border-white/25 p-4 text-center space-y-1">
              <div className="flex items-center justify-center gap-1.5 text-emerald-100 text-xs font-bold">
                <CheckCircle2 size={15} className="text-emerald-200" />
                <span>أيام الحضور</span>
              </div>
              <div className="font-display font-extrabold text-2xl sm:text-3xl tabular-nums">
                {attendanceStats.attended}
              </div>
              <p className="text-[11px] text-emerald-100/85">
                من أصل {activeWeek} {activeWeek === 1 ? 'لقاء' : 'لقاءات'}
              </p>
            </div>

            <div className="rounded-2xl bg-gradient-to-b from-orange-500/30 to-amber-600/20 backdrop-blur-md border border-orange-300/50 p-4 text-center space-y-1 shadow-[0_0_24px_rgba(251,146,60,0.2)]">
              <div className="flex items-center justify-center gap-1.5 text-orange-100 text-xs font-bold">
                <Flame size={16} className="fill-orange-400 text-amber-200" />
                <span>حضور متتالي</span>
              </div>
              <div className="font-display font-extrabold text-2xl sm:text-3xl tabular-nums flex items-center justify-center gap-1.5">
                <span>{attendanceStats.streak}</span>
                {attendanceStats.streak > 0 && (
                  <Flame size={20} className="fill-orange-400 text-amber-200 animate-pulse" />
                )}
              </div>
              <p className="text-[11px] text-orange-100/90">
                {attendanceStats.streak === 1 ? 'أسبوع متتالي' : 'أسابيع متتالية'}
              </p>
            </div>

            <div className="rounded-2xl bg-white/14 backdrop-blur-md border border-white/25 p-4 text-center space-y-1">
              <div className="flex items-center justify-center gap-1.5 text-amber-200 text-xs font-bold">
                <Award size={15} />
                <span>برامج قدّمتها</span>
              </div>
              <div className="font-display font-extrabold text-2xl sm:text-3xl tabular-nums">
                {programsDeliveredCount}
              </div>
              <p className="text-[11px] text-emerald-100/85">فقرات وبرامج نشطة</p>
            </div>

            <div className="rounded-2xl bg-white/14 backdrop-blur-md border border-white/25 p-4 text-center space-y-1">
              <div className="flex items-center justify-center gap-1.5 text-emerald-100 text-xs font-bold">
                <CalendarHeart size={15} className="text-amber-200" />
                <span>ساعاتي في غراس</span>
              </div>
              <div className="font-display font-extrabold text-2xl sm:text-3xl tabular-nums">
                {attendanceStats.attended * 5 + Math.round(programsDeliveredCount * 1.5)}
              </div>
              <p className="text-[11px] text-emerald-100/85">
                ساعة تطوعية · {joinMeta.days} يوماً منذ انضمامك
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Recurring Per-Meeting Supervisor Checklist */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4 border border-emerald-600/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b glass-divider">
          <div>
            <h3 className="font-display font-extrabold text-base sm:text-lg text-[#0b261d] flex items-center gap-2">
              <CheckCircle2 size={18} className="text-emerald-700" />
              <span>قائمة مهام اللقاء المتكررة — الأسبوع {activeWeek}</span>
            </h3>
            <p className="text-xs text-[#4a695c]">
              تتجدد تلقائياً كل لقاء أسبوعي لمساعدتك على إنهاء الأساسيات بسرعة.
            </p>
          </div>
          <span className="text-xs font-extrabold text-emerald-900 bg-emerald-500/12 px-3 py-1 rounded-full tabular-nums shrink-0 w-fit">
            {
              meetingChecklistItems.filter(
                (item) => meetingChecklistDone[`${activeWeek}:${resolvedSupId}:${item.id}`]
              ).length
            }{' '}
            / {meetingChecklistItems.length} منجز
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {meetingChecklistItems.map((item) => {
            const done = Boolean(
              meetingChecklistDone[`${activeWeek}:${resolvedSupId}:${item.id}`]
            );
            return (
              <div
                key={item.id}
                className={`rounded-2xl px-3.5 py-2.5 border flex items-center justify-between gap-2 transition-all ${
                  done
                    ? 'bg-emerald-500/12 border-emerald-500/30 text-emerald-950'
                    : 'bg-white/70 border-white text-[#0b261d]'
                }`}
              >
                <label className="flex items-center gap-2.5 flex-1 cursor-pointer min-w-0">
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() =>
                      toggleMeetingChecklistItem(item.id, resolvedSupId, activeWeek)
                    }
                    className="w-4 h-4 accent-[#0b5d44] shrink-0"
                  />
                  <span
                    className={`text-xs sm:text-sm font-bold leading-snug ${
                      done ? 'line-through opacity-75' : ''
                    }`}
                  >
                    {item.label}
                  </span>
                </label>
                {!item.isDefault && (
                  <button
                    type="button"
                    onClick={() => deleteMeetingChecklistItem(item.id)}
                    className="text-rose-600 text-[11px] font-bold hover:underline cursor-pointer shrink-0"
                  >
                    حذف
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newTaskLabel.trim()) return;
            addMeetingChecklistItem(newTaskLabel);
            setNewTaskLabel('');
          }}
          className="flex items-center gap-2 pt-1"
        >
          <input
            type="text"
            value={newTaskLabel}
            onChange={(e) => setNewTaskLabel(e.target.value)}
            placeholder="أضف مهمة متكررة جديدة لكل لقاء..."
            className="flex-1 rounded-xl bg-white/85 border border-[#0b261d]/12 px-3.5 py-2 text-xs font-bold text-[#0b261d]"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#0b5d44] hover:bg-[#084c37] text-white text-xs font-extrabold cursor-pointer shrink-0"
          >
            إضافة
          </button>
        </form>
      </section>

      {/* Weekly Educational Article + Weekly Educational Video */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Article (6 cols) */}
        <section className="lg:col-span-6 glass-panel rounded-3xl p-6 flex flex-col justify-between gap-4 border border-emerald-600/20">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 pb-3 border-b glass-divider">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-900 bg-emerald-500/15 px-3 py-1 rounded-xl border border-emerald-600/20">
                <BookOpen size={15} />
                <span>مقال تربوي أسبوعي</span>
              </span>
              <span className="text-xs font-bold text-[#4a695c] inline-flex items-center gap-1">
                <Clock size={13} />
                {weeklyBundle.article.readMinutes} دقائق قراءة
              </span>
            </div>

            <h3 className="font-display font-extrabold text-lg sm:text-xl text-[#0b261d] leading-snug">
              {weeklyBundle.article.title}
            </h3>
            <p className="text-xs font-bold text-emerald-800">
              بقلم: {weeklyBundle.article.author}
            </p>
            <p className="text-sm text-[#355548] leading-relaxed">
              {weeklyBundle.article.summary}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setArticleOpen(true)}
            className="min-h-[42px] px-5 rounded-xl bg-[#0b5d44] hover:bg-[#084c37] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm w-fit"
          >
            <BookOpen size={16} />
            <span>قراءة المقال كاملاً</span>
          </button>
        </section>

        {/* Weekly Educational Video (6 cols) */}
        <section className="lg:col-span-6 glass-panel rounded-3xl p-6 flex flex-col justify-between gap-4 border border-red-500/20">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 pb-3 border-b glass-divider">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-red-900 bg-red-500/12 px-3 py-1 rounded-xl border border-red-500/20">
                <PlayCircle size={15} />
                <span>مقطع تربوي أسبوعي</span>
              </span>
              <span className="text-xs font-bold text-[#4a695c] inline-flex items-center gap-1">
                <Clock size={13} />
                {weeklyBundle.video.duration}
              </span>
            </div>

            <h3 className="font-display font-extrabold text-lg sm:text-xl text-[#0b261d] leading-snug">
              {weeklyBundle.video.title}
            </h3>
            <p className="text-xs font-bold text-red-800">{weeklyBundle.video.presenter}</p>
            <p className="text-sm text-[#355548] leading-relaxed">
              {weeklyBundle.video.summary}
            </p>

            <ul className="space-y-1.5 pt-1">
              {weeklyBundle.video.takeaways.map((tip, i) => (
                <li
                  key={i}
                  className="text-xs sm:text-sm font-semibold text-[#1b3a2e] flex items-start gap-2"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0 mt-2" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <a
            href={weeklyBundle.video.youtubeSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[42px] px-5 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-sm w-fit transition-colors"
          >
            <PlayCircle size={16} />
            <span>مشاهدة على يوتيوب</span>
            <ExternalLink size={14} />
          </a>
        </section>
      </div>

      {/* Activity of the Week + Restaurant of the Week */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Activity (6 cols) */}
        <section className="lg:col-span-6 glass-panel rounded-3xl p-6 space-y-4 border border-sky-500/20">
          <div className="flex items-center justify-between gap-2 pb-3 border-b glass-divider">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-sky-900 bg-sky-500/15 px-3 py-1 rounded-xl border border-sky-600/20">
              <Sparkles size={15} />
              <span>فعالية الأسبوع</span>
            </span>
            <span className="text-xs font-bold text-[#4a695c] inline-flex items-center gap-1">
              <Clock size={13} />
              {weeklyBundle.activity.duration}
            </span>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-display font-extrabold text-lg sm:text-xl text-[#0b261d]">
              {weeklyBundle.activity.title}
            </h3>
            <p className="text-xs font-bold text-sky-800">{weeklyBundle.activity.vibe}</p>
            <p className="text-sm text-[#355548] leading-relaxed">
              {weeklyBundle.activity.description}
            </p>
          </div>

          <ol className="space-y-2 rounded-2xl bg-sky-50/70 border border-sky-500/20 p-4">
            {weeklyBundle.activity.steps.map((step, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 text-xs sm:text-sm font-semibold text-[#1b3a2e]"
              >
                <span className="w-5 h-5 rounded-full bg-sky-700 text-white text-[11px] font-extrabold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Restaurant of the Week (6 cols) */}
        <section className="lg:col-span-6 glass-panel rounded-3xl p-6 flex flex-col justify-between gap-4 border border-amber-500/25">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 pb-3 border-b glass-divider">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-950 bg-amber-500/18 px-3 py-1 rounded-xl border border-amber-600/25">
                <Utensils size={15} />
                <span>مطعم الأسبوع</span>
              </span>
              <span className="text-xs font-bold text-amber-900">
                {weeklyBundle.restaurant.cuisine}
              </span>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-display font-extrabold text-lg sm:text-xl text-[#0b261d]">
                {weeklyBundle.restaurant.name}
              </h3>
              <p className="text-xs font-bold text-[#4a695c] flex items-center gap-1.5">
                <MapPin size={14} className="text-amber-700 shrink-0" />
                <span>{weeklyBundle.restaurant.areaHint}</span>
              </p>
            </div>

            <div className="rounded-2xl bg-amber-50/75 border border-amber-500/25 p-4 space-y-2 text-xs sm:text-sm">
              <p className="text-[#1b3a2e]">
                <strong className="font-extrabold text-amber-950">الطلب المقترح: </strong>
                {weeklyBundle.restaurant.recommendedDish}
              </p>
              <p className="text-[#355548] leading-relaxed">
                {weeklyBundle.restaurant.note}
              </p>
            </div>
          </div>

          <a
            href={weeklyBundle.restaurant.mapsSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[42px] px-5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-sm w-fit transition-colors"
          >
            <MapPin size={16} />
            <span>البحث في خرائط قوقل</span>
            <ExternalLink size={14} />
          </a>
        </section>
      </div>

      {/* Famous Arabic Password Game (كلمة السر) */}
      <PasswordGameCard />

      {/* Full Article Reader Modal */}
      {articleOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[115] flex items-center justify-center p-4 sm:p-6 bg-[#061e16]/55 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
              if (e.target === e.currentTarget) setArticleOpen(false);
            }}
          >
            <div className="glass-modal w-full max-w-2xl max-h-[86vh] rounded-3xl flex flex-col overflow-hidden bg-white shadow-2xl">
              <div className="px-6 py-4 bg-gradient-to-l from-[#0b5d44] to-[#0f766e] text-white flex items-center justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-emerald-100">
                    مقال تربوي أسبوعي · {weeklyBundle.article.author}
                  </p>
                  <h3 className="font-display font-extrabold text-lg leading-snug">
                    {weeklyBundle.article.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setArticleOpen(false)}
                  aria-label="إغلاق المقال"
                  className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-4 text-sm sm:text-base text-[#1b3a2e] leading-8">
                {weeklyBundle.article.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
              <div className="px-6 py-3.5 bg-white/70 border-t border-[#0b261d]/10 flex justify-end shrink-0">
                <button
                  type="button"
                  onClick={() => setArticleOpen(false)}
                  className="min-h-[40px] px-5 rounded-xl bg-[#0b5d44] hover:bg-[#084c37] text-white text-xs sm:text-sm font-extrabold cursor-pointer"
                >
                  تمت القراءة
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
