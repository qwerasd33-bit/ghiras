import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Gamepad2,
  Home,
  Image as ImageIcon,
  Lightbulb,
  ListChecks,
  Lock,
  MessageCircle,
  MessageSquareQuote,
  Phone,
  PlaySquare,
  Send,
  ShieldCheck,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import { SemesterCalendarView } from '../components/SemesterCalendarView';
import { getStudentRank, useGhiras } from '../context/GhirasContext';
import { getParentWeeklyContent } from '../data/parentWeeklyContent';
import { GROUP_MAP } from '../data/seedData';
import { ProgramSlotType } from '../types/ghiras';
import {
  getSafeInstagramEmbedUrl,
  getSafeInstagramExternalUrl,
  getSafeYouTubeEmbedUrl,
  getSafeYouTubeExternalUrl,
} from '../utils/mediaEmbeds';

const SLOT_TYPE_LABELS: Record<ProgramSlotType, { label: string; tone: string }> = {
  qimi: { label: 'برنامج قيمي', tone: 'bg-amber-400/20 text-amber-950 border-amber-500/35' },
  sports: { label: 'برنامج رياضي', tone: 'bg-emerald-500/18 text-emerald-950 border-emerald-600/30' },
  sports_comp: { label: 'مسابقة رياضية', tone: 'bg-lime-500/20 text-lime-950 border-lime-600/35' },
  cultural_comp: { label: 'مسابقة ثقافية', tone: 'bg-sky-400/20 text-sky-950 border-sky-500/35' },
  skills: { label: 'برنامج مهاري', tone: 'bg-violet-400/18 text-violet-950 border-violet-500/35' },
  other: { label: 'برنامج', tone: 'bg-white/80 text-[#0b261d] border-[#0b261d]/12' },
};

