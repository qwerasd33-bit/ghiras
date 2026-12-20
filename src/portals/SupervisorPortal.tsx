import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookMarked,
  BookOpen,
  Briefcase,
  CalendarClock,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClipboardCheck,
  Clock,
  Compass,
  FileText,
  Gamepad2,
  Home,
  KeyRound,
  LayoutDashboard,
  ListChecks,
  Lock,
  MessageCircle,
  MessageSquarePlus,
  MinusCircle,
  Plus,
  PlusCircle,
  Receipt,
  Search,
  Send,
  Shirt,
  Sparkles,
  Star,
  Trash2,
  UserCheck,
  UserMinus,
  Users,
  X,
} from 'lucide-react';
import { DesignStudio } from '../components/DesignStudio';
import { MasterScheduleMatrix } from '../components/MasterScheduleMatrix';
import { MeetingsManager } from '../components/MeetingsManager';
import { MyProgramsTab } from '../components/MyProgramsTab';
import { ScheduleSlotModal } from '../components/ScheduleSlotModal';
import { SemesterCalendarView } from '../components/SemesterCalendarView';
import { StudentSocialProfileModal } from '../components/StudentSocialProfileModal';
import { SupervisorFinanceAndSupportTab } from '../components/SupervisorFinanceAndSupportTab';
import { SupervisorPersonalHome } from '../components/SupervisorPersonalHome';
import { SupervisorProgramsTab } from '../components/SupervisorProgramsTab';
import { SupervisorSubGroupsTab } from '../components/SupervisorSubGroupsTab';
import { SupervisorTripsTab } from '../components/SupervisorTripsTab';
import { useGhiras } from '../context/GhirasContext';
import { getStaffGreeting } from '../utils/staffGreeting';
import { DELIVERY_METHODS, FAMILY_LABELS, GROUP_TO_FAMILY } from '../data/officialCurriculum';
import {
  GROUP_MAP,
  NEGATIVE_TRAIT_OPTIONS,
  POSITIVE_TRAIT_OPTIONS,
  TOOLKIT_ITEMS,
} from '../data/seedData';
import {
  AttendanceStatus,
  CompetitionValueItem,
  PlanImpactRating,
  PointCriterionKind,
  ProgramSlotType,
  ScheduleCellEntry,
  TimeSlotDef,
  ToolkitCategory,
  ToolkitItem,
  TraitPlanItem,
} from '../types/ghiras';
import { buildWhatsAppUrl, evaluateStudentAttendanceAlerts } from '../utils/studentAlerts';

const SLOT_STYLE: Record<ProgramSlotType, { label: string; tone: string }> = {
  qimi: { label: 'برنامج قيمي', tone: 'bg-amber-400/22 border-amber-500/40 text-amber-950' },
  cultural_comp: { label: 'مسابقة ثقافية', tone: 'bg-sky-400/22 border-sky-500/40 text-sky-950' },
  sports_comp: { label: 'مسابقة رياضية', tone: 'bg-lime-500/22 border-lime-600/40 text-lime-950' },
  sports: { label: 'برنامج رياضي', tone: 'bg-emerald-500/22 border-emerald-600/40 text-emerald-950' },
  skills: { label: 'برنامج مهاري', tone: 'bg-violet-400/20 border-violet-500/40 text-violet-950' },
  other: { label: 'فقرة مخصصة', tone: 'bg-white/75 border-emerald-900/15 text-[#0b261d]' },
};

