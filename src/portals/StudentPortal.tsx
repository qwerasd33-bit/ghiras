import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  FileText,
  Flame,
  HelpCircle,
  PlaySquare,
  RotateCcw,
  Sparkles,
  Sprout,
  Star,
  TrendingUp,
  Trophy,
  X,
} from 'lucide-react';
import { DailyChallengeCard } from '../components/DailyChallengeCard';
import { DailySeerahCard } from '../components/DailySeerahCard';
import { SemesterCalendarView } from '../components/SemesterCalendarView';
import { getStudentRank, useGhiras } from '../context/GhirasContext';
import { GROUP_MAP } from '../data/seedData';
import { GroupProgramType } from '../types/ghiras';
import {
  getSafeYouTubeEmbedUrl,
  getSafeYouTubeExternalUrl,
} from '../utils/mediaEmbeds';

const PROGRAM_TYPE_LABELS: Record<GroupProgramType, string> = {
  reading: 'برنامج قراءة',
  photo_tasks: 'مهام بصور إثبات',
  habits: 'فيديو يوتيوب وأسئلة',
  research: 'بحث ومعرفة',
  custom_tasks: 'برنامج تفاعلي',
};

function compressProofPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذّر قراءة الصورة'));
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => resolve(rawUrl);
      img.onload = () => {
        const maxSide = 1000;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export const StudentPortal: React.FC = () => {
  const {
    session,
    students,
    activeStudentId,
    setActiveStudentId,
    activeWeek,
    getAgreedWeekValue,
    toggleTaskCompletion,
    getStudentEffectiveAttendance,
    getStudentAttendanceStreak,
    groupPrograms,
    subGroups,
    programSubmissions,
    submitProgramItem,
    unsubmitProgramItem,
    programQuestions,
    programQuestionAnswers,
    answerProgramQuestion,
    seerahDailyAnswers,
    dailyChallengeCompleted,
  } = useGhiras();

  const [studentTab, setStudentTab] = useState<'journey' | 'calendar'>('journey');

  // Draft proof photos & text reflections keyed by `${programId}:${itemId}`
  const [draftPhotos, setDraftPhotos] = useState<Record<string, string>>({});
  const [draftTexts, setDraftTexts] = useState<Record<string, string>>({});
  const [draftReadingAnswers, setDraftReadingAnswers] = useState<Record<string, string[]>>({});
  const [photoZoomOpen, setPhotoZoomOpen] = useState<boolean>(false);
  // Draft answers for program questions
  const [draftChoices, setDraftChoices] = useState<Record<string, number>>({});
  const [draftQuestionTexts, setDraftQuestionTexts] = useState<Record<string, string>>({});
  const [previewAttachment, setPreviewAttachment] = useState<{
    title: string;
    dataUrl: string;
    fileName?: string;
  } | null>(null);

  const student = useMemo(
    () => students.find((s) => s.id === activeStudentId) ?? students[0],
    [students, activeStudentId]
  );

  const group = GROUP_MAP[student.groupId];
  const agreedValue = getAgreedWeekValue(student.groupId, activeWeek);
  const rankInfo = getStudentRank(student.points);
  const attendanceRate = getStudentEffectiveAttendance(student);
  const attendanceStreak = getStudentAttendanceStreak(student);
  const streakLabel =
    attendanceStreak === 0
      ? 'ابدأ السلسلة السبت'
      : attendanceStreak === 1
        ? 'أسبوع متتالي'
        : attendanceStreak === 2
          ? 'أسبوعان متتاليان'
          : attendanceStreak <= 10
            ? 'أسابيع متتالية'
            : 'أسبوعاً متتالياً';

  const groupRanking = useMemo(() => {
    const peers = students
      .filter((s) => s.groupId === student.groupId)
      .sort((a, b) => b.points - a.points);
    const pos = peers.findIndex((p) => p.id === student.id) + 1;
    return { pos, total: peers.length };
  }, [students, student]);

  const completedTasksCount = student.weeklyTasks.filter((t) => t.completed).length;

  // Interactive supervisor-created programs targeted to this student or their internal sub-group
  const mySubGroupIds = useMemo(
    () =>
      new Set(
        subGroups
          .filter((sg) => sg.groupId === student.groupId && sg.studentIds.includes(student.id))
          .map((sg) => sg.id)
      ),
    [subGroups, student.groupId, student.id]
  );

  const myGroupPrograms = useMemo(
    () =>
      groupPrograms.filter((p) => {
        if (p.groupId !== student.groupId) return false;
        const mode = p.targetMode ?? 'all';
        if (mode === 'all') return true;
        if (mode === 'students') {
          return (p.targetStudentIds ?? []).includes(student.id);
        }
        if (mode === 'subgroups') {
          return (p.targetSubGroupIds ?? []).some((id) => mySubGroupIds.has(id));
        }
        return true;
      }),
    [groupPrograms, student.groupId, student.id, mySubGroupIds]
  );

  // Program questions strictly for student's group
  const myGroupQuestions = useMemo(
    () => programQuestions.filter((q) => q.groupId === student.groupId),
    [programQuestions, student.groupId]
  );

  const unansweredQuestionsCount = useMemo(
    () =>
      myGroupQuestions.filter((q) => !programQuestionAnswers[`${student.id}:${q.id}`]?.isCorrect)
        .length,
    [myGroupQuestions, programQuestionAnswers, student.id]
  );

  // Personal Semester Achievements Summary (everything this student personally accomplished)
  const personalAchievements = useMemo(() => {
    const doneTasks = student.weeklyTasks.filter((t) => t.completed);

    const doneProgramItems: {
      key: string;
      programTitle: string;
      programType: GroupProgramType;
      itemTitle: string;
      weekNumber?: number;
      points: number;
      submittedAt: string;
      hasPhoto: boolean;
      textResponse?: string;
    }[] = [];

    myGroupPrograms.forEach((prog) => {
      prog.items.forEach((item) => {
        const sub = programSubmissions[`${student.id}:${prog.id}:${item.id}`];
        if (sub?.completed) {
          doneProgramItems.push({
            key: `${prog.id}:${item.id}`,
            programTitle: prog.title,
            programType: prog.type,
            itemTitle: item.title,
            weekNumber: item.weekNumber,
            points: item.points,
            submittedAt: sub.submittedAt,
            hasPhoto: Boolean(sub.photoProofDataUrl),
            textResponse: sub.textResponse,
          });
        }
      });
    });

    const readingItemsDone = doneProgramItems.filter((i) => i.programType === 'reading');

    const solvedQuestions = myGroupQuestions.filter(
      (q) => programQuestionAnswers[`${student.id}:${q.id}`]?.isCorrect
    );

    const seerahSolvedDays = Object.values(seerahDailyAnswers).filter(
      (a) => a.studentId === student.id && a.isCorrect
    ).length;

    const seerahAnsweredDays = Object.values(seerahDailyAnswers).filter(
      (a) => a.studentId === student.id
    ).length;

    const challengesDoneDays = Object.keys(dailyChallengeCompleted).filter((k) =>
      k.startsWith(`${student.id}:`)
    ).length;

    const totalCount =
      doneTasks.length +
      doneProgramItems.length +
      solvedQuestions.length +
      seerahAnsweredDays +
      challengesDoneDays;

    return {
      doneTasks,
      doneProgramItems,
      readingItemsDone,
      solvedQuestions,
      seerahSolvedDays,
      seerahAnsweredDays,
      challengesDoneDays,
      totalCount,
    };
  }, [
    student,
    myGroupPrograms,
    programSubmissions,
    myGroupQuestions,
    programQuestionAnswers,
    seerahDailyAnswers,
    dailyChallengeCompleted,
  ]);

  const handleProofFileChange = async (
    key: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressProofPhoto(file);
      setDraftPhotos((prev) => ({ ...prev, [key]: compressed }));
    } catch {
      // Ignore invalid image files
    }
  };

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Contextual Portal Header & Student Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-emerald-800 mb-1">
            بوابة الطالب · مشروع غراس
          </p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0b261d]">
            رحلة البطل القيمية
          </h1>
        </div>

        {!session?.studentId && (
          <div className="flex items-center gap-2.5">
            <label htmlFor="student-picker" className="text-xs font-bold text-[#375549] whitespace-nowrap">
              عرض ملف الطالب:
            </label>
            <div className="relative">
              <select
                id="student-picker"
                value={student.id}
                onChange={(e) => setActiveStudentId(e.target.value)}
                className="glass-input appearance-none rounded-xl pr-3.5 pl-9 py-2.5 text-sm font-bold text-[#0b261d] cursor-pointer min-w-[210px]"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — {GROUP_MAP[s.groupId].name}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#375549]"
              />
            </div>
          </div>
        )}
      </div>

      {/* Student Portal View Switcher: Journey vs Full-Semester Calendar */}
      <div className="flex items-center gap-1 p-1.5 rounded-2xl bg-white/55 border border-white/80 w-fit max-w-full overflow-x-auto">
        <button
          type="button"
          onClick={() => setStudentTab('journey')}
          className={`min-h-[40px] px-4 py-1.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
            studentTab === 'journey'
              ? 'bg-[#0b5d44] text-white shadow-sm'
              : 'text-[#28473b] hover:bg-white/70'
          }`}
        >
          <Sprout size={16} />
          <span>رحلتي وبرامجي</span>
        </button>
        <button
          type="button"
          onClick={() => setStudentTab('calendar')}
          className={`min-h-[40px] px-4 py-1.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
            studentTab === 'calendar'
              ? 'bg-[#0b5d44] text-white shadow-sm'
              : 'text-[#28473b] hover:bg-white/70'
          }`}
        >
          <CalendarDays size={16} />
          <span>الروزنامة الفصلية</span>
        </button>
      </div>

      {studentTab === 'calendar' ? (
        <SemesterCalendarView viewerAudience="students" viewerGroupId={student.groupId} />
      ) : (
        <>
          {/* Focal Emerald Liquid Glass Hero Card */}
          <section className="glass-emerald-focal rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden">
        {/* Subtle Organic Geometric Background Linework */}
        <svg
          viewBox="0 0 600 220"
          className="absolute inset-0 w-full h-full opacity-15 pointer-events-none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <circle cx="80" cy="180" r="140" fill="none" stroke="#fde68a" strokeWidth="1.2" />
          <circle cx="80" cy="180" r="95" fill="none" stroke="#a7f3d0" strokeWidth="1" strokeDasharray="5 5" />
          <path d="M430 220 C450 110, 520 55, 600 35" fill="none" stroke="#ffffff" strokeWidth="1.5" />
          <path d="M480 220 C505 140, 550 95, 600 80" fill="none" stroke="#fde68a" strokeWidth="1.2" />
        </svg>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Student Identity & Rank */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/18 backdrop-blur-md border border-white/35 flex items-center justify-center shrink-0 overflow-hidden">
                {student.photoDataUrl ? (
                  <button
                    type="button"
                    onClick={() => setPhotoZoomOpen(true)}
                    title="اضغط لتكبير الصورة"
                    className="w-full h-full cursor-zoom-in"
                  >
                    <img
                      src={student.photoDataUrl}
                      alt={student.name}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ) : (
                  <Sprout size={32} className="text-amber-200" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-emerald-100/90 text-xs sm:text-sm font-medium">
                  أهلاً بك يا بطل في مجموعة {group.name} · {group.stageLabel} · {student.grade}
                </p>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white mt-0.5 truncate">
                  {student.name}
                </h2>
              </div>
            </div>

            <div className="space-y-2 max-w-xl">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="font-bold text-amber-200">المرتبة الحالية: {rankInfo.label}</span>
                <span className="text-emerald-100 tabular-nums">
                  المتبقي للمرتبة القادمة: {Math.max(0, rankInfo.nextThreshold - student.points)} نقطة
                </span>
              </div>
              <div className="h-3 rounded-full bg-black/20 border border-white/20 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-amber-300 via-yellow-200 to-emerald-200 transition-all duration-500"
                  style={{ width: `${Math.max(8, rankInfo.progressPercent)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Live Points, Rank & Consecutive Attendance Streak */}
          <div className="lg:col-span-5 grid grid-cols-3 gap-2.5 sm:gap-3 pt-2 lg:pt-0 lg:border-r lg:border-white/20 lg:pr-5">
            <div className="rounded-2xl bg-white/12 backdrop-blur-md border border-white/25 p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-amber-200 mb-1">
                <Star size={15} className="fill-amber-300 text-amber-300 shrink-0" />
                <span className="text-[11px] sm:text-xs font-bold">النقاط</span>
              </div>
              <div className="font-display font-extrabold text-xl sm:text-2xl text-white tabular-nums">
                {student.points}
              </div>
            </div>

            <div className="rounded-2xl bg-white/12 backdrop-blur-md border border-white/25 p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-emerald-100 mb-1">
                <TrendingUp size={15} className="shrink-0" />
                <span className="text-[11px] sm:text-xs font-bold">الترتيب</span>
              </div>
              <div className="font-display font-extrabold text-xl sm:text-2xl text-white tabular-nums">
                #{groupRanking.pos}
                <span className="text-[10px] sm:text-[11px] font-medium text-emerald-200/85 block mt-0.5">
                  من {groupRanking.total} · {attendanceRate}٪
                </span>
              </div>
            </div>

            <div
              className={`rounded-2xl backdrop-blur-md border p-3 text-center transition-all ${
                attendanceStreak > 0
                  ? 'bg-gradient-to-b from-orange-500/30 to-amber-600/20 border-orange-300/50 shadow-[0_0_24px_rgba(251,146,60,0.25)]'
                  : 'bg-white/10 border-white/20'
              }`}
              title="عدد الأسابيع المتتالية التي حضر فيها الطالب دون غياب"
            >
              <div className="flex items-center justify-center gap-1 text-orange-200 mb-1">
                <Flame
                  size={16}
                  className={
                    attendanceStreak > 0
                      ? 'fill-orange-400 text-amber-200 shrink-0 drop-shadow-[0_0_6px_rgba(251,146,60,0.85)]'
                      : 'text-white/55 shrink-0'
                  }
                />
                <span className="text-[11px] sm:text-xs font-bold">متتالي</span>
              </div>
              <div className="font-display font-extrabold text-xl sm:text-2xl text-white tabular-nums flex items-center justify-center gap-1">
                <span>{attendanceStreak}</span>
                {attendanceStreak > 0 && (
                  <Flame
                    size={18}
                    className="fill-orange-400 text-amber-200 shrink-0 animate-pulse"
                    aria-hidden="true"
                  />
                )}
              </div>
              <span className="text-[10px] sm:text-[11px] font-medium text-orange-100/90 block mt-0.5 leading-tight">
                {streakLabel}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Two-Column Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Right Column (7 cols): Daily Seerah Quiz + Daily Challenge + Program Questions + Interactive Group Programs */}
        <div className="lg:col-span-7 space-y-6">
          {/* Daily Seerah Question Card (Disabled on Saturday, +2 pts, Difficulty by Group Level) */}
          <DailySeerahCard student={student} />

          {/* Daily Interactive Challenge Card (Riddle / Scramble / Memory Game) */}
          <DailyChallengeCard student={student} />

          {/* Supervisor Program Questions Card */}
          {myGroupQuestions.length > 0 && (
            <section className="glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b glass-divider">
                <div>
                  <h3 className="font-display font-bold text-xl text-[#0b261d] flex items-center gap-2">
                    <HelpCircle size={20} className="text-emerald-700" />
                    <span>أسئلة حول البرنامج</span>
                  </h3>
                  <p className="text-sm text-[#466357] mt-0.5">
                    أجب على أسئلة مشرف مجموعتك واكسب النقاط فوراً عند كل إجابة صحيحة
                  </p>
                </div>
                <span
                  className={`text-xs font-extrabold px-3 py-1 rounded-xl border tabular-nums ${
                    unansweredQuestionsCount > 0
                      ? 'bg-amber-500/15 text-amber-900 border-amber-600/25'
                      : 'bg-emerald-600/12 text-emerald-900 border-emerald-700/20'
                  }`}
                >
                  {unansweredQuestionsCount > 0
                    ? `متبقٍ ${unansweredQuestionsCount} ${unansweredQuestionsCount === 1 ? 'سؤال' : 'أسئلة'}`
                    : 'أجبت على جميع الأسئلة'}
                </span>
              </div>

              <div className="space-y-4">
                {myGroupQuestions.map((question) => {
                  const ansKey = `${student.id}:${question.id}`;
                  const existingAns = programQuestionAnswers[ansKey];
                  const isSolved = Boolean(existingAns?.isCorrect);
                  const isWrongAttempt = Boolean(existingAns && !existingAns.isCorrect);
                  const selectedIdx =
                    draftChoices[question.id] ?? existingAns?.selectedOptionIndex;
                  const draftAnswerText = draftQuestionTexts[question.id] ?? '';

                  return (
                    <div
                      key={question.id}
                      className={`rounded-2xl p-4 sm:p-5 border space-y-3.5 transition-colors ${
                        isSolved
                          ? 'bg-emerald-50/75 border-emerald-700/25'
                          : 'bg-white/70 border-white/90'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#4a695c]">
                            <span className="font-extrabold text-emerald-800">
                              {question.programTitle}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">الأسبوع {question.weekNumber}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {question.kind === 'multiple_choice'
                                ? 'اختيار من متعدد'
                                : 'إجابة مفتوحة'}
                            </span>
                          </div>
                          <h4 className="font-display font-bold text-base text-[#0b261d] leading-relaxed">
                            {question.prompt}
                          </h4>
                        </div>
                        <span
                          className={`text-xs font-extrabold px-2.5 py-1 rounded-xl tabular-nums shrink-0 ${
                            isSolved
                              ? 'bg-emerald-600 text-white'
                              : 'bg-amber-500/15 text-amber-900 border border-amber-600/25'
                          }`}
                        >
                          {isSolved
                            ? `مكتسب +${existingAns?.pointsAwarded ?? question.points} نقطة`
                            : `+${question.points} نقطة`}
                        </span>
                      </div>

                      {isSolved ? (
                        <div className="rounded-xl bg-white/80 border border-emerald-700/15 p-3 flex items-start gap-2.5">
                          <CheckCircle2 size={18} className="text-emerald-700 shrink-0 mt-0.5" />
                          <div className="space-y-0.5 text-xs sm:text-sm">
                            <p className="font-bold text-emerald-900">
                              أحسنت! تم احتساب إجابتك وإضافة {existingAns?.pointsAwarded ?? question.points} نقطة لرصيدك.
                            </p>
                            {question.kind === 'multiple_choice' && question.options ? (
                              <p className="text-[#355548]">
                                الإجابة الصحيحة:{' '}
                                <span className="font-bold">
                                  {question.options[question.correctOptionIndex ?? 0]}
                                </span>
                              </p>
                            ) : (
                              <p className="text-[#355548] leading-relaxed">
                                إجابتك: <span className="font-bold">{existingAns?.textAnswer}</span>
                              </p>
                            )}
                          </div>
                        </div>
                      ) : question.kind === 'multiple_choice' && question.options ? (
                        <div className="space-y-2.5">
                          <div className="grid grid-cols-1 gap-2">
                            {question.options.map((opt, idx) => {
                              const picked = selectedIdx === idx;
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() =>
                                    setDraftChoices((prev) => ({
                                      ...prev,
                                      [question.id]: idx,
                                    }))
                                  }
                                  className={`w-full text-right rounded-xl px-3.5 py-2.5 border text-sm font-semibold transition-all flex items-center gap-2.5 cursor-pointer ${
                                    picked
                                      ? 'bg-[#0b5d44]/10 border-[#0b5d44] text-[#0b261d] shadow-xs'
                                      : 'bg-white/85 border-[#0b261d]/10 text-[#28473b] hover:bg-white'
                                  }`}
                                >
                                  <span
                                    className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center ${
                                      picked
                                        ? 'border-[#0b5d44] bg-[#0b5d44]'
                                        : 'border-[#0b261d]/25'
                                    }`}
                                  >
                                    {picked && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                                  </span>
                                  <span>{opt}</span>
                                </button>
                              );
                            })}
                          </div>

                          {isWrongAttempt && (
                            <p className="text-xs font-bold text-amber-800 bg-amber-500/12 border border-amber-600/20 rounded-xl px-3 py-2">
                              إجابتك السابقة لم تكن صحيحة — فكّر قليلاً واختر إجابة أخرى لتحصل على النقاط!
                            </p>
                          )}

                          <div className="flex justify-end">
                            <button
                              type="button"
                              disabled={typeof selectedIdx !== 'number'}
                              onClick={() =>
                                answerProgramQuestion(student.id, question.id, {
                                  selectedOptionIndex: selectedIdx,
                                })
                              }
                              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors ${
                                typeof selectedIdx === 'number'
                                  ? 'bg-[#0b5d44] text-white hover:bg-[#084c37] cursor-pointer shadow-sm'
                                  : 'bg-[#0b261d]/12 text-[#5b7569] cursor-not-allowed'
                              }`}
                            >
                              <Check size={15} />
                              <span>إرسال الإجابة (+{question.points} نقطة)</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          <textarea
                            rows={2}
                            value={draftAnswerText}
                            onChange={(e) =>
                              setDraftQuestionTexts((prev) => ({
                                ...prev,
                                [question.id]: e.target.value,
                              }))
                            }
                            placeholder="اكتب إجابتك هنا..."
                            className="w-full glass-input rounded-xl p-3 text-sm text-[#0b261d] resize-none"
                          />
                          <div className="flex justify-end">
                            <button
                              type="button"
                              disabled={!draftAnswerText.trim()}
                              onClick={() => {
                                const res = answerProgramQuestion(student.id, question.id, {
                                  textAnswer: draftAnswerText,
                                });
                                if (res.correct) {
                                  setDraftQuestionTexts((prev) => {
                                    const copy = { ...prev };
                                    delete copy[question.id];
                                    return copy;
                                  });
                                }
                              }}
                              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors ${
                                draftAnswerText.trim()
                                  ? 'bg-[#0b5d44] text-white hover:bg-[#084c37] cursor-pointer shadow-sm'
                                  : 'bg-[#0b261d]/12 text-[#5b7569] cursor-not-allowed'
                              }`}
                            >
                              <Check size={15} />
                              <span>حفظ الإجابة (+{question.points} نقطة)</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Interactive Group Programs created by the group supervisor */}
          <section className="glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b glass-divider">
              <div>
                <h3 className="font-display font-bold text-xl text-[#0b261d] flex items-center gap-2">
                  <Sparkles size={20} className="text-emerald-700" />
                  <span>برامج وتحديات مجموعة {group.name}</span>
                </h3>
                <p className="text-sm text-[#466357] mt-0.5">
                  برامج تفاعلية يضيفها مشرف مجموعتك (قراءة، مهام بصور إثبات، مقاطع فيديو يوتيوب وأسئلة وبحث)
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-800 tabular-nums">
                {myGroupPrograms.length} {myGroupPrograms.length === 1 ? 'برنامج' : 'برامج'} نشطة
              </span>
            </div>

            {myGroupPrograms.length === 0 ? (
              <div className="rounded-2xl bg-white/55 border border-white/80 p-8 text-center space-y-2">
                <BookOpen size={28} className="mx-auto text-emerald-700/60" />
                <p className="text-sm font-bold text-[#0b261d]">
                  لا توجد برامج مضافة لمجموعتك حالياً
                </p>
                <p className="text-xs text-[#4a695c]">
                  عندما يضيف مشرف مجموعة {group.name} برنامج قراءة أو مهام تفاعلية سيظهر هنا مباشرة لتنفيذه وكسب النقاط.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {myGroupPrograms.map((program) => {
                  const completedItems = program.items.filter((it) =>
                    Boolean(programSubmissions[`${student.id}:${program.id}:${it.id}`]?.completed)
                  ).length;

                  return (
                    <div
                      key={program.id}
                      className="rounded-2xl bg-white/65 border border-white/90 p-4 sm:p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#0b261d]/8">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-extrabold text-emerald-800">
                              {PROGRAM_TYPE_LABELS[program.type]}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#4a695c]">بإشراف {program.createdBy}</span>
                          </div>
                          <h4 className="font-display font-extrabold text-lg text-[#0b261d]">
                            {program.title}
                          </h4>
                          {program.description && (
                            <p className="text-xs sm:text-sm text-[#4a695c] leading-relaxed">
                              {program.description}
                            </p>
                          )}
                        </div>
                        <span className="text-xs font-extrabold text-emerald-800 bg-emerald-600/10 border border-emerald-700/20 px-3 py-1 rounded-xl tabular-nums shrink-0">
                          أنجزت {completedItems} من {program.items.length}
                        </span>
                      </div>

                      <div className="space-y-3">
                        {program.items.map((item, idx) => {
                          const key = `${program.id}:${item.id}`;
                          const existingSub =
                            programSubmissions[`${student.id}:${program.id}:${item.id}`];
                          const isCompleted = Boolean(existingSub?.completed);
                          const draftPhoto = draftPhotos[key] || '';
                          const draftText = draftTexts[key] || '';
                          const readingQs = item.readingQuestions ?? [];
                          const draftAnswers = draftReadingAnswers[key] ?? [];
                          const allReadingAnswered =
                            readingQs.length === 0 ||
                            readingQs.every((_, qi) => (draftAnswers[qi] ?? '').trim().length > 0);
                          const canSubmit =
                            (!item.requirePhotoProof || Boolean(draftPhoto)) &&
                            (!item.requireTextResponse || draftText.trim().length > 0) &&
                            allReadingAnswered;

                          return (
                            <div
                              key={item.id}
                              className={`rounded-2xl p-4 border transition-colors space-y-3 ${
                                isCompleted
                                  ? 'bg-emerald-600/8 border-emerald-700/25'
                                  : 'bg-white/80 border-[#0b261d]/10'
                              }`}
                            >
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <div className="space-y-1 flex-1 min-w-0">
                                  <div className="flex flex-wrap items-center gap-2 text-xs">
                                    <span className="font-bold text-[#5b7569] tabular-nums">
                                      #{idx + 1}
                                    </span>
                                    {item.weekNumber && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span className="font-bold text-[#375549] tabular-nums">
                                          الأسبوع {item.weekNumber}
                                        </span>
                                      </>
                                    )}
                                    <span aria-hidden="true">·</span>
                                    <span className="font-extrabold text-amber-700 tabular-nums">
                                      +{item.points} نقطة
                                    </span>
                                  </div>
                                  <h5 className="font-bold text-sm sm:text-base text-[#0b261d]">
                                    {item.title}
                                  </h5>
                                  {item.description && (
                                    <p className="text-xs text-[#4a695c] leading-relaxed">
                                      {item.description}
                                    </p>
                                  )}
                                </div>

                                {item.pageAttachmentDataUrl && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPreviewAttachment({
                                        title: item.title,
                                        dataUrl: item.pageAttachmentDataUrl!,
                                        fileName: item.pageAttachmentName,
                                      })
                                    }
                                    className="px-3 py-2 rounded-xl bg-sky-700/12 border border-sky-700/25 text-sky-900 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-sky-700/20 cursor-pointer shrink-0"
                                  >
                                    <FileText size={14} />
                                    <span>عرض الصفحة المرفقة</span>
                                  </button>
                                )}
                              </div>

                              {/* Embedded YouTube Video for Video-Quiz Tasks */}
                              {(() => {
                                const ytEmbed = getSafeYouTubeEmbedUrl(item.youtubeUrl);
                                const ytExternal = getSafeYouTubeExternalUrl(item.youtubeUrl);
                                if (!ytEmbed && !ytExternal) return null;
                                return (
                                  <div className="rounded-2xl bg-rose-500/6 border border-rose-500/20 p-3 space-y-2">
                                    {ytEmbed && (
                                      <div className="aspect-video w-full max-w-xl rounded-xl overflow-hidden bg-black/5 border border-rose-500/20">
                                        <iframe
                                          src={ytEmbed}
                                          title={item.title}
                                          className="w-full h-full"
                                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                          allowFullScreen
                                        />
                                      </div>
                                    )}
                                    {ytExternal && (
                                      <a
                                        href={ytExternal}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-rose-800 hover:underline"
                                      >
                                        <PlaySquare size={14} />
                                        <span>مشاهدة المقطع في يوتيوب</span>
                                      </a>
                                    )}
                                  </div>
                                );
                              })()}

                              {existingSub ? (
                                <div className="pt-2 border-t border-emerald-700/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                  <div className="flex items-center gap-3 min-w-0">
                                    {existingSub.photoProofDataUrl && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setPreviewAttachment({
                                            title: `إثبات: ${item.title}`,
                                            dataUrl: existingSub.photoProofDataUrl!,
                                          })
                                        }
                                        className="w-12 h-12 rounded-xl overflow-hidden border border-emerald-700/30 shrink-0 cursor-pointer"
                                      >
                                        <img
                                          src={existingSub.photoProofDataUrl}
                                          alt="صورة الإثبات"
                                          className="w-full h-full object-cover"
                                        />
                                      </button>
                                    )}
                                    <div className="min-w-0 text-xs">
                                      <span className="font-extrabold text-emerald-800 inline-flex items-center gap-1">
                                        <CheckCircle2 size={14} />
                                        تم التنفيذ بنجاح (+{item.points} نقطة)
                                      </span>
                                      {existingSub.textResponse && (
                                        <p className="text-[#375549] mt-0.5 line-clamp-2">
                                          «{existingSub.textResponse}»
                                        </p>
                                      )}
                                      {readingQs.length > 0 && existingSub.readingAnswers && (
                                        <div className="mt-1.5 space-y-1">
                                          {readingQs.map((qText, qi) => (
                                            <div
                                              key={qi}
                                              className="text-[11px] bg-white/75 rounded-lg px-2 py-1 border border-emerald-700/15"
                                            >
                                              <span className="font-bold text-emerald-900 block">
                                                س{qi + 1}: {qText}
                                              </span>
                                              <span className="text-[#28473b]">
                                                {existingSub.readingAnswers?.[qi] || '—'}
                                              </span>
                                            </div>
                                          ))}
                                        </div>
                                      )}
                                      <span className="text-[11px] text-[#5b7569] block">
                                        {existingSub.submittedAt}
                                      </span>
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      unsubmitProgramItem(student.id, program.id, item.id)
                                    }
                                    className="px-3 py-1.5 rounded-xl bg-white/80 border border-[#0b261d]/12 text-[#375549] text-xs font-bold inline-flex items-center gap-1 hover:bg-white cursor-pointer self-start sm:self-center shrink-0"
                                  >
                                    <RotateCcw size={13} />
                                    <span>تراجع</span>
                                  </button>
                                </div>
                              ) : (
                                <div className="space-y-2.5 pt-1">
                                  {item.requirePhotoProof && (
                                    <div className="flex flex-wrap items-center gap-3">
                                      <label className="px-3.5 py-2 rounded-xl bg-white border border-dashed border-emerald-700/35 text-xs font-bold text-emerald-900 inline-flex items-center gap-1.5 hover:bg-emerald-50/70 cursor-pointer">
                                        <Camera size={14} />
                                        <span>
                                          {draftPhoto ? 'تغيير صورة الإثبات' : 'إرفاق صورة إثبات (مطلوب)'}
                                        </span>
                                        <input
                                          type="file"
                                          accept="image/*"
                                          capture="environment"
                                          onChange={(e) => handleProofFileChange(key, e)}
                                          className="hidden"
                                        />
                                      </label>
                                      {draftPhoto && (
                                        <img
                                          src={draftPhoto}
                                          alt="معاينة الإثبات"
                                          className="w-11 h-11 rounded-xl object-cover border border-emerald-700/30"
                                        />
                                      )}
                                    </div>
                                  )}

                                  {readingQs.length > 0 && (
                                    <div className="rounded-xl bg-emerald-600/6 border border-emerald-700/18 p-3 space-y-2.5">
                                      <span className="text-xs font-extrabold text-emerald-900 block">
                                        {program.type === 'habits' || item.youtubeUrl
                                          ? 'أسئلة على مقطع الفيديو (أجب عنها لإتمام المهمة):'
                                          : 'أسئلة ورد القراءة (أجب عنها لإتمام الخطوة):'}
                                      </span>
                                      {readingQs.map((qText, qi) => (
                                        <div key={qi} className="space-y-1">
                                          <label className="block text-xs font-bold text-[#0b261d]">
                                            {qi + 1}. {qText}
                                          </label>
                                          <textarea
                                            rows={2}
                                            value={draftAnswers[qi] ?? ''}
                                            onChange={(e) => {
                                              const val = e.target.value;
                                              setDraftReadingAnswers((prev) => {
                                                const nextArr = [...(prev[key] ?? [])];
                                                nextArr[qi] = val;
                                                return { ...prev, [key]: nextArr };
                                              });
                                            }}
                                            placeholder="اكتب إجابتك هنا..."
                                            className="w-full glass-input rounded-xl p-2 text-xs text-[#0b261d] resize-none"
                                          />
                                        </div>
                                      ))}
                                    </div>
                                  )}

                                  {item.requireTextResponse && (
                                    <textarea
                                      rows={2}
                                      value={draftText}
                                      onChange={(e) =>
                                        setDraftTexts((prev) => ({
                                          ...prev,
                                          [key]: e.target.value,
                                        }))
                                      }
                                      placeholder="اكتب الفائدة أو ملخص ما أنجزته (مطلوب)..."
                                      className="w-full glass-input rounded-xl p-2.5 text-xs sm:text-sm text-[#0b261d] resize-none"
                                    />
                                  )}

                                  <div className="flex justify-end">
                                    <button
                                      type="button"
                                      disabled={!canSubmit}
                                      onClick={() => {
                                        submitProgramItem(student.id, program.id, item.id, {
                                          photoProofDataUrl: draftPhoto || undefined,
                                          textResponse: draftText.trim() || undefined,
                                          readingAnswers:
                                            readingQs.length > 0
                                              ? readingQs.map((_, qi) => (draftAnswers[qi] ?? '').trim())
                                              : undefined,
                                        });
                                        setDraftPhotos((prev) => {
                                          const copy = { ...prev };
                                          delete copy[key];
                                          return copy;
                                        });
                                        setDraftTexts((prev) => {
                                          const copy = { ...prev };
                                          delete copy[key];
                                          return copy;
                                        });
                                        setDraftReadingAnswers((prev) => {
                                          const copy = { ...prev };
                                          delete copy[key];
                                          return copy;
                                        });
                                      }}
                                      className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors ${
                                        canSubmit
                                          ? 'bg-[#0b5d44] text-white hover:bg-[#084c37] cursor-pointer shadow-sm'
                                          : 'bg-[#0b261d]/12 text-[#5b7569] cursor-not-allowed'
                                      }`}
                                    >
                                      <Check size={15} />
                                      <span>تأكيد التنفيذ (+{item.points} نقطة)</span>
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Weekly Values Path & Tasks (Shown ONLY when supervisor adds weekly tasks) */}
          {student.weeklyTasks.length > 0 && (
            <section className="glass-panel rounded-3xl p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b glass-divider">
                <div>
                  <h3 className="font-display font-bold text-xl text-[#0b261d]">
                    مسار القيم والمهام الأسبوعية
                  </h3>
                  <p className="text-sm text-[#466357] mt-0.5">
                    قيمة الأسبوع {activeWeek}: {agreedValue?.title ?? group.weeklyValueTitle} · أُنجز{' '}
                    <span className="font-bold text-emerald-800 tabular-nums">
                      {completedTasksCount} من {student.weeklyTasks.length}
                    </span>
                  </p>
                </div>
                <span className="text-xs font-bold text-amber-800 tabular-nums">
                  انقر "تم الإنجاز" لرفع رصيدك فوراً
                </span>
              </div>

              <div className="divide-y divide-[#0b261d]/8 mt-2">
                {student.weeklyTasks.map((task) => (
                  <div
                    key={task.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
                  >
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs text-[#4a695c]">
                        <span className="font-bold text-amber-700 tabular-nums">+{task.points} نقطة</span>
                        {task.completed && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-bold text-emerald-700">مكتملة</span>
                          </>
                        )}
                      </div>
                      <h4
                        className={`font-bold text-base leading-snug ${
                          task.completed ? 'text-[#557266] line-through' : 'text-[#0b261d]'
                        }`}
                      >
                        {task.title}
                      </h4>
                      <p className="text-sm text-[#4a695c] leading-relaxed">{task.description}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleTaskCompletion(student.id, task.id)}
                      className={`min-h-[44px] px-4 py-2 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                        task.completed
                          ? 'bg-emerald-700/12 text-emerald-900 border border-emerald-700/25 hover:bg-emerald-700/20'
                          : 'bg-[#0b5d44] text-white shadow-md shadow-emerald-950/15 hover:bg-[#084c37] active:scale-[0.98]'
                      }`}
                    >
                      {task.completed ? (
                        <>
                          <CheckCircle2 size={17} className="text-emerald-700" />
                          <span>تم الإنجاز</span>
                        </>
                      ) : (
                        <>
                          <Check size={17} />
                          <span>تأكيد الإنجاز</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Left Column (5 cols): Personal Semester Achievements Journal */}
        <div className="lg:col-span-5 space-y-6">
          <section className="glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
            <div className="pb-4 border-b glass-divider flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-xl text-[#0b261d] flex items-center gap-2">
                  <Trophy size={20} className="text-amber-600" />
                  <span>حصاد إنجازاتي هذا الفصل</span>
                </h3>
                <p className="text-sm text-[#466357] mt-0.5">
                  سجلّك الشخصي لكل ما أنجزته من مهام وبرامج وقراءة وتحديات
                </p>
              </div>
              <span className="text-xs font-extrabold px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-950 border border-amber-600/25 tabular-nums shrink-0">
                {personalAchievements.totalCount} إنجاز
              </span>
            </div>

            {/* Individual KPI Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-emerald-50/80 border border-emerald-700/15 p-3 text-center">
                <span className="text-[11px] font-bold text-emerald-900 block">مقدار القراءة</span>
                <span className="font-display font-extrabold text-2xl text-[#0b261d] tabular-nums">
                  {personalAchievements.readingItemsDone.length}
                </span>
                <span className="text-[10px] font-medium text-[#4a695c] block">
                  ورد / مادة مقروءة
                </span>
              </div>

              <div className="rounded-2xl bg-white/75 border border-white p-3 text-center">
                <span className="text-[11px] font-bold text-[#1b3a2e] block">برامج المجموعة</span>
                <span className="font-display font-extrabold text-2xl text-[#0b261d] tabular-nums">
                  {personalAchievements.doneProgramItems.length}
                </span>
                <span className="text-[10px] font-medium text-[#4a695c] block">عنصر مكتمل</span>
              </div>

              <div className="rounded-2xl bg-white/75 border border-white p-3 text-center">
                <span className="text-[11px] font-bold text-[#1b3a2e] block">المهام الأسبوعية</span>
                <span className="font-display font-extrabold text-2xl text-[#0b261d] tabular-nums">
                  {personalAchievements.doneTasks.length}
                </span>
                <span className="text-[10px] font-medium text-[#4a695c] block">مهمة منجزة</span>
              </div>

              <div className="rounded-2xl bg-amber-50/80 border border-amber-600/20 p-3 text-center">
                <span className="text-[11px] font-bold text-amber-950 block">السيرة والتحديات</span>
                <span className="font-display font-extrabold text-2xl text-[#0b261d] tabular-nums">
                  {personalAchievements.seerahSolvedDays +
                    personalAchievements.challengesDoneDays +
                    personalAchievements.solvedQuestions.length}
                </span>
                <span className="text-[10px] font-medium text-[#4a695c] block">
                  إجابة وتحدٍّ ناجح
                </span>
              </div>
            </div>

            {personalAchievements.totalCount === 0 ? (
              <div className="rounded-2xl bg-white/55 border border-white/80 p-7 text-center space-y-2">
                <Sprout size={30} className="mx-auto text-emerald-700/55" />
                <p className="font-bold text-sm text-[#0b261d]">بداية مشرقة تنتظرك!</p>
                <p className="text-xs text-[#4a695c] leading-relaxed">
                  كل مهمة تنجزها أو ورد تقرؤه أو سؤال تجيب عليه أو تحدٍّ تحلّه سيُوثَّق هنا باسمك طوال الفصل الدراسي.
                </p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[560px] overflow-y-auto pl-1">
                {/* Reading & Program Achievements */}
                {personalAchievements.doneProgramItems.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-extrabold text-emerald-900 flex items-center gap-1.5">
                      <BookOpen size={14} />
                      <span>ما أنجزته من برامج المجموعة والقراءة ({personalAchievements.doneProgramItems.length})</span>
                    </h4>
                    <div className="space-y-2">
                      {personalAchievements.doneProgramItems.map((item) => (
                        <div
                          key={item.key}
                          className="rounded-xl bg-emerald-50/70 border border-emerald-700/15 p-3 space-y-1"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span className="text-[10px] font-extrabold text-emerald-800 block">
                                {PROGRAM_TYPE_LABELS[item.programType]} · {item.programTitle}
                                {item.weekNumber ? ` · أسبوع ${item.weekNumber}` : ''}
                              </span>
                              <p className="text-xs sm:text-sm font-bold text-[#0b261d]">
                                {item.itemTitle}
                              </p>
                            </div>
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-emerald-700 text-white shrink-0 tabular-nums">
                              +{item.points}
                            </span>
                          </div>
                          {item.textResponse && (
                            <p className="text-[11px] text-[#355548] line-clamp-2">
                              «{item.textResponse}»
                            </p>
                          )}
                          <div className="flex items-center gap-2 text-[10px] text-[#567165]">
                            <CheckCircle2 size={11} className="text-emerald-700" />
                            <span>{item.submittedAt}</span>
                            {item.hasPhoto && <span>· مرفق صورة إثبات</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Weekly Tasks Done */}
                {personalAchievements.doneTasks.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-extrabold text-[#1b3a2e] flex items-center gap-1.5">
                      <CheckCircle2 size={14} className="text-emerald-700" />
                      <span>المهام الأسبوعية المنجزة ({personalAchievements.doneTasks.length})</span>
                    </h4>
                    <div className="space-y-1.5">
                      {personalAchievements.doneTasks.map((t) => (
                        <div
                          key={t.id}
                          className="rounded-xl bg-white/80 border border-white px-3 py-2 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#0b261d] truncate">{t.title}</p>
                            <span className="text-[10px] text-[#567165]">{t.valueCategory}</span>
                          </div>
                          <span className="text-[10px] font-extrabold text-emerald-800 shrink-0 tabular-nums">
                            +{t.points}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Program Questions Solved */}
                {personalAchievements.solvedQuestions.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-extrabold text-[#1b3a2e] flex items-center gap-1.5">
                      <HelpCircle size={14} className="text-sky-700" />
                      <span>أسئلة البرنامج المجابة ({personalAchievements.solvedQuestions.length})</span>
                    </h4>
                    <div className="space-y-1.5">
                      {personalAchievements.solvedQuestions.map((q) => (
                        <div
                          key={q.id}
                          className="rounded-xl bg-sky-50/70 border border-sky-600/15 px-3 py-2 flex items-center justify-between gap-2"
                        >
                          <p className="text-xs font-bold text-[#0b261d] line-clamp-1">{q.prompt}</p>
                          <span className="text-[10px] font-extrabold text-sky-900 shrink-0 tabular-nums">
                            +{q.points}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Daily Seerah & Daily Challenges Summary */}
                {(personalAchievements.seerahAnsweredDays > 0 ||
                  personalAchievements.challengesDoneDays > 0) && (
                  <div className="rounded-2xl bg-amber-50/75 border border-amber-600/20 p-3.5 space-y-1.5 text-xs font-bold text-amber-950">
                    <p className="flex items-center gap-1.5">
                      <Sparkles size={14} className="text-amber-700" />
                      <span>الاستمرارية اليومية</span>
                    </p>
                    {personalAchievements.seerahAnsweredDays > 0 && (
                      <p className="text-[11px] font-semibold text-[#355548] tabular-nums">
                        • أجبت على سؤال السيرة في {personalAchievements.seerahAnsweredDays}{' '}
                        {personalAchievements.seerahAnsweredDays === 1 ? 'يوم' : 'أيام'} (منها{' '}
                        {personalAchievements.seerahSolvedDays} صحيحة)
                      </p>
                    )}
                    {personalAchievements.challengesDoneDays > 0 && (
                      <p className="text-[11px] font-semibold text-[#355548] tabular-nums">
                        • أكملت التحدي اليومي في {personalAchievements.challengesDoneDays}{' '}
                        {personalAchievements.challengesDoneDays === 1 ? 'يوم' : 'أيام'}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
        </>
      )}

      {/* Attachment / Reading Page / Proof Photo Preview Modal */}
      {previewAttachment && (
        <div
          className="fixed inset-0 z-50 bg-[#0b261d]/45 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewAttachment(null)}
        >
          <div
            className="glass-modal rounded-3xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b glass-divider flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-display font-bold text-lg text-[#0b261d] truncate">
                  {previewAttachment.title}
                </h3>
                {previewAttachment.fileName && (
                  <p className="text-xs text-[#4a695c] truncate">{previewAttachment.fileName}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setPreviewAttachment(null)}
                aria-label="إغلاق المعاينة"
                className="w-9 h-9 rounded-xl glass-control flex items-center justify-center cursor-pointer shrink-0"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-4 overflow-auto flex-1 flex items-center justify-center bg-white/60">
              {previewAttachment.dataUrl.startsWith('data:application/pdf') ? (
                <iframe
                  src={previewAttachment.dataUrl}
                  title={previewAttachment.title}
                  className="w-full h-[68vh] rounded-xl border border-[#0b261d]/10"
                />
              ) : (
                <img
                  src={previewAttachment.dataUrl}
                  alt={previewAttachment.title}
                  className="max-w-full max-h-[70vh] rounded-2xl object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {photoZoomOpen && student.photoDataUrl && (
        <div
          className="fixed inset-0 z-[100] bg-[#061812]/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setPhotoZoomOpen(false)}
        >
          <div
            className="relative max-w-md w-full bg-white/95 rounded-3xl p-4 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-display font-extrabold text-base text-[#0b261d] truncate">
                {student.name}
              </p>
              <button
                type="button"
                onClick={() => setPhotoZoomOpen(false)}
                aria-label="إغلاق الصورة"
                className="w-9 h-9 rounded-xl glass-control flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <img
              src={student.photoDataUrl}
              alt={student.name}
              className="w-full max-h-[70vh] object-contain rounded-2xl bg-[#0b261d]/5"
            />
          </div>
        </div>
      )}
    </div>
  );
};