export const ParentPortal: React.FC = () => {
  const {
    session,
    students,
    activeStudentId,
    setActiveStudentId,
    messages,
    activeWeek,
    semesterWeeks,
    timeSlots,
    scheduleGrid,
    isScheduleApproved,
    getStudentWeekAttendance,
    getPartnershipCard,
    showSupervisorContactByGroup,
    toggleHomeActivity,
    sendParentMessage,
    getStudentEffectiveAttendance,
    programSubmissions,
    weeklyMediaSummaries,
    getWeeklyMediaSummary,
    parentFamilyActivityDone,
    toggleParentFamilyActivity,
  } = useGhiras();

  const [parentTab, setParentTab] = useState<'overview' | 'calendar'>('overview');
  const [isMessageOpen, setIsMessageOpen] = useState(false);
  const [draftMessage, setDraftMessage] = useState('');
  const [selectedScheduleWeek, setSelectedScheduleWeek] = useState<number>(activeWeek);

  const student = useMemo(
    () => students.find((s) => s.id === activeStudentId) ?? students[0],
    [students, activeStudentId]
  );

  const group = GROUP_MAP[student.groupId];
  const leadSupervisor = group.supervisors[0];
  const showSupervisorContact = showSupervisorContactByGroup[student.groupId] ?? true;
  const partnershipCard = getPartnershipCard(activeWeek, student.groupId);
  const attendanceRate = getStudentEffectiveAttendance(student);
  const rankInfo = getStudentRank(student.points);
  const weekStatus = getStudentWeekAttendance(activeWeek, student.id);

  const reachedWeekCount = Math.max(1, Math.min(activeWeek, semesterWeeks));
  const reachedWeeks = useMemo(
    () => Array.from({ length: reachedWeekCount }, (_, i) => i + 1),
    [reachedWeekCount]
  );
  const safeSelectedWeek = Math.min(Math.max(1, selectedScheduleWeek), reachedWeekCount);

  const weeklyWisdom = useMemo(
    () => getParentWeeklyContent(safeSelectedWeek),
    [safeSelectedWeek]
  );
  const familyActivityKey = `${student.id}:w${safeSelectedWeek}`;
  const isFamilyActivityCompleted = Boolean(parentFamilyActivityDone[familyActivityKey]);

  const selectedWeekMedia = getWeeklyMediaSummary(safeSelectedWeek);
  const selectedYtEmbed = getSafeYouTubeEmbedUrl(selectedWeekMedia?.youtubeUrl);
  const selectedYtExternal = getSafeYouTubeExternalUrl(selectedWeekMedia?.youtubeUrl);
  const selectedIgEmbed = getSafeInstagramEmbedUrl(selectedWeekMedia?.instagramUrl);
  const selectedIgExternal = getSafeInstagramExternalUrl(selectedWeekMedia?.instagramUrl);

  const completedProgramItemsCount = useMemo(
    () =>
      Object.entries(programSubmissions).filter(
        ([key, sub]) => key.startsWith(`${student.id}:`) && sub.completed
      ).length,
    [programSubmissions, student.id]
  );

  const studentMessages = useMemo(
    () => messages.filter((m) => m.studentId === student.id),
    [messages, student.id]
  );

  const todayStatusMeta = weekStatus
    ? {
        present: { label: `حاضر في الأسبوع ${activeWeek}`, tone: 'text-emerald-800' },
        late: { label: `وصل متأخراً في الأسبوع ${activeWeek}`, tone: 'text-amber-700' },
        absent: { label: `غائب عن الأسبوع ${activeWeek}`, tone: 'text-rose-700' },
      }[weekStatus]
    : { label: `بانتظار رصد الأسبوع ${activeWeek}`, tone: 'text-[#4a695c]' };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftMessage.trim()) return;
    sendParentMessage(student.id, draftMessage);
    setDraftMessage('');
  };

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Contextual Portal Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-emerald-800 mb-1">
            بوابة ولي الأمر · {student.parentName}
          </p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0b261d]">
            شراكة البيت والمحضن
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Verified Fee Payment Status Indicator (Status only — no amount displayed) */}
          {student.feeStatus === 'paid' ? (
            <div className="min-h-[44px] px-4 py-2 rounded-2xl bg-emerald-600/14 border border-emerald-600/30 text-emerald-900 text-xs sm:text-sm font-extrabold inline-flex items-center gap-2">
              <CheckCircle2 size={17} className="text-emerald-700 shrink-0" />
              <span>تم تسديد الرسوم ✓</span>
            </div>
          ) : (
            <div className="min-h-[44px] px-4 py-2 rounded-2xl bg-amber-500/15 border border-amber-600/30 text-amber-950 text-xs sm:text-sm font-extrabold inline-flex items-center gap-2">
              <Wallet size={17} className="text-amber-700 shrink-0" />
              <span>الرسوم بانتظار السداد</span>
            </div>
          )}

          {!session?.studentId && (
            <div className="relative">
              <select
                aria-label="اختيار الابن"
                value={student.id}
                onChange={(e) => setActiveStudentId(e.target.value)}
                className="glass-input appearance-none rounded-xl pr-3.5 pl-9 py-2.5 text-sm font-bold text-[#0b261d] cursor-pointer min-w-[210px]"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    الابن: {s.name} ({GROUP_MAP[s.groupId].name})
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#375549]"
              />
            </div>
          )}

          {showSupervisorContact && (
            <button
              type="button"
              onClick={() => setIsMessageOpen(true)}
              className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#0b5d44] text-white text-sm font-bold flex items-center gap-2 shadow-md shadow-emerald-950/15 hover:bg-[#084c37] transition-all cursor-pointer whitespace-nowrap"
            >
              <MessageCircle size={17} />
              <span>تواصل مع مشرف المجموعة</span>
            </button>
          )}
        </div>
      </div>

      {/* Parent Portal View Switcher: Son Overview vs Full-Semester Calendar */}
      <div className="flex items-center gap-1 p-1.5 rounded-2xl bg-white/55 border border-white/80 w-fit max-w-full overflow-x-auto">
        <button
          type="button"
          onClick={() => setParentTab('overview')}
          className={`min-h-[40px] px-4 py-1.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
            parentTab === 'overview'
              ? 'bg-[#0b5d44] text-white shadow-sm'
              : 'text-[#28473b] hover:bg-white/70'
          }`}
        >
          <Home size={16} />
          <span>متابعة الابن والجدول الأسبوعي</span>
        </button>
        <button
          type="button"
          onClick={() => setParentTab('calendar')}
          className={`min-h-[40px] px-4 py-1.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
            parentTab === 'calendar'
              ? 'bg-[#0b5d44] text-white shadow-sm'
              : 'text-[#28473b] hover:bg-white/70'
          }`}
        >
          <CalendarDays size={16} />
          <span>الروزنامة الفصلية</span>
        </button>
      </div>

      {parentTab === 'calendar' ? (
        <SemesterCalendarView viewerAudience="parents" viewerGroupId={student.groupId} />
      ) : (
        <>
          {/* Son Overview KPI Strip (Single Elevated Glass Surface with Hairline Dividers) */}
          <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-[#0b261d]/10">
          <div className="pb-4 sm:pb-0 sm:pl-5">
            <span className="text-xs font-bold text-[#4a695c]">نسبة الحضور العامة</span>
            <div className="flex items-baseline gap-2 mt-1.5">
              <span className="font-display font-extrabold text-3xl text-[#0b261d] tabular-nums">
                {attendanceRate}٪
              </span>
              <span className={`text-xs font-bold ${todayStatusMeta.tone}`}>
                {todayStatusMeta.label}
              </span>
            </div>
          </div>

          <div className="py-4 sm:py-0 sm:px-5">
            <span className="text-xs font-bold text-[#4a695c]">المجموعة التربوية</span>
            <div className="mt-1.5">
              <span className="font-display font-extrabold text-2xl text-[#0b261d] block">
                مجموعة {group.name}
              </span>
              <span className="text-xs text-[#4a695c]">
                {group.stageLabel}
                {showSupervisorContact ? ` · ${leadSupervisor.name}` : ''}
              </span>
            </div>
          </div>

          <div className="py-4 sm:py-0 sm:px-5">
            <span className="text-xs font-bold text-[#4a695c]">رصيد النقاط والمستوى</span>
            <div className="flex items-baseline gap-2 mt-1.5">
              <span className="font-display font-extrabold text-3xl text-amber-700 tabular-nums">
                {student.points}
              </span>
              <span className="text-xs font-bold text-emerald-800">{rankInfo.label}</span>
            </div>
          </div>

          <div className="pt-4 sm:pt-0 sm:pr-5">
            <span className="text-xs font-bold text-[#4a695c]">اللقاءات والأنشطة التفاعلية</span>
            <div className="flex items-baseline gap-2 mt-1.5">
              <span className="font-display font-extrabold text-3xl text-[#0b261d] tabular-nums">
                {student.recordedSessionsAttended}
              </span>
              <span className="text-xs text-[#4a695c] tabular-nums">
                من {semesterWeeks} لقاء · {completedProgramItemsCount} أنشطة منجزة
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Focal Card: "ماذا تعلمنا اليوم؟" — Visible ONLY when approved by group supervisor */}
      {partnershipCard.approved && (
        <section className="glass-emerald-focal rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden">
          <div className="relative z-10 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5 max-w-3xl">
                <div className="flex items-center gap-2 text-amber-200 text-xs font-bold">
                  <Home size={15} />
                  <span>
                    بطاقة الشراكة الأسبوعية المعتمدة · الأسبوع {activeWeek} · مجموعة {group.name}
                  </span>
                </div>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
                  ماذا تعلمنا اليوم؟ — {partnershipCard.valueTitle}
                </h2>
                <p className="text-emerald-50/90 text-sm sm:text-base leading-relaxed pt-1">
                  {partnershipCard.summary}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
              {/* Dialogue Question */}
              <div className="rounded-2xl bg-white/12 backdrop-blur-md border border-white/25 p-5 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-amber-200 text-xs font-bold">
                    <MessageSquareQuote size={16} />
                    <span>سؤال حواري مقترح للبيت</span>
                  </div>
                  <p className="text-base font-bold text-white leading-relaxed">
                    «{partnershipCard.homeQuestion}»
                  </p>
                </div>
                <p className="text-xs text-emerald-100/80">
                  ينصح بطرح السؤال في جلسة أسرية هادئة والاستماع لإجابة الابن وتشجيعه.
                </p>
              </div>

              {/* Home Activity */}
              <div className="rounded-2xl bg-white/12 backdrop-blur-md border border-white/25 p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-amber-200 text-xs font-bold">
                    <ShieldCheck size={16} />
                    <span>نشاط منزلي لتعزيز القيمة</span>
                  </div>
                  <p className="text-sm sm:text-base text-emerald-50 leading-relaxed">
                    {partnershipCard.homeActivity}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <span className="text-xs text-emerald-100/90">
                    توثيق النشاط يضيف +١٥ نقطة لرصيد {student.name.split(' ')[0]}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleHomeActivity(student.id)}
                    className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                      student.homeActivityDone
                        ? 'bg-amber-300 text-[#0b261d] hover:bg-amber-200'
                        : 'bg-white text-[#0b5d44] hover:bg-emerald-50 shadow-sm'
                    }`}
                  >
                    <CheckCircle2 size={16} />
                    <span>
                      {student.homeActivityDone
                        ? 'تم تطبيق النشاط المنزلي ✓'
                        : 'توثيق تطبيق النشاط (+١٥ نقطة)'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
            {partnershipCard.approvedCompetitionValues &&
              partnershipCard.approvedCompetitionValues.length > 0 && (
                <div className="rounded-2xl bg-white/12 backdrop-blur-md border border-white/25 p-4 sm:p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-amber-200 text-xs font-bold">
                    <Sparkles size={15} />
                    <span>قيم المسابقات المعتمدة هذا الأسبوع</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {partnershipCard.approvedCompetitionValues.map((cv) => (
                      <div
                        key={cv.competitionId}
                        className="rounded-xl bg-white/12 border border-white/20 px-3.5 py-2.5"
                      >
                        <span className="font-display font-extrabold text-sm text-white block">
                          {cv.valueTitle}
                        </span>
                        <span className="text-xs text-emerald-100/90">
                          عبر مسابقة: {cv.competitionTitle}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </div>
        </section>
      )}

      {/* Weekly Parenting Wisdom + Educational Benefit + Family Activity (Discussion or Game) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* فائدة وحكمة (6 cols) */}
        <div className="lg:col-span-6 glass-panel rounded-3xl p-6 space-y-4 border border-amber-500/25 bg-gradient-to-br from-amber-50/70 via-white/80 to-emerald-50/45 flex flex-col justify-between">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b glass-divider">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-950 bg-amber-500/18 px-3 py-1 rounded-xl border border-amber-600/25">
                <Lightbulb size={15} />
                <span>فائدة وحكمة · الأسبوع {safeSelectedWeek}</span>
              </span>
              <span className="text-[11px] font-bold text-[#4a695c]">
                {weeklyWisdom.wisdomSource}
              </span>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-display font-extrabold text-lg text-[#0b261d]">
                {weeklyWisdom.wisdomTitle}
              </h3>
              <blockquote className="rounded-2xl bg-white/85 border-r-4 border-amber-500 px-4 py-3 text-sm sm:text-base font-bold text-[#1b3a2e] leading-relaxed shadow-xs">
                {weeklyWisdom.wisdomQuote}
              </blockquote>
            </div>

            <div className="rounded-2xl bg-emerald-50/80 border border-emerald-700/15 p-4 space-y-1.5">
              <p className="text-xs font-extrabold text-emerald-900 flex items-center gap-1.5">
                <Sparkles size={14} />
                <span>{weeklyWisdom.educationalBenefitTitle}</span>
              </p>
              <p className="text-xs sm:text-sm text-[#28473b] leading-relaxed">
                {weeklyWisdom.educationalBenefit}
              </p>
            </div>
          </div>
        </div>

        {/* الفعالية الأسرية الأسبوعية (6 cols) */}
        <div className="lg:col-span-6 glass-panel rounded-3xl p-6 space-y-4 border border-sky-500/25 bg-gradient-to-br from-sky-50/70 via-white/80 to-emerald-50/40 flex flex-col justify-between">
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b glass-divider">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-sky-950 bg-sky-500/15 px-3 py-1 rounded-xl border border-sky-600/25">
                {weeklyWisdom.familyActivityType === 'game' ? (
                  <Gamepad2 size={15} />
                ) : (
                  <MessageSquareQuote size={15} />
                )}
                <span>
                  {weeklyWisdom.familyActivityType === 'game'
                    ? 'فعالية أسرية: لعبة عائلية'
                    : 'فعالية أسرية: جلسة نقاش'}
                </span>
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#4a695c]">
                <Clock size={13} />
                {weeklyWisdom.familyActivityDuration}
              </span>
            </div>

            <div className="space-y-1">
              <h3 className="font-display font-extrabold text-lg text-[#0b261d]">
                {weeklyWisdom.familyActivityTitle}
              </h3>
              <p className="text-xs sm:text-sm text-[#355548] leading-relaxed">
                {weeklyWisdom.familyActivityIntro}
              </p>
              {weeklyWisdom.familyActivityMaterials && (
                <p className="text-[11px] font-bold text-sky-900 pt-1">
                  الأدوات: {weeklyWisdom.familyActivityMaterials}
                </p>
              )}
            </div>

            <ol className="space-y-2 rounded-2xl bg-white/85 border border-sky-500/15 p-4">
              {weeklyWisdom.familyActivitySteps.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs sm:text-sm font-semibold text-[#1b3a2e]"
                >
                  <span className="w-5 h-5 rounded-full bg-sky-700 text-white text-[11px] font-extrabold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => toggleParentFamilyActivity(student.id, safeSelectedWeek)}
              className={`min-h-[42px] px-5 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition-all cursor-pointer ${
                isFamilyActivityCompleted
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'bg-sky-700 hover:bg-sky-800 text-white shadow-sm'
              }`}
            >
              <CheckCircle2 size={16} />
              <span>
                {isFamilyActivityCompleted
                  ? 'تم تنفيذ الفعالية الأسرية معاً ✓'
                  : 'تأكيد تنفيذ الفعالية مع الأسرة'}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Weekly Meeting Media Recap: YouTube Video + Instagram Photos (Admin / Support Services) */}
      <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b glass-divider">
          <div>
            <h3 className="font-display font-bold text-xl text-[#0b261d] flex items-center gap-2">
              <PlaySquare size={20} className="text-red-700" />
              <span>ملخص لقاء الأسبوع {safeSelectedWeek} (فيديو وصور)</span>
            </h3>
            <p className="text-xs sm:text-sm text-[#466357] mt-0.5">
              مقطع يوتيوب ملخص اللقاء ومنشور إنستغرام للصور — يُحدَّث من الإدارة أو الخدمات المساندة
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {reachedWeeks.map((w) => {
              const hasMedia = Boolean(
                weeklyMediaSummaries[String(w)]?.youtubeUrl ||
                  weeklyMediaSummaries[String(w)]?.instagramUrl
              );
              return (
                <button
                  key={w}
                  type="button"
                  onClick={() => setSelectedScheduleWeek(w)}
                  className={`min-w-[54px] h-8 px-2.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer tabular-nums transition-colors ${
                    safeSelectedWeek === w
                      ? 'bg-[#0b5d44] text-white shadow-sm'
                      : hasMedia
                      ? 'bg-emerald-600/12 text-emerald-900 border border-emerald-700/25 hover:bg-emerald-600/20'
                      : 'bg-white/55 text-[#5b7569] border border-white/80 hover:bg-white'
                  }`}
                >
                  أسبوع {w}
                  {hasMedia ? ' •' : ''}
                </button>
              );
            })}
          </div>
        </div>

        {!selectedYtEmbed && !selectedIgEmbed ? (
          <div className="rounded-2xl bg-white/55 border border-white/80 p-6 sm:p-8 text-center space-y-1.5">
            <div className="flex items-center justify-center gap-2 text-[#567165]">
              <PlaySquare size={22} className="opacity-65" />
              <ImageIcon size={22} className="opacity-65" />
            </div>
            <p className="font-display font-bold text-sm text-[#0b261d]">
              لم يُنشر ملخص فيديو أو صور للأسبوع {safeSelectedWeek} حتى الآن
            </p>
            <p className="text-xs text-[#4a695c]">
              عند إضافة رابط يوتيوب أو منشور إنستغرام من الإدارة أو الخدمات المساندة سيظهر هنا مباشرة.
            </p>
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 gap-5 items-start ${
              selectedYtEmbed && selectedIgEmbed ? 'lg:grid-cols-2' : ''
            }`}
          >
            {selectedYtEmbed && (
              <div className="rounded-2xl bg-white/70 border border-white/90 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-red-600/12 text-red-700 flex items-center justify-center shrink-0">
                      <PlaySquare size={17} />
                    </span>
                    <span className="font-display font-bold text-sm text-[#0b261d]">
                      {selectedWeekMedia?.youtubeTitle ||
                        `فيديو ملخص لقاء الأسبوع ${safeSelectedWeek}`}
                    </span>
                  </div>
                  {selectedYtExternal && (
                    <a
                      href={selectedYtExternal}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold text-red-700 hover:underline inline-flex items-center gap-1 shrink-0"
                    >
                      <span>مشاهدة على يوتيوب</span>
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>

                <div className="relative aspect-video rounded-2xl overflow-hidden bg-black/5 border border-[#0b261d]/10">
                  <iframe
                    src={selectedYtEmbed}
                    title={
                      selectedWeekMedia?.youtubeTitle ||
                      `فيديو ملخص الأسبوع ${safeSelectedWeek}`
                    }
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="w-full h-full border-0"
                  />
                </div>
              </div>
            )}

            {selectedIgEmbed && (
              <div className="rounded-2xl bg-white/70 border border-white/90 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-pink-600/12 text-pink-700 flex items-center justify-center shrink-0">
                      <ImageIcon size={17} />
                    </span>
                    <span className="font-display font-bold text-sm text-[#0b261d]">
                      {selectedWeekMedia?.instagramCaption ||
                        `ملخص صور الأسبوع ${safeSelectedWeek}`}
                    </span>
                  </div>
                  {selectedIgExternal && (
                    <a
                      href={selectedIgExternal}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold text-pink-700 hover:underline inline-flex items-center gap-1 shrink-0"
                    >
                      <span>فتح على إنستغرام</span>
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>

                <div className="rounded-2xl overflow-hidden bg-white border border-[#0b261d]/10 h-[380px]">
                  <iframe
                    src={selectedIgEmbed}
                    title={
                      selectedWeekMedia?.instagramCaption ||
                      `منشور صور الأسبوع ${safeSelectedWeek}`
                    }
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="w-full h-full border-0"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Bottom Layout (Notes removed from Parent Portal) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {student.weeklyTasks.length > 0 && (
          <section className="lg:col-span-6 glass-panel rounded-3xl p-6 sm:p-7">
            <div className="flex items-center justify-between pb-4 border-b glass-divider">
              <div>
                <h3 className="font-display font-bold text-xl text-[#0b261d]">
                  المهام الأسبوعية للابن
                </h3>
                <p className="text-sm text-[#466357] mt-0.5">
                  المهام المضافة من مشرف مجموعة {group.name}
                </p>
              </div>
              <ListChecks size={20} className="text-emerald-700" />
            </div>

            <div className="divide-y divide-[#0b261d]/8 mt-2">
              {student.weeklyTasks.map((task) => (
                <div key={task.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <span className={task.completed ? 'text-[#0b261d] font-bold block' : 'text-[#375549] font-medium block'}>
                      {task.title}
                    </span>
                    {task.description && (
                      <span className="text-xs text-[#5b7569] block mt-0.5">{task.description}</span>
                    )}
                  </div>
                  <span
                    className={`text-xs font-bold whitespace-nowrap ${
                      task.completed ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {task.completed ? 'مكتملة ✓' : 'قيد التنفيذ'}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Approved Weekly Schedule by Week + Supervisor Contact Card */}
        <div
          className={
            student.weeklyTasks.length > 0
              ? 'lg:col-span-6 space-y-6'
              : showSupervisorContact
              ? 'lg:col-span-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start'
              : 'lg:col-span-12 space-y-6'
          }
        >
          <section
            className={`glass-panel rounded-3xl p-6 sm:p-7 space-y-4 ${
              student.weeklyTasks.length === 0 && showSupervisorContact ? 'lg:col-span-7' : ''
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b glass-divider">
              <div>
                <h3 className="font-display font-bold text-xl text-[#0b261d]">
                  الجدول الأسبوعي لمجموعة {group.name}
                </h3>
                <p className="text-xs sm:text-sm text-[#466357] mt-0.5">
                  يعرض الجدول الأسبوعي المعتمد حسب الأسبوع المختار
                </p>
              </div>
              <CalendarRange size={20} className="text-emerald-700 shrink-0" />
            </div>

            {/* Week Selector for Parent Weekly Schedule (Only reached weeks) */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {reachedWeeks.map((w) => {
                const approved = isScheduleApproved(w, student.groupId);
                return (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setSelectedScheduleWeek(w)}
                    className={`min-w-[66px] h-9 px-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer tabular-nums transition-colors ${
                      safeSelectedWeek === w
                        ? 'bg-[#0b5d44] text-white shadow-sm'
                        : approved
                        ? 'bg-white/75 text-[#0b261d] border border-emerald-700/25 hover:bg-white'
                        : 'bg-white/45 text-[#5b7569] border border-white/75 hover:bg-white/70'
                    }`}
                  >
                    أسبوع {w}
                    {approved ? ' ✓' : ''}
                  </button>
                );
              })}
            </div>

            {isScheduleApproved(safeSelectedWeek, student.groupId) ? (
              <div className="space-y-2">
                {timeSlots.map((slot) => {
                  const entry = scheduleGrid[`${safeSelectedWeek}:${student.groupId}:${slot.id}`];
                  if (slot.isFixed) {
                    return (
                      <div
                        key={slot.id}
                        className="rounded-2xl bg-amber-400/18 border border-amber-500/30 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Lock size={13} className="text-amber-800 shrink-0" />
                          <span className="font-bold text-amber-950 truncate">
                            {slot.fixedLabel}
                          </span>
                        </div>
                        <span className="font-bold text-amber-900 tabular-nums shrink-0" dir="ltr">
                          {slot.from} – {slot.to}
                        </span>
                      </div>
                    );
                  }

                  const slotMeta = entry ? SLOT_TYPE_LABELS[entry.type] : null;
                  return (
                    <div
                      key={slot.id}
                      className={`rounded-2xl border px-3.5 py-3 flex items-center justify-between gap-3 text-xs ${
                        slotMeta ? slotMeta.tone : 'bg-white/55 border-[#0b261d]/10 text-[#5b7569]'
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        {slotMeta && (
                          <span className="text-[10px] font-extrabold opacity-80 block">
                            {slotMeta.label}
                          </span>
                        )}
                        <span className="font-display font-extrabold text-sm block truncate">
                          {entry ? entry.title : 'فترة غير مجدولة'}
                        </span>
                      </div>
                      <span
                        className="inline-flex items-center gap-1 font-bold tabular-nums shrink-0 opacity-85"
                        dir="ltr"
                      >
                        <Clock size={12} />
                        {slot.from} – {slot.to}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl bg-white/60 border border-white/85 p-6 text-center space-y-1.5">
                <p className="font-display font-bold text-sm text-[#0b261d]">
                  الجدول الأسبوعي للأسبوع {safeSelectedWeek} قيد الاعتماد
                </p>
                <p className="text-xs text-[#4a695c] leading-relaxed">
                  سيظهر جدول لقاء مجموعة {group.name} لهذا الأسبوع فور اعتماده من المشرف أو الإدارة.
                </p>
              </div>
            )}
          </section>

          {/* Direct Supervisor Card (Controlled per group by Admin toggle) */}
          {showSupervisorContact && (
            <section
              className={`glass-panel rounded-3xl p-6 sm:p-7 space-y-4 ${
                student.weeklyTasks.length === 0 ? 'lg:col-span-5' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-emerald-800">مشرف المجموعة</span>
                  <h3 className="font-display font-bold text-lg text-[#0b261d] mt-0.5">
                    {leadSupervisor.name}
                  </h3>
                  <p className="text-xs text-[#4a695c] mt-0.5">
                    {leadSupervisor.roleTitle} · {group.character}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#375549] tabular-nums" dir="ltr">
                  <Phone size={13} className="text-emerald-700" />
                  <span>{leadSupervisor.phone}</span>
                </div>
              </div>

              {studentMessages.length > 0 && (
                <div className="pt-3 border-t glass-divider space-y-2.5">
                  <span className="text-xs font-bold text-[#4a695c]">آخر رسالة متبادلة</span>
                  <p className="text-xs text-[#0b261d] bg-white/55 rounded-2xl p-3 border border-white/75 leading-relaxed">
                    {studentMessages[0].text}
                  </p>
                  {studentMessages[0].reply && (
                    <p className="text-xs text-emerald-950 bg-emerald-500/10 rounded-2xl p-3 border border-emerald-700/15 leading-relaxed">
                      <span className="font-bold block mb-0.5">رد المشرف:</span>
                      {studentMessages[0].reply}
                    </p>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() => setIsMessageOpen(true)}
                className="w-full min-h-[44px] glass-control rounded-2xl py-2.5 px-4 text-sm font-bold text-[#0b261d] flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageCircle size={16} className="text-emerald-700" />
                <span>إرسال رسالة سريعة للمشرف</span>
              </button>
            </section>
          )}
        </div>
      </div>
        </>
      )}

      {/* Quick Supervisor Communication Modal */}
      {showSupervisorContact && isMessageOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0b261d]/30 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsMessageOpen(false)}
        >
          <div
            className="glass-modal rounded-3xl max-w-lg w-full p-6 sm:p-7 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-emerald-800">تواصل سريع · مجموعة {group.name}</p>
                <h3 className="font-display font-bold text-xl text-[#0b261d] mt-0.5">
                  مراسلة {leadSupervisor.name}
                </h3>
                <p className="text-xs text-[#4a695c] mt-0.5">
                  بخصوص الابن: {student.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsMessageOpen(false)}
                aria-label="إغلاق النافذة"
                className="w-9 h-9 rounded-xl glass-control flex items-center justify-center cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {studentMessages.length > 0 && (
              <div className="max-h-48 overflow-y-auto space-y-2.5 pl-1">
                {studentMessages.map((m) => (
                  <div key={m.id} className="space-y-1.5">
                    <div className="rounded-2xl bg-white/70 border border-white p-3 text-xs text-[#0b261d]">
                      <div className="flex items-center justify-between text-[11px] text-[#5b7569] mb-1">
                        <span className="font-bold">ولي الأمر</span>
                        <span>{m.timestamp}</span>
                      </div>
                      <p className="leading-relaxed">{m.text}</p>
                    </div>
                    {m.reply && (
                      <div className="rounded-2xl bg-emerald-600/12 border border-emerald-700/15 p-3 text-xs text-emerald-950 mr-4">
                        <span className="font-bold text-[11px] block mb-0.5">{m.supervisorName}</span>
                        <p className="leading-relaxed">{m.reply}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleSendMessage} className="space-y-3">
              <label htmlFor="parent-msg-input" className="block text-xs font-bold text-[#375549]">
                رسالتك إلى المشرف
              </label>
              <textarea
                id="parent-msg-input"
                rows={3}
                value={draftMessage}
                onChange={(e) => setDraftMessage(e.target.value)}
                placeholder="اكتب استفسارك أو ملاحظتك حول تفاعل الابن في البيت..."
                className="w-full glass-input rounded-2xl p-3.5 text-sm text-[#0b261d] resize-none"
                required
              />
              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setIsMessageOpen(false)}
                  className="min-h-[42px] px-4 py-2 rounded-xl glass-control text-sm font-bold text-[#375549] cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-[#0b5d44] text-white text-sm font-bold flex items-center gap-2 hover:bg-[#084c37] transition-colors cursor-pointer"
                >
                  <Send size={15} />
                  <span>إرسال الرسالة</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