export const SupervisorPortal: React.FC = () => {
  const {
    session,
    students,
    notes,
    messages,
    invoices,
    purchaseRequests,
    designRequests,
    activeSupervisorGroupId,
    semesterWeeks,
    activeWeek,
    setActiveWeek,
    curriculumPlans,
    addCurriculumGoal,
    deleteCurriculumGoal,
    updateGoalAssignment,
    submitGroupPlanForApproval,
    getGroupFamilyGoals,
    getAgreedWeekValue,
    timeSlots,
    scheduleGrid,
    competitions,
    isScheduleApproved,
    toggleScheduleApproval,
    getStudentWeekAttendance,
    setStudentWeekAttendance,
    getStudentWeekUniform,
    setStudentWeekUniform,
    programEvaluations,
    getParentContactRecord,
    getPartnershipCard,
    savePartnershipCard,
    addWeeklyTask,
    deleteWeeklyTask,
    pointCriteria,
    awardPoints,
    addPedagogicalNote,
    addNoteFollowUpPlan,
    setNoteTraitImpact,
    setNoteTreatmentImpact,
    toggleNoteTreatmentCompleted,
    toggleNoteTraitCompleted,
    replyParentMessage,
    completedToolkitByGroup,
    toggleToolkitCompleted,
    groupPrograms,
    programQuestions,
    subGroups,
    tripPlans,
    motivationalProgram,
    referNoteToConsultant,
    updateParentAbsenceReply,
    sendAnnouncement,
    notify,
  } = useGhiras();

  const groupId = session?.groupId ?? activeSupervisorGroupId;
  const activeGroup = GROUP_MAP[groupId];
  const supervisorDisplayName = session?.displayName ?? activeGroup.supervisors[0].name;

  const groupTripsCount = useMemo(
    () => tripPlans.filter((t) => t.groupId === groupId).length,
    [tripPlans, groupId]
  );

  const [activeTab, setActiveTab] = useState<
    | 'my_home'
    | 'attendance'
    | 'all_points'
    | 'my_programs'
    | 'schedule'
    | 'subgroups'
    | 'programs'
    | 'notes_messages'
    | 'calendar'
    | 'meetings'
    | 'trips'
    | 'curriculum'
    | 'finance_support'
    | 'toolkit'
    | 'dashboard'
  >('my_home');
  const [studentSearch, setStudentSearch] = useState('');
  const [pointsSort, setPointsSort] = useState<'desc' | 'asc' | 'name'>('desc');
  const [pointsQuery, setPointsQuery] = useState('');
  const [showOtherGroupsSchedule, setShowOtherGroupsSchedule] = useState(false);
  const [showDesignStudioInSchedule, setShowDesignStudioInSchedule] = useState(false);
  const [referOnCreate, setReferOnCreate] = useState(false);

  // Dedicated Attendance Week Switcher (allows reviewing/editing past weeks clearly)
  const [attendanceWeek, setAttendanceWeek] = useState<number>(activeWeek);

  // Official Curriculum Bag filter state + Custom Group Extra Goal form
  const [goalDomainFilter, setGoalDomainFilter] = useState<string>('الكل');
  const [goalAssignFilter, setGoalAssignFilter] = useState<'all' | 'assigned' | 'unassigned'>('all');
  const [goalSearch, setGoalSearch] = useState('');
  const [expandedGoalId, setExpandedGoalId] = useState<string | null>(null);
  const [showExtraGoalForm, setShowExtraGoalForm] = useState(false);
  const [extraGoalDomain, setExtraGoalDomain] = useState('الأخلاقي');
  const [extraGoalStandard, setExtraGoalStandard] = useState('');
  const [extraGoalTitle, setExtraGoalTitle] = useState('');

  // Schedule slot picker modal state
  const [selectedSlot, setSelectedSlot] = useState<TimeSlotDef | null>(null);

  // Confidential Student Details / Photo / PIN / Social Profile modal (NO WhatsApp for Supervisor)
  const [socialStudentId, setSocialStudentId] = useState<string | null>(null);

  // Emergency Zero-Prep Toolkit state
  const [toolkitFilter, setToolkitFilter] = useState<'الكل' | ToolkitCategory>('الكل');
  const [selectedToolkit, setSelectedToolkit] = useState<ToolkitItem | null>(null);

  // Dynamic Points (Reward / Deduction) modal state + multi-student selection
  const [pointsModal, setPointsModal] = useState<{
    open: boolean;
    mode: 'single' | 'group';
    studentId?: string;
  }>({ open: false, mode: 'single' });
  const [selectedGroupPointIds, setSelectedGroupPointIds] = useState<string[]>([]);
  const [pointsTxType, setPointsTxType] = useState<PointCriterionKind>('reward');
  const [pointsReason, setPointsReason] = useState<string>('الحضور');
  const [pointsAmount, setPointsAmount] = useState<number>(15);
  const [pointsNote, setPointsNote] = useState<string>('');

  // Weekly Partnership Card editor state (for activeWeek) + Competition values approval
  const currentCard = getPartnershipCard(activeWeek, groupId);
  const [cardValueTitle, setCardValueTitle] = useState(currentCard.valueTitle);
  const [cardSummary, setCardSummary] = useState(currentCard.summary);
  const [cardHomeQuestion, setCardHomeQuestion] = useState(currentCard.homeQuestion);
  const [cardHomeActivity, setCardHomeActivity] = useState(currentCard.homeActivity);
  const [selectedCompValueIds, setSelectedCompValueIds] = useState<string[]>(
    (currentCard.approvedCompetitionValues ?? []).map((c) => c.competitionId)
  );

  useEffect(() => {
    const fresh = getPartnershipCard(activeWeek, groupId);
    setCardValueTitle(fresh.valueTitle);
    setCardSummary(fresh.summary);
    setCardHomeQuestion(fresh.homeQuestion);
    setCardHomeActivity(fresh.homeActivity);
    setSelectedCompValueIds((fresh.approvedCompetitionValues ?? []).map((c) => c.competitionId));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeWeek, groupId]);

  // Add Weekly Task form state (without value categories)
  const [taskTargetStudentId, setTaskTargetStudentId] = useState<string>('all');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPoints, setTaskPoints] = useState<number>(15);

  const groupStudents = useMemo(
    () => students.filter((s) => s.groupId === groupId),
    [students, groupId]
  );

  const groupSubTeams = useMemo(
    () => subGroups.filter((sg) => sg.groupId === groupId),
    [subGroups, groupId]
  );

  const studentSubTeamMap = useMemo(() => {
    const map = new Map<string, (typeof groupSubTeams)[number]>();
    groupSubTeams.forEach((sg) => {
      sg.studentIds.forEach((sid) => map.set(sid, sg));
    });
    return map;
  }, [groupSubTeams]);

  const consecutiveAbsentStudents = useMemo(
    () =>
      groupStudents
        .map((st) => ({
          student: st,
          alerts: evaluateStudentAttendanceAlerts(
            st,
            getStudentWeekAttendance(attendanceWeek, st.id)
          ),
        }))
        .filter((item) => item.alerts.hasConsecutiveAbsenceAlert),
    [groupStudents, attendanceWeek, getStudentWeekAttendance]
  );

  const selectedSocialStudent = useMemo(
    () => groupStudents.find((s) => s.id === socialStudentId) ?? null,
    [groupStudents, socialStudentId]
  );

  // Filter + Auto-Sink students marked 'absent' in attendanceWeek to the bottom
  const filteredGroupStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    const list = !q
      ? [...groupStudents]
      : groupStudents.filter((s) => s.name.toLowerCase().includes(q) || s.grade.includes(q));

    return list.sort((a, b) => {
      const aAbsent = getStudentWeekAttendance(attendanceWeek, a.id) === 'absent' ? 1 : 0;
      const bAbsent = getStudentWeekAttendance(attendanceWeek, b.id) === 'absent' ? 1 : 0;
      return aAbsent - bAbsent;
    });
  }, [groupStudents, studentSearch, attendanceWeek, getStudentWeekAttendance]);

  // Structured Pedagogical Note form state (Per-trait dev/treatment plans — NO category pills)
  const [noteScope, setNoteScope] = useState<'student' | 'group'>('student');
  const [noteStudentId, setNoteStudentId] = useState<string>('');
  const [selectedPositiveTraits, setSelectedPositiveTraits] = useState<string[]>([]);
  const [customPositiveInput, setCustomPositiveInput] = useState('');
  const [showCustomPositive, setShowCustomPositive] = useState(false);
  const [selectedNegativeTraits, setSelectedNegativeTraits] = useState<string[]>([]);
  const [customNegativeInput, setCustomNegativeInput] = useState('');
  const [showCustomNegative, setShowCustomNegative] = useState(false);
  const [traitPlanDrafts, setTraitPlanDrafts] = useState<Record<string, string>>({});
  const [noteText, setNoteText] = useState<string>('');
  const [noteError, setNoteError] = useState<string>('');
  const [addingPlanKey, setAddingPlanKey] = useState<string | null>(null);
  const [extraPlanText, setExtraPlanText] = useState<string>('');
  const [zoomPhotoStudent, setZoomPhotoStudent] = useState<{ name: string; url: string } | null>(null);

  // Parent message inline reply drafts
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const effectiveNoteStudentId = groupStudents.some((s) => s.id === noteStudentId)
    ? noteStudentId
    : groupStudents[0]?.id ?? '';

  const attendanceSummary = useMemo(() => {
    let present = 0;
    let late = 0;
    let absent = 0;
    let unmarked = 0;
    groupStudents.forEach((s) => {
      const st = getStudentWeekAttendance(attendanceWeek, s.id);
      if (st === 'present') present += 1;
      else if (st === 'late') late += 1;
      else if (st === 'absent') absent += 1;
      else unmarked += 1;
    });
    const marked = present + late + absent;
    const rate = marked > 0 ? Math.round(((present + late * 0.5) / marked) * 100) : 0;
    return { present, late, absent, unmarked, total: groupStudents.length, marked, rate };
  }, [groupStudents, attendanceWeek, getStudentWeekAttendance]);

  const groupPlan = curriculumPlans[groupId];
  const agreedValueThisWeek = getAgreedWeekValue(groupId, activeWeek);
  const groupFamilyGoals = getGroupFamilyGoals(groupId);
  const familyLabel = FAMILY_LABELS[GROUP_TO_FAMILY[groupId]];

  const goalDomains = useMemo(() => {
    const set = new Set<string>();
    groupFamilyGoals.forEach((g) => set.add(g.domain));
    return ['الكل', ...Array.from(set)];
  }, [groupFamilyGoals]);

  const assignedGoalsCount = useMemo(() => {
    const map = groupPlan?.assignments ?? {};
    return groupFamilyGoals.filter(
      (g) => map[g.id]?.weekNumber !== null && map[g.id]?.weekNumber !== undefined
    ).length;
  }, [groupFamilyGoals, groupPlan]);

  // Accomplished / delivered goals from the educational bag up to the current activeWeek
  const accomplishedGoalsCount = useMemo(() => {
    const map = groupPlan?.assignments ?? {};
    return groupFamilyGoals.filter((g) => {
      const wn = map[g.id]?.weekNumber;
      return typeof wn === 'number' && wn <= activeWeek;
    }).length;
  }, [groupFamilyGoals, groupPlan, activeWeek]);

  const curriculumProgressPct =
    groupFamilyGoals.length > 0
      ? Math.round((accomplishedGoalsCount / groupFamilyGoals.length) * 100)
      : 0;

  const filteredFamilyGoals = useMemo(() => {
    const map = groupPlan?.assignments ?? {};
    const q = goalSearch.trim().toLowerCase();
    return groupFamilyGoals.filter((g) => {
      if (goalDomainFilter !== 'الكل' && g.domain !== goalDomainFilter) return false;
      const isAssigned = map[g.id]?.weekNumber !== null && map[g.id]?.weekNumber !== undefined;
      if (goalAssignFilter === 'assigned' && !isAssigned) return false;
      if (goalAssignFilter === 'unassigned' && isAssigned) return false;
      if (
        q &&
        !g.title.toLowerCase().includes(q) &&
        !g.standard.toLowerCase().includes(q) &&
        !g.domain.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [groupFamilyGoals, groupPlan, goalDomainFilter, goalAssignFilter, goalSearch]);

  const filteredToolkit = useMemo(() => {
    if (toolkitFilter === 'الكل') return TOOLKIT_ITEMS;
    return TOOLKIT_ITEMS.filter((item) => item.category === toolkitFilter);
  }, [toolkitFilter]);

  const groupNotes = useMemo(() => {
    const ids = new Set(groupStudents.map((s) => s.id));
    return notes.filter(
      (n) =>
        (n.targetScope === 'group' && n.groupId === groupId) ||
        n.studentId === `group:${groupId}` ||
        ids.has(n.studentId)
    );
  }, [notes, groupStudents, groupId]);

  const groupParentMessages = useMemo(
    () => messages.filter((m) => m.groupId === groupId),
    [messages, groupId]
  );

  const groupEvaluations = useMemo(
    () => programEvaluations.filter((ev) => ev.groupId === groupId),
    [programEvaluations, groupId]
  );

  // Program Evaluation breakdown: overall + Admin + Group Supervisors + Events Committee (if present)
  const groupEvalBreakdown = useMemo(() => {
    const calcAvg = (list: typeof groupEvaluations) => {
      if (list.length === 0) return null;
      const sum = list.reduce(
        (acc, ev) => acc + (ev.prepQualityRating + ev.executionRating) / 2,
        0
      );
      return (sum / list.length).toFixed(1);
    };
    const adminList = groupEvaluations.filter((ev) => ev.evaluatorRole === 'admin');
    const supList = groupEvaluations.filter((ev) => ev.evaluatorRole === 'supervisor');
    const comList = groupEvaluations.filter((ev) => ev.evaluatorRole === 'committee');

    return {
      overall: calcAvg(groupEvaluations),
      totalCount: groupEvaluations.length,
      admin: calcAvg(adminList),
      supervisor: calcAvg(supList),
      committee: calcAvg(comList),
    };
  }, [groupEvaluations]);

  // Competitions with embedded pedagogical values for this group & week (requiring supervisor approval before parents)
  const weekValueCompetitions = useMemo<CompetitionValueItem[]>(() => {
    const result: CompetitionValueItem[] = [];
    const seenIds = new Set<string>();

    // First include competitions explicitly scheduled in this group's activeWeek schedule
    timeSlots.forEach((slot) => {
      const entry = scheduleGrid[`${activeWeek}:${groupId}:${slot.id}`];
      if (entry?.competitionId) {
        const comp = competitions.find((c) => c.id === entry.competitionId);
        if (comp && comp.embeddedValue?.trim() && !seenIds.has(comp.id)) {
          seenIds.add(comp.id);
          result.push({
            competitionId: comp.id,
            competitionTitle: comp.title,
            valueTitle: comp.embeddedValue.trim(),
          });
        }
      }
    });

    // Also include competitions created for this week & matching stage that carry a pedagogical value
    competitions.forEach((comp) => {
      if (
        comp.weekNumber === activeWeek &&
        (comp.targetStage === 'all' || comp.targetStage === activeGroup.stage) &&
        comp.embeddedValue?.trim() &&
        !seenIds.has(comp.id)
      ) {
        seenIds.add(comp.id);
        result.push({
          competitionId: comp.id,
          competitionTitle: comp.title,
          valueTitle: comp.embeddedValue.trim(),
        });
      }
    });

    return result;
  }, [timeSlots, scheduleGrid, activeWeek, groupId, competitions, activeGroup.stage]);

  const completedToolkitIds = useMemo(
    () =>
      TOOLKIT_ITEMS.filter((it) => Boolean(completedToolkitByGroup[`${groupId}:${it.id}`])).map(
        (it) => it.id
      ),
    [completedToolkitByGroup, groupId]
  );

  const rewardCriteria = useMemo(
    () => pointCriteria.filter((c) => c.kind === 'reward'),
    [pointCriteria]
  );
  const deductionCriteria = useMemo(
    () => pointCriteria.filter((c) => c.kind === 'deduction'),
    [pointCriteria]
  );

  const groupProgramsCount = useMemo(
    () => groupPrograms.filter((p) => p.groupId === groupId).length,
    [groupPrograms, groupId]
  );

  const groupQuestionsCount = useMemo(
    () => programQuestions.filter((q) => q.groupId === groupId).length,
    [programQuestions, groupId]
  );

  const groupAvgPoints = useMemo(() => {
    if (groupStudents.length === 0) return 0;
    return Math.round(groupStudents.reduce((s, st) => s + st.points, 0) / groupStudents.length);
  }, [groupStudents]);

  const topGroupStudents = useMemo(
    () => [...groupStudents].sort((a, b) => b.points - a.points).slice(0, 5),
    [groupStudents]
  );

  const groupInvoicesCount = useMemo(
    () => invoices.filter((inv) => inv.groupId === groupId).length,
    [invoices, groupId]
  );

  const groupSupportCount = useMemo(
    () =>
      purchaseRequests.filter((p) => p.groupId === groupId).length +
      designRequests.filter((d) => d.groupId === groupId).length,
    [purchaseRequests, designRequests, groupId]
  );

  const activeGroupTasks = useMemo(() => {
    const seen = new Map<
      string,
      {
        title: string;
        points: number;
        sampleStudentId: string;
        sampleTaskId: string;
        assignedCount: number;
        completedCount: number;
      }
    >();
    groupStudents.forEach((st) => {
      st.weeklyTasks.forEach((t) => {
        const existing = seen.get(t.title);
        if (existing) {
          existing.assignedCount += 1;
          if (t.completed) existing.completedCount += 1;
        } else {
          seen.set(t.title, {
            title: t.title,
            points: t.points,
            sampleStudentId: st.id,
            sampleTaskId: t.id,
            assignedCount: 1,
            completedCount: t.completed ? 1 : 0,
          });
        }
      });
    });
    return Array.from(seen.values());
  }, [groupStudents]);

  const presentTodayStudentIds = useMemo(
    () =>
      groupStudents
        .filter((s) => {
          const st = getStudentWeekAttendance(attendanceWeek, s.id);
          return st === 'present' || st === 'late';
        })
        .map((s) => s.id),
    [groupStudents, attendanceWeek, getStudentWeekAttendance]
  );

  const openSinglePoints = (studentId: string) => {
    setPointsTxType('reward');
    const first = rewardCriteria[0];
    setPointsReason(first?.label ?? 'الحضور');
    setPointsAmount(first?.points ?? 15);
    setPointsNote('');
    setPointsModal({ open: true, mode: 'single', studentId });
  };

  const openGroupPoints = () => {
    setPointsTxType('reward');
    const first = rewardCriteria[0];
    setPointsReason(first?.label ?? 'المشاركة في برنامج');
    setPointsAmount(first?.points ?? 15);
    setPointsNote(`تفاعل جماعي متميز لمجموعة ${activeGroup.name}`);
    setSelectedGroupPointIds(
      presentTodayStudentIds.length > 0
        ? presentTodayStudentIds
        : groupStudents.map((s) => s.id)
    );
    setPointsModal({ open: true, mode: 'group' });
  };

  const toggleGroupPointStudent = (studentId: string) => {
    setSelectedGroupPointIds((prev) =>
      prev.includes(studentId) ? prev.filter((id) => id !== studentId) : [...prev, studentId]
    );
  };

  const handleCommitPoints = (e: React.FormEvent) => {
    e.preventDefault();
    const finalIds =
      pointsModal.mode === 'single' && pointsModal.studentId
        ? [pointsModal.studentId]
        : selectedGroupPointIds;
    if (finalIds.length === 0) return;

    const absAmt = Math.max(1, Math.abs(pointsAmount));
    const signedAmount = pointsTxType === 'deduction' ? -absAmt : absAmt;

    awardPoints({
      studentIds: finalIds,
      amount: signedAmount,
      reason: pointsReason.trim() || (signedAmount < 0 ? 'خصم نقاط' : 'إضافة نقاط'),
      awardedBy: supervisorDisplayName,
      note: pointsNote,
    });
    setPointsModal({ open: false, mode: 'single' });
  };

  const togglePositiveTrait = (trait: string) => {
    setSelectedPositiveTraits((prev) =>
      prev.includes(trait) ? prev.filter((t) => t !== trait) : [...prev, trait]
    );
  };

  const toggleNegativeTrait = (trait: string) => {
    setSelectedNegativeTraits((prev) =>
      prev.includes(trait) ? prev.filter((t) => t !== trait) : [...prev, trait]
    );
  };

  const addCustomPositiveTrait = () => {
    const items = customPositiveInput
      .split(/[،,]/)
      .map((t) => t.trim())
      .filter(Boolean);
    if (items.length === 0) return;
    setSelectedPositiveTraits((prev) => {
      const next = [...prev];
      items.forEach((t) => {
        if (!next.includes(t)) next.push(t);
      });
      return next;
    });
    setCustomPositiveInput('');
  };

  const addCustomNegativeTrait = () => {
    const items = customNegativeInput
      .split(/[،,]/)
      .map((t) => t.trim())
      .filter(Boolean);
    if (items.length === 0) return;
    setSelectedNegativeTraits((prev) => {
      const next = [...prev];
      items.forEach((t) => {
        if (!next.includes(t)) next.push(t);
      });
      return next;
    });
    setCustomNegativeInput('');
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    const targetStudentId =
      noteScope === 'group' ? `group:${groupId}` : effectiveNoteStudentId;
    if (!targetStudentId) return;

    const finalPositive = [...selectedPositiveTraits];
    if (showCustomPositive && customPositiveInput.trim()) {
      customPositiveInput
        .split(/[،,]/)
        .map((t) => t.trim())
        .filter(Boolean)
        .forEach((t) => {
          if (!finalPositive.includes(t)) finalPositive.push(t);
        });
    }

    const finalNegative = [...selectedNegativeTraits];
    if (showCustomNegative && customNegativeInput.trim()) {
      customNegativeInput
        .split(/[،,]/)
        .map((t) => t.trim())
        .filter(Boolean)
        .forEach((t) => {
          if (!finalNegative.includes(t)) finalNegative.push(t);
        });
    }

    const traitPlans: TraitPlanItem[] = [
      ...finalPositive.map((trait) => ({
        trait,
        kind: 'positive' as const,
        plan: (traitPlanDrafts[`pos:${trait}`] ?? '').trim(),
        completed: false,
      })),
      ...finalNegative.map((trait) => ({
        trait,
        kind: 'negative' as const,
        plan: (traitPlanDrafts[`neg:${trait}`] ?? '').trim(),
        completed: false,
      })),
    ];

    if (traitPlans.length === 0) {
      setNoteError('يرجى اختيار صفة واحدة على الأقل (جيدة أو تحتاج علاجاً) قبل الحفظ.');
      return;
    }

    // Negative trait treatment plan is MANDATORY; positive trait activation plan is OPTIONAL
    const missingNegativePlan = traitPlans.find(
      (tp) => tp.kind === 'negative' && !tp.plan.trim()
    );
    if (missingNegativePlan) {
      setNoteError(
        `لا يمكن حفظ الملاحظة قبل كتابة خطة التطوير/العلاج الإلزامية للسلبية «${missingNegativePlan.trait}».`
      );
      return;
    }

    setNoteError('');
    addPedagogicalNote({
      studentId: targetStudentId,
      targetScope: noteScope,
      groupId,
      author: supervisorDisplayName,
      content: noteText.trim(),
      positiveTraits: finalPositive,
      negativeTraits: finalNegative,
      traitPlans,
      referredToConsultant: referOnCreate,
    });

    setSelectedPositiveTraits([]);
    setCustomPositiveInput('');
    setShowCustomPositive(false);
    setSelectedNegativeTraits([]);
    setCustomNegativeInput('');
    setShowCustomNegative(false);
    setTraitPlanDrafts({});
    setNoteText('');
    setReferOnCreate(false);
  };

  const handleAddExtraGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!extraGoalTitle.trim()) return;
    addCurriculumGoal({
      familyId: GROUP_TO_FAMILY[groupId],
      customGroupId: groupId,
      domain: extraGoalDomain.trim() || 'الأخلاقي',
      standard: extraGoalStandard.trim() || `هدف إضافي لمجموعة ${activeGroup.name}`,
      title: extraGoalTitle.trim(),
      indicators: [],
    });
    setExtraGoalTitle('');
    setExtraGoalStandard('');
    setShowExtraGoalForm(false);
  };

  const handleAddWeeklyTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    addWeeklyTask(
      {
        groupId,
        studentId: taskTargetStudentId === 'all' ? undefined : taskTargetStudentId,
      },
      {
        title: taskTitle.trim(),
        description: taskDesc.trim() || `مهمة أسبوعية من مشرف مجموعة ${activeGroup.name}`,
        points: taskPoints,
      }
    );
    setTaskTitle('');
    setTaskDesc('');
  };

  const handleDeleteTaskAcrossGroup = (title: string) => {
    groupStudents.forEach((st) => {
      st.weeklyTasks
        .filter((t) => t.title === title)
        .forEach((t) => deleteWeeklyTask(st.id, t.id));
    });
  };

  const toggleCompValueSelection = (compId: string) => {
    setSelectedCompValueIds((prev) =>
      prev.includes(compId) ? prev.filter((id) => id !== compId) : [...prev, compId]
    );
  };

  const handleSavePartnershipCard = (approved: boolean) => {
    const chosenCompValues = weekValueCompetitions.filter((c) =>
      selectedCompValueIds.includes(c.competitionId)
    );
    savePartnershipCard(activeWeek, groupId, {
      valueTitle: cardValueTitle.trim() || currentCard.valueTitle,
      summary: cardSummary.trim() || currentCard.summary,
      homeQuestion: cardHomeQuestion.trim() || currentCard.homeQuestion,
      homeActivity: cardHomeActivity.trim() || currentCard.homeActivity,
      approvedCompetitionValues: chosenCompValues,
      approved,
      approvedBy: approved ? supervisorDisplayName : undefined,
    });
  };

  const markAllPresent = () => {
    let updatedCount = 0;
    groupStudents.forEach((s) => {
      if (getStudentWeekAttendance(attendanceWeek, s.id) !== 'present') {
        setStudentWeekAttendance(attendanceWeek, s.id, 'present', { silent: true });
        updatedCount += 1;
      }
    });
    if (updatedCount > 0) {
      notify(
        `تم تحضير ${updatedCount} طالباً حاضراً للأسبوع ${attendanceWeek} وإضافة نقاط الحضور (+15 نقطة) تلقائياً.`
      );
    }
  };

  const planStatusBadge = {
    approved: { text: 'خطة معتمدة من الإدارة ✓', tone: 'text-emerald-800' },
    pending: { text: 'مرفوعة وبانتظار اعتماد الإدارة', tone: 'text-amber-700' },
    revision: { text: 'أُعيدت من الإدارة للتعديل', tone: 'text-rose-700' },
    draft: { text: 'مسودة قيد التوزيع', tone: 'text-[#4a695c]' },
  }[groupPlan?.status ?? 'draft'];

  const renderAttendanceBtn = (
    studentId: string,
    current: AttendanceStatus | undefined,
    target: AttendanceStatus,
    label: string,
    Icon: React.FC<{ size?: number }>
  ) => {
    const active = current === target;
    const activeClasses =
      target === 'present'
        ? 'bg-emerald-700 text-white shadow-sm'
        : target === 'late'
        ? 'bg-amber-500 text-white shadow-sm'
        : 'bg-rose-600 text-white shadow-sm';

    return (
      <button
        type="button"
        onClick={() =>
          setStudentWeekAttendance(attendanceWeek, studentId, active ? null : target)
        }
        className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
          active
            ? activeClasses
            : 'bg-white/55 text-[#375549] border border-white/80 hover:bg-white/85'
        }`}
      >
        <Icon size={14} />
        <span>{label}</span>
      </button>
    );
  };

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Compact Motivational Program Banner at top of Supervisor Portal */}
      {motivationalProgram.enabled &&
        motivationalProgram.visibleGroupIds.includes(groupId) && (
          <div className="rounded-2xl bg-gradient-to-l from-amber-500/20 via-amber-400/12 to-emerald-500/15 border border-amber-500/35 px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 mt-0.5">
                <Award size={16} />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-extrabold text-amber-900 bg-amber-500/20 px-2 py-0.5 rounded-full">
                    {motivationalProgram.badgeLabel || 'البرنامج التحفيزي'}
                  </span>
                  <h2 className="font-display font-extrabold text-sm text-[#0b261d]">
                    {motivationalProgram.title}
                  </h2>
                </div>
                <p className="text-xs text-[#375549] mt-0.5 leading-snug">
                  {motivationalProgram.description}
                </p>
              </div>
            </div>
            <div className="text-[11px] font-extrabold text-emerald-950 bg-white/75 border border-white rounded-xl px-3 py-1.5 shrink-0">
              الجائزة: {motivationalProgram.reward}
            </div>
          </div>
        )}

      {/* Header & Workspace Navigation Tabs (Ordered Most Important -> Least Important) */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-emerald-800 mb-1">
            {getStaffGreeting(supervisorDisplayName)} · مشرف مجموعة {activeGroup.name} · {activeGroup.stageLabel}
          </p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0b261d]">
            بوابة مشرف مجموعة {activeGroup.name}
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1.5 rounded-2xl bg-white/55 border border-white/80 overflow-x-auto max-w-full">
          {(
            [
              { id: 'my_home', label: 'صفحتي', icon: Home },
              { id: 'attendance', label: `التحضير والنقاط (${groupStudents.length})`, icon: ClipboardCheck },
              { id: 'all_points', label: 'نقاط جميع الطلاب', icon: Award },
              { id: 'my_programs', label: 'برامجي', icon: BookOpen },
              { id: 'schedule', label: 'الجدول الأسبوعي', icon: CalendarClock },
              {
                id: 'subgroups',
                label: `الفرق الداخلية${groupSubTeams.length > 0 ? ` (${groupSubTeams.length})` : ''}`,
                icon: Users,
              },
              {
                id: 'programs',
                label: `برامج الطلاب والأسئلة (${groupProgramsCount + groupQuestionsCount})`,
                icon: Sparkles,
              },
              {
                id: 'notes_messages',
                label: `الملاحظات والرسائل${groupParentMessages.length > 0 ? ` (${groupParentMessages.length})` : ''}`,
                icon: MessageSquarePlus,
              },
              { id: 'calendar', label: 'الرزنامة', icon: CalendarDays },
              { id: 'meetings', label: 'الاجتماعات', icon: FileText },
              {
                id: 'trips',
                label: `إقامة رحلة${groupTripsCount > 0 ? ` (${groupTripsCount})` : ''}`,
                icon: Compass,
              },
              { id: 'curriculum', label: 'توزيع الحقيبة', icon: BookMarked },
              { id: 'finance_support', label: 'الفواتير والخدمات', icon: Receipt },
              { id: 'toolkit', label: 'حقيبة المشرف', icon: Briefcase },
              { id: 'dashboard', label: 'لوحة المجموعة', icon: LayoutDashboard },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#0b5d44] text-white shadow-sm'
                    : 'text-[#28473b] hover:bg-white/70'
                }`}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 0: Personal Supervisor Home (صفحتي) */}
      {activeTab === 'my_home' && (
        <SupervisorPersonalHome
          groupId={groupId}
          supervisorId={session?.supervisorId}
          supervisorName={supervisorDisplayName}
        />
      )}

      {/* TAB 1: Comprehensive Group Dashboard (لوحة المجموعة) */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Group Hero Strip */}
          <section className="glass-emerald-focal rounded-3xl p-6 text-white">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-amber-200 block">
                  لوحة متابعة مجموعة {activeGroup.name} · {activeGroup.stageLabel} · الأسبوع{' '}
                  {activeWeek}
                </span>
                <h2 className="font-display font-extrabold text-2xl">
                  {agreedValueThisWeek
                    ? `قيمة الأسبوع: ${agreedValueThisWeek.programName || agreedValueThisWeek.title}`
                    : `شعار المجموعة: ${activeGroup.character}`}
                </h2>
                <p className="text-xs text-emerald-100/90">
                  مشرفو المجموعة:{' '}
                  {activeGroup.supervisors.map((s) => s.name).join(' · ')}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('attendance')}
                  className="min-h-[42px] px-4 py-2 rounded-2xl bg-white/15 border border-white/30 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 hover:bg-white/25 cursor-pointer"
                >
                  <ClipboardCheck size={16} />
                  <span>تحضير الأسبوع {attendanceWeek}</span>
                </button>
                <button
                  type="button"
                  onClick={openGroupPoints}
                  className="min-h-[42px] px-4 py-2 rounded-2xl bg-amber-300 text-[#0b261d] text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 hover:bg-amber-200 shadow-md cursor-pointer"
                >
                  <Users size={16} />
                  <span>نقاط جماعية</span>
                </button>
              </div>
            </div>
          </section>

          {/* 4 Group KPIs */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* KPI 1: Big Attendance Number + Small Absence Number */}
            <div className="glass-panel rounded-3xl p-5 space-y-1.5">
              <span className="text-xs font-bold text-[#4a695c]">طلاب المجموعة والحضور</span>
              <div className="flex items-baseline gap-2.5 tabular-nums">
                <span className="font-display font-extrabold text-3xl text-emerald-800">
                  {attendanceSummary.present + attendanceSummary.late}
                </span>
                <span className="text-xs font-bold text-emerald-900">حاضر</span>
                <span aria-hidden="true" className="text-[#0b261d]/20">
                  ·
                </span>
                <span className="text-xs font-extrabold text-rose-700">
                  غياب: {attendanceSummary.absent}
                </span>
              </div>
              <p className="text-xs text-[#4a695c] tabular-nums">
                إجمالي المجموعة: {groupStudents.length} · الأسبوع {attendanceWeek} · غير مرصود:{' '}
                {attendanceSummary.unmarked}
              </p>
            </div>

            {/* KPI 2: Program Evaluations Breakdown (replaces Average Student Points) */}
            <div className="glass-panel rounded-3xl p-5 space-y-1.5">
              <span className="text-xs font-bold text-[#4a695c]">تقييم البرامج</span>
              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="font-display font-extrabold text-3xl text-amber-700">
                  {groupEvalBreakdown.overall ?? '—'}
                </span>
                {groupEvalBreakdown.overall && (
                  <span className="text-xs font-bold text-[#4a695c]">
                    من ٥ ({groupEvalBreakdown.totalCount} تقييم)
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] font-bold text-[#375549] tabular-nums">
                <span>الإدارة: {groupEvalBreakdown.admin ?? '—'}</span>
                <span aria-hidden="true">·</span>
                <span>المجموعة: {groupEvalBreakdown.supervisor ?? '—'}</span>
                {groupEvalBreakdown.committee && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-800">
                      لجنة الفعاليات: {groupEvalBreakdown.committee}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* KPI 3: Educational Curriculum Bag Accomplishment Stats */}
            <div className="glass-panel rounded-3xl p-5 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#4a695c]">إنجاز الحقيبة التربوية</span>
                <span className="font-extrabold text-emerald-800 tabular-nums">
                  {curriculumProgressPct}٪
                </span>
              </div>
              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="font-display font-extrabold text-3xl text-emerald-800">
                  {accomplishedGoalsCount}
                </span>
                <span className="text-xs font-bold text-[#4a695c]">
                  منجَز من {groupFamilyGoals.length} هدف (موزّع {assignedGoalsCount})
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-emerald-950/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#0b5d44] transition-all"
                  style={{ width: `${Math.max(4, curriculumProgressPct)}%` }}
                />
              </div>
            </div>

            {/* KPI 4: Follow-ups & Support */}
            <div className="glass-panel rounded-3xl p-5 space-y-1.5">
              <span className="text-xs font-bold text-[#4a695c]">المتابعة والخدمات</span>
              <div className="font-display font-extrabold text-3xl text-[#0b261d] tabular-nums">
                {consecutiveAbsentStudents.length}
                <span className="text-xs font-bold text-rose-700 mr-2">تنبيه غياب</span>
              </div>
              <p className="text-xs text-[#4a695c] tabular-nums">
                {groupInvoicesCount} فواتير · {groupSupportCount} طلبات مساندة
              </p>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Weekly Partnership Card Approval Editor (7 cols) */}
            <section className="lg:col-span-7 glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b glass-divider">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-700/12 text-emerald-800 flex items-center justify-center shrink-0">
                    <Home size={19} />
                  </div>
                  <div>
                    <h3 className="font-display font-extrabold text-lg text-[#0b261d]">
                      بطاقة الشراكة الأسبوعية — الأسبوع {activeWeek}
                    </h3>
                    <p className="text-xs text-[#4a695c]">
                      لا تظهر في بوابة أولياء الأمور إلا بعد اعتمادها ونشرها من المشرف
                    </p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-xl text-xs font-extrabold ${
                    currentCard.approved
                      ? 'bg-emerald-600/15 text-emerald-900'
                      : 'bg-amber-500/15 text-amber-900'
                  }`}
                >
                  {currentCard.approved ? 'منشورة لأولياء الأمور ✓' : 'مسودة (مخفية عن ولي الأمر)'}
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#375549] mb-1">
                    عنوان قيمة اليوم / الأسبوع
                  </label>
                  <input
                    type="text"
                    value={cardValueTitle}
                    onChange={(e) => setCardValueTitle(e.target.value)}
                    className="w-full glass-input rounded-xl px-3.5 py-2 text-sm font-bold text-[#0b261d]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#375549] mb-1">
                    ملخص ماذا تعلمنا اليوم؟
                  </label>
                  <textarea
                    rows={2}
                    value={cardSummary}
                    onChange={(e) => setCardSummary(e.target.value)}
                    className="w-full glass-input rounded-xl px-3.5 py-2 text-sm text-[#0b261d] resize-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#375549] mb-1">
                      سؤال حواري مقترح للبيت
                    </label>
                    <textarea
                      rows={2}
                      value={cardHomeQuestion}
                      onChange={(e) => setCardHomeQuestion(e.target.value)}
                      className="w-full glass-input rounded-xl px-3 py-2 text-xs text-[#0b261d] resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#375549] mb-1">
                      نشاط منزلي مقترح
                    </label>
                    <textarea
                      rows={2}
                      value={cardHomeActivity}
                      onChange={(e) => setCardHomeActivity(e.target.value)}
                      className="w-full glass-input rounded-xl px-3 py-2 text-xs text-[#0b261d] resize-none"
                    />
                  </div>
                </div>

                {/* Competition Values Approval Checklist (Appears before Parents) */}
                {weekValueCompetitions.length > 0 && (
                  <div className="rounded-2xl bg-amber-500/8 border border-amber-600/25 p-3.5 space-y-2">
                    <span className="block text-xs font-extrabold text-amber-950">
                      قيم المسابقات والفعاليات لهذا الأسبوع (اختر ما تعتمده ليظهر لأولياء الأمور):
                    </span>
                    <div className="space-y-1.5">
                      {weekValueCompetitions.map((cv) => {
                        const checked = selectedCompValueIds.includes(cv.competitionId);
                        return (
                          <button
                            key={cv.competitionId}
                            type="button"
                            onClick={() => toggleCompValueSelection(cv.competitionId)}
                            className={`w-full rounded-xl px-3 py-2 text-right text-xs border flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              checked
                                ? 'bg-emerald-700/12 border-emerald-700/35 text-emerald-950'
                                : 'bg-white/75 border-[#0b261d]/10 text-[#375549] hover:bg-white'
                            }`}
                          >
                            <div className="min-w-0">
                              <span className="font-extrabold block truncate">
                                قيمة: {cv.valueTitle}
                              </span>
                              <span className="text-[11px] text-[#4a695c] block truncate">
                                من خلال مسابقة: {cv.competitionTitle}
                              </span>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold shrink-0 ${
                                checked
                                  ? 'bg-emerald-700 text-white'
                                  : 'bg-[#0b261d]/8 text-[#4a695c]'
                              }`}
                            >
                              {checked ? 'معتمد ✓' : 'اعتماد'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                  {currentCard.approved && (
                    <button
                      type="button"
                      onClick={() => handleSavePartnershipCard(false)}
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-rose-500/12 text-rose-800 text-xs font-extrabold hover:bg-rose-500/20 cursor-pointer"
                    >
                      إلغاء النشر (إخفاء عن أولياء الأمور)
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleSavePartnershipCard(true)}
                    className="min-h-[40px] px-5 py-2 rounded-xl bg-[#0b5d44] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 hover:bg-[#084c37] cursor-pointer"
                  >
                    <CheckCircle2 size={15} />
                    <span>
                      {currentCard.approved
                        ? 'حفظ التحديثات (منشورة ✓)'
                        : 'اعتماد ونشر بطاقة الشراكة لأولياء الأمور'}
                    </span>
                  </button>
                </div>
              </div>
            </section>

            {/* Top Students & Absence Alerts + Admin Contact Status (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-3">
                <div className="flex items-center justify-between pb-3 border-b glass-divider">
                  <h3 className="font-display font-bold text-lg text-[#0b261d]">
                    أعلى ٥ طلاب في المجموعة
                  </h3>
                  <Star size={18} className="text-amber-500 fill-amber-400" />
                </div>
                <div className="divide-y divide-[#0b261d]/8">
                  {topGroupStudents.map((st, idx) => (
                    <div key={st.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-6 h-6 rounded-lg bg-emerald-700/10 text-emerald-900 font-extrabold flex items-center justify-center shrink-0 tabular-nums">
                          {idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSocialStudentId(st.id)}
                          className="font-bold text-sm text-[#0b261d] hover:text-emerald-800 truncate cursor-pointer text-right"
                        >
                          {st.name}
                        </button>
                      </div>
                      <span className="font-extrabold text-amber-700 tabular-nums shrink-0">
                        {st.points} نقطة
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Weekly Tasks Assignment Card */}
              <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b glass-divider">
                  <div>
                    <h3 className="font-display font-bold text-lg text-[#0b261d]">
                      المهام الأسبوعية للطلاب
                    </h3>
                    <p className="text-xs text-[#4a695c]">
                      تظهر في بوابة الطالب وولي الأمر فقط عند إضافتها هنا
                    </p>
                  </div>
                  <ListChecks size={18} className="text-emerald-700" />
                </div>

                <form onSubmit={handleAddWeeklyTask} className="space-y-2.5">
                  <input
                    type="text"
                    required
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    placeholder="عنوان المهمة الأسبوعية..."
                    className="w-full glass-input rounded-xl px-3 py-2 text-xs sm:text-sm text-[#0b261d]"
                  />
                  <input
                    type="text"
                    value={taskDesc}
                    onChange={(e) => setTaskDesc(e.target.value)}
                    placeholder="وصف مختصر للمهمة (اختياري)"
                    className="w-full glass-input rounded-xl px-3 py-2 text-xs text-[#0b261d]"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <select
                      aria-label="المستهدف"
                      value={taskTargetStudentId}
                      onChange={(e) => setTaskTargetStudentId(e.target.value)}
                      className="col-span-2 glass-input rounded-xl px-2.5 py-2 text-xs font-bold text-[#0b261d]"
                    >
                      <option value="all">جميع طلاب المجموعة</option>
                      {groupStudents.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      aria-label="نقاط المهمة"
                      min={5}
                      max={50}
                      step={5}
                      value={taskPoints}
                      onChange={(e) => setTaskPoints(Number(e.target.value))}
                      className="glass-input rounded-xl px-2 py-2 text-xs font-extrabold text-center tabular-nums text-[#0b261d]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full min-h-[40px] rounded-xl bg-[#0b5d44] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 hover:bg-[#084c37] cursor-pointer"
                  >
                    <Plus size={14} />
                    <span>إضافة مهمة أسبوعية</span>
                  </button>
                </form>

                {activeGroupTasks.length > 0 && (
                  <div className="pt-2 border-t glass-divider divide-y divide-[#0b261d]/8">
                    {activeGroupTasks.map((t) => (
                      <div key={t.title} className="py-2 flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <span className="font-bold text-[#0b261d] block truncate">{t.title}</span>
                          <span className="text-[11px] text-[#5b7569] tabular-nums">
                            +{t.points} نقطة · أنجزها {t.completedCount}/{t.assignedCount}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteTaskAcrossGroup(t.title)}
                          aria-label="حذف المهمة"
                          className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-500/10 cursor-pointer shrink-0"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: Attendance, Week Switcher, Auto-Sink Absent, Clickable Name Profile & Points */}
      {activeTab === 'attendance' && (
        <div className="space-y-5">
          {/* Week Switcher & Summary Bar */}
          <section className="glass-emerald-focal rounded-3xl p-5 sm:p-6 text-white">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold text-amber-200">
                    تحضير مجموعة {activeGroup.name}
                  </span>
                  <div className="inline-flex items-center gap-1 bg-white/15 border border-white/25 rounded-xl p-1">
                    <button
                      type="button"
                      disabled={attendanceWeek <= 1}
                      onClick={() => setAttendanceWeek((w) => Math.max(1, w - 1))}
                      aria-label="الأسبوع السابق"
                      className="w-7 h-7 rounded-lg hover:bg-white/20 disabled:opacity-40 flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight size={15} />
                    </button>
                    <select
                      aria-label="اختيار أسبوع التحضير"
                      value={attendanceWeek}
                      onChange={(e) => setAttendanceWeek(Number(e.target.value))}
                      className="bg-transparent text-white text-xs font-extrabold px-2 focus:outline-none cursor-pointer tabular-nums"
                    >
                      {Array.from({ length: semesterWeeks }, (_, i) => i + 1).map((w) => (
                        <option key={w} value={w} className="text-[#0b261d]">
                          الأسبوع {w}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={attendanceWeek >= semesterWeeks}
                      onClick={() => setAttendanceWeek((w) => Math.min(semesterWeeks, w + 1))}
                      aria-label="الأسبوع التالي"
                      className="w-7 h-7 rounded-lg hover:bg-white/20 disabled:opacity-40 flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft size={15} />
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs sm:text-sm text-emerald-50/95 pt-1 tabular-nums">
                  <span>
                    الطلاب: <strong className="text-white">{attendanceSummary.total}</strong>
                  </span>
                  <span>
                    حاضر: <strong className="text-white">{attendanceSummary.present}</strong>
                  </span>
                  <span>
                    متأخر: <strong className="text-amber-200">{attendanceSummary.late}</strong>
                  </span>
                  <span>
                    غائب: <strong className="text-rose-200">{attendanceSummary.absent}</strong>
                  </span>
                  <span>
                    غير مرصود: <strong className="text-emerald-200">{attendanceSummary.unmarked}</strong>
                  </span>
                </div>
                <p className="text-[11px] font-bold text-amber-200/95 pt-0.5">
                  النقاط التلقائية عند التحضير: حضور +١٥ نقطة · تأخر +١٠ نقاط · غياب -٥ نقاط
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={markAllPresent}
                  className="min-h-[42px] px-4 py-2 rounded-2xl bg-white/15 border border-white/30 text-white text-xs sm:text-sm font-bold flex items-center gap-2 hover:bg-white/25 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Check size={16} />
                  <span>تحضير الكل حاضراً</span>
                </button>
                <button
                  type="button"
                  onClick={openGroupPoints}
                  className="min-h-[42px] px-4 py-2 rounded-2xl bg-amber-300 text-[#0b261d] text-xs sm:text-sm font-extrabold flex items-center gap-2 hover:bg-amber-200 transition-colors shadow-md cursor-pointer whitespace-nowrap"
                >
                  <Users size={16} />
                  <span>نقاط جماعية للمجموعة</span>
                </button>
              </div>
            </div>
          </section>

          {/* Consecutive Absence Alert Panel (NO WhatsApp for Supervisor — Shows Admin Contact Status ✓) */}
          {consecutiveAbsentStudents.length > 0 && (
            <section className="rounded-3xl bg-rose-500/10 border border-rose-500/30 p-5 sm:p-6 space-y-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-rose-500/20">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-rose-600 text-white flex items-center justify-center shrink-0">
                    <AlertTriangle size={20} />
                  </div>
                  <div>
                    <h3 className="font-display font-extrabold text-base sm:text-lg text-rose-950">
                      تنبيه غياب متتالي ({consecutiveAbsentStudents.length}{' '}
                      {consecutiveAbsentStudents.length === 1 ? 'طالب' : 'طلاب'})
                    </h3>
                    <p className="text-xs text-rose-900/85">
                      التواصل المباشر عبر واتساب يتم من خلال الإدارة، وتظهر هنا علامة تأكيد التواصل
                      فور متابعة الإدارة مع ولي الأمر.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {consecutiveAbsentStudents.map(({ student, alerts }) => {
                  const contactRec = getParentContactRecord(student.id, attendanceWeek);
                  const draftKey = `${attendanceWeek}:${student.id}`;
                  const currentReply =
                    replyDrafts[draftKey] !== undefined
                      ? replyDrafts[draftKey]
                      : contactRec?.parentReplyNote ?? '';
                  return (
                    <div
                      key={student.id}
                      className="rounded-2xl bg-white/85 border border-rose-500/25 px-4 py-3 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => setSocialStudentId(student.id)}
                            className="font-bold text-sm text-[#0b261d] hover:text-emerald-800 truncate block cursor-pointer text-right"
                          >
                            {student.name}
                          </button>
                          <p className="text-xs font-bold text-rose-700 tabular-nums mt-0.5">
                            غياب {alerts.consecutiveAbsences} لقاءات متتالية · {student.parentName}
                          </p>
                        </div>
                        {contactRec ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-600/15 border border-emerald-600/30 text-emerald-900 text-xs font-extrabold shrink-0">
                            <CheckCircle2 size={14} className="text-emerald-700" />
                            <span>تم التواصل ✓</span>
                          </span>
                        ) : (
                          <span className="px-2.5 py-1.5 rounded-xl bg-amber-500/15 text-amber-900 text-[11px] font-bold shrink-0">
                            بانتظار تواصل الإدارة
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 pt-1.5 border-t border-rose-500/10">
                        <input
                          type="text"
                          value={currentReply}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({ ...prev, [draftKey]: e.target.value }))
                          }
                          placeholder="تعليق / رد ولي الأمر على رسالة الغياب..."
                          className="flex-1 rounded-xl bg-white border border-[#0b261d]/12 px-3 py-1.5 text-xs font-bold text-[#0b261d]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateParentAbsenceReply(student.id, attendanceWeek, currentReply)
                          }
                          className="px-3 py-1.5 rounded-xl bg-[#0b5d44] text-white text-[11px] font-extrabold cursor-pointer shrink-0"
                        >
                          حفظ الرد
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Student Roster */}
          <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b glass-divider">
              <div>
                <h2 className="font-display font-bold text-xl text-[#0b261d]">
                  كشف تحضير طلاب مجموعة {activeGroup.name} — الأسبوع {attendanceWeek}
                </h2>
                <p className="text-xs sm:text-sm text-[#4a695c] mt-0.5">
                  انقر على اسم أي طالب لعرض ملفه وتعديل صورته أو رمزه السري وحالته الاجتماعية · ينزل
                  الطلاب الغائبون تلقائياً لأسفل القائمة
                </p>
              </div>
              <div className="relative min-w-[230px]">
                <Search
                  size={15}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#4a695c]"
                />
                <input
                  type="search"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="بحث سريع عن طالب..."
                  className="w-full glass-input rounded-xl pr-9 pl-3 py-2 text-sm text-[#0b261d]"
                />
              </div>
            </div>

            <div className="divide-y divide-[#0b261d]/8">
              {filteredGroupStudents.map((student, index) => {
                const weekStatus = getStudentWeekAttendance(attendanceWeek, student.id);
                const woreUniform = getStudentWeekUniform(attendanceWeek, student.id);
                const isAbsent = weekStatus === 'absent';
                const alerts = evaluateStudentAttendanceAlerts(student, weekStatus);
                const contactRec = getParentContactRecord(student.id, attendanceWeek);

                return (
                  <div
                    key={student.id}
                    className={`py-3.5 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between transition-all ${
                      weekStatus === 'absent'
                        ? 'bg-rose-500/6 -mx-3 px-3 rounded-2xl opacity-90'
                        : alerts.hasConsecutiveAbsenceAlert
                        ? 'bg-rose-500/5 -mx-3 px-3 rounded-2xl'
                        : ''
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      {student.photoDataUrl ? (
                        <button
                          type="button"
                          onClick={() =>
                            setZoomPhotoStudent({
                              name: student.name,
                              url: student.photoDataUrl!,
                            })
                          }
                          className="w-9 h-9 rounded-xl overflow-hidden border border-white shadow-xs shrink-0 mt-0.5 cursor-zoom-in"
                          title="اضغط لتكبير صورة الطالب"
                        >
                          <img
                            src={student.photoDataUrl}
                            alt={student.name}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ) : (
                        <span className="w-8 h-8 rounded-lg bg-emerald-800/10 text-emerald-900 text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                          {index + 1}
                        </span>
                      )}

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSocialStudentId(student.id)}
                            className="font-bold text-base text-[#0b261d] hover:text-emerald-800 hover:underline decoration-emerald-700/40 truncate cursor-pointer text-right"
                            title="انقر لعرض ملف الطالب وتعديل الصورة والرمز السري والحالة الاجتماعية"
                          >
                            {student.name}
                          </button>

                          {studentSubTeamMap.get(student.id) && (
                            <span
                              className="inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-extrabold text-white"
                              style={{
                                backgroundColor: studentSubTeamMap.get(student.id)!.accentHex,
                              }}
                            >
                              {studentSubTeamMap.get(student.id)!.name}
                            </span>
                          )}

                          {alerts.hasConsecutiveAbsenceAlert && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-600 text-white text-[11px] font-extrabold tabular-nums">
                              <AlertTriangle size={11} />
                              غياب {alerts.consecutiveAbsences} متتالية
                            </span>
                          )}

                          {contactRec && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-600/15 border border-emerald-600/30 text-emerald-900 text-[11px] font-extrabold">
                              <CheckCircle2 size={11} className="text-emerald-700" />
                              تم التواصل ✓
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-[#4a695c] mt-1 tabular-nums">
                          <span>{student.grade}</span>
                          <span aria-hidden="true">·</span>
                          <span>المقاس: {student.size}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            حضور سابق: {student.recordedSessionsAttended}/
                            {student.recordedSessionsTotal}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-bold text-amber-700 inline-flex items-center gap-1">
                            <Star size={12} className="fill-amber-500 text-amber-500" />
                            {student.points} نقطة
                          </span>
                          <span aria-hidden="true">·</span>
                          <button
                            type="button"
                            onClick={() => setSocialStudentId(student.id)}
                            dir="ltr"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-700/10 text-emerald-900 font-extrabold hover:bg-emerald-700/20 cursor-pointer"
                            title="انقر لتعديل الرقم السري للطالب"
                          >
                            <KeyRound size={11} />
                            {student.pinCode}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 xl:justify-end">
                      {renderAttendanceBtn(student.id, weekStatus, 'present', 'حاضر (+١٥)', UserCheck)}
                      {renderAttendanceBtn(student.id, weekStatus, 'late', 'متأخر (+١٠)', Clock)}
                      {renderAttendanceBtn(student.id, weekStatus, 'absent', 'غائب (-٥)', UserMinus)}
                      <button
                        type="button"
                        disabled={isAbsent}
                        onClick={() => setStudentWeekUniform(attendanceWeek, student.id, !woreUniform)}
                        title={
                          isAbsent
                            ? 'لا يمكن احتساب الزي لطالب غائب'
                            : woreUniform
                            ? 'إلغاء احتساب الزي (-١٠ نقاط)'
                            : 'احتساب لبس الزي (+١٠ نقاط)'
                        }
                        className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                          isAbsent
                            ? 'bg-slate-200/70 text-slate-400 border border-slate-300/60 cursor-not-allowed'
                            : woreUniform
                            ? 'bg-sky-700 text-white shadow-sm cursor-pointer'
                            : 'bg-white/55 text-sky-900 border border-sky-600/25 hover:bg-sky-50 cursor-pointer'
                        }`}
                      >
                        <Shirt size={14} />
                        <span>الزي (+١٠)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openSinglePoints(student.id)}
                        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-amber-500/18 border border-amber-600/25 text-amber-950 text-xs font-extrabold flex items-center gap-1 hover:bg-amber-500/28 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Plus size={14} />
                        <span>نقاط</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: Interactive Weekly Schedule Builder (with Approval & Program Evaluation!) */}
      {activeTab === 'schedule' && (
        <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b glass-divider">
            <div>
              <h2 className="font-display font-bold text-xl text-[#0b261d]">
                الجدول الأسبوعي لمجموعة {activeGroup.name} — الأسبوع {activeWeek}
              </h2>
              <p className="text-sm text-[#4a695c] mt-0.5">
                انقر على أي فترة لتعديل البرنامج، وبعد اعتماد الجدول الأسبوعي يظهر مباشرة في بوابة أولياء الأمور.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => toggleScheduleApproval(activeWeek, groupId)}
                className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 border cursor-pointer transition-colors ${
                  isScheduleApproved(activeWeek, groupId)
                    ? 'bg-emerald-700 text-white border-emerald-800'
                    : 'bg-amber-500/15 text-amber-950 border-amber-600/35 hover:bg-amber-500/25'
                }`}
              >
                <CheckCircle2 size={15} />
                <span>
                  {isScheduleApproved(activeWeek, groupId)
                    ? 'الجدول معتمد ويظهر لولي الأمر ✓'
                    : 'اعتماد الجدول الأسبوعي لولي الأمر'}
                </span>
              </button>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
                {Array.from({ length: semesterWeeks }, (_, i) => i + 1).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setActiveWeek(w)}
                    className={`h-9 px-3 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      activeWeek === w
                        ? 'bg-[#0b5d44] text-white'
                        : 'bg-white/60 text-[#28473b] border border-white/80 hover:bg-white'
                    }`}
                  >
                    الأسبوع {w}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Toggle Other Groups Matrix & Design Studio */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowOtherGroupsSchedule((v) => !v)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                showOtherGroupsSchedule
                  ? 'bg-[#0b5d44] text-white border-[#0b5d44]'
                  : 'bg-white/70 text-[#28473b] border-white hover:bg-white'
              }`}
            >
              {showOtherGroupsSchedule ? 'إخفاء جدول باقي المجموعات' : 'إظهار جدول باقي المجموعات (للمقارنة)'}
            </button>
            <button
              type="button"
              onClick={() => setShowDesignStudioInSchedule((v) => !v)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                showDesignStudioInSchedule
                  ? 'bg-amber-500 text-white border-amber-600'
                  : 'bg-amber-500/12 text-amber-950 border-amber-500/30 hover:bg-amber-500/20'
              }`}
            >
              {showDesignStudioInSchedule ? 'إخفاء استوديو تصاميم الهوية' : 'تصدير الجدول كتصميم (PNG + كانفا)'}
            </button>
          </div>

          {showOtherGroupsSchedule && (
            <div className="pt-2">
              <MasterScheduleMatrix editable={false} />
            </div>
          )}

          {showDesignStudioInSchedule && (
            <div className="pt-2">
              <DesignStudio defaultGroupId={groupId} defaultTemplate="weekly_schedule" />
            </div>
          )}

          <div className="space-y-3">
            {timeSlots.map((slot) => {
              if (slot.isFixed) {
                return (
                  <div
                    key={slot.id}
                    className="rounded-2xl bg-cyan-500/14 border border-cyan-600/25 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-display font-extrabold text-sm text-cyan-950 tabular-nums whitespace-nowrap">
                        {slot.from} – {slot.to}
                      </span>
                      <span aria-hidden="true" className="text-cyan-700/50">
                        ·
                      </span>
                      <span className="font-display font-bold text-base text-cyan-950 inline-flex items-center gap-2">
                        <Lock size={15} className="text-cyan-800" />
                        {slot.fixedLabel}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-cyan-900">فترة ثابتة للجميع</span>
                  </div>
                );
              }

              const key = `${activeWeek}:${groupId}:${slot.id}`;
              const entry = scheduleGrid[key];
              const style = entry ? SLOT_STYLE[entry.type] : null;
              const slotEvals = entry
                ? programEvaluations.filter(
                    (ev) =>
                      ev.weekNumber === activeWeek &&
                      ev.groupId === groupId &&
                      ev.slotId === slot.id
                  )
                : [];
              const mySupEval = slotEvals.find((ev) => ev.evaluatorRole === 'supervisor');

              return (
                <div
                  key={slot.id}
                  onClick={() => setSelectedSlot(slot)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedSlot(slot);
                    }
                  }}
                  className={`w-full text-right rounded-2xl border px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all cursor-pointer ${
                    entry && style
                      ? style.tone
                      : 'bg-white/55 border-dashed border-emerald-900/20 hover:bg-white/85 hover:border-emerald-600/50'
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="font-display font-extrabold text-sm text-[#0b261d] tabular-nums whitespace-nowrap bg-white/70 px-3 py-1.5 rounded-xl border border-white">
                      {slot.from} – {slot.to}
                    </div>
                    {entry && style ? (
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold opacity-80">{style.label}</span>
                          {entry.fieldId && (
                            <span className="px-2 py-0.5 rounded-md bg-white/80 text-[11px] font-extrabold text-emerald-950">
                              {entry.fieldId === 'field1' ? 'ملعب ١' : 'ملعب ٢'}
                            </span>
                          )}
                        </div>
                        <span className="font-display font-bold text-base sm:text-lg block truncate">
                          {entry.title}
                        </span>
                      </div>
                    ) : (
                      <span className="text-sm font-bold text-[#4a695c]">
                        فترة فارغة — اضغط لتحديد برنامج (قيمي / رياضي / مسابقة ثقافية أو رياضية / مهاري)
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {entry &&
                      programEvaluations
                        .filter(
                          (ev) =>
                            ev.weekNumber === activeWeek &&
                            ev.groupId === groupId &&
                            ev.slotId === slot.id &&
                            ev.evaluatorRole === 'admin' &&
                            ev.visibleToTarget === true
                        )
                        .map((ev) => (
                          <span
                            key={ev.id}
                            className="px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 border bg-amber-400/25 border-amber-600/35 text-amber-950 tabular-nums"
                          >
                            <Star size={13} className="fill-amber-500 text-amber-600" />
                            <span>
                              تقييم الإدارة: {ev.prepQualityRating}/٥ · {ev.executionRating}/٥
                            </span>
                          </span>
                        ))}

                    <span className="text-xs font-extrabold whitespace-nowrap underline decoration-dotted">
                      {entry ? 'تعديل' : '+ اختيار البرنامج'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: Official Semester Educational Bag Distribution (with Program Name field) */}
      {activeTab === 'curriculum' && (
        <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b glass-divider">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold mb-1">
                <span className={planStatusBadge.tone}>{planStatusBadge.text}</span>
                <span aria-hidden="true" className="text-[#4a695c]">
                  ·
                </span>
                <span className="text-emerald-800 tabular-nums">
                  تم توزيع {assignedGoalsCount} من {groupFamilyGoals.length} هدفاً
                </span>
              </div>
              <h2 className="font-display font-bold text-xl text-[#0b261d]">
                الحقيبة التربوية الرسمية — {familyLabel}
              </h2>
              <p className="text-sm text-[#4a695c] mt-0.5">
                لكل هدف في حقيبة المجموعة: اكتب اسم البرنامج المقترح، واختر طريقة التقديم، ثم
                الأسبوع، وملاحظاتك الاختيارية ثم ارفع الخطة للاعتماد.
              </p>
              {groupPlan?.adminComment && (
                <p className="text-xs font-bold text-rose-800 mt-2">
                  ملاحظة الإدارة: {groupPlan.adminComment}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
              <button
                type="button"
                onClick={() => setShowExtraGoalForm((v) => !v)}
                className="min-h-[44px] px-4 py-2.5 rounded-2xl glass-control text-[#0b261d] text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Plus size={16} className="text-emerald-700" />
                <span>إضافة هدف إضافي للمجموعة</span>
              </button>

              <button
                type="button"
                onClick={() => submitGroupPlanForApproval(groupId, supervisorDisplayName)}
                className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#0b5d44] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 hover:bg-[#084c37] shadow-md cursor-pointer whitespace-nowrap"
              >
                <CheckCircle2 size={17} />
                <span>رفع الخطة لاعتماد الإدارة</span>
              </button>
            </div>
          </div>

          {/* Add Extra Goal Beyond Official Plan */}
          {showExtraGoalForm && (
            <form
              onSubmit={handleAddExtraGoal}
              className="rounded-2xl bg-emerald-600/8 border border-emerald-700/25 p-4 sm:p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-bold text-sm sm:text-base text-emerald-950">
                  إضافة هدف تربوي إضافي خاص بمجموعة {activeGroup.name}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowExtraGoalForm(false)}
                  className="text-xs font-bold text-[#4a695c] hover:text-[#0b261d] cursor-pointer"
                >
                  إغلاق
                </button>
              </div>
              <p className="text-xs text-[#375549]">
                يتيح للمجموعة إضافة أهداف إضافية بجانب الخطة التربوية الرسمية وتوزيعها على الأسابيع.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                <input
                  type="text"
                  value={extraGoalDomain}
                  onChange={(e) => setExtraGoalDomain(e.target.value)}
                  placeholder="المجال (مثال: الأخلاقي، الإيماني...)"
                  className="md:col-span-3 glass-input rounded-xl px-3 py-2 text-xs sm:text-sm text-[#0b261d]"
                />
                <input
                  type="text"
                  value={extraGoalStandard}
                  onChange={(e) => setExtraGoalStandard(e.target.value)}
                  placeholder="المعيار أو المحور (اختياري)"
                  className="md:col-span-3 glass-input rounded-xl px-3 py-2 text-xs sm:text-sm text-[#0b261d]"
                />
                <input
                  type="text"
                  required
                  value={extraGoalTitle}
                  onChange={(e) => setExtraGoalTitle(e.target.value)}
                  placeholder="نص الهدف الإضافي المطلوب تحقيقه..."
                  className="md:col-span-4 glass-input rounded-xl px-3 py-2 text-xs sm:text-sm text-[#0b261d]"
                />
                <button
                  type="submit"
                  className="md:col-span-2 min-h-[40px] rounded-xl bg-[#0b5d44] text-white text-xs sm:text-sm font-bold hover:bg-[#084c37] cursor-pointer"
                >
                  إضافة الهدف
                </button>
              </div>
            </form>
          )}

          {/* Filters Row */}
          <div className="space-y-3">
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search
                  size={15}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#4a695c]"
                />
                <input
                  type="search"
                  value={goalSearch}
                  onChange={(e) => setGoalSearch(e.target.value)}
                  placeholder="ابحث في الأهداف أو المعايير..."
                  className="w-full glass-input rounded-xl pr-9 pl-3 py-2 text-sm text-[#0b261d]"
                />
              </div>

              <div className="flex items-center gap-1 p-1 rounded-xl bg-white/55 border border-white/80 self-start">
                {(
                  [
                    { id: 'all', label: `الكل (${groupFamilyGoals.length})` },
                    { id: 'assigned', label: `موزّع (${assignedGoalsCount})` },
                    {
                      id: 'unassigned',
                      label: `غير موزّع (${groupFamilyGoals.length - assignedGoalsCount})`,
                    },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setGoalAssignFilter(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer tabular-nums ${
                      goalAssignFilter === item.id
                        ? 'bg-[#0b5d44] text-white'
                        : 'text-[#375549] hover:text-[#0b261d]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {goalDomains.map((dom) => (
                <button
                  key={dom}
                  type="button"
                  onClick={() => setGoalDomainFilter(dom)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer border transition-colors ${
                    goalDomainFilter === dom
                      ? 'bg-emerald-800 text-white border-emerald-900'
                      : 'bg-white/60 text-[#28473b] border-white/80 hover:bg-white'
                  }`}
                >
                  {dom}
                </button>
              ))}
            </div>
          </div>

          {/* Official Goals Cards */}
          <div className="space-y-3.5">
            {filteredFamilyGoals.map((goal, idx) => {
              const assignment = groupPlan?.assignments?.[goal.id] ?? {
                programName: '',
                deliveryMethod: '',
                weekNumber: null,
                notes: '',
              };
              const isExpanded = expandedGoalId === goal.id;
              const isAssigned =
                assignment.weekNumber !== null && assignment.weekNumber !== undefined;

              return (
                <div
                  key={goal.id}
                  className={`rounded-2xl border p-4 sm:p-5 space-y-4 transition-colors ${
                    isAssigned
                      ? 'bg-white/75 border-emerald-700/25 shadow-xs'
                      : 'bg-white/50 border-white/85'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 tabular-nums ${
                          isAssigned
                            ? 'bg-emerald-700 text-white'
                            : 'bg-emerald-800/10 text-emerald-900'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                          <span className="px-2 py-0.5 rounded-md bg-emerald-700/10 text-emerald-900">
                            المجال {goal.domain}
                          </span>
                          {goal.customGroupId === groupId && (
                            <span className="px-2 py-0.5 rounded-md bg-amber-500/18 text-amber-950">
                              هدف إضافي للمجموعة
                            </span>
                          )}
                          <span className="text-[#4a695c]">{goal.standard}</span>
                        </div>
                        <h3 className="font-display font-extrabold text-base text-[#0b261d] leading-snug">
                          {goal.title}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-start">
                      {goal.customGroupId === groupId && (
                        <button
                          type="button"
                          onClick={() => deleteCurriculumGoal(goal.id)}
                          aria-label="حذف الهدف الإضافي"
                          className="p-2 rounded-xl text-rose-700 hover:bg-rose-500/12 cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                      {goal.indicators.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setExpandedGoalId(isExpanded ? null : goal.id)}
                          className="glass-control px-3 py-1.5 rounded-xl text-xs font-bold text-[#28473b] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>المؤشرات ({goal.indicators.length})</span>
                          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                      )}
                    </div>
                  </div>

                  {isExpanded && goal.indicators.length > 0 && (
                    <div className="rounded-xl bg-emerald-800/6 border border-emerald-800/12 p-3.5 space-y-1.5">
                      <span className="text-[11px] font-extrabold text-emerald-900 block">
                        المؤشرات التربوية للهدف:
                      </span>
                      <ul className="space-y-1 text-xs text-[#28473b] list-disc list-inside leading-relaxed">
                        {goal.indicators.map((ind, i) => (
                          <li key={i}>{ind}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Controls: 1) اسم البرنامج  2) طريقة التقديم  3) الأسبوع  4) ملاحظات اختيارية */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t glass-divider">
                    <div className="md:col-span-3 space-y-1">
                      <label
                        htmlFor={`prog-${goal.id}`}
                        className="block text-[11px] font-bold text-[#375549]"
                      >
                        ١. اسم البرنامج
                      </label>
                      <input
                        id={`prog-${goal.id}`}
                        type="text"
                        value={assignment.programName ?? ''}
                        onChange={(e) =>
                          updateGoalAssignment(groupId, goal.id, {
                            programName: e.target.value,
                          })
                        }
                        placeholder="اسم البرنامج التربوي..."
                        className="w-full glass-input rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-[#0b261d]"
                      />
                    </div>

                    <div className="md:col-span-3 space-y-1">
                      <label
                        htmlFor={`method-${goal.id}`}
                        className="block text-[11px] font-bold text-[#375549]"
                      >
                        ٢. طريقة التقديم
                      </label>
                      <select
                        id={`method-${goal.id}`}
                        value={assignment.deliveryMethod}
                        onChange={(e) =>
                          updateGoalAssignment(groupId, goal.id, {
                            deliveryMethod: e.target.value,
                          })
                        }
                        className="w-full glass-input rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-[#0b261d]"
                      >
                        <option value="">— اختر طريقة التقديم —</option>
                        {DELIVERY_METHODS.map((method) => (
                          <option key={method} value={method}>
                            {method}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-2 space-y-1">
                      <label
                        htmlFor={`week-${goal.id}`}
                        className="block text-[11px] font-bold text-[#375549]"
                      >
                        ٣. الأسبوع
                      </label>
                      <select
                        id={`week-${goal.id}`}
                        value={assignment.weekNumber ?? ''}
                        onChange={(e) =>
                          updateGoalAssignment(groupId, goal.id, {
                            weekNumber: e.target.value ? Number(e.target.value) : null,
                          })
                        }
                        className="w-full glass-input rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-[#0b261d] tabular-nums"
                      >
                        <option value="">— غير محدد —</option>
                        {Array.from({ length: semesterWeeks }, (_, i) => i + 1).map((w) => (
                          <option key={w} value={w}>
                            الأسبوع {w}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-4 space-y-1">
                      <label
                        htmlFor={`note-${goal.id}`}
                        className="block text-[11px] font-bold text-[#375549]"
                      >
                        ٤. ملاحظات اختيارية
                      </label>
                      <input
                        id={`note-${goal.id}`}
                        type="text"
                        value={assignment.notes}
                        onChange={(e) =>
                          updateGoalAssignment(groupId, goal.id, {
                            notes: e.target.value,
                          })
                        }
                        placeholder="مثال: تجهيز عرض فيديو أو أوراق عمل..."
                        className="w-full glass-input rounded-xl px-3 py-2 text-xs sm:text-sm text-[#0b261d]"
                      />
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredFamilyGoals.length === 0 && (
              <div className="rounded-2xl bg-white/55 border border-white/80 p-8 text-center text-sm font-bold text-[#4a695c]">
                لا توجد أهداف مطابقة لخيارات التصفية الحالية.
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB: All Group Students Points Table + Send Achievement to Parent */}
      {activeTab === 'all_points' && (() => {
        const q = pointsQuery.trim().toLowerCase();
        const sorted = [...groupStudents]
          .filter((s) => !q || s.name.toLowerCase().includes(q))
          .sort((a, b) =>
            pointsSort === 'desc'
              ? b.points - a.points
              : pointsSort === 'asc'
              ? a.points - b.points
              : a.name.localeCompare(b.name, 'ar')
          );

        return (
          <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b glass-divider">
              <div>
                <h2 className="font-display font-bold text-xl text-[#0b261d]">
                  نقاط جميع طلاب مجموعة {activeGroup.name} ({sorted.length})
                </h2>
                <p className="text-xs sm:text-sm text-[#4a695c]">
                  مراجعة سريعة للترتيب وتعديل النقاط وإرسال ملخص إنجاز أي طالب لولي أمره.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={pointsQuery}
                  onChange={(e) => setPointsQuery(e.target.value)}
                  placeholder="بحث باسم الطالب..."
                  className="rounded-xl bg-white/80 border border-white px-3 py-2 text-xs font-bold text-[#0b261d]"
                />
                <select
                  value={pointsSort}
                  onChange={(e) => setPointsSort(e.target.value as 'desc' | 'asc' | 'name')}
                  className="rounded-xl bg-white/80 border border-white px-3 py-2 text-xs font-bold text-[#0b261d]"
                >
                  <option value="desc">الأعلى نقاطاً</option>
                  <option value="asc">الأقل نقاطاً</option>
                  <option value="name">أبجدياً</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-[#0b261d]/10 text-[#375549]">
                    <th className="py-3 px-3 font-extrabold">#</th>
                    <th className="py-3 px-3 font-extrabold">الطالب</th>
                    <th className="py-3 px-3 font-extrabold text-center">إجمالي النقاط</th>
                    <th className="py-3 px-3 font-extrabold text-center">الأوسمة</th>
                    <th className="py-3 px-3 font-extrabold text-center">تعديل سريع</th>
                    <th className="py-3 px-3 font-extrabold text-center">إرسال الإنجاز لولي الأمر</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0b261d]/6 tabular-nums">
                  {sorted.map((st, idx) => {
                    const summaryText = [
                      `السلام عليكم ورحمة الله وبركاته، ولي أمر البطل ${st.name}،`,
                      `يسعدنا مشاركتكم إنجاز ابنكم في مجموعة ${activeGroup.name} بغراس:`,
                      `• إجمالي النقاط: ${st.points} نقطة`,
                      `• الأوسمة المكتسبة: ${st.badges.length}`,
                      `• المهام المنجزة: ${st.weeklyTasks.filter((t) => t.completed).length}/${st.weeklyTasks.length}`,
                      `شكراً لدعمكم وشراكتكم التربوية.`,
                    ].join('\n');
                    const waUrl = st.parentPhone ? buildWhatsAppUrl(st.parentPhone, summaryText) : '#';

                    return (
                      <tr key={st.id} className="hover:bg-white/40 transition-colors">
                        <td className="py-3 px-3 font-bold text-[#567165]">{idx + 1}</td>
                        <td className="py-3 px-3 font-extrabold text-[#0b261d]">{st.name}</td>
                        <td className="py-3 px-3 text-center font-display font-extrabold text-base text-emerald-800">
                          {st.points}
                        </td>
                        <td className="py-3 px-3 text-center font-bold text-amber-800">
                          {st.badges.length}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                awardPoints({
                                  studentIds: [st.id],
                                  amount: 5,
                                  reason: 'إضافة سريعة من جدول النقاط',
                                  awardedBy: supervisorDisplayName,
                                })
                              }
                              className="px-2 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-600 hover:text-white text-emerald-900 font-extrabold cursor-pointer"
                            >
                              +5
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                awardPoints({
                                  studentIds: [st.id],
                                  amount: -5,
                                  reason: 'خصم سريع من جدول النقاط',
                                  awardedBy: supervisorDisplayName,
                                })
                              }
                              className="px-2 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-600 hover:text-white text-rose-900 font-extrabold cursor-pointer"
                            >
                              -5
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <div className="inline-flex items-center gap-1.5">
                            {st.parentPhone && (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-1.5 rounded-lg bg-[#25D366]/15 hover:bg-[#25D366] text-[#128C4A] hover:text-white font-extrabold inline-flex items-center gap-1 transition-colors"
                              >
                                <MessageCircle size={12} />
                                <span>واتساب</span>
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                sendAnnouncement({
                                  title: `إنجاز ${st.name.split(' ')[0]} في ${activeGroup.name}`,
                                  bodyTemplate: summaryText,
                                  recipients: [
                                    {
                                      key: `parent:${st.id}`,
                                      role: 'parent',
                                      id: st.id,
                                      name: st.parentName || `ولي أمر ${st.name}`,
                                      groupId,
                                    },
                                  ],
                                });
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-700/12 hover:bg-[#0b5d44] text-[#0b5d44] hover:text-white font-extrabold inline-flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <Send size={12} />
                              <span>بالمنصة</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        );
      })()}

      {/* TAB: My Programs (برامجي) */}
      {activeTab === 'my_programs' && (
        <MyProgramsTab mode="supervisor" groupId={groupId} />
      )}

      {/* TAB 4: Interactive Student Programs Builder */}
      {activeTab === 'programs' && (
        <SupervisorProgramsTab groupId={groupId} supervisorName={supervisorDisplayName} />
      )}

      {/* TAB 4.2: Internal Sub-Groups & Direct Team Competition Points */}
      {activeTab === 'subgroups' && (
        <SupervisorSubGroupsTab groupId={groupId} supervisorName={supervisorDisplayName} />
      )}

      {/* TAB 4.5: Trip Planning & Budget Sheet (إقامة رحلة) */}
      {activeTab === 'trips' && <SupervisorTripsTab groupId={groupId} />}

      {/* TAB 4.6: Full-Semester Calendar (الرزنامة الفصلية) */}
      {activeTab === 'calendar' && (
        <SemesterCalendarView viewerAudience="supervisors" viewerGroupId={groupId} />
      )}

      {/* TAB 4.7: Group Meetings, Minutes & Fixed Calendar Schedule */}
      {activeTab === 'meetings' && <MeetingsManager ownerId={groupId} />}

      {/* TAB 5: Invoices (Smart Photo Scan) & Support Services Requests */}
      {activeTab === 'finance_support' && (
        <SupervisorFinanceAndSupportTab
          groupId={groupId}
          supervisorName={supervisorDisplayName}
        />
      )}

      {/* TAB 6: Emergency Zero-Prep Supervisor Educational Toolkit (5 Stories + 5 Games + 5 Discussions) */}
      {activeTab === 'toolkit' && (
        <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b glass-divider">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-emerald-800 mb-1">
                <span>حقيبة الأزمات والبدائل السريعة · بدون أدوات أو إعداد مسبق</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  تم التنفيذ: {completedToolkitIds.length} من {TOOLKIT_ITEMS.length}
                </span>
              </div>
              <h2 className="font-display font-bold text-xl text-[#0b261d]">
                حقيبة المشرف التربوية
              </h2>
              <p className="text-sm text-[#4a695c] mt-0.5">
                ٥ قصص تربوية، ٥ ألعاب تربوية، و٥ نقاشات جاهزة للتقديم الفوري وقت الأزمات بلا أدوات
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-white/50 border border-white/75 overflow-x-auto max-w-full">
              {(['الكل', 'قصص تربوية', 'ألعاب تربوية', 'نقاشات تربوية'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setToolkitFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                    toolkitFilter === cat
                      ? 'bg-[#0b5d44] text-white'
                      : 'text-[#375549] hover:text-[#0b261d]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredToolkit.map((item) => {
              const Icon =
                item.category === 'ألعاب تربوية'
                  ? Gamepad2
                  : item.category === 'قصص تربوية'
                  ? BookOpen
                  : MessageCircle;
              const isDone = completedToolkitIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-4 transition-colors ${
                    isDone
                      ? 'bg-emerald-600/8 border-emerald-700/25'
                      : 'bg-white/65 border-white/90'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 mt-0.5 ${
                        isDone
                          ? 'bg-emerald-700 text-white'
                          : 'bg-emerald-700/10 text-emerald-800'
                      }`}
                    >
                      <Icon size={20} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#4a695c]">
                        <span className="font-bold text-emerald-800">{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>قيمة {item.valueTag}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.duration}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-bold text-amber-800">بدون أدوات</span>
                      </div>
                      <h4 className="font-bold text-base text-[#0b261d] mt-1">{item.title}</h4>
                      <p className="text-xs sm:text-sm text-[#4a695c] mt-1 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t glass-divider flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleToolkitCompleted(groupId, item.id)}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                        isDone
                          ? 'bg-emerald-700 text-white border-emerald-800'
                          : 'bg-white text-[#28473b] border-[#0b261d]/15 hover:bg-emerald-50'
                      }`}
                    >
                      <CheckCircle2 size={14} />
                      <span>{isDone ? 'تم التنفيذ ✓' : 'تحديد كمنفّذ'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedToolkit(item)}
                      className="min-h-[38px] px-4 py-1.5 rounded-xl glass-control text-xs font-bold text-[#0b261d] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      عرض خطوات التقديم
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 7 (SEPARATE): Structured Pedagogical Notes & Parent Messages */}
      {activeTab === 'notes_messages' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Structured Pedagogical Notes (7 cols) */}
          <section className="lg:col-span-7 glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
            <div className="flex items-center justify-between pb-4 border-b glass-divider">
              <div>
                <h2 className="font-display font-bold text-xl text-[#0b261d]">
                  الملاحظات التربوية وخطط التطوير والعلاج
                </h2>
                <p className="text-xs sm:text-sm text-[#4a695c] mt-0.5">
                  اختر طالبًا أو المجموعة كاملة وحدّد الصفات الإيجابية أو السلبية مع خطة التطوير أو العلاج
                </p>
              </div>
              <MessageSquarePlus size={20} className="text-emerald-700 shrink-0" />
            </div>

            <form onSubmit={handleSaveNote} className="space-y-4">
              {/* Target Scope Toggle: Student vs Whole Group */}
              <div className="space-y-2">
                <span className="block text-xs font-bold text-[#375549]">
                  نطاق الملاحظة التربوية
                </span>
                <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-white/60 border border-white/85">
                  <button
                    type="button"
                    onClick={() => setNoteScope('student')}
                    className={`min-h-[40px] rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      noteScope === 'student'
                        ? 'bg-[#0b5d44] text-white shadow-xs'
                        : 'text-[#28473b] hover:bg-white'
                    }`}
                  >
                    <Users size={14} className="hidden" />
                    <span>لطالب محدد</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setNoteScope('group')}
                    className={`min-h-[40px] rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      noteScope === 'group'
                        ? 'bg-[#0b5d44] text-white shadow-xs'
                        : 'text-[#28473b] hover:bg-white'
                    }`}
                  >
                    <Users size={14} />
                    <span>للمجموعة كاملة ({activeGroup.name})</span>
                  </button>
                </div>
              </div>

              {/* Student Picker (only when scope is student) */}
              {noteScope === 'student' ? (
                <div>
                  <label htmlFor="note-student-select" className="block text-xs font-bold text-[#375549] mb-1.5">
                    اختر الطالب
                  </label>
                  <select
                    id="note-student-select"
                    value={effectiveNoteStudentId}
                    onChange={(e) => setNoteStudentId(e.target.value)}
                    className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#0b261d]"
                  >
                    {groupStudents.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.grade})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="rounded-xl bg-emerald-600/10 border border-emerald-700/20 px-3.5 py-2.5 text-xs font-bold text-emerald-950 flex items-center gap-2">
                  <Users size={15} className="text-emerald-800 shrink-0" />
                  <span>
                    ستُحفظ هذه الملاحظة (سلبية أو إيجابية) على مجموعة {activeGroup.name} كاملة دون
                    إدراجها في ملف طالب منفرد.
                  </span>
                </div>
              )}

              {/* 5 Positive Traits (Emerald Green) + غير ذلك */}
              <div className="rounded-2xl bg-emerald-600/6 border border-emerald-700/20 p-4 space-y-2.5">
                <span className="text-xs font-extrabold text-emerald-900 block">
                  صفات جيدة (تظهر باللون الأخضر):
                </span>
                <div className="flex flex-wrap gap-2">
                  {POSITIVE_TRAIT_OPTIONS.map((trait) => {
                    const active = selectedPositiveTraits.includes(trait);
                    return (
                      <button
                        key={trait}
                        type="button"
                        onClick={() => togglePositiveTrait(trait)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-emerald-700 text-white border-emerald-800 shadow-xs'
                            : 'bg-white/85 text-emerald-900 border-emerald-700/25 hover:bg-emerald-50'
                        }`}
                      >
                        {active ? `✓ ${trait}` : trait}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setShowCustomPositive((v) => !v)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      showCustomPositive
                        ? 'bg-emerald-700 text-white border-emerald-800'
                        : 'bg-white/85 text-emerald-900 border-dashed border-emerald-700/40 hover:bg-emerald-50'
                    }`}
                  >
                    + غير ذلك
                  </button>
                </div>
                {showCustomPositive && (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={customPositiveInput}
                      onChange={(e) => setCustomPositiveInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addCustomPositiveTrait();
                        }
                      }}
                      placeholder="اكتب صفة جيدة أخرى واضغط إضافة..."
                      className="flex-1 glass-input rounded-xl px-3 py-2 text-xs sm:text-sm text-emerald-950"
                    />
                    <button
                      type="button"
                      onClick={addCustomPositiveTrait}
                      className="px-3 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 cursor-pointer shrink-0"
                    >
                      إضافة
                    </button>
                  </div>
                )}
              </div>

              {/* 5 Negative Traits (Rose Red) + غير ذلك */}
              <div className="rounded-2xl bg-rose-600/6 border border-rose-700/20 p-4 space-y-2.5">
                <span className="text-xs font-extrabold text-rose-900 block">
                  صفات تحتاج علاجاً أو توجيهاً (تظهر باللون الأحمر):
                </span>
                <div className="flex flex-wrap gap-2">
                  {NEGATIVE_TRAIT_OPTIONS.map((trait) => {
                    const active = selectedNegativeTraits.includes(trait);
                    return (
                      <button
                        key={trait}
                        type="button"
                        onClick={() => toggleNegativeTrait(trait)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-rose-700 text-white border-rose-800 shadow-xs'
                            : 'bg-white/85 text-rose-900 border-rose-700/25 hover:bg-rose-50'
                        }`}
                      >
                        {active ? `✓ ${trait}` : trait}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setShowCustomNegative((v) => !v)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      showCustomNegative
                        ? 'bg-rose-700 text-white border-rose-800'
                        : 'bg-white/85 text-rose-900 border-dashed border-rose-700/40 hover:bg-rose-50'
                    }`}
                  >
                    + غير ذلك
                  </button>
                </div>
                {showCustomNegative && (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={customNegativeInput}
                      onChange={(e) => setCustomNegativeInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addCustomNegativeTrait();
                        }
                      }}
                      placeholder="اكتب صفة سلبية أخرى واضغط إضافة..."
                      className="flex-1 glass-input rounded-xl px-3 py-2 text-xs sm:text-sm text-rose-950"
                    />
                    <button
                      type="button"
                      onClick={addCustomNegativeTrait}
                      className="px-3 py-2 rounded-xl bg-rose-700 text-white text-xs font-bold hover:bg-rose-800 cursor-pointer shrink-0"
                    >
                      إضافة
                    </button>
                  </div>
                )}
              </div>

              {/* Dynamic Per-Trait Development / Treatment Plan Lines (Appear instantly on selection!) */}
              {(selectedPositiveTraits.length > 0 || selectedNegativeTraits.length > 0) && (
                <div className="rounded-2xl bg-white/75 border border-[#0b261d]/12 p-4 space-y-3">
                  <span className="text-xs font-extrabold text-[#0b261d] block">
                    خطط التطوير والعلاج للصفات المختارة:
                  </span>
                  <div className="space-y-3">
                    {selectedPositiveTraits.map((trait) => {
                      const key = `pos:${trait}`;
                      return (
                        <div
                          key={key}
                          className="rounded-xl bg-emerald-600/8 border border-emerald-700/20 p-3 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2.5 py-0.5 rounded-lg bg-emerald-700 text-white text-xs font-extrabold">
                              {trait}
                            </span>
                            <button
                              type="button"
                              onClick={() => togglePositiveTrait(trait)}
                              className="text-[11px] font-bold text-[#5b7569] hover:text-rose-700 cursor-pointer"
                            >
                              إزالة
                            </button>
                          </div>
                          <input
                            type="text"
                            value={traitPlanDrafts[key] ?? ''}
                            onChange={(e) =>
                              setTraitPlanDrafts((prev) => ({ ...prev, [key]: e.target.value }))
                            }
                            placeholder={`طريقة التطوير لصفة «${trait}»...`}
                            className="w-full glass-input rounded-xl px-3 py-2 text-xs sm:text-sm text-[#0b261d]"
                          />
                        </div>
                      );
                    })}

                    {selectedNegativeTraits.map((trait) => {
                      const key = `neg:${trait}`;
                      return (
                        <div
                          key={key}
                          className="rounded-xl bg-rose-600/8 border border-rose-700/20 p-3 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2.5 py-0.5 rounded-lg bg-rose-700 text-white text-xs font-extrabold">
                              {trait}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleNegativeTrait(trait)}
                              className="text-[11px] font-bold text-[#5b7569] hover:text-rose-700 cursor-pointer"
                            >
                              إزالة
                            </button>
                          </div>
                          <input
                            type="text"
                            value={traitPlanDrafts[key] ?? ''}
                            onChange={(e) =>
                              setTraitPlanDrafts((prev) => ({ ...prev, [key]: e.target.value }))
                            }
                            placeholder={`طريقة العلاج لصفة «${trait}»...`}
                            className="w-full glass-input rounded-xl px-3 py-2 text-xs sm:text-sm text-[#0b261d]"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Optional additional note (NO إشادة / متابعة / توجيه تربوي categories) */}
              <div>
                <input
                  type="text"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="ملاحظة إضافية عامة (اختياري)..."
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                />
              </div>

              <label className="flex items-center gap-2 rounded-xl bg-teal-500/10 border border-teal-500/25 px-3.5 py-2.5 text-xs font-extrabold text-teal-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={referOnCreate}
                  onChange={(e) => setReferOnCreate(e.target.checked)}
                  className="w-4 h-4 accent-teal-700"
                />
                <span>إحالة هذه الملاحظة / المشكلة التربوية مباشرة للمستشار التربوي</span>
              </label>

              {noteError && (
                <div className="rounded-xl bg-rose-500/12 border border-rose-500/35 px-3.5 py-2.5 text-xs font-extrabold text-rose-900">
                  {noteError}
                </div>
              )}

              <button
                type="submit"
                className="w-full min-h-[44px] rounded-2xl bg-[#0b5d44] text-white text-sm font-extrabold flex items-center justify-center gap-2 hover:bg-[#084c37] cursor-pointer shadow-sm"
              >
                <Send size={15} />
                <span>حفظ الملاحظة التربوية وخطط التطوير والعلاج</span>
              </button>
            </form>

            {/* Saved Notes List with Interactive Per-Trait Completed Toggle */}
            <div className="pt-4 border-t glass-divider space-y-3">
              <h3 className="font-bold text-sm text-[#0b261d]">
                سجل الملاحظات التربوية لمجموعة {activeGroup.name} ({groupNotes.length})
              </h3>
              {groupNotes.length === 0 ? (
                <p className="text-xs text-[#5b7569] py-4 text-center">
                  لا توجد ملاحظات مسجلة لهذه المجموعة بعد.
                </p>
              ) : (
                <div className="space-y-3 max-h-[520px] overflow-y-auto pl-1">
                  {groupNotes.map((n) => {
                    const st = students.find((s) => s.id === n.studentId);
                    const hasPerTraitPlans = Boolean(n.traitPlans && n.traitPlans.length > 0);
                    const groupedTraits = (() => {
                      if (!n.traitPlans) return [];
                      const map = new Map<
                        string,
                        {
                          key: string;
                          trait: string;
                          kind: 'positive' | 'negative';
                          plans: { tp: (typeof n.traitPlans)[number]; origIndex: number }[];
                        }
                      >();
                      n.traitPlans.forEach((tp, origIndex) => {
                        const k = `${tp.kind}:${tp.trait}`;
                        let group = map.get(k);
                        if (!group) {
                          group = { key: k, trait: tp.trait, kind: tp.kind, plans: [] };
                          map.set(k, group);
                        }
                        group.plans.push({ tp, origIndex });
                      });
                      return Array.from(map.values());
                    })();

                    const isGroupNote =
                      n.targetScope === 'group' || n.studentId.startsWith('group:');

                    return (
                      <div
                        key={n.id}
                        className={`rounded-2xl border p-4 space-y-2.5 text-xs ${
                          isGroupNote
                            ? 'bg-emerald-50/85 border-emerald-700/25'
                            : 'bg-white/70 border-white/90'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-extrabold text-sm text-[#0b261d]">
                              {isGroupNote ? `مجموعة ${activeGroup.name}` : st?.name ?? 'طالب'}
                            </span>
                            {isGroupNote && (
                              <span className="px-2 py-0.5 rounded-lg bg-[#0b5d44] text-white text-[10px] font-extrabold inline-flex items-center gap-1">
                                <Users size={11} />
                                <span>المجموعة كاملة</span>
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {!n.referredToConsultant ? (
                              <button
                                type="button"
                                onClick={() => referNoteToConsultant(n.id)}
                                className="px-2.5 py-1 rounded-lg bg-teal-500/12 hover:bg-teal-600 hover:text-white text-teal-900 text-[10px] font-extrabold cursor-pointer transition-colors"
                              >
                                إحالة للمستشار التربوي
                              </button>
                            ) : (
                              <span className="px-2 py-0.5 rounded-lg bg-teal-600 text-white text-[10px] font-extrabold">
                                محالة للمستشار ✓
                              </span>
                            )}
                            <span className="text-[11px] text-[#5b7569]">
                              {n.author} · {n.dateLabel}
                            </span>
                          </div>
                        </div>

                        {n.consultantViewpoint && (
                          <div className="rounded-xl bg-teal-50/90 border border-teal-500/25 p-3 text-xs space-y-1">
                            <span className="font-extrabold text-teal-900 block">
                              وجهة نظر المستشار التربوي ({n.consultantUpdatedBy || 'المستشار'}):
                            </span>
                            <p className="text-[#0b261d] leading-relaxed">{n.consultantViewpoint}</p>
                          </div>
                        )}

                        {hasPerTraitPlans ? (
                          <div className="space-y-2.5">
                            {groupedTraits.map((tg) => {
                              const addKey = `${n.id}:${tg.key}`;
                              const isAddingLine = addingPlanKey === addKey;
                              const isPos = tg.kind === 'positive';
                              return (
                                <div
                                  key={addKey}
                                  className={`rounded-xl border p-3 space-y-2.5 ${
                                    isPos
                                      ? 'bg-emerald-600/8 border-emerald-700/20'
                                      : 'bg-rose-600/8 border-rose-700/20'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span
                                      className={`inline-block px-2.5 py-0.5 rounded-lg font-extrabold ${
                                        isPos
                                          ? 'bg-emerald-700 text-white'
                                          : 'bg-rose-700 text-white'
                                      }`}
                                    >
                                      {tg.trait}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setAddingPlanKey(isAddingLine ? null : addKey);
                                        setExtraPlanText('');
                                      }}
                                      className={`inline-flex items-center gap-1 text-[11px] font-bold hover:underline cursor-pointer ${
                                        isPos ? 'text-emerald-900' : 'text-rose-900'
                                      }`}
                                    >
                                      <Plus size={12} />
                                      <span>إضافة خطة أخرى</span>
                                    </button>
                                  </div>

                                  <div className="space-y-2">
                                    {tg.plans.map(({ tp, origIndex }, lineIdx) => (
                                      <div
                                        key={`${addKey}-${origIndex}`}
                                        className={`space-y-2 ${
                                          lineIdx > 0 ? 'pt-2 border-t border-[#0b261d]/10' : ''
                                        }`}
                                      >
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                          <p className="text-[#0b261d] leading-relaxed min-w-0">
                                            <strong className="text-[#375549]">
                                              {isPos ? 'طريقة التطوير' : 'طريقة العلاج'}
                                              {tg.plans.length > 1 ? ` (${lineIdx + 1})` : ''}:{' '}
                                            </strong>
                                            {tp.plan}
                                          </p>
                                          <button
                                            type="button"
                                            onClick={() => toggleNoteTraitCompleted(n.id, origIndex)}
                                            className={`min-h-[34px] px-3 py-1 rounded-xl font-extrabold inline-flex items-center gap-1.5 border shrink-0 self-start sm:self-center cursor-pointer transition-colors ${
                                              tp.completed
                                                ? 'bg-emerald-700 text-white border-emerald-800'
                                                : 'bg-white/90 text-[#375549] border-[#0b261d]/15 hover:bg-amber-50'
                                            }`}
                                          >
                                            <CheckCircle2 size={14} />
                                            <span>{tp.completed ? 'تمت ✓' : 'لم تتم بعد'}</span>
                                          </button>
                                        </div>

                                        {tp.completed && (
                                          <div className="flex flex-wrap items-center gap-2">
                                            <span className="text-[11px] font-extrabold text-[#375549]">
                                              تقييم أثر الخطة:
                                            </span>
                                            <div className="flex flex-wrap gap-1.5">
                                              {(
                                                [
                                                  { id: 'excellent', label: 'ممتازة', cls: 'bg-emerald-700 text-white border-emerald-800' },
                                                  { id: 'good', label: 'جيدة', cls: 'bg-amber-600 text-white border-amber-700' },
                                                  { id: 'weak', label: 'ضعيفة', cls: 'bg-rose-700 text-white border-rose-800' },
                                                ] as { id: PlanImpactRating; label: string; cls: string }[]
                                              ).map((opt) => {
                                                const active = tp.impactRating === opt.id;
                                                return (
                                                  <button
                                                    key={opt.id}
                                                    type="button"
                                                    onClick={() =>
                                                      setNoteTraitImpact(
                                                        n.id,
                                                        origIndex,
                                                        active ? undefined : opt.id
                                                      )
                                                    }
                                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                                                      active
                                                        ? opt.cls
                                                        : 'bg-white/90 text-[#375549] border-[#0b261d]/15 hover:bg-white'
                                                    }`}
                                                  >
                                                    {opt.label}
                                                  </button>
                                                );
                                              })}
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                    ))}
                                  </div>

                                  {isAddingLine && (
                                    <div className="pt-2 border-t border-[#0b261d]/10 flex items-center gap-2">
                                      <input
                                        type="text"
                                        value={extraPlanText}
                                        onChange={(e) => setExtraPlanText(e.target.value)}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter') {
                                            e.preventDefault();
                                            if (!extraPlanText.trim()) return;
                                            addNoteFollowUpPlan(n.id, {
                                              trait: tg.trait,
                                              kind: tg.kind,
                                              plan: extraPlanText.trim(),
                                            });
                                            setAddingPlanKey(null);
                                            setExtraPlanText('');
                                          }
                                        }}
                                        placeholder={
                                          isPos
                                            ? `خطة تطوير إضافية لصفة «${tg.trait}»...`
                                            : `خطة علاج إضافية لصفة «${tg.trait}»...`
                                        }
                                        autoFocus
                                        className="flex-1 glass-input rounded-lg px-2.5 py-1.5 text-xs text-[#0b261d]"
                                      />
                                      <button
                                        type="button"
                                        disabled={!extraPlanText.trim()}
                                        onClick={() => {
                                          addNoteFollowUpPlan(n.id, {
                                            trait: tg.trait,
                                            kind: tg.kind,
                                            plan: extraPlanText.trim(),
                                          });
                                          setAddingPlanKey(null);
                                          setExtraPlanText('');
                                        }}
                                        className="px-3 py-1.5 rounded-lg bg-[#0b5d44] text-white text-[11px] font-bold disabled:opacity-50 cursor-pointer shrink-0"
                                      >
                                        حفظ
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setAddingPlanKey(null);
                                          setExtraPlanText('');
                                        }}
                                        className="px-2.5 py-1.5 rounded-lg bg-white text-[#375549] text-[11px] font-bold cursor-pointer shrink-0"
                                      >
                                        إلغاء
                                      </button>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <>
                            {((n.positiveTraits && n.positiveTraits.length > 0) ||
                              (n.negativeTraits && n.negativeTraits.length > 0)) && (
                              <div className="flex flex-wrap gap-1.5">
                                {n.positiveTraits?.map((t) => (
                                  <span
                                    key={`pos-${t}`}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-600/14 border border-emerald-700/25 text-emerald-900 font-bold"
                                  >
                                    {t}
                                  </span>
                                ))}
                                {n.negativeTraits?.map((t) => (
                                  <span
                                    key={`neg-${t}`}
                                    className="px-2.5 py-1 rounded-lg bg-rose-600/14 border border-rose-700/25 text-rose-900 font-bold"
                                  >
                                    {t}
                                  </span>
                                ))}
                              </div>
                            )}

                            {n.treatmentPlan && (
                              <div className="rounded-xl bg-white/85 border border-[#0b261d]/10 p-3 space-y-2">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                  <div className="min-w-0">
                                    <span className="font-extrabold text-[#375549] block mb-0.5">
                                      طريقة العلاج / التطوير:
                                    </span>
                                    <p className="text-[#0b261d] leading-relaxed">{n.treatmentPlan}</p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => toggleNoteTreatmentCompleted(n.id)}
                                    className={`min-h-[36px] px-3 py-1.5 rounded-xl font-extrabold inline-flex items-center gap-1.5 border shrink-0 self-start sm:self-center cursor-pointer transition-colors ${
                                      n.treatmentCompleted
                                        ? 'bg-emerald-700 text-white border-emerald-800'
                                        : 'bg-amber-500/15 text-amber-950 border-amber-600/30 hover:bg-amber-500/25'
                                    }`}
                                  >
                                    <CheckCircle2 size={14} />
                                    <span>{n.treatmentCompleted ? 'تمت ✓' : 'لم تتم بعد'}</span>
                                  </button>
                                </div>

                                {n.treatmentCompleted && (
                                  <div className="pt-2 border-t border-[#0b261d]/10 flex flex-wrap items-center gap-2">
                                    <span className="text-[11px] font-extrabold text-[#375549]">
                                      تقييم أثر الخطة:
                                    </span>
                                    <div className="flex flex-wrap gap-1.5">
                                      {(
                                        [
                                          { id: 'excellent', label: 'ممتازة', cls: 'bg-emerald-700 text-white border-emerald-800' },
                                          { id: 'good', label: 'جيدة', cls: 'bg-amber-600 text-white border-amber-700' },
                                          { id: 'weak', label: 'ضعيفة', cls: 'bg-rose-700 text-white border-rose-800' },
                                        ] as { id: PlanImpactRating; label: string; cls: string }[]
                                      ).map((opt) => {
                                        const active = n.treatmentImpact === opt.id;
                                        return (
                                          <button
                                            key={opt.id}
                                            type="button"
                                            onClick={() =>
                                              setNoteTreatmentImpact(n.id, active ? undefined : opt.id)
                                            }
                                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                                              active
                                                ? opt.cls
                                                : 'bg-white/90 text-[#375549] border-[#0b261d]/15 hover:bg-white'
                                            }`}
                                          >
                                            {opt.label}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}

                                {addingPlanKey === `${n.id}:legacy` ? (
                                  <div className="pt-2 border-t border-[#0b261d]/10 flex items-center gap-2">
                                    <input
                                      type="text"
                                      value={extraPlanText}
                                      onChange={(e) => setExtraPlanText(e.target.value)}
                                      placeholder="اكتب خطة إضافية على نفس الملاحظة..."
                                      autoFocus
                                      className="flex-1 glass-input rounded-lg px-2.5 py-1.5 text-xs text-[#0b261d]"
                                    />
                                    <button
                                      type="button"
                                      disabled={!extraPlanText.trim()}
                                      onClick={() => {
                                        addNoteFollowUpPlan(n.id, {
                                          trait: 'خطة المتابعة السابقة',
                                          kind: 'negative',
                                          plan: extraPlanText.trim(),
                                        });
                                        setAddingPlanKey(null);
                                        setExtraPlanText('');
                                      }}
                                      className="px-3 py-1.5 rounded-lg bg-[#0b5d44] text-white text-[11px] font-bold disabled:opacity-50 cursor-pointer shrink-0"
                                    >
                                      حفظ
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setAddingPlanKey(null);
                                        setExtraPlanText('');
                                      }}
                                      className="px-2.5 py-1.5 rounded-lg bg-white text-[#375549] text-[11px] font-bold cursor-pointer shrink-0"
                                    >
                                      إلغاء
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setAddingPlanKey(`${n.id}:legacy`);
                                      setExtraPlanText('');
                                    }}
                                    className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 hover:underline cursor-pointer"
                                  >
                                    <Plus size={12} />
                                    <span>إضافة خطة أخرى</span>
                                  </button>
                                )}
                              </div>
                            )}
                          </>
                        )}

                        {n.content && (
                          <p className="text-sm text-[#28473b] leading-relaxed">{n.content}</p>
                        )}

                        {st && (
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => setSocialStudentId(st.id)}
                              className="text-[11px] font-bold text-sky-800 hover:underline cursor-pointer"
                            >
                              فتح ملف الطالب ←
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* Parent Messages Panel (5 cols) */}
          <section className="lg:col-span-5 glass-panel rounded-3xl p-5 sm:p-7 space-y-4">
            <div className="flex items-center justify-between pb-4 border-b glass-divider">
              <div>
                <h2 className="font-display font-bold text-xl text-[#0b261d]">
                  رسائل أولياء أمور {activeGroup.name}
                </h2>
                <p className="text-xs text-[#4a695c] mt-0.5">
                  استعرض رسائل أولياء الأمور الواردة لمجموعتك والرد المباشر عليها
                </p>
              </div>
              <MessageCircle size={20} className="text-emerald-700 shrink-0" />
            </div>

            {groupParentMessages.length === 0 ? (
              <p className="text-sm text-[#5b7569] py-8 text-center">
                لا توجد رسائل واردة من أولياء أمور هذه المجموعة حالياً.
              </p>
            ) : (
              <div className="space-y-3.5 max-h-[680px] overflow-y-auto pl-1">
                {groupParentMessages.map((msg) => {
                  const st = students.find((s) => s.id === msg.studentId);
                  const draft = replyDrafts[msg.id] ?? '';
                  return (
                    <div
                      key={msg.id}
                      className="rounded-2xl bg-white/70 border border-white/90 p-4 space-y-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2 text-[#4a695c]">
                        <div>
                          <span className="font-extrabold text-sm text-[#0b261d] block">
                            {msg.parentName}
                          </span>
                          {st && (
                            <span className="text-[11px] font-bold text-emerald-800">
                              ولي أمر الطالب: {st.name}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] shrink-0">{msg.timestamp}</span>
                      </div>

                      <p className="text-sm text-[#0b261d] leading-relaxed bg-white/80 rounded-xl p-3 border border-[#0b261d]/8">
                        {msg.text}
                      </p>

                      {msg.reply && (
                        <div className="rounded-xl bg-emerald-600/10 border border-emerald-700/20 p-3 text-emerald-950">
                          <span className="font-extrabold block mb-0.5">الرد المسجّل:</span>
                          <p className="leading-relaxed">{msg.reply}</p>
                        </div>
                      )}

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!draft.trim()) return;
                          replyParentMessage(msg.id, draft);
                          setReplyDrafts((prev) => ({ ...prev, [msg.id]: '' }));
                        }}
                        className="flex items-center gap-2 pt-1"
                      >
                        <input
                          type="text"
                          value={draft}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({ ...prev, [msg.id]: e.target.value }))
                          }
                          placeholder={msg.reply ? 'تحديث الرد...' : 'اكتب ردك لولي الأمر...'}
                          className="flex-1 glass-input rounded-xl px-3 py-2 text-xs text-[#0b261d]"
                        />
                        <button
                          type="submit"
                          className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#0b5d44] text-white font-bold hover:bg-[#084c37] cursor-pointer shrink-0"
                        >
                          إرسال
                        </button>
                      </form>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Schedule Slot Selection Modal */}
      <ScheduleSlotModal
        open={Boolean(selectedSlot)}
        weekNumber={activeWeek}
        groupId={groupId}
        slot={selectedSlot}
        existingEntry={
          selectedSlot ? scheduleGrid[`${activeWeek}:${groupId}:${selectedSlot.id}`] : undefined
        }
        onClose={() => setSelectedSlot(null)}
      />

      {/* Program evaluations are strictly Admin-only (read-only badge shown inside schedule slot when visibleToTarget is enabled). */}

      {/* Dynamic Award / Deduct Points Modal (Single or Multi-Student Group Selection) */}
      {pointsModal.open && (
        <div
          className="fixed inset-0 z-50 bg-[#0b261d]/30 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPointsModal({ open: false, mode: 'single' })}
        >
          <div
            className="glass-modal rounded-3xl max-w-lg w-full p-6 sm:p-7 space-y-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-amber-700">
                  {pointsModal.mode === 'group'
                    ? 'نقاط جماعية لمجموعة محددة من الطلاب'
                    : 'إضافة أو خصم نقاط للطالب'}
                </p>
                <h3 className="font-display font-bold text-xl text-[#0b261d] mt-0.5">
                  {pointsModal.mode === 'group'
                    ? `مجموعة ${activeGroup.name}`
                    : students.find((s) => s.id === pointsModal.studentId)?.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPointsModal({ open: false, mode: 'single' })}
                aria-label="إغلاق"
                className="w-9 h-9 rounded-xl glass-control flex items-center justify-center cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCommitPoints} className="space-y-4">
              {/* Multi-Student Selector when in Group Mode */}
              {pointsModal.mode === 'group' && (
                <div className="rounded-2xl bg-white/70 border border-[#0b261d]/10 p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#0b261d] tabular-nums">
                      الطلاب المحددون: {selectedGroupPointIds.length} من {groupStudents.length}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedGroupPointIds(presentTodayStudentIds)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-700/12 text-emerald-900 text-[11px] font-bold hover:bg-emerald-700/20 cursor-pointer tabular-nums"
                      >
                        الحاضرون اليوم ({presentTodayStudentIds.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedGroupPointIds(groupStudents.map((s) => s.id))}
                        className="px-2.5 py-1 rounded-lg bg-[#0b261d]/8 text-[#0b261d] text-[11px] font-bold hover:bg-[#0b261d]/15 cursor-pointer"
                      >
                        تحديد الكل
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedGroupPointIds([])}
                        className="px-2.5 py-1 rounded-lg bg-rose-600/10 text-rose-800 text-[11px] font-bold hover:bg-rose-600/18 cursor-pointer"
                      >
                        مسح التحديد
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-44 overflow-y-auto pl-1">
                    {groupStudents.map((st) => {
                      const checked = selectedGroupPointIds.includes(st.id);
                      const isPresent = presentTodayStudentIds.includes(st.id);
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => toggleGroupPointStudent(st.id)}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold text-right border flex items-center justify-between gap-1.5 cursor-pointer transition-colors ${
                            checked
                              ? 'bg-emerald-700 text-white border-emerald-800'
                              : 'bg-white/90 text-[#28473b] border-[#0b261d]/10 hover:bg-emerald-50'
                          }`}
                        >
                          <span className="truncate">{st.name}</span>
                          {isPresent && (
                            <span
                              className={`text-[10px] shrink-0 ${
                                checked ? 'text-emerald-100' : 'text-emerald-700'
                              }`}
                            >
                              حاضر
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white/60 border border-white/85">
                <button
                  type="button"
                  onClick={() => {
                    setPointsTxType('reward');
                    if (rewardCriteria[0]) {
                      setPointsReason(rewardCriteria[0].label);
                      setPointsAmount(rewardCriteria[0].points);
                    }
                  }}
                  className={`py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                    pointsTxType === 'reward' ? 'bg-emerald-700 text-white' : 'text-[#375549]'
                  }`}
                >
                  <PlusCircle size={14} />
                  <span>إضافة (+)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPointsTxType('deduction');
                    if (deductionCriteria[0]) {
                      setPointsReason(deductionCriteria[0].label);
                      setPointsAmount(deductionCriteria[0].points);
                    }
                  }}
                  className={`py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                    pointsTxType === 'deduction' ? 'bg-rose-700 text-white' : 'text-[#375549]'
                  }`}
                >
                  <MinusCircle size={14} />
                  <span>خصم (-)</span>
                </button>
              </div>

              <div>
                <span className="block text-xs font-bold text-[#375549] mb-2">
                  اختر المعيار ({pointsTxType === 'deduction' ? 'خصم' : 'إضافة'}):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(pointsTxType === 'deduction' ? deductionCriteria : rewardCriteria).map(
                    (crit) => {
                      const isSelected =
                        pointsReason === crit.label && Math.abs(pointsAmount) === crit.points;
                      const isDed = pointsTxType === 'deduction';
                      return (
                        <button
                          key={crit.id}
                          type="button"
                          onClick={() => {
                            setPointsReason(crit.label);
                            setPointsAmount(crit.points);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer tabular-nums ${
                            isDed
                              ? isSelected
                                ? 'bg-rose-700 text-white border-rose-800'
                                : 'bg-rose-600/10 text-rose-900 border-rose-700/25'
                              : isSelected
                              ? 'bg-emerald-700 text-white border-emerald-800'
                              : 'bg-emerald-600/10 text-emerald-900 border-emerald-700/25'
                          }`}
                        >
                          {crit.label} ({isDed ? `-${crit.points}` : `+${crit.points}`})
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sup-pts-reason" className="block text-xs font-bold text-[#375549] mb-1">
                    السبب
                  </label>
                  <input
                    id="sup-pts-reason"
                    type="text"
                    required
                    value={pointsReason}
                    onChange={(e) => setPointsReason(e.target.value)}
                    className="w-full glass-input rounded-xl px-3 py-2 text-xs sm:text-sm text-[#0b261d]"
                  />
                </div>
                <div>
                  <label htmlFor="sup-pts-amt" className="block text-xs font-bold text-[#375549] mb-1">
                    النقاط
                  </label>
                  <input
                    id="sup-pts-amt"
                    type="number"
                    min={1}
                    max={200}
                    required
                    value={pointsAmount}
                    onChange={(e) => setPointsAmount(Math.max(1, Number(e.target.value)))}
                    className="w-full glass-input rounded-xl px-3 py-2 text-sm font-extrabold tabular-nums text-[#0b261d]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="points-note" className="block text-xs font-bold text-[#375549] mb-1.5">
                  وصف مختصر للموقف (اختياري)
                </label>
                <input
                  id="points-note"
                  type="text"
                  value={pointsNote}
                  onChange={(e) => setPointsNote(e.target.value)}
                  placeholder="مثال: التزام مميز بالصلاة أو الزي"
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPointsModal({ open: false, mode: 'single' })}
                  className="min-h-[42px] px-4 py-2 rounded-xl glass-control text-sm font-bold text-[#375549] cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={pointsModal.mode === 'group' && selectedGroupPointIds.length === 0}
                  className={`min-h-[42px] px-5 py-2 rounded-xl text-white text-sm font-bold flex items-center gap-2 cursor-pointer disabled:opacity-45 ${
                    pointsTxType === 'deduction'
                      ? 'bg-rose-700 hover:bg-rose-800'
                      : 'bg-[#0b5d44] hover:bg-[#084c37]'
                  }`}
                >
                  <Award size={16} />
                  <span>
                    {pointsTxType === 'deduction'
                      ? `تطبيق خصم -${pointsAmount} نقطة`
                      : `اعتماد +${pointsAmount} نقطة`}
                    {pointsModal.mode === 'group' ? ` (${selectedGroupPointIds.length} طالب)` : ''}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toolkit Detail Modal */}
      {selectedToolkit && (
        <div
          className="fixed inset-0 z-50 bg-[#0b261d]/30 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedToolkit(null)}
        >
          <div
            className="glass-modal rounded-3xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b glass-divider">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#4a695c]">
                  <span className="font-bold text-emerald-800">{selectedToolkit.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>قيمة {selectedToolkit.valueTag}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedToolkit.duration}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-bold text-amber-800">جاهز فوراً بدون أدوات</span>
                </div>
                <h3 className="font-display font-extrabold text-2xl text-[#0b261d] mt-1">
                  {selectedToolkit.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedToolkit(null)}
                aria-label="إغلاق"
                className="w-9 h-9 rounded-xl glass-control flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-sm sm:text-base text-[#28473b] leading-relaxed">
              {selectedToolkit.summary}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <h4 className="font-bold text-sm text-emerald-900">الأهداف التربوية</h4>
                <ul className="space-y-1.5 text-sm text-[#28473b] list-disc list-inside">
                  {selectedToolkit.objectives.map((obj, idx) => (
                    <li key={idx}>{obj}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-sm text-emerald-900">الأدوات والإعداد</h4>
                <ul className="space-y-1.5 text-sm text-[#28473b] list-disc list-inside">
                  {selectedToolkit.materials.map((mat, idx) => (
                    <li key={idx}>{mat}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t glass-divider">
              <h4 className="font-bold text-sm text-emerald-900">خطوات التقديم الميداني</h4>
              <ol className="space-y-2.5">
                {selectedToolkit.steps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-[#0b261d]">
                    <span className="w-6 h-6 rounded-lg bg-[#0b5d44] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t glass-divider">
              <button
                type="button"
                onClick={() => toggleToolkitCompleted(groupId, selectedToolkit.id)}
                className={`min-h-[42px] px-5 py-2 rounded-xl text-sm font-extrabold inline-flex items-center gap-2 border cursor-pointer ${
                  completedToolkitIds.includes(selectedToolkit.id)
                    ? 'bg-emerald-700 text-white border-emerald-800'
                    : 'bg-white text-emerald-900 border-emerald-700/30 hover:bg-emerald-50'
                }`}
              >
                <CheckCircle2 size={16} />
                <span>
                  {completedToolkitIds.includes(selectedToolkit.id)
                    ? 'تم التنفيذ ✓'
                    : 'تحديد كمنفّذ في المجموعة'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedToolkit(null)}
                className="min-h-[42px] px-6 py-2 rounded-xl bg-[#0b5d44] text-white text-sm font-bold hover:bg-[#084c37] cursor-pointer"
              >
                إغلاق الدليل
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confidential Student Profile Modal (Details + Photo + PIN + Social Status — NO WhatsApp) */}
      <StudentSocialProfileModal
        student={selectedSocialStudent}
        canWhatsApp={false}
        onClose={() => setSocialStudentId(null)}
      />

      {/* Student Photo Lightbox */}
      {zoomPhotoStudent && (
        <div
          className="fixed inset-0 z-[110] bg-[#061812]/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setZoomPhotoStudent(null)}
        >
          <div
            className="relative max-w-md w-full bg-white/95 rounded-3xl p-4 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-display font-extrabold text-base text-[#0b261d] truncate">
                {zoomPhotoStudent.name}
              </p>
              <button
                type="button"
                onClick={() => setZoomPhotoStudent(null)}
                aria-label="إغلاق الصورة"
                className="w-9 h-9 rounded-xl glass-control flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <img
              src={zoomPhotoStudent.url}
              alt={zoomPhotoStudent.name}
              className="w-full max-h-[70vh] object-contain rounded-2xl bg-[#0b261d]/5"
            />
          </div>
        </div>
      )}
    </div>
  );
};
