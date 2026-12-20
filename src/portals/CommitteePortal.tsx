import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarDays,
  CalendarRange,
  Check,
  Dumbbell,
  FileText,
  MinusCircle,
  Plus,
  PlusCircle,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { MasterScheduleMatrix } from '../components/MasterScheduleMatrix';
import { MeetingsManager } from '../components/MeetingsManager';
import { MyProgramsTab } from '../components/MyProgramsTab';
import { SemesterCalendarView } from '../components/SemesterCalendarView';
import { useGhiras } from '../context/GhirasContext';
import { getStaffGreeting } from '../utils/staffGreeting';
import { EDUCATIONAL_VALUE_DROPDOWN_OPTIONS, GROUP_MAP, GROUPS } from '../data/seedData';
import {
  CompetitionType,
  GroupId,
  PointCriterionKind,
  ScheduleCellEntry,
  StageId,
  TimeSlotDef,
} from '../types/ghiras';

export const CommitteePortal: React.FC = () => {
  const {
    session,
    students,
    pointLogs,
    semesterWeeks,
    activeWeek,
    setActiveWeek,
    competitions,
    addCompetition,
    deleteCompetition,
    pointCriteria,
    addPointCriterion,
    updatePointCriterion,
    deletePointCriterion,
    awardPoints,
    timeSlots,
    scheduleGrid,
    programEvaluations,
    getStudentWeekAttendance,
  } = useGhiras();

  const [activeTab, setActiveTab] = useState<
    'competitions' | 'my_programs' | 'points' | 'schedule' | 'evaluations' | 'calendar' | 'meetings'
  >('competitions');

  // New competition form state
  const [compTitle, setCompTitle] = useState('');
  const [compType, setCompType] = useState<CompetitionType>('cultural');
  const [compWeek, setCompWeek] = useState<number>(1);
  const [compStage, setCompStage] = useState<'all' | StageId>('all');
  const [compPoints, setCompPoints] = useState<number>(45);
  const [compValueChoice, setCompValueChoice] = useState<string>('');
  const [compEmbeddedValue, setCompEmbeddedValue] = useState('');
  const [compExecutorName, setCompExecutorName] = useState('');
  const [compDesc, setCompDesc] = useState('');
  const [compFilter, setCompFilter] = useState<'all' | CompetitionType>('all');

  // Intra-Group Points Dashboard selected group
  const [dashboardGroupId, setDashboardGroupId] = useState<GroupId>('qabas1');

  // Points Governance Award/Deduct Form
  const [txType, setTxType] = useState<PointCriterionKind>('reward');
  const [awardGroupId, setAwardGroupId] = useState<GroupId>('qabas1');
  const [awardMode, setAwardMode] = useState<'student' | 'multi'>('student');
  const [awardStudentId, setAwardStudentId] = useState<string>('');
  const [selectedAwardStudentIds, setSelectedAwardStudentIds] = useState<string[]>([]);
  const [awardAmount, setAwardAmount] = useState<number>(15);
  const [awardReason, setAwardReason] = useState<string>('الحضور');
  const [awardNote, setAwardNote] = useState<string>('');

  // Add new point criterion state
  const [newCritLabel, setNewCritLabel] = useState('');
  const [newCritType, setNewCritType] = useState<PointCriterionKind>('reward');
  const [newCritPoints, setNewCritPoints] = useState<number>(10);

  const rewardCriteria = useMemo(
    () => pointCriteria.filter((c) => c.kind === 'reward'),
    [pointCriteria]
  );
  const deductionCriteria = useMemo(
    () => pointCriteria.filter((c) => c.kind === 'deduction'),
    [pointCriteria]
  );

  // Selected single group's internal student ranking (STRICTLY intra-group only)
  const selectedGroupStudents = useMemo(
    () =>
      students
        .filter((s) => s.groupId === dashboardGroupId)
        .sort((a, b) => b.points - a.points),
    [students, dashboardGroupId]
  );

  const selectedGroupChartData = useMemo(
    () =>
      selectedGroupStudents.slice(0, 8).map((s) => {
        const parts = s.name.split(' ');
        const shortName = parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1]}` : s.name;
        return {
          name: shortName,
          النقاط: s.points,
        };
      }),
    [selectedGroupStudents]
  );

  const pointsStats = useMemo(() => {
    const totalAdded = pointLogs
      .filter((l) => l.amount > 0)
      .reduce((sum, l) => sum + l.amount, 0);
    const totalDeducted = pointLogs
      .filter((l) => l.amount < 0)
      .reduce((sum, l) => sum + Math.abs(l.amount), 0);
    return {
      totalAdded,
      totalDeducted,
      criteriaCount: pointCriteria.length,
      logsCount: pointLogs.length,
    };
  }, [pointLogs, pointCriteria.length]);

  const studentsInAwardGroup = useMemo(
    () => students.filter((s) => s.groupId === awardGroupId),
    [students, awardGroupId]
  );

  const presentTodayInAwardGroup = useMemo(
    () =>
      studentsInAwardGroup.filter((s) => {
        const st = getStudentWeekAttendance(activeWeek, s.id);
        return st === 'present' || st === 'late';
      }),
    [studentsInAwardGroup, activeWeek, getStudentWeekAttendance]
  );

  const effectiveMultiStudentIds = useMemo(
    () =>
      selectedAwardStudentIds.filter((id) =>
        studentsInAwardGroup.some((s) => s.id === id)
      ),
    [selectedAwardStudentIds, studentsInAwardGroup]
  );

  const toggleMultiAwardStudent = (studentId: string) => {
    setSelectedAwardStudentIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  const effectiveAwardStudentId = studentsInAwardGroup.some((s) => s.id === awardStudentId)
    ? awardStudentId
    : studentsInAwardGroup[0]?.id ?? '';

  const filteredCompetitions = useMemo(() => {
    if (compFilter === 'all') return competitions;
    return competitions.filter((c) => c.type === compFilter);
  }, [competitions, compFilter]);

  const countScheduledUsage = (compId: string) =>
    Object.values(scheduleGrid).filter((cell) => cell.competitionId === compId).length;

  // Competition & Sports programs in activeWeek eligible for Committee evaluation
  const committeeEvaluablePrograms = useMemo(() => {
    const items: {
      groupId: GroupId;
      slot: TimeSlotDef;
      entry: ScheduleCellEntry;
      myEval: (typeof programEvaluations)[number] | null;
      allEvalsCount: number;
    }[] = [];

    timeSlots
      .filter((sl) => !sl.isFixed)
      .forEach((slot) => {
        GROUPS.forEach((g) => {
          const entry = scheduleGrid[`${activeWeek}:${g.id}:${slot.id}`];
          if (
            entry &&
            (entry.type === 'cultural_comp' ||
              entry.type === 'sports_comp' ||
              entry.type === 'sports')
          ) {
            const matching = programEvaluations.filter(
              (ev) =>
                ev.weekNumber === activeWeek && ev.groupId === g.id && ev.slotId === slot.id
            );
            const myEval = matching.find((ev) => ev.evaluatorRole === 'committee') ?? null;
            items.push({
              groupId: g.id,
              slot,
              entry,
              myEval,
              allEvalsCount: matching.length,
            });
          }
        });
      });

    return items;
  }, [timeSlots, scheduleGrid, activeWeek, programEvaluations]);

  const visibleAdminEvaluations = useMemo(
    () =>
      programEvaluations.filter(
        (ev) => ev.evaluatorRole === 'admin' && ev.visibleToTarget === true
      ),
    [programEvaluations]
  );

  const handleCreateCompetition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!compTitle.trim()) return;
    const resolvedValue =
      compValueChoice === 'غير ذلك'
        ? compEmbeddedValue.trim()
        : compValueChoice.trim() || compEmbeddedValue.trim();
    addCompetition({
      title: compTitle.trim(),
      type: compType,
      weekNumber: compWeek,
      targetStage: compStage,
      pointsReward: compPoints,
      embeddedValue: resolvedValue || undefined,
      executorName: compExecutorName.trim() || session?.displayName || undefined,
      description: compDesc.trim() || 'مسابقة رسمية معتمدة من لجنة الفعاليات.',
      createdBy: session?.displayName || 'لجنة الفعاليات',
    });
    setCompTitle('');
    setCompValueChoice('');
    setCompEmbeddedValue('');
    setCompExecutorName('');
    setCompDesc('');
  };

  const handleCommitteeAward = (e: React.FormEvent) => {
    e.preventDefault();
    const targetIds =
      awardMode === 'multi'
        ? effectiveMultiStudentIds
        : effectiveAwardStudentId
        ? [effectiveAwardStudentId]
        : [];
    if (targetIds.length === 0) return;

    const absAmt = Math.max(1, Math.abs(awardAmount));
    const signedAmount = txType === 'deduction' ? -absAmt : absAmt;

    awardPoints({
      studentIds: targetIds,
      amount: signedAmount,
      reason: awardReason.trim() || (txType === 'deduction' ? 'خصم نقاط' : 'مكافأة نقاط'),
      awardedBy: `${session?.displayName || 'لجنة الفعاليات'} (لجنة الفعاليات)`,
      note:
        awardNote.trim() ||
        `${awardReason} — مجموعة ${GROUP_MAP[awardGroupId].name}${
          awardMode === 'multi' ? ` (${targetIds.length} طالباً)` : ''
        }`,
    });
    setAwardNote('');
  };

  const handleAddCriterion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCritLabel.trim()) return;
    addPointCriterion({
      label: newCritLabel.trim(),
      kind: newCritType,
      points: Math.max(1, Math.abs(newCritPoints)),
    });
    setNewCritLabel('');
    setNewCritPoints(10);
  };

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Header & Navigation Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-amber-800 mb-1">
            {getStaffGreeting(session?.displayName)} · صلاحية إشرافية عليا ({session?.displayName})
          </p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0b261d]">
            لجنة الفعاليات
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1.5 rounded-2xl bg-white/55 border border-white/80 overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => setActiveTab('competitions')}
            className={`min-h-[40px] px-4 py-1.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'competitions'
                ? 'bg-[#0b5d44] text-white shadow-sm'
                : 'text-[#28473b] hover:bg-white/70'
            }`}
          >
            <Trophy size={16} />
            <span>صناعة المسابقات ({competitions.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('my_programs')}
            className={`min-h-[40px] px-4 py-1.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'my_programs'
                ? 'bg-[#0b5d44] text-white shadow-sm'
                : 'text-[#28473b] hover:bg-white/70'
            }`}
          >
            <BookOpen size={16} />
            <span>برامجي</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('points')}
            className={`min-h-[40px] px-4 py-1.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'points'
                ? 'bg-[#0b5d44] text-white shadow-sm'
                : 'text-[#28473b] hover:bg-white/70'
            }`}
          >
            <Star size={16} />
            <span>لوحة برنامج النقاط</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('schedule')}
            className={`min-h-[40px] px-4 py-1.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'schedule'
                ? 'bg-[#0b5d44] text-white shadow-sm'
                : 'text-[#28473b] hover:bg-white/70'
            }`}
          >
            <CalendarRange size={16} />
            <span>متابعة الجدول الأسبوعي</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('evaluations')}
            className={`min-h-[40px] px-4 py-1.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'evaluations'
                ? 'bg-[#0b5d44] text-white shadow-sm'
                : 'text-[#28473b] hover:bg-white/70'
            }`}
          >
            <Award size={16} />
            <span>تقييمات الإدارة ({visibleAdminEvaluations.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('calendar')}
            className={`min-h-[40px] px-4 py-1.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'calendar'
                ? 'bg-[#0b5d44] text-white shadow-sm'
                : 'text-[#28473b] hover:bg-white/70'
            }`}
          >
            <CalendarDays size={16} />
            <span>الرزنامة الفصلية</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('meetings')}
            className={`min-h-[40px] px-4 py-1.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'meetings'
                ? 'bg-[#0b5d44] text-white shadow-sm'
                : 'text-[#28473b] hover:bg-white/70'
            }`}
          >
            <FileText size={16} />
            <span>الاجتماعات</span>
          </button>
        </div>
      </div>

      {/* TAB 1: Cultural & Sports Competitions Authoring */}
      {activeTab === 'competitions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Create Competition Form (5 cols) */}
          <section className="lg:col-span-5 glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
            <div className="pb-4 border-b glass-divider">
              <h2 className="font-display font-bold text-xl text-[#0b261d]">
                إضافة مسابقة جاهزة للمجموعات
              </h2>
              <p className="text-xs sm:text-sm text-[#4a695c] mt-1">
                بمجرد اعتماد المسابقة هنا، يظهر اسمها تلقائياً للمشرفين فور اختيار "مسابقة ثقافية" أو
                "مسابقة رياضية" في الجدول الأسبوعي.
              </p>
            </div>

            <form onSubmit={handleCreateCompetition} className="space-y-4">
              <div>
                <span className="block text-xs font-bold text-[#375549] mb-1.5">نوع المسابقة</span>
                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-white/55 border border-white/80">
                  <button
                    type="button"
                    onClick={() => setCompType('cultural')}
                    className={`py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                      compType === 'cultural'
                        ? 'bg-sky-700 text-white'
                        : 'text-[#375549] hover:bg-white/70'
                    }`}
                  >
                    <BookOpen size={15} />
                    <span>مسابقة ثقافية</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompType('sports')}
                    className={`py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                      compType === 'sports'
                        ? 'bg-emerald-700 text-white'
                        : 'text-[#375549] hover:bg-white/70'
                    }`}
                  >
                    <Dumbbell size={15} />
                    <span>مسابقة رياضية</span>
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="comp-title" className="block text-xs font-bold text-[#375549] mb-1.5">
                  اسم المسابقة الجاهز
                </label>
                <input
                  id="comp-title"
                  type="text"
                  required
                  value={compTitle}
                  onChange={(e) => setCompTitle(e.target.value)}
                  placeholder="مثال: سباق فرسان السنة أو بطولة التتابع الذهبي"
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="comp-week" className="block text-xs font-bold text-[#375549] mb-1.5">
                    الأسبوع المستهدف
                  </label>
                  <select
                    id="comp-week"
                    value={compWeek}
                    onChange={(e) => setCompWeek(Number(e.target.value))}
                    className="w-full glass-input rounded-xl px-3 py-2.5 text-sm font-bold text-[#0b261d]"
                  >
                    {Array.from({ length: semesterWeeks }, (_, i) => i + 1).map((w) => (
                      <option key={w} value={w}>
                        الأسبوع {w}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="comp-stage" className="block text-xs font-bold text-[#375549] mb-1.5">
                    الفئة المستهدفة
                  </label>
                  <select
                    id="comp-stage"
                    value={compStage}
                    onChange={(e) => setCompStage(e.target.value as 'all' | StageId)}
                    className="w-full glass-input rounded-xl px-3 py-2.5 text-sm font-bold text-[#0b261d]"
                  >
                    <option value="all">جميع المجموعات (٨)</option>
                    <option value="elementary">ابتدائي (قبس، مجد، باسل)</option>
                    <option value="intermediate_secondary">متوسط وثانوي (سمو، تميز)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="comp-pts" className="block text-xs font-bold text-[#375549] mb-1.5">
                    نقاط الفوز بالمسابقة
                  </label>
                  <input
                    id="comp-pts"
                    type="number"
                    min={10}
                    max={200}
                    step={5}
                    value={compPoints}
                    onChange={(e) => setCompPoints(Number(e.target.value))}
                    className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm font-bold tabular-nums text-[#0b261d]"
                  />
                </div>
                <div>
                  <label htmlFor="comp-value" className="block text-xs font-bold text-[#375549] mb-1.5">
                    القيمة التربوية المصاحبة
                  </label>
                  <select
                    id="comp-value"
                    value={compValueChoice}
                    onChange={(e) => setCompValueChoice(e.target.value)}
                    className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d] font-bold"
                  >
                    <option value="">اختر القيمة التربوية (اختياري)</option>
                    {EDUCATIONAL_VALUE_DROPDOWN_OPTIONS.map((val) => (
                      <option key={val} value={val}>
                        {val}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {compValueChoice === 'غير ذلك' && (
                <div>
                  <label className="block text-xs font-bold text-[#375549] mb-1">
                    اكتب القيمة التربوية المخصصة
                  </label>
                  <input
                    type="text"
                    value={compEmbeddedValue}
                    onChange={(e) => setCompEmbeddedValue(e.target.value)}
                    placeholder="اكتب القيمة التربوية هنا..."
                    className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                  />
                </div>
              )}

              <div>
                <label htmlFor="comp-executor" className="block text-xs font-bold text-[#375549] mb-1.5">
                  المنفّذ (اسم مقدم البرنامج / المشرف المسؤول)
                </label>
                <input
                  id="comp-executor"
                  type="text"
                  value={compExecutorName}
                  onChange={(e) => setCompExecutorName(e.target.value)}
                  placeholder="مثال: أ. مالك الفريح أو لجنة الفعاليات"
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                />
              </div>

              <p className="text-[11px] text-emerald-800 font-semibold -mt-1">
                تصل القيمة التربوية للمشرف في بطاقة الشراكة الأسبوعية، ويظهر البرنامج تلقائياً في تبويب «برامجي» للمنفّذ.
              </p>

              <div>
                <label htmlFor="comp-desc" className="block text-xs font-bold text-[#375549] mb-1.5">
                  وصف وآلية التنفيذ
                </label>
                <textarea
                  id="comp-desc"
                  rows={3}
                  value={compDesc}
                  onChange={(e) => setCompDesc(e.target.value)}
                  placeholder="وصف مختصر لقوانين المسابقة ومحطاتها..."
                  className="w-full glass-input rounded-2xl p-3 text-sm text-[#0b261d] resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[46px] rounded-2xl bg-[#0b5d44] text-white text-sm font-extrabold flex items-center justify-center gap-2 hover:bg-[#084c37] transition-colors cursor-pointer"
              >
                <Plus size={17} />
                <span>اعتماد ونشر المسابقة للجداول</span>
              </button>
            </form>
          </section>

          {/* Competitions Directory (7 cols) */}
          <section className="lg:col-span-7 glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b glass-divider">
              <div>
                <h2 className="font-display font-bold text-xl text-[#0b261d]">
                  المسابقات المعتمدة والجاهزة
                </h2>
                <p className="text-xs sm:text-sm text-[#4a695c] mt-0.5">
                  مربوطة تلقائياً بجداول المشرفين والجدول العام للإدارة
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 rounded-xl bg-white/55 border border-white/80">
                {(
                  [
                    { id: 'all', label: 'الكل' },
                    { id: 'cultural', label: 'ثقافية' },
                    { id: 'sports', label: 'رياضية' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCompFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      compFilter === tab.id
                        ? 'bg-[#0b5d44] text-white'
                        : 'text-[#375549] hover:text-[#0b261d]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-[#0b261d]/8">
              {filteredCompetitions.map((comp) => {
                const usageCount = countScheduledUsage(comp.id);
                const stageText =
                  comp.targetStage === 'all'
                    ? 'جميع المجموعات'
                    : comp.targetStage === 'elementary'
                    ? 'ابتدائي (قبس · مجد · باسل)'
                    : 'متوسط وثانوي (سمو · تميز)';

                return (
                  <div
                    key={comp.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`font-extrabold ${
                            comp.type === 'cultural' ? 'text-sky-800' : 'text-emerald-800'
                          }`}
                        >
                          {comp.type === 'cultural' ? 'مسابقة ثقافية' : 'مسابقة رياضية'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-bold text-[#0b261d] tabular-nums">
                          الأسبوع {comp.weekNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#4a695c]">{stageText}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-bold text-amber-700 tabular-nums">
                          +{comp.pointsReward} نقطة
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-base text-[#0b261d]">
                        {comp.title}
                      </h3>
                      {comp.embeddedValue && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/14 border border-amber-600/25 text-amber-950 text-xs font-extrabold">
                          <Sparkles size={12} className="text-amber-700 shrink-0" />
                          <span>القيمة المصاحبة: {comp.embeddedValue}</span>
                        </div>
                      )}
                      {comp.executorName && (
                        <p className="text-xs font-bold text-[#28473b]">
                          المنفّذ: <span className="text-[#0b5d44]">{comp.executorName}</span>
                        </p>
                      )}
                      <p className="text-sm text-[#4a695c] leading-relaxed">{comp.description}</p>
                      <p className="text-xs text-emerald-800 font-bold pt-0.5 tabular-nums">
                        أُدرجت في جدول {usageCount} {usageCount === 1 ? 'مجموعة' : 'مجموعات'} حالياً
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteCompetition(comp.id)}
                      aria-label="حذف المسابقة"
                      className="p-2 rounded-xl text-rose-700 hover:bg-rose-500/12 self-start cursor-pointer"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: Intra-Group Points Dashboard & Dynamic Criteria */}
      {activeTab === 'points' && (
        <div className="space-y-6">
          {/* Summary KPI Strip */}
          <section className="glass-panel rounded-3xl p-5 sm:p-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-[#0b261d]/10 gap-y-4">
              <div className="lg:pl-5">
                <span className="text-xs font-bold text-[#4a695c]">إجمالي نقاط الإضافة</span>
                <p className="font-display font-extrabold text-2xl sm:text-3xl text-emerald-800 tabular-nums mt-1">
                  +{pointsStats.totalAdded.toLocaleString('ar-SA')}
                </p>
              </div>
              <div className="lg:px-5">
                <span className="text-xs font-bold text-[#4a695c]">إجمالي نقاط الخصم</span>
                <p className="font-display font-extrabold text-2xl sm:text-3xl text-rose-700 tabular-nums mt-1">
                  -{pointsStats.totalDeducted.toLocaleString('ar-SA')}
                </p>
              </div>
              <div className="lg:px-5">
                <span className="text-xs font-bold text-[#4a695c]">معايير النقاط المعتمدة</span>
                <p className="font-display font-extrabold text-2xl sm:text-3xl text-[#0b261d] tabular-nums mt-1">
                  {pointsStats.criteriaCount}
                </p>
                <span className="text-[11px] text-[#5b7569] tabular-nums">
                  {rewardCriteria.length} إضافة · {deductionCriteria.length} خصم
                </span>
              </div>
              <div className="lg:pr-5">
                <span className="text-xs font-bold text-[#4a695c]">إجمالي الحركات المسجلة</span>
                <p className="font-display font-extrabold text-2xl sm:text-3xl text-amber-700 tabular-nums mt-1">
                  {pointsStats.logsCount}
                </p>
              </div>
            </div>
          </section>

          {/* Intra-Group-Only Student Competition Dashboard */}
          <section className="glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b glass-divider">
              <div>
                <h2 className="font-display font-bold text-xl text-[#0b261d] flex items-center gap-2">
                  <Users size={20} className="text-emerald-700" />
                  <span>التنافس الداخلي لطلاب مجموعة {GROUP_MAP[dashboardGroupId].name}</span>
                </h2>
                <p className="text-xs sm:text-sm text-[#4a695c] mt-0.5">
                  برنامج النقاط تنافس داخلي بين طلاب كل مجموعة على حدة فقط دون مقارنة بين المجموعات.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {GROUPS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setDashboardGroupId(g.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      dashboardGroupId === g.id
                        ? 'bg-[#0b5d44] text-white shadow-sm'
                        : 'bg-white/65 text-[#28473b] border border-white/85 hover:bg-white'
                    }`}
                  >
                    {g.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* BarChart of Top Students Inside Selected Group */}
              <div className="lg:col-span-7 rounded-2xl bg-white/60 border border-white/85 p-4">
                <h3 className="text-xs font-bold text-[#375549] mb-3">
                  أعلى ٨ طلاب داخل مجموعة {GROUP_MAP[dashboardGroupId].name}
                </h3>
                <div className="h-64 w-full" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={selectedGroupChartData}
                      margin={{ top: 10, right: 10, left: -12, bottom: 24 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#0b261d14" />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 11, fill: '#28473b', fontWeight: 700 }}
                        interval={0}
                        angle={-18}
                        textAnchor="end"
                      />
                      <YAxis tick={{ fontSize: 11, fill: '#4a695c' }} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: 14,
                          border: '1px solid #d1e7dd',
                          fontSize: 12,
                          direction: 'rtl',
                        }}
                      />
                      <Bar dataKey="النقاط" fill="#0b5d44" radius={[8, 8, 0, 0]} maxBarSize={36} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Ranked Student Table Inside Selected Group */}
              <div className="lg:col-span-5 rounded-2xl bg-white/60 border border-white/85 p-4 space-y-2 max-h-[304px] overflow-y-auto">
                <div className="flex items-center justify-between text-xs font-bold text-[#375549] pb-2 border-b border-[#0b261d]/10">
                  <span>ترتيب طلاب {GROUP_MAP[dashboardGroupId].name}</span>
                  <span className="tabular-nums">{selectedGroupStudents.length} طالباً</span>
                </div>
                <div className="divide-y divide-[#0b261d]/8">
                  {selectedGroupStudents.map((st, idx) => (
                    <div
                      key={st.id}
                      className="py-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-6 h-6 rounded-lg flex items-center justify-center font-extrabold tabular-nums shrink-0 ${
                            idx === 0
                              ? 'bg-amber-400/25 text-amber-900'
                              : idx === 1
                              ? 'bg-slate-400/20 text-slate-800'
                              : idx === 2
                              ? 'bg-orange-400/20 text-orange-900'
                              : 'bg-[#0b261d]/6 text-[#4a695c]'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className="font-bold text-[#0b261d] truncate">{st.name}</span>
                      </div>
                      <span className="font-extrabold text-amber-700 tabular-nums shrink-0">
                        {st.points} نقطة
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Award / Deduct Points Panel (6 cols) */}
            <section className="lg:col-span-6 glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
              <div className="pb-4 border-b glass-divider flex items-center justify-between">
                <div>
                  <h2 className="font-display font-bold text-xl text-[#0b261d]">
                    إضافة أو خصم نقاط للطلاب
                  </h2>
                  <p className="text-xs sm:text-sm text-[#4a695c] mt-0.5">
                    اختر معياراً جاهزاً من الإضافة أو الخصم وطبّقه فوراً
                  </p>
                </div>
                <Award size={20} className="text-amber-600" />
              </div>

              <form onSubmit={handleCommitteeAward} className="space-y-4">
                {/* Reward vs Deduction toggle */}
                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-white/55 border border-white/80">
                  <button
                    type="button"
                    onClick={() => {
                      setTxType('reward');
                      if (rewardCriteria[0]) {
                        setAwardReason(rewardCriteria[0].label);
                        setAwardAmount(rewardCriteria[0].points);
                      }
                    }}
                    className={`py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                      txType === 'reward' ? 'bg-emerald-700 text-white' : 'text-[#375549]'
                    }`}
                  >
                    <PlusCircle size={14} />
                    <span>إضافة نقاط (+)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTxType('deduction');
                      if (deductionCriteria[0]) {
                        setAwardReason(deductionCriteria[0].label);
                        setAwardAmount(deductionCriteria[0].points);
                      }
                    }}
                    className={`py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                      txType === 'deduction' ? 'bg-rose-700 text-white' : 'text-[#375549]'
                    }`}
                  >
                    <MinusCircle size={14} />
                    <span>خصم نقاط (-)</span>
                  </button>
                </div>

                {/* Quick Criterion Chips */}
                <div className="space-y-1.5">
                  <span className="block text-xs font-bold text-[#375549]">
                    اختر من معايير {txType === 'reward' ? 'الإضافة' : 'الخصم'}:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(txType === 'reward' ? rewardCriteria : deductionCriteria).map((crit) => {
                      const active =
                        awardReason === crit.label && Math.abs(awardAmount) === crit.points;
                      return (
                        <button
                          key={crit.id}
                          type="button"
                          onClick={() => {
                            setAwardReason(crit.label);
                            setAwardAmount(crit.points);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer tabular-nums ${
                            txType === 'reward'
                              ? active
                                ? 'bg-emerald-700 text-white border-emerald-700'
                                : 'bg-emerald-600/10 text-emerald-900 border-emerald-700/25 hover:bg-emerald-600/20'
                              : active
                              ? 'bg-rose-700 text-white border-rose-700'
                              : 'bg-rose-600/10 text-rose-900 border-rose-700/25 hover:bg-rose-600/20'
                          }`}
                        >
                          {crit.label} ({txType === 'reward' ? `+${crit.points}` : `-${crit.points}`})
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Target Mode: Single Student vs Selectable Group of Students (works for both + and -) */}
                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-white/55 border border-white/80">
                  <button
                    type="button"
                    onClick={() => setAwardMode('student')}
                    className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                      awardMode === 'student' ? 'bg-[#0b5d44] text-white' : 'text-[#375549]'
                    }`}
                  >
                    طالب محدد
                  </button>
                  <button
                    type="button"
                    onClick={() => setAwardMode('multi')}
                    className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                      awardMode === 'multi' ? 'bg-[#0b5d44] text-white' : 'text-[#375549]'
                    }`}
                  >
                    مجموعة من الطلاب (تحديد متعدد)
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="com-award-group" className="block text-xs font-bold text-[#375549] mb-1">
                      المجموعة
                    </label>
                    <select
                      id="com-award-group"
                      value={awardGroupId}
                      onChange={(e) => {
                        setAwardGroupId(e.target.value as GroupId);
                        setSelectedAwardStudentIds([]);
                      }}
                      className="w-full glass-input rounded-xl px-3 py-2.5 text-sm font-bold text-[#0b261d]"
                    >
                      {GROUPS.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name} ({g.stageLabel})
                        </option>
                      ))}
                    </select>
                  </div>

                  {awardMode === 'student' && (
                    <div>
                      <label htmlFor="com-award-st" className="block text-xs font-bold text-[#375549] mb-1">
                        الطالب
                      </label>
                      <select
                        id="com-award-st"
                        value={effectiveAwardStudentId}
                        onChange={(e) => setAwardStudentId(e.target.value)}
                        className="w-full glass-input rounded-xl px-3 py-2.5 text-sm font-bold text-[#0b261d]"
                      >
                        {studentsInAwardGroup.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} ({s.points} نقطة)
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* Multi-Student Selector Box (Present Today / Select All / Individual Checkboxes) */}
                {awardMode === 'multi' && (
                  <div className="rounded-2xl bg-white/65 border border-white/90 p-3.5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#0b261d] tabular-nums">
                        تحديد الطلاب ({effectiveMultiStudentIds.length} من {studentsInAwardGroup.length})
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedAwardStudentIds(presentTodayInAwardGroup.map((s) => s.id))
                          }
                          className="px-2.5 py-1 rounded-lg bg-emerald-700/12 text-emerald-900 border border-emerald-700/25 text-[11px] font-bold hover:bg-emerald-700/20 cursor-pointer tabular-nums"
                        >
                          الحاضرون اليوم ({presentTodayInAwardGroup.length})
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedAwardStudentIds(studentsInAwardGroup.map((s) => s.id))
                          }
                          className="px-2.5 py-1 rounded-lg bg-white text-[#28473b] border border-[#0b261d]/12 text-[11px] font-bold hover:bg-emerald-50 cursor-pointer"
                        >
                          تحديد الكل
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedAwardStudentIds([])}
                          className="px-2.5 py-1 rounded-lg bg-white text-rose-700 border border-rose-500/20 text-[11px] font-bold hover:bg-rose-50 cursor-pointer"
                        >
                          مسح التحديد
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pl-1">
                      {studentsInAwardGroup.map((st) => {
                        const checked = effectiveMultiStudentIds.includes(st.id);
                        const att = getStudentWeekAttendance(activeWeek, st.id);
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => toggleMultiAwardStudent(st.id)}
                            className={`px-3 py-2 rounded-xl text-xs font-bold border flex items-center justify-between gap-2 text-right transition-colors cursor-pointer ${
                              checked
                                ? 'bg-emerald-700/14 border-emerald-700/35 text-[#0b261d]'
                                : 'bg-white/80 border-[#0b261d]/10 text-[#375549] hover:bg-white'
                            }`}
                          >
                            <span className="inline-flex items-center gap-2 min-w-0">
                              <span
                                className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 border ${
                                  checked
                                    ? 'bg-[#0b5d44] border-[#0b5d44] text-white'
                                    : 'border-[#0b261d]/25 bg-white'
                                }`}
                              >
                                {checked && <Check size={11} />}
                              </span>
                              <span className="truncate">{st.name}</span>
                            </span>
                            <span className="text-[10px] shrink-0 font-extrabold">
                              {att === 'present' ? (
                                <span className="text-emerald-700">حاضر</span>
                              ) : att === 'late' ? (
                                <span className="text-amber-700">متأخر</span>
                              ) : att === 'absent' ? (
                                <span className="text-rose-700">غائب</span>
                              ) : (
                                <span className="text-[#5b7569] tabular-nums">{st.points} ن</span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="com-award-reason" className="block text-xs font-bold text-[#375549] mb-1">
                      المعيار / السبب
                    </label>
                    <input
                      id="com-award-reason"
                      type="text"
                      value={awardReason}
                      onChange={(e) => setAwardReason(e.target.value)}
                      className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="com-award-amt" className="block text-xs font-bold text-[#375549] mb-1">
                      مقدار النقاط
                    </label>
                    <input
                      id="com-award-amt"
                      type="number"
                      min={1}
                      max={200}
                      value={awardAmount}
                      onChange={(e) => setAwardAmount(Math.max(1, Number(e.target.value)))}
                      className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm font-extrabold tabular-nums text-[#0b261d]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="com-award-note" className="block text-xs font-bold text-[#375549] mb-1">
                    ملاحظة توثيقية (اختياري)
                  </label>
                  <input
                    id="com-award-note"
                    type="text"
                    value={awardNote}
                    onChange={(e) => setAwardNote(e.target.value)}
                    placeholder="تفاصيل إضافية للسجل..."
                    className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={awardMode === 'multi' && effectiveMultiStudentIds.length === 0}
                  className={`w-full min-h-[46px] rounded-2xl text-white text-sm font-extrabold transition-colors ${
                    awardMode === 'multi' && effectiveMultiStudentIds.length === 0
                      ? 'bg-[#0b261d]/25 cursor-not-allowed'
                      : txType === 'deduction'
                      ? 'bg-rose-700 hover:bg-rose-800 cursor-pointer'
                      : 'bg-[#0b5d44] hover:bg-[#084c37] cursor-pointer'
                  }`}
                >
                  {awardMode === 'multi'
                    ? effectiveMultiStudentIds.length === 0
                      ? 'اختر طالباً واحداً على الأقل من القائمة أعلاه'
                      : txType === 'deduction'
                      ? `تطبيق خصم -${awardAmount} نقطة على ${effectiveMultiStudentIds.length} طالباً`
                      : `اعتماد وإضافة +${awardAmount} نقطة لـ ${effectiveMultiStudentIds.length} طالباً`
                    : txType === 'deduction'
                    ? `تطبيق خصم -${awardAmount} نقطة على الطالب`
                    : `اعتماد وإضافة +${awardAmount} نقطة للطالب`}
                </button>
              </form>
            </section>

            {/* Dynamic Positive & Deduction Criteria Manager + Audit Log (6 cols) */}
            <section className="lg:col-span-6 glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
              <div className="pb-4 border-b glass-divider flex items-center justify-between">
                <div>
                  <h2 className="font-display font-bold text-xl text-[#0b261d]">
                    معايير الإضافة والخصم
                  </h2>
                  <p className="text-xs sm:text-sm text-[#4a695c] mt-0.5">
                    إضافة وتعديل وحذف معايير النقاط الإيجابية والسلبية للمشرفين واللجنة
                  </p>
                </div>
                <SlidersHorizontal size={19} className="text-emerald-700" />
              </div>

              {/* Add New Criterion Form */}
              <form
                onSubmit={handleAddCriterion}
                className="rounded-2xl bg-white/60 border border-white/85 p-3.5 space-y-2.5 text-xs"
              >
                <span className="font-bold text-[#375549] block">إضافة معيار جديد</span>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <input
                    type="text"
                    required
                    value={newCritLabel}
                    onChange={(e) => setNewCritLabel(e.target.value)}
                    placeholder="اسم المعيار (مثال: حفظ ورد، تعاون...)"
                    className="sm:col-span-5 glass-input rounded-xl px-3 py-2 text-xs text-[#0b261d]"
                  />
                  <select
                    value={newCritType}
                    onChange={(e) => setNewCritType(e.target.value as PointCriterionKind)}
                    className="sm:col-span-3 glass-input rounded-xl px-2.5 py-2 text-xs font-bold text-[#0b261d]"
                  >
                    <option value="reward">إضافة (+)</option>
                    <option value="deduction">خصم (-)</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={newCritPoints}
                    onChange={(e) => setNewCritPoints(Math.max(1, Number(e.target.value)))}
                    className="sm:col-span-2 glass-input rounded-xl px-2 py-2 text-center font-extrabold tabular-nums text-[#0b261d]"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 rounded-xl bg-[#0b5d44] text-white font-bold py-2 px-3 hover:bg-[#084c37] cursor-pointer"
                  >
                    إضافة
                  </button>
                </div>
              </form>

              {/* Positive Criteria List */}
              <div className="space-y-2">
                <h3 className="text-xs font-extrabold text-emerald-800">
                  معايير الإضافة ({rewardCriteria.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {rewardCriteria.map((crit) => (
                    <div
                      key={crit.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-600/8 border border-emerald-700/20"
                    >
                      <span className="font-bold text-emerald-950 truncate">{crit.label}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-emerald-700 font-extrabold">+</span>
                        <input
                          type="number"
                          min={1}
                          max={200}
                          value={crit.points}
                          onChange={(e) =>
                            updatePointCriterion(crit.id, {
                              points: Math.max(1, Number(e.target.value)),
                            })
                          }
                          aria-label={`نقاط ${crit.label}`}
                          className="w-14 glass-input rounded-lg px-1.5 py-1 text-center font-extrabold tabular-nums text-emerald-900"
                        />
                        <button
                          type="button"
                          onClick={() => deletePointCriterion(crit.id)}
                          aria-label={`حذف ${crit.label}`}
                          className="p-1 text-rose-700 hover:bg-rose-500/12 rounded-lg cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Deduction Criteria List */}
              <div className="space-y-2">
                <h3 className="text-xs font-extrabold text-rose-800">
                  معايير الخصم ({deductionCriteria.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {deductionCriteria.map((crit) => (
                    <div
                      key={crit.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-rose-600/8 border border-rose-700/20"
                    >
                      <span className="font-bold text-rose-950 truncate">{crit.label}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-rose-700 font-extrabold">-</span>
                        <input
                          type="number"
                          min={1}
                          max={200}
                          value={crit.points}
                          onChange={(e) =>
                            updatePointCriterion(crit.id, {
                              points: Math.max(1, Number(e.target.value)),
                            })
                          }
                          aria-label={`خصم ${crit.label}`}
                          className="w-14 glass-input rounded-lg px-1.5 py-1 text-center font-extrabold tabular-nums text-rose-900"
                        />
                        <button
                          type="button"
                          onClick={() => deletePointCriterion(crit.id)}
                          aria-label={`حذف ${crit.label}`}
                          className="p-1 text-rose-700 hover:bg-rose-500/12 rounded-lg cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Live Audit Log */}
              <div className="pt-4 border-t glass-divider space-y-2">
                <h3 className="text-xs font-bold text-[#4a695c]">
                  سجل حركة النقاط الأخيرة (إضافة وخصم)
                </h3>
                <div className="divide-y divide-[#0b261d]/8 max-h-48 overflow-y-auto">
                  {pointLogs.slice(0, 10).map((log) => (
                    <div key={log.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <span className="font-bold text-[#0b261d] block truncate">
                          {GROUP_MAP[log.groupId].name} · {log.note}
                        </span>
                        <span className="text-[11px] text-[#5b7569]">
                          بواسطة: {log.awardedBy} · {log.timestamp}
                        </span>
                      </div>
                      <span
                        className={`font-extrabold tabular-nums shrink-0 ${
                          log.amount < 0 ? 'text-rose-700' : 'text-emerald-800'
                        }`}
                      >
                        {log.amount > 0 ? `+${log.amount}` : log.amount}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 3: Master Timetable Oversight (with direct evaluation for competitions/sports) */}
      {activeTab === 'schedule' && (
        <section className="glass-panel rounded-3xl p-6 sm:p-7 space-y-4">
          <div className="pb-3 border-b glass-divider">
            <h2 className="font-display font-bold text-xl text-[#0b261d]">
              متابعة توزيع المسابقات في الجدول العام للمجموعات الثمان
            </h2>
            <p className="text-sm text-[#4a695c] mt-0.5">
              يمكن للجنة الفعاليات تقييم البرامج الرياضية والمسابقات الثقافية والرياضية مباشرة من
              الجدول أو من تبويب التقييم.
            </p>
          </div>
          <MasterScheduleMatrix editable={false} allowTimeConfig={false} evaluatorRole="committee" />
        </section>
      )}

      {/* TAB: My Programs (برامجي) */}
      {activeTab === 'my_programs' && <MyProgramsTab mode="committee" />}

      {/* TAB 4: Admin-Only Published Evaluations (Read-Only) */}
      {activeTab === 'evaluations' && (
        <section className="glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
          <div className="pb-4 border-b glass-divider">
            <h2 className="font-display font-bold text-xl text-[#0b261d]">
              تقييمات الإدارة المعتمدة للعرض
            </h2>
            <p className="text-sm text-[#4a695c] mt-0.5">
              التقييم محصور على الإدارة العليا فقط، وتظهر هنا التقييمات التي اختار المقيّم إظهارها للجنة.
            </p>
          </div>

          {visibleAdminEvaluations.length === 0 ? (
            <div className="rounded-2xl bg-white/60 border border-white/85 p-8 text-center text-sm font-bold text-[#4a695c]">
              لا توجد تقييمات معتمدة للعرض من قِبل الإدارة حالياً.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {visibleAdminEvaluations.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-2xl bg-white/75 border border-white/90 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="px-2 py-0.5 rounded-lg bg-emerald-700/10 text-emerald-900">
                      {ev.targetLabel || GROUP_MAP[ev.groupId]?.name}
                    </span>
                    <span className="text-[#4a695c] tabular-nums">الأسبوع {ev.weekNumber}</span>
                  </div>
                  <h3 className="font-display font-extrabold text-base text-[#0b261d]">
                    {ev.programTitle}
                  </h3>
                  <div className="text-xs font-extrabold text-amber-800 inline-flex items-center gap-1 tabular-nums">
                    <Star size={14} className="fill-amber-400 text-amber-500" />
                    <span>
                      الإعداد {ev.prepQualityRating}/٥ · التنفيذ {ev.executionRating}/٥
                    </span>
                  </div>
                  {ev.notes && (
                    <p className="text-xs text-[#375549] leading-relaxed bg-white/60 rounded-xl p-2.5">
                      {ev.notes}
                    </p>
                  )}
                  <p className="text-[11px] font-bold text-[#567165]">
                    المقيّم: {ev.evaluatorName}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 5: Full-Semester Calendar (الرزنامة الفصلية) */}
      {activeTab === 'calendar' && <SemesterCalendarView viewerAudience="committees" />}

      {/* TAB 6: Committee Meetings, Minutes & Fixed Calendar Schedule */}
      {activeTab === 'meetings' && <MeetingsManager ownerId="committee" />}
    </div>
  );
};

