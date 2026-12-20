import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  Bell,
  BookMarked,
  CalendarDays,
  CalendarRange,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Eye,
  EyeOff,
  FileText,
  Fingerprint,
  KeyRound,
  Layers,
  LayoutDashboard,
  Megaphone,
  MessageCircle,
  Package,
  PlaySquare,
  Plus,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  UserCheck,
  UserMinus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AdminAIReportTab } from '../components/AdminAIReportTab';
import { AdminAnnouncementsTab } from '../components/AdminAnnouncementsTab';
import { AdminSemestersTab } from '../components/AdminSemestersTab';
import { AdminSupervisorAnalyticsTab } from '../components/AdminSupervisorAnalyticsTab';
import { AdminTripsTab } from '../components/AdminTripsTab';
import { BiometricSyncPanel } from '../components/BiometricSyncPanel';
import { CurriculumExcelUploader } from '../components/CurriculumExcelUploader';
import { MasterScheduleMatrix } from '../components/MasterScheduleMatrix';
import { MeetingsManager } from '../components/MeetingsManager';
import { SemesterCalendarView } from '../components/SemesterCalendarView';
import { StudentSocialProfileModal } from '../components/StudentSocialProfileModal';
import { WarehousePanel } from '../components/WarehousePanel';
import { WeeklyMediaManager } from '../components/WeeklyMediaManager';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { useGhiras } from '../context/GhirasContext';
import { getStaffGreeting } from '../utils/staffGreeting';
import { FAMILY_LABELS, GROUP_TO_FAMILY } from '../data/officialCurriculum';
import {
  ADMIN_MEMBERS,
  ALL_STAFF_ROSTER,
  COMMITTEE_MEMBERS,
  FINANCE_MEMBERS,
  GROUP_MAP,
  GROUPS,
  OFFICIAL_LOGOS,
  PORTAL_ACCESS_PINS,
} from '../data/seedData';
import { FinancePortal } from './FinancePortal';
import {
  calculateFeeDeductions,
  SUPERVISOR_ATTENDANCE_DEDUCTION,
} from '../utils/financeRules';
import { GroupFamilyId, GroupId, ProgramSlotType, Student } from '../types/ghiras';
import { evaluateStudentAttendanceAlerts } from '../utils/studentAlerts';

const FAMILY_ORDER: GroupFamilyId[] = ['qabas', 'majd', 'basel', 'sumuw', 'tamayuz'];
const FAMILY_SHORT_LABELS: Record<GroupFamilyId, string> = {
  qabas: 'قبس',
  majd: 'مجد',
  basel: 'باسل',
  sumuw: 'سمو',
  tamayuz: 'تميز',
};

const EVALUATOR_ROLE_LABEL = {
  admin: { text: 'الإدارة', tone: 'bg-emerald-700/12 text-emerald-900' },
  supervisor: { text: 'المشرف', tone: 'bg-sky-600/12 text-sky-900' },
  committee: { text: 'لجنة الفعاليات', tone: 'bg-amber-500/15 text-amber-900' },
};

export const AdminPortal: React.FC = () => {
  const {
    session,
    students,
    messages,
    replyParentMessage,
    pointLogs,
    financeTransactions,
    invoices,
    purchaseRequests,
    designRequests,
    semesterWeeks,
    setSemesterWeeks,
    activeWeek,
    curriculumGoals,
    addCurriculumGoal,
    deleteCurriculumGoal,
    curriculumPlans,
    reviewGroupPlan,
    getGroupFamilyGoals,
    getAgreedWeekGoals,
    addStudent,
    getStudentEffectiveAttendance,
    getStudentWeekAttendance,
    supervisorAttendance,
    getSupervisorAttendance,
    setSupervisorAttendance,
    programEvaluations,
    saveProgramEvaluation,
    toggleEvaluationVisibility,
    motivationalProgram,
    updateMotivationalProgram,
    markParentContacted,
    toggleParentContacted,
    updateParentAbsenceReply,
    getParentContactRecord,
    getPartnershipCard,
    showSupervisorContactByGroup,
    setGroupSupervisorContactVisibility,
    setAllGroupsSupervisorContactVisibility,
    isScheduleApproved,
    toggleScheduleApproval,
    setAllSchedulesApprovalForWeek,
    tripPlans,
    semesters,
    activeSemester,
    switchSemester,
    importCurriculumBagFromExcel,
    announcements,
    meetingMinutes,
    aiWeeklyReports,
    warehouseItems,
  } = useGhiras();

  const pendingTripsCount = useMemo(
    () => tripPlans.filter((t) => t.status === 'pending').length,
    [tripPlans]
  );

  // Default tab is comprehensive Overview Dashboard ('overview')
  const [adminTab, setAdminTab] = useState<
    | 'overview'
    | 'evals_motivation'
    | 'analytics'
    | 'ai_report'
    | 'warehouse_biometric'
    | 'semesters'
    | 'calendar'
    | 'master_schedule'
    | 'alerts'
    | 'parent_messages'
    | 'curriculum'
    | 'trips'
    | 'weekly_media'
    | 'announcements'
    | 'meetings'
    | 'finance'
    | 'directory'
  >('overview');

  // Admin-only Evaluation Creator & Visibility + Motivational Program State
  const [evalTargetKind, setEvalTargetKind] = useState<'group' | 'committee'>('group');
  const [evalGroupId, setEvalGroupId] = useState<GroupId>('qabas1');
  const [evalProgramTitle, setEvalProgramTitle] = useState('');
  const [evalProgramType, setEvalProgramType] = useState<ProgramSlotType>('qimi');
  const [evalPrepRating, setEvalPrepRating] = useState(5);
  const [evalExecRating, setEvalExecRating] = useState(5);
  const [evalNotes, setEvalNotes] = useState('');
  const [evalVisibleToTarget, setEvalVisibleToTarget] = useState(true);
  const [evalFilterKind, setEvalFilterKind] = useState<'all' | 'group' | 'committee'>('all');

  // Parent absence reply drafts
  const [absenceReplyDrafts, setAbsenceReplyDrafts] = useState<Record<string, string>>({});

  const [attendanceChartWeek, setAttendanceChartWeek] = useState<'all' | number>('all');
  const [singleGroupTrendId, setSingleGroupTrendId] = useState<GroupId>('qabas1');
  const [intraPointsGroupId, setIntraPointsGroupId] = useState<GroupId>('qabas1');
  const [messagesGroupFilter, setMessagesGroupFilter] = useState<GroupId | 'all'>('all');
  const [adminReplyDrafts, setAdminReplyDrafts] = useState<Record<string, string>>({});
  const [directorySubTab, setDirectorySubTab] = useState<'students' | 'supervisors'>('students');
  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<GroupId | 'all'>('all');
  const [profileStudentId, setProfileStudentId] = useState<string | null>(null);
  const [zoomPhotoStudent, setZoomPhotoStudent] = useState<{ name: string; url: string } | null>(null);

  // Official Curriculum Bag Management State
  const [selectedFamily, setSelectedFamily] = useState<GroupFamilyId>('qabas');
  const [goalDomain, setGoalDomain] = useState('الأخلاقي');
  const [goalStandard, setGoalStandard] = useState('');
  const [goalTitle, setGoalTitle] = useState('');
  const [goalIndicatorsText, setGoalIndicatorsText] = useState('');
  const [expandedPlanGroup, setExpandedPlanGroup] = useState<GroupId | null>('qabas2');

  // Add Student Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newGroup, setNewGroup] = useState<GroupId>('qabas1');
  const [newGrade, setNewGrade] = useState('ثالث ابتدائي');
  const [newSize, setNewSize] = useState('34');
  const [newParent, setNewParent] = useState('');
  const [newPhone, setNewPhone] = useState('');

  // Comprehensive Executive KPIs (displayed ONLY in Overview Dashboard)
  const kpis = useMemo(() => {
    const totalStudents = students.length;
    const totalPoints = students.reduce((acc, s) => acc + s.points, 0);
    const avgPoints = totalStudents > 0 ? Math.round(totalPoints / totalStudents) : 0;
    const avgAttendance =
      totalStudents > 0
        ? Math.round(
            students.reduce((acc, s) => acc + getStudentEffectiveAttendance(s), 0) / totalStudents
          )
        : 0;

    let presentThisWeek = 0;
    let lateThisWeek = 0;
    let absentThisWeek = 0;
    let paidFeesCount = 0;
    students.forEach((s) => {
      const st = getStudentWeekAttendance(activeWeek, s.id);
      if (st === 'present') presentThisWeek += 1;
      else if (st === 'late') lateThisWeek += 1;
      else if (st === 'absent') absentThisWeek += 1;
      if (s.feeStatus === 'paid') paidFeesCount += 1;
    });

    const totalSupervisors = ALL_STAFF_ROSTER.length;
    let presentSupervisors = 0;
    ALL_STAFF_ROSTER.forEach((member) => {
      const st = getSupervisorAttendance(activeWeek, member.id);
      if (st === 'present' || st === 'late') presentSupervisors += 1;
    });

    const paidFeesGross = students
      .filter((s) => s.feeStatus === 'paid')
      .reduce((sum, s) => sum + s.feeAmount, 0);
    const feeBreakdown = calculateFeeDeductions(paidFeesGross);

    const supervisorIdSet = new Set(
      GROUPS.flatMap((g) => g.supervisors.map((sup) => sup.id))
    );
    const supervisorPresentRecords = Object.entries(supervisorAttendance).filter(([key, st]) => {
      if (st !== 'present') return false;
      const sepIdx = key.indexOf(':');
      const supId = sepIdx >= 0 ? key.slice(sepIdx + 1) : '';
      return supervisorIdSet.has(supId);
    }).length;
    const supervisorDeduction = supervisorPresentRecords * SUPERVISOR_ATTENDANCE_DEDUCTION;

    const approvedInvoicesTotal = invoices
      .filter((inv) => inv.status === 'approved')
      .reduce((sum, inv) => sum + inv.amount, 0);
    const otherIncome = financeTransactions
      .filter((t) => t.kind === 'income')
      .reduce((acc, t) => acc + t.amount, 0);
    const otherExpense = financeTransactions
      .filter((t) => t.kind === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);

    const totalIncome = feeBreakdown.netFees + otherIncome;
    const totalExpense = approvedInvoicesTotal + otherExpense + supervisorDeduction;
    const netBalance = totalIncome - totalExpense;

    const pendingPlans = GROUPS.filter((g) => curriculumPlans[g.id]?.status === 'pending').length;
    const approvedPlans = GROUPS.filter((g) => curriculumPlans[g.id]?.status === 'approved').length;
    const avgPrepRating =
      programEvaluations.length > 0
        ? (
            programEvaluations.reduce((sum, ev) => sum + ev.prepQualityRating, 0) /
            programEvaluations.length
          ).toFixed(1)
        : null;
    const avgExecRating =
      programEvaluations.length > 0
        ? (
            programEvaluations.reduce((sum, ev) => sum + ev.executionRating, 0) /
            programEvaluations.length
          ).toFixed(1)
        : null;

    return {
      totalStudents,
      totalPoints,
      avgPoints,
      avgAttendance,
      presentThisWeek,
      lateThisWeek,
      absentThisWeek,
      paidFeesCount,
      totalSupervisors,
      presentSupervisors,
      totalIncome,
      totalExpense,
      netBalance,
      pendingPlans,
      approvedPlans,
      avgPrepRating,
      avgExecRating,
      evaluationsCount: programEvaluations.length,
      pendingInvoices: invoices.filter((i) => i.status === 'pending').length,
      activeSupport:
        purchaseRequests.filter((p) => p.status !== 'delivered' && p.status !== 'rejected').length +
        designRequests.filter((d) => d.status !== 'completed').length,
    };
  }, [
    students,
    activeWeek,
    financeTransactions,
    supervisorAttendance,
    curriculumPlans,
    programEvaluations,
    invoices,
    purchaseRequests,
    designRequests,
    getStudentEffectiveAttendance,
    getStudentWeekAttendance,
    getSupervisorAttendance,
  ]);

  // Live Admin Attendance Alerts (2+ consecutive absences & 2+ lates) — displayed ONLY in Alerts tab
  const attendanceAlerts = useMemo(() => {
    const consecutiveAbsent: { student: Student; consecutiveAbsences: number }[] = [];
    const repeatedLate: { student: Student; totalLates: number }[] = [];

    students.forEach((st) => {
      const weekStatus = getStudentWeekAttendance(activeWeek, st.id);
      const info = evaluateStudentAttendanceAlerts(st, weekStatus);
      if (info.hasConsecutiveAbsenceAlert) {
        consecutiveAbsent.push({ student: st, consecutiveAbsences: info.consecutiveAbsences });
      }
      if (info.hasRepeatedLateAlert) {
        repeatedLate.push({ student: st, totalLates: info.totalLates });
      }
    });

    return {
      consecutiveAbsent,
      repeatedLate,
      totalCount: consecutiveAbsent.length + repeatedLate.length,
    };
  }, [students, activeWeek, getStudentWeekAttendance]);

  // Helper: attendance % for a specific group in a specific week (live marks first, historical fallback for weeks 1..3)
  const getGroupWeekAttendancePct = (groupId: GroupId, weekNum: number): number => {
    const members = students.filter((s) => s.groupId === groupId);
    if (members.length === 0) return 0;

    const liveStatuses = members
      .map((s) => getStudentWeekAttendance(weekNum, s.id))
      .filter((st): st is NonNullable<typeof st> => Boolean(st));

    if (liveStatuses.length > 0) {
      const weighted = liveStatuses.reduce(
        (sum, st) => sum + (st === 'present' ? 1 : st === 'late' ? 0.5 : 0),
        0
      );
      return Math.round((weighted / liveStatuses.length) * 100);
    }

    if (weekNum >= 1 && weekNum <= 3) {
      const histStatuses = members
        .map((s) => s.recentAttendance?.[weekNum - 1])
        .filter((st): st is NonNullable<typeof st> => Boolean(st));
      if (histStatuses.length > 0) {
        const weighted = histStatuses.reduce(
          (sum, st) => sum + (st === 'present' ? 1 : st === 'late' ? 0.5 : 0),
          0
        );
        return Math.round((weighted / histStatuses.length) * 100);
      }
    }

    return 0;
  };

  // Chart & Group Overview Data comparing all 8 groups
  const groupChartData = useMemo(() => {
    return GROUPS.map((g) => {
      const members = students.filter((s) => s.groupId === g.id);
      const avgAttendance =
        members.length > 0
          ? Math.round(
              members.reduce((sum, s) => sum + getStudentEffectiveAttendance(s), 0) /
                members.length
            )
          : 0;
      const chartAttendance =
        attendanceChartWeek === 'all'
          ? avgAttendance
          : getGroupWeekAttendancePct(g.id, attendanceChartWeek);
      const paidCount = members.filter((m) => m.feeStatus === 'paid').length;
      const groupEvals = programEvaluations.filter((ev) => ev.groupId === g.id);
      const avgPrep =
        groupEvals.length > 0
          ? (
              groupEvals.reduce((acc, ev) => acc + ev.prepQualityRating, 0) / groupEvals.length
            ).toFixed(1)
          : null;
      const avgExec =
        groupEvals.length > 0
          ? (
              groupEvals.reduce((acc, ev) => acc + ev.executionRating, 0) / groupEvals.length
            ).toFixed(1)
          : null;
      const partnershipApproved = getPartnershipCard(activeWeek, g.id).approved;

      return {
        id: g.id,
        name: g.name,
        stage: g.stageLabel,
        supervisors: g.supervisors.map((s) => s.name).join(' · '),
        attendance: avgAttendance,
        chartAttendance,
        membersCount: members.length,
        paidCount,
        planStatus: curriculumPlans[g.id]?.status ?? 'draft',
        avgPrep,
        avgExec,
        partnershipApproved,
        color: g.accentHex,
      };
    });
  }, [
    students,
    activeWeek,
    attendanceChartWeek,
    programEvaluations,
    curriculumPlans,
    getStudentEffectiveAttendance,
    getStudentWeekAttendance,
    getPartnershipCard,
  ]);

  // Sister Chart Data: Single selected group's attendance % across all semester weeks
  const singleGroupWeeklyChartData = useMemo(() => {
    return Array.from({ length: semesterWeeks }, (_, i) => {
      const weekNum = i + 1;
      return {
        weekNum,
        label: `أسبوع ${weekNum}`,
        attendance: getGroupWeekAttendancePct(singleGroupTrendId, weekNum),
      };
    });
  }, [semesterWeeks, singleGroupTrendId, students, getStudentWeekAttendance]);

  const intraGroupTopStudents = useMemo(
    () =>
      students
        .filter((s) => s.groupId === intraPointsGroupId)
        .sort((a, b) => b.points - a.points)
        .slice(0, 6),
    [students, intraPointsGroupId]
  );

  const filteredParentMessages = useMemo(
    () =>
      messagesGroupFilter === 'all'
        ? messages
        : messages.filter((m) => m.groupId === messagesGroupFilter),
    [messages, messagesGroupFilter]
  );

  const weekEvaluations = useMemo(
    () => programEvaluations.filter((ev) => ev.weekNumber === activeWeek),
    [programEvaluations, activeWeek]
  );

  // Filtered students list
  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students
      .filter((s) => (groupFilter === 'all' ? true : s.groupId === groupFilter))
      .filter((s) => {
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          s.parentName.toLowerCase().includes(q) ||
          s.grade.toLowerCase().includes(q) ||
          GROUP_MAP[s.groupId].name.includes(q)
        );
      })
      .sort((a, b) => b.points - a.points);
  }, [students, groupFilter, searchQuery]);

  const profileStudent: Student | null = useMemo(
    () => students.find((s) => s.id === profileStudentId) ?? null,
    [students, profileStudentId]
  );

  const handleAddStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addStudent({
      name: newName,
      groupId: newGroup,
      grade: newGrade,
      size: newSize,
      parentName: newParent,
      parentPhone: newPhone,
    });
    setNewName('');
    setNewParent('');
    setNewPhone('');
    setIsAddModalOpen(false);
  };

  const selectedFamilyGoals = useMemo(
    () => curriculumGoals.filter((g) => g.familyId === selectedFamily),
    [curriculumGoals, selectedFamily]
  );

  const handleAddCurriculumGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    const indicators = goalIndicatorsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    addCurriculumGoal({
      familyId: selectedFamily,
      domain: goalDomain.trim() || 'الأخلاقي',
      standard: goalStandard.trim() || 'معيار تربوي معتمد',
      title: goalTitle.trim(),
      indicators,
    });
    setGoalStandard('');
    setGoalTitle('');
    setGoalIndicatorsText('');
  };

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Executive Header with Official Logo & Clean Tab Navigation (NO global KPI cards or alert strip!) */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/95 border border-white shadow-sm p-1 flex items-center justify-center shrink-0">
            <img
              src={OFFICIAL_LOGOS.takween}
              alt="برامج شركة تكوين القيم"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <p className="text-xs font-bold text-emerald-800">
              {getStaffGreeting(session?.displayName || 'الإدارة العامة')} · لوحة الإدارة · برامج شركة تكوين القيم
            </p>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0b261d]">
              مركز قيادة مشروع غراس
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Admin Navigation Tabs */}
          <div className="flex items-center gap-1 p-1.5 rounded-2xl bg-white/55 border border-white/80 overflow-x-auto max-w-full">
            {(
              [
                { id: 'overview', label: 'لمحة عامة', icon: LayoutDashboard },
                { id: 'calendar', label: 'الرزنامة الفصلية', icon: CalendarDays },
                { id: 'master_schedule', label: 'الجدول الأسبوعي العام (٨)', icon: CalendarRange },
                {
                  id: 'evals_motivation',
                  label: `التقييمات والتحفيزي (${programEvaluations.length})`,
                  icon: Award,
                },
                { id: 'analytics', label: 'تفاعل المشرفين', icon: Activity },
                {
                  id: 'ai_report',
                  label: `التقرير الذكي${aiWeeklyReports.length > 0 ? ` (${aiWeeklyReports.length})` : ''}`,
                  icon: Sparkles,
                },
                {
                  id: 'alerts',
                  label: `التنبيهات${attendanceAlerts.totalCount > 0 ? ` (${attendanceAlerts.totalCount})` : ''}`,
                  icon: Bell,
                },
                {
                  id: 'parent_messages',
                  label: `رسائل أولياء الأمور (${messages.length})`,
                  icon: MessageCircle,
                },
                {
                  id: 'curriculum',
                  label: `الحقيبة والاعتماد${kpis.pendingPlans > 0 ? ` (${kpis.pendingPlans})` : ''}`,
                  icon: BookMarked,
                },
                {
                  id: 'trips',
                  label: `الرحلات${pendingTripsCount > 0 ? ` (${pendingTripsCount})` : ''}`,
                  icon: Compass,
                },
                { id: 'weekly_media', label: 'ميديا الأسبوع', icon: PlaySquare },
                {
                  id: 'warehouse_biometric',
                  label: `المستودع والبصمة (${warehouseItems.length})`,
                  icon: Package,
                },
                { id: 'finance', label: 'المالية', icon: Wallet },
                { id: 'directory', label: `الطلاب والمشرفون (${students.length})`, icon: Users },
                {
                  id: 'announcements',
                  label: `الإعلانات${announcements.length > 0 ? ` (${announcements.length})` : ''}`,
                  icon: Megaphone,
                },
                {
                  id: 'meetings',
                  label: `الاجتماعات${meetingMinutes.length > 0 ? ` (${meetingMinutes.length})` : ''}`,
                  icon: FileText,
                },
                {
                  id: 'semesters',
                  label: `الفصول الدراسية (${semesters.length})`,
                  icon: Layers,
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = adminTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAdminTab(tab.id)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#0b5d44] text-white shadow-sm'
                      : 'text-[#28473b] hover:bg-white/70'
                  }`}
                >
                  <Icon size={15} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Archived Semester Banner (Shown whenever browsing an archived semester) */}
      {activeSemester.isArchived && (
        <div className="rounded-2xl bg-amber-400/22 border border-amber-500/45 px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs sm:text-sm font-bold text-amber-950">
            أنت تستعرض حالياً أرشيف: <strong className="font-extrabold">{activeSemester.name}</strong> ({activeSemester.curriculumBagName})
          </div>
          <button
            type="button"
            onClick={() => {
              const latest = semesters.find((s) => !s.isArchived) ?? semesters[0];
              if (latest) switchSemester(latest.id);
            }}
            className="min-h-[36px] px-4 py-1.5 rounded-xl bg-[#0b5d44] text-white text-xs font-bold hover:bg-[#084c37] cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            العودة إلى الفصل النشط
          </button>
        </div>
      )}

      {/* TAB 1 (DEFAULT): Comprehensive Executive Dashboard (لمحة عامة) */}
      {adminTab === 'overview' && (
        <div className="space-y-6">
          {/* Executive KPI Grid (All Project Stats Centralized Here) */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-panel rounded-3xl p-5 space-y-1.5">
              <div className="flex items-center justify-between text-[#4a695c]">
                <span className="text-xs font-bold">الطلاب والمشرفون</span>
                <Users size={18} className="text-emerald-700" />
              </div>
              <div className="font-display font-extrabold text-3xl text-[#0b261d] tabular-nums">
                {kpis.totalStudents}
                <span className="text-xs font-bold text-emerald-800 mr-2">طالب</span>
              </div>
              <p className="text-xs text-[#4a695c] tabular-nums">
                حضور الطاقم واللجان (أ{activeWeek}): {kpis.presentSupervisors}/{kpis.totalSupervisors}
              </p>
            </div>

            <div className="glass-panel rounded-3xl p-5 space-y-1.5">
              <div className="flex items-center justify-between text-[#4a695c]">
                <span className="text-xs font-bold">الحضور العام والأسبوع {activeWeek}</span>
                <CheckCircle2 size={18} className="text-emerald-700" />
              </div>
              <div className="font-display font-extrabold text-3xl text-emerald-800 tabular-nums">
                {kpis.avgAttendance}٪
              </div>
              <p className="text-xs text-[#4a695c] tabular-nums">
                مرصود (أ{activeWeek}): حاضر {kpis.presentThisWeek} · متأخر {kpis.lateThisWeek} · غائب{' '}
                {kpis.absentThisWeek}
              </p>
            </div>

            <div className="glass-panel rounded-3xl p-5 space-y-1.5">
              <div className="flex items-center justify-between text-[#4a695c]">
                <span className="text-xs font-bold">تقييم البرامج (إعداد · تنفيذ)</span>
                <Star size={18} className="text-amber-500 fill-amber-400" />
              </div>
              <div className="font-display font-extrabold text-2xl sm:text-3xl text-amber-700 tabular-nums">
                {kpis.avgPrepRating && kpis.avgExecRating
                  ? `${kpis.avgPrepRating} · ${kpis.avgExecRating}`
                  : '—'}
              </div>
              <p className="text-xs text-[#4a695c] tabular-nums">
                {kpis.evaluationsCount > 0
                  ? `من ٥ عبر ${kpis.evaluationsCount} تقييمات مسجلة`
                  : 'لا توجد تقييمات برامج بعد'}
              </p>
            </div>

            <div className="glass-panel rounded-3xl p-5 space-y-1.5">
              <div className="flex items-center justify-between text-[#4a695c]">
                <span className="text-xs font-bold">الملخص المالي والرسوم</span>
                <Wallet size={18} className="text-emerald-700" />
              </div>
              <div className="font-display font-extrabold text-3xl text-[#0b261d] tabular-nums">
                {kpis.netBalance.toLocaleString('ar-SA')}{' '}
                <span className="text-sm font-bold text-[#4a695c]">ر.س</span>
              </div>
              <p className="text-xs text-[#4a695c] tabular-nums">
                الرسوم المسددة: {kpis.paidFeesCount}/{kpis.totalStudents} · فواتير معلّقة:{' '}
                {kpis.pendingInvoices}
              </p>
            </div>
          </section>

          {/* Per-Group Admin Parent Portal Supervisor Contact Visibility Control */}
          <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b glass-divider">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-700/12 text-emerald-800 flex items-center justify-center shrink-0">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h2 className="font-display font-extrabold text-base sm:text-lg text-[#0b261d]">
                    إظهار أو إخفاء خانة مشرف المجموعة والرسائل داخل بوابة ولي الأمر
                  </h2>
                  <p className="text-xs text-[#4a695c] mt-0.5">
                    تحكّم مستقل لكل مجموعة من المجموعات الثمان
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setAllGroupsSupervisorContactVisibility(true)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 cursor-pointer"
                >
                  إظهار للكل
                </button>
                <button
                  type="button"
                  onClick={() => setAllGroupsSupervisorContactVisibility(false)}
                  className="px-3 py-1.5 rounded-xl glass-control text-[#375549] text-xs font-bold cursor-pointer"
                >
                  إخفاء عن الكل
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {GROUPS.map((g) => {
                const visible = showSupervisorContactByGroup[g.id] ?? true;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGroupSupervisorContactVisibility(g.id, !visible)}
                    className={`min-h-[44px] px-3.5 py-2.5 rounded-2xl text-xs font-extrabold flex items-center justify-between gap-2 border transition-all cursor-pointer ${
                      visible
                        ? 'bg-emerald-700/12 text-emerald-950 border-emerald-700/30 hover:bg-emerald-700/20'
                        : 'bg-white/70 text-[#5b7569] border-[#0b261d]/12 hover:bg-white'
                    }`}
                  >
                    <span>مجموعة {g.name}</span>
                    <span className="inline-flex items-center gap-1 shrink-0">
                      {visible ? (
                        <>
                          <Eye size={14} className="text-emerald-700" />
                          <span className="text-emerald-800">ظاهر</span>
                        </>
                      ) : (
                        <>
                          <EyeOff size={14} className="text-rose-600" />
                          <span className="text-rose-700">مخفي</span>
                        </>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 8-Group Attendance Chart + Intra-Group Points & Operations Panel */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-8 glass-panel rounded-3xl p-6 sm:p-7 flex flex-col justify-between">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b glass-divider">
                <div>
                  <h2 className="font-display font-bold text-xl text-[#0b261d]">
                    متوسط نسبة الحضور في المجموعات الثمان (٪)
                  </h2>
                  <p className="text-sm text-[#466357] mt-0.5">
                    {attendanceChartWeek === 'all'
                      ? 'متوسط جميع الأسابيع · قبس 1 و2 · مجد 1 و2 · باسل 1 و2 · سمو · تميز'
                      : `نسبة حضور المجموعات في الأسبوع ${attendanceChartWeek}`}
                  </p>
                </div>

                <select
                  aria-label="تصفية رسم الحضور حسب الأسبوع"
                  value={attendanceChartWeek === 'all' ? 'all' : String(attendanceChartWeek)}
                  onChange={(e) =>
                    setAttendanceChartWeek(
                      e.target.value === 'all' ? 'all' : Number(e.target.value)
                    )
                  }
                  className="glass-input rounded-xl px-3.5 py-2 text-xs font-extrabold text-[#0b261d] cursor-pointer shrink-0"
                >
                  <option value="all">كل الأسابيع (المتوسط العام)</option>
                  {Array.from({ length: semesterWeeks }, (_, i) => i + 1).map((w) => (
                    <option key={w} value={String(w)}>
                      الأسبوع {w}
                    </option>
                  ))}
                </select>
              </div>

              <div className="h-[300px] w-full pt-6" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={groupChartData}
                    margin={{ top: 10, right: 12, left: 0, bottom: 8 }}
                    barCategoryGap="20%"
                  >
                    <CartesianGrid
                      strokeDasharray="4 4"
                      stroke="rgba(11, 38, 29, 0.08)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#0b261d', fontSize: 12, fontWeight: 700, fontFamily: 'Tajawal' }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      domain={[0, 100]}
                      tick={{ fill: '#4a695c', fontSize: 12, fontFamily: 'Tajawal' }}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(16, 185, 129, 0.08)' }}
                      contentStyle={{
                        backgroundColor: 'rgba(255, 255, 255, 0.94)',
                        borderRadius: '16px',
                        border: '1px solid rgba(255,255,255,0.9)',
                        boxShadow: '0 10px 30px rgba(11,38,29,0.12)',
                        direction: 'rtl',
                        fontFamily: 'Tajawal',
                        color: '#0b261d',
                      }}
                      formatter={(value) => [
                        `${value ?? 0}٪`,
                        attendanceChartWeek === 'all'
                          ? 'متوسط الحضور'
                          : `حضور الأسبوع ${attendanceChartWeek}`,
                      ]}
                    />
                    <Bar dataKey="chartAttendance" radius={[12, 12, 5, 5]} maxBarSize={44}>
                      {groupChartData.map((entry) => (
                        <Cell key={entry.id} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-4 glass-panel rounded-3xl p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <h2 className="font-display font-bold text-lg text-[#0b261d] pb-2 border-b glass-divider">
                  مؤشرات التشغيل السريعة
                </h2>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-2xl bg-white/65 border border-white/85 p-3">
                    <span className="text-[#4a695c] block">خطط الحقائب المعتمدة</span>
                    <strong className="font-display text-lg text-emerald-800 tabular-nums">
                      {kpis.approvedPlans}/{GROUPS.length}
                    </strong>
                  </div>
                  <div className="rounded-2xl bg-white/65 border border-white/85 p-3">
                    <span className="text-[#4a695c] block">تنبيهات الحضور</span>
                    <strong className="font-display text-lg text-rose-700 tabular-nums">
                      {attendanceAlerts.totalCount}
                    </strong>
                  </div>
                  <div className="rounded-2xl bg-white/65 border border-white/85 p-3">
                    <span className="text-[#4a695c] block">الخدمات المساندة</span>
                    <strong className="font-display text-lg text-[#0b261d] tabular-nums">
                      {kpis.activeSupport} نشطة
                    </strong>
                  </div>
                  <div className="rounded-2xl bg-white/65 border border-white/85 p-3">
                    <span className="text-[#4a695c] block">رسائل أولياء الأمور</span>
                    <strong className="font-display text-lg text-sky-800 tabular-nums">
                      {messages.length}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t glass-divider space-y-2">
                <span className="text-xs font-bold text-[#4a695c]">آخر تقييمات البرامج</span>
                {programEvaluations.length === 0 ? (
                  <p className="text-xs text-[#5b7569]">
                    لم تُسجّل تقييمات برامج بعد (يمكن التقييم من الجدول العام).
                  </p>
                ) : (
                  programEvaluations.slice(0, 3).map((ev) => (
                    <div key={ev.id} className="flex items-center justify-between text-xs gap-2">
                      <span className="text-[#0b261d] truncate">
                        <strong>{GROUP_MAP[ev.groupId].name}</strong> · {ev.programTitle}
                      </span>
                      <span className="font-extrabold text-amber-700 tabular-nums shrink-0">
                        إعداد {ev.prepQualityRating} · تنفيذ {ev.executionRating}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="pt-3 border-t glass-divider space-y-1.5">
                <span className="text-xs font-bold text-[#4a695c]">آخر حركات النقاط</span>
                {pointLogs.slice(0, 3).map((log) => (
                  <div key={log.id} className="flex items-center justify-between text-xs gap-2">
                    <span className="text-[#0b261d] truncate">
                      <strong>{GROUP_MAP[log.groupId].name}</strong> · {log.reason}
                    </span>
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

          {/* Sister Attendance Chart: Single Selected Group Across All Weeks */}
          <section className="glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b glass-divider">
              <div>
                <h2 className="font-display font-bold text-xl text-[#0b261d]">
                  نسبة حضور مجموعة {GROUP_MAP[singleGroupTrendId].name} عبر الأسابيع (٪)
                </h2>
                <p className="text-sm text-[#466357] mt-0.5">
                  متابعة تطور نسبة الحضور الأسبوعية لمجموعة واحدة عبر أسابيع الفصل ({semesterWeeks}{' '}
                  أسابيع)
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {GROUPS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setSingleGroupTrendId(g.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                      singleGroupTrendId === g.id
                        ? 'bg-[#0b5d44] text-white shadow-sm'
                        : 'bg-white/65 text-[#28473b] border border-white/85 hover:bg-white'
                    }`}
                  >
                    {g.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-[260px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={singleGroupWeeklyChartData}
                  margin={{ top: 10, right: 12, left: 0, bottom: 8 }}
                  barCategoryGap="22%"
                >
                  <CartesianGrid
                    strokeDasharray="4 4"
                    stroke="rgba(11, 38, 29, 0.08)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#0b261d', fontSize: 12, fontWeight: 700, fontFamily: 'Tajawal' }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    domain={[0, 100]}
                    tick={{ fill: '#4a695c', fontSize: 12, fontFamily: 'Tajawal' }}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(16, 185, 129, 0.08)' }}
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.94)',
                      borderRadius: '16px',
                      border: '1px solid rgba(255,255,255,0.9)',
                      boxShadow: '0 10px 30px rgba(11,38,29,0.12)',
                      direction: 'rtl',
                      fontFamily: 'Tajawal',
                      color: '#0b261d',
                    }}
                    formatter={(value) => [
                      `${value ?? 0}٪`,
                      `حضور ${GROUP_MAP[singleGroupTrendId].name}`,
                    ]}
                  />
                  <Bar
                    dataKey="attendance"
                    fill={GROUP_MAP[singleGroupTrendId].accentHex}
                    radius={[12, 12, 5, 5]}
                    maxBarSize={44}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Intra-Group Top Students Preview (Strictly inside selected single group) */}
          <section className="glass-panel rounded-3xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b glass-divider">
              <div>
                <h2 className="font-display font-bold text-lg text-[#0b261d]">
                  متصدرو النقاط داخل مجموعة {GROUP_MAP[intraPointsGroupId].name}
                </h2>
                <p className="text-xs text-[#4a695c] mt-0.5">
                  برنامج النقاط تنافس داخلي بين طلاب كل مجموعة على حدة فقط
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {GROUPS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setIntraPointsGroupId(g.id)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-bold cursor-pointer ${
                      intraPointsGroupId === g.id
                        ? 'bg-[#0b5d44] text-white'
                        : 'bg-white/65 text-[#28473b] border border-white/85 hover:bg-white'
                    }`}
                  >
                    {g.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
              {intraGroupTopStudents.map((st, idx) => (
                <div
                  key={st.id}
                  className="rounded-2xl bg-white/70 border border-white/90 px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-emerald-700/10 text-emerald-900 font-extrabold flex items-center justify-center shrink-0 tabular-nums">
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
          </section>

          {/* Detailed 8-Group Breakdown Cards */}
          <section className="glass-panel rounded-3xl p-6 space-y-4">
            <div className="pb-3 border-b glass-divider">
              <h2 className="font-display font-bold text-xl text-[#0b261d]">
                تفصيل أداء المجموعات الثمان ومشرفيها
              </h2>
              <p className="text-xs text-[#4a695c] mt-0.5">
                الطلاب، الحضور، تسديد الرسوم، تقييم البرامج، واعتماد بطاقة الشراكة للأسبوع {activeWeek}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {groupChartData.map((g) => (
                <div
                  key={g.id}
                  className="rounded-2xl bg-white/70 border border-white/90 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-extrabold text-base text-[#0b261d]">
                      مجموعة {g.name}
                    </h3>
                    <span className="text-[11px] font-bold text-[#4a695c] tabular-nums">
                      {g.membersCount} طالباً
                    </span>
                  </div>
                  <p className="text-[11px] text-[#4a695c] truncate">{g.supervisors}</p>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px] font-bold tabular-nums pt-1">
                    <span className="px-2 py-1 rounded-lg bg-emerald-700/8 text-emerald-900">
                      حضور {g.attendance}٪
                    </span>
                    <span className="px-2 py-1 rounded-lg bg-white text-[#28473b] border border-[#0b261d]/8">
                      رسوم {g.paidCount}/{g.membersCount}
                    </span>
                    <span className="col-span-2 px-2 py-1 rounded-lg bg-amber-500/12 text-amber-900">
                      {g.avgPrep && g.avgExec
                        ? `تقييم: إعداد ${g.avgPrep} · تنفيذ ${g.avgExec}`
                        : 'بدون تقييم برامج'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] pt-1 border-t glass-divider">
                    <span
                      className={
                        g.planStatus === 'approved'
                          ? 'text-emerald-800 font-bold'
                          : 'text-amber-800 font-bold'
                      }
                    >
                      {g.planStatus === 'approved' ? 'الحقيبة معتمدة ✓' : 'الحقيبة قيد المراجعة'}
                    </span>
                    <span
                      className={
                        g.partnershipApproved
                          ? 'text-emerald-800 font-bold'
                          : 'text-[#5b7569]'
                      }
                    >
                      {g.partnershipApproved ? 'الشراكة منشورة ✓' : 'الشراكة مخفية'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: Master 8-Group Combined Weekly Timetable (with Admin Evaluation & Parent Approval) */}
      {adminTab === 'master_schedule' && (
        <div className="space-y-6">
          <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b glass-divider">
              <div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#0b261d]">
                  الجدول الأسبوعي العام لجميع المجموعات الثمان
                </h2>
                <p className="text-sm text-[#4a695c] mt-0.5">
                  يمكن للإدارة تعديل أي خلية أو تعديل أوقات الفترات الثابتة، وتقييم أي برنامج،
                  واعتماد نشر الجدول الأسبوعي لبوابة أولياء الأمور.
                </p>
              </div>
            </div>

            {/* Weekly Schedule Approval Bar for Parent Portal */}
            <div className="rounded-2xl bg-white/65 border border-white/90 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-extrabold text-[#0b261d] block">
                    اعتماد الجدول الأسبوعي للأسبوع {activeWeek} لبوابة أولياء الأمور
                  </span>
                  <span className="text-[11px] text-[#4a695c]">
                    لا يظهر الجدول الأسبوعي لولي الأمر إلا بعد اعتماده من الإدارة أو مشرف المجموعة
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAllSchedulesApprovalForWeek(activeWeek, true)}
                    className="px-3 py-1.5 rounded-xl bg-[#0b5d44] text-white text-xs font-bold hover:bg-[#084c37] cursor-pointer"
                  >
                    اعتماد الكل ✓
                  </button>
                  <button
                    type="button"
                    onClick={() => setAllSchedulesApprovalForWeek(activeWeek, false)}
                    className="px-3 py-1.5 rounded-xl glass-control text-[#375549] text-xs font-bold cursor-pointer"
                  >
                    إخفاء عن الكل
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5">
                {GROUPS.map((g) => {
                  const approved = isScheduleApproved(activeWeek, g.id);
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => toggleScheduleApproval(activeWeek, g.id)}
                      className={`px-2.5 py-2 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                        approved
                          ? 'bg-emerald-700/14 border-emerald-700/35 text-emerald-950'
                          : 'bg-white/80 border-[#0b261d]/12 text-[#5b7569] hover:bg-white'
                      }`}
                    >
                      <span>{g.name}</span>
                      <span>{approved ? '✓' : ''}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <MasterScheduleMatrix editable={true} allowTimeConfig={true} evaluatorRole="admin" />
          </section>

          {weekEvaluations.length > 0 && (
            <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
              <h3 className="font-display font-bold text-lg text-[#0b261d] pb-2 border-b glass-divider">
                سجل تقييمات البرامج — الأسبوع {activeWeek} ({weekEvaluations.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {weekEvaluations.map((ev) => {
                  const roleMeta = EVALUATOR_ROLE_LABEL[ev.evaluatorRole];
                  return (
                    <div
                      key={ev.id}
                      className="rounded-2xl bg-white/75 border border-white/90 p-3.5 space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-[#0b261d]">
                          {GROUP_MAP[ev.groupId].name} · {ev.programTitle}
                        </span>
                        <span className={`px-2 py-0.5 rounded-lg font-bold ${roleMeta.tone}`}>
                          {roleMeta.text}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-amber-800 font-extrabold tabular-nums">
                        <span>الإعداد وجودة الفكرة: ★ {ev.prepQualityRating}/٥</span>
                        <span>الأداء والتنفيذ: ★ {ev.executionRating}/٥</span>
                      </div>
                      {ev.notes && <p className="text-[#4a695c] leading-relaxed">{ev.notes}</p>}
                      <div className="flex items-center justify-between gap-2 pt-1.5 border-t glass-divider">
                        <span className="text-[11px] text-[#5b7569]">
                          {ev.evaluatorName} · {ev.createdAt}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleEvaluationVisibility(ev.id)}
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                            ev.visibleToTarget
                              ? 'bg-emerald-600/15 text-emerald-900'
                              : 'bg-slate-500/12 text-[#375549]'
                          }`}
                        >
                          {ev.visibleToTarget ? <Eye size={11} /> : <EyeOff size={11} />}
                          <span>{ev.visibleToTarget ? 'ظاهر للمشرف' : 'مخفي'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {/* TAB 3: Attendance & Tardiness Alerts Center (Admin-ONLY WhatsApp + Verified Contacted Checkmark) */}
      {adminTab === 'alerts' && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Column 1: 2+ Consecutive Absences */}
          <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3 pb-4 border-b glass-divider">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-600 text-white flex items-center justify-center shrink-0">
                  <UserMinus size={19} />
                </div>
                <div>
                  <h2 className="font-display font-extrabold text-lg text-rose-950">
                    تنبيه الغياب المتتالي (مرتين فأكثر)
                  </h2>
                  <p className="text-xs text-[#4a695c]">
                    التواصل عبر واتساب خاص بالإدارة — وفور التواصل تظهر علامة "تم التواصل ✓" عند
                    المشرف والإدارة
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-xl bg-rose-600 text-white text-xs font-extrabold tabular-nums">
                {attendanceAlerts.consecutiveAbsent.length}
              </span>
            </div>

            {attendanceAlerts.consecutiveAbsent.length === 0 ? (
              <p className="text-sm text-[#4a695c] py-6 text-center font-bold">
                لا يوجد طلاب تغيّبوا لقائين متتاليين حالياً.
              </p>
            ) : (
              <div className="divide-y divide-[#0b261d]/8 max-h-[540px] overflow-y-auto">
                {attendanceAlerts.consecutiveAbsent.map(({ student, consecutiveAbsences }) => {
                  const g = GROUP_MAP[student.groupId];
                  const contactRec = getParentContactRecord(student.id, activeWeek);
                  return (
                    <div key={student.id} className="py-3 space-y-2.5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setProfileStudentId(student.id)}
                              className="font-bold text-sm text-[#0b261d] hover:text-emerald-800 truncate cursor-pointer"
                            >
                              {student.name}
                            </button>
                            <span className="px-2 py-0.5 rounded-md bg-emerald-700/10 text-emerald-900 text-[11px] font-bold">
                              {g.name}
                            </span>
                            {contactRec && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-600/15 text-emerald-900 text-[11px] font-extrabold">
                                <CheckCircle2 size={11} className="text-emerald-700" />
                                تم التواصل ✓
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-rose-700 font-bold mt-0.5 tabular-nums">
                            غياب {consecutiveAbsences} لقاءات متتالية · {student.parentName} (
                            <span dir="ltr">{student.parentPhone}</span>)
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <WhatsAppButton
                            student={student}
                            groupName={g.name}
                            kind="consecutive_absence"
                            label="واتساب"
                            currentWeekStatus={getStudentWeekAttendance(activeWeek, student.id)}
                            onClick={() => markParentContacted(student.id, activeWeek)}
                          />
                          <button
                            type="button"
                            onClick={() => toggleParentContacted(student.id, activeWeek)}
                            className={`min-h-[36px] px-2.5 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer transition-colors ${
                              contactRec
                                ? 'bg-emerald-600/15 border-emerald-600/35 text-emerald-900'
                                : 'bg-white/80 border-[#0b261d]/12 text-[#375549] hover:bg-white'
                            }`}
                          >
                            {contactRec ? 'تم التواصل ✓' : 'تأكيد التواصل'}
                          </button>
                        </div>
                      </div>

                      {/* Parent Reply Note on Consecutive Absence */}
                      <div className="rounded-xl bg-white/70 border border-[#0b261d]/8 p-2.5 space-y-1.5 text-xs">
                        {contactRec?.parentReplyNote && (
                          <div className="text-emerald-950 font-bold flex flex-wrap items-center justify-between gap-2">
                            <span>رد ولي الأمر: {contactRec.parentReplyNote}</span>
                            {contactRec.parentReplyUpdatedAt && (
                              <span className="text-[10px] text-[#5b7569]">
                                {contactRec.parentReplyUpdatedAt}
                              </span>
                            )}
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={absenceReplyDrafts[student.id] ?? contactRec?.parentReplyNote ?? ''}
                            onChange={(e) =>
                              setAbsenceReplyDrafts((prev) => ({
                                ...prev,
                                [student.id]: e.target.value,
                              }))
                            }
                            placeholder="سجّل تعليق أو رد ولي الأمر على رسالة الغياب المتكرر..."
                            className="flex-1 glass-input rounded-lg px-2.5 py-1.5 text-xs text-[#0b261d]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const text = (
                                absenceReplyDrafts[student.id] ??
                                contactRec?.parentReplyNote ??
                                ''
                              ).trim();
                              updateParentAbsenceReply(student.id, activeWeek, text);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#0b5d44] text-white text-[11px] font-bold hover:bg-[#084c37] cursor-pointer shrink-0"
                          >
                            حفظ الرد
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Column 2: 2+ Lates (Admin Alert) */}
          <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3 pb-4 border-b glass-divider">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                  <Clock size={19} />
                </div>
                <div>
                  <h2 className="font-display font-extrabold text-lg text-amber-950">
                    تنبيه التأخر المتكرر (مرتين فأكثر)
                  </h2>
                  <p className="text-xs text-[#4a695c]">
                    تنبيه خاص بالإدارة لمتابعة انضباط مواعيد الحضور
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-xl bg-amber-500 text-white text-xs font-extrabold tabular-nums">
                {attendanceAlerts.repeatedLate.length}
              </span>
            </div>

            {attendanceAlerts.repeatedLate.length === 0 ? (
              <p className="text-sm text-[#4a695c] py-6 text-center font-bold">
                لا يوجد طلاب تكرر تأخرهم مرتين فأكثر حالياً.
              </p>
            ) : (
              <div className="divide-y divide-[#0b261d]/8 max-h-[540px] overflow-y-auto">
                {attendanceAlerts.repeatedLate.map(({ student, totalLates }) => {
                  const g = GROUP_MAP[student.groupId];
                  const contactRec = getParentContactRecord(student.id, activeWeek);
                  return (
                    <div
                      key={student.id}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setProfileStudentId(student.id)}
                            className="font-bold text-sm text-[#0b261d] hover:text-emerald-800 truncate cursor-pointer"
                          >
                            {student.name}
                          </button>
                          <span className="px-2 py-0.5 rounded-md bg-emerald-700/10 text-emerald-900 text-[11px] font-bold">
                            {g.name}
                          </span>
                          {contactRec && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-600/15 text-emerald-900 text-[11px] font-extrabold">
                              <CheckCircle2 size={11} className="text-emerald-700" />
                              تم التواصل ✓
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-amber-800 font-bold mt-0.5 tabular-nums">
                          تأخر {totalLates} مرات · {student.parentName} (
                          <span dir="ltr">{student.parentPhone}</span>)
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <WhatsAppButton
                          student={student}
                          groupName={g.name}
                          kind="repeated_late"
                          label="واتساب"
                          currentWeekStatus={getStudentWeekAttendance(activeWeek, student.id)}
                          onClick={() => markParentContacted(student.id, activeWeek)}
                        />
                        <button
                          type="button"
                          onClick={() => toggleParentContacted(student.id, activeWeek)}
                          className={`min-h-[36px] px-2.5 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer transition-colors ${
                            contactRec
                              ? 'bg-emerald-600/15 border-emerald-600/35 text-emerald-900'
                              : 'bg-white/80 border-[#0b261d]/12 text-[#375549] hover:bg-white'
                          }`}
                        >
                          {contactRec ? 'تم التواصل ✓' : 'تأكيد التواصل'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB 3B: All Parent Messages across the 8 Groups (Admin Oversight & Reply) */}
      {adminTab === 'parent_messages' && (
        <section className="glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b glass-divider">
            <div>
              <h2 className="font-display font-bold text-xl text-[#0b261d] flex items-center gap-2">
                <MessageCircle size={20} className="text-emerald-700" />
                <span>رسائل أولياء الأمور ({filteredParentMessages.length})</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#4a695c] mt-0.5">
                متابعة جميع رسائل أولياء الأمور الواردة للمشرفين والرد عليها مباشرة من الإدارة
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-white/55 border border-white/80">
              <button
                type="button"
                onClick={() => setMessagesGroupFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  messagesGroupFilter === 'all' ? 'bg-[#0b5d44] text-white' : 'text-[#375549]'
                }`}
              >
                الكل ({messages.length})
              </button>
              {GROUPS.map((g) => {
                const count = messages.filter((m) => m.groupId === g.id).length;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setMessagesGroupFilter(g.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer tabular-nums ${
                      messagesGroupFilter === g.id ? 'bg-[#0b5d44] text-white' : 'text-[#375549]'
                    }`}
                  >
                    {g.name} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {filteredParentMessages.length === 0 ? (
            <div className="rounded-2xl bg-white/60 border border-white/85 p-8 text-center text-sm font-bold text-[#4a695c]">
              لا توجد رسائل من أولياء الأمور ضمن هذا التصفية حالياً.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredParentMessages.map((msg) => {
                const st = students.find((s) => s.id === msg.studentId);
                const g = GROUP_MAP[msg.groupId];
                const draft = adminReplyDrafts[msg.id] ?? '';
                return (
                  <div
                    key={msg.id}
                    className="rounded-2xl bg-white/75 border border-white/90 p-4 sm:p-5 space-y-3 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-extrabold text-sm text-[#0b261d]">
                            {msg.parentName}
                          </span>
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-700/10 text-emerald-900 font-bold">
                            مجموعة {g.name}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#4a695c] mt-0.5">
                          الطالب: <strong className="text-[#0b261d]">{st?.name ?? '—'}</strong> ·
                          المشرف: {msg.supervisorName}
                        </p>
                      </div>
                      <span className="text-[11px] text-[#5b7569] shrink-0">{msg.timestamp}</span>
                    </div>

                    <p className="text-sm text-[#0b261d] leading-relaxed bg-white/80 rounded-xl p-3 border border-[#0b261d]/8">
                      {msg.text}
                    </p>

                    {msg.reply ? (
                      <div className="rounded-xl bg-emerald-600/10 border border-emerald-700/20 p-3 text-emerald-950">
                        <span className="font-extrabold block mb-0.5">الرد المسجّل:</span>
                        <p className="leading-relaxed">{msg.reply}</p>
                      </div>
                    ) : (
                      <span className="inline-block text-[11px] font-bold text-amber-800">
                        بانتظار الرد
                      </span>
                    )}

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!draft.trim()) return;
                        replyParentMessage(
                          msg.id,
                          `${draft.trim()} — (${session?.displayName || 'الإدارة'})`
                        );
                        setAdminReplyDrafts((prev) => ({ ...prev, [msg.id]: '' }));
                      }}
                      className="flex items-center gap-2 pt-1"
                    >
                      <input
                        type="text"
                        value={draft}
                        onChange={(e) =>
                          setAdminReplyDrafts((prev) => ({ ...prev, [msg.id]: e.target.value }))
                        }
                        placeholder={msg.reply ? 'تحديث الرد من الإدارة...' : 'اكتب رد الإدارة لولي الأمر...'}
                        className="flex-1 glass-input rounded-xl px-3 py-2 text-xs text-[#0b261d]"
                      />
                      <button
                        type="submit"
                        className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#0b5d44] text-white font-bold inline-flex items-center gap-1 hover:bg-[#084c37] cursor-pointer shrink-0"
                      >
                        <Send size={13} />
                        <span>إرسال</span>
                      </button>
                    </form>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 4: Semester Educational Curriculum Bag & Plan Approvals */}
      {adminTab === 'curriculum' && (
        <div className="space-y-6">
          {/* Flexible Semester Weeks Control */}
          <section className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-bold text-lg text-[#0b261d]">
                إعداد عدد أسابيع الفصل الدراسي
              </h2>
              <p className="text-xs sm:text-sm text-[#4a695c] mt-0.5">
                الافتراضي ١٣ لقاءً أسبوعياً (مطابق لكشف الحضور)، ويمكن للإدارة تعديله بمرونة في أي
                وقت.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setSemesterWeeks(semesterWeeks - 1)}
                className="w-10 h-10 rounded-xl glass-control font-extrabold text-lg cursor-pointer"
              >
                -
              </button>
              <span className="font-display font-extrabold text-2xl text-[#0b261d] tabular-nums min-w-[84px] text-center">
                {semesterWeeks} أسبوع
              </span>
              <button
                type="button"
                onClick={() => setSemesterWeeks(semesterWeeks + 1)}
                className="w-10 h-10 rounded-xl glass-control font-extrabold text-lg cursor-pointer"
              >
                +
              </button>
            </div>
          </section>

          {/* Excel Curriculum Bag Upload & Template Export */}
          <CurriculumExcelUploader
            mode="standalone"
            currentGoals={curriculumGoals}
            defaultBagName={activeSemester.curriculumBagName}
            defaultFallbackFamily={selectedFamily}
            onApplyStandalone={importCurriculumBagFromExcel}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Admin Official Curriculum Bag per Family (5 cols) */}
            <section className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-5">
              <div className="pb-4 border-b glass-divider space-y-3">
                <div>
                  <h2 className="font-display font-bold text-xl text-[#0b261d]">
                    {activeSemester.curriculumBagName} ({curriculumGoals.length} هدفاً)
                  </h2>
                  <p className="text-xs sm:text-sm text-[#4a695c] mt-0.5">
                    الأهداف المعتمدة لـ {activeSemester.name} حسب كل فئة — يمكنك الرفع بالإكسل أو الإضافة اليدوية
                  </p>
                </div>

                {/* Family Selector */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {FAMILY_ORDER.map((fam) => {
                    const count = curriculumGoals.filter((g) => g.familyId === fam).length;
                    const active = selectedFamily === fam;
                    return (
                      <button
                        key={fam}
                        type="button"
                        onClick={() => setSelectedFamily(fam)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer tabular-nums transition-colors ${
                          active
                            ? 'bg-[#0b5d44] text-white shadow-xs'
                            : 'bg-white/65 text-[#28473b] border border-white/85 hover:bg-white'
                        }`}
                      >
                        {FAMILY_SHORT_LABELS[fam]} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              <form onSubmit={handleAddCurriculumGoal} className="space-y-3">
                <p className="text-xs font-extrabold text-emerald-900">
                  إضافة هدف جديد إلى حقيبة {FAMILY_LABELS[selectedFamily]}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={goalDomain}
                    onChange={(e) => setGoalDomain(e.target.value)}
                    placeholder="المجال (مثال: الأخلاقي، العقلي...)"
                    className="w-full glass-input rounded-xl px-3 py-2 text-xs sm:text-sm text-[#0b261d]"
                  />
                  <input
                    type="text"
                    value={goalStandard}
                    onChange={(e) => setGoalStandard(e.target.value)}
                    placeholder="المعيار التربوي"
                    className="w-full glass-input rounded-xl px-3 py-2 text-xs sm:text-sm text-[#0b261d]"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder="نص الهدف الفرعي الجديد..."
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                />
                <textarea
                  rows={2}
                  value={goalIndicatorsText}
                  onChange={(e) => setGoalIndicatorsText(e.target.value)}
                  placeholder="المؤشرات التربوية (مؤشر في كل سطر — اختياري)"
                  className="w-full glass-input rounded-xl px-3.5 py-2 text-xs text-[#0b261d] resize-none"
                />
                <button
                  type="submit"
                  className="w-full min-h-[42px] rounded-xl bg-[#0b5d44] text-white text-sm font-bold flex items-center justify-center gap-1.5 hover:bg-[#084c37] cursor-pointer"
                >
                  <Plus size={16} />
                  <span>إضافة الهدف لحقيبة {FAMILY_SHORT_LABELS[selectedFamily]}</span>
                </button>
              </form>

              <div className="divide-y divide-[#0b261d]/8 max-h-[430px] overflow-y-auto pt-2 border-t glass-divider">
                {selectedFamilyGoals.map((goal, idx) => (
                  <div key={goal.id} className="py-3 flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="font-extrabold text-emerald-900 tabular-nums">
                          {idx + 1}.
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-emerald-700/10 text-emerald-900 font-bold">
                          {goal.domain}
                        </span>
                        <span className="text-[#4a695c] truncate">{goal.standard}</span>
                      </div>
                      <span className="font-bold text-sm text-[#0b261d] block leading-snug">
                        {goal.title}
                      </span>
                      {goal.indicators.length > 0 && (
                        <span className="text-[11px] text-[#5b7569] block">
                          {goal.indicators.length} مؤشرات تربوية
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteCurriculumGoal(goal.id)}
                      aria-label="حذف الهدف"
                      className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-500/10 shrink-0 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Supervisor Plans Approval Queue (7 cols) */}
            <section className="lg:col-span-7 glass-panel rounded-3xl p-6 space-y-5">
              <div className="pb-4 border-b glass-divider">
                <h2 className="font-display font-bold text-xl text-[#0b261d]">
                  مراجعة واعتماد توزيع الحقائب للمجموعات الثمان
                </h2>
                <p className="text-xs sm:text-sm text-[#4a695c] mt-0.5">
                  استعرض اسم البرنامج وطريقة التقديم وملاحظات المشرف لكل أسبوع ثم اعتمدها
                </p>
              </div>

              <div className="divide-y divide-[#0b261d]/10">
                {GROUPS.map((g) => {
                  const plan = curriculumPlans[g.id];
                  const status = plan?.status ?? 'draft';
                  const statusMeta = {
                    approved: { label: 'معتمدة ✓', tone: 'text-emerald-800' },
                    pending: { label: 'بانتظار الاعتماد', tone: 'text-amber-700' },
                    revision: { label: 'أُعيدت للتعديل', tone: 'text-rose-700' },
                    draft: { label: 'مسودة', tone: 'text-[#5b7569]' },
                  }[status];
                  const isOpen = expandedPlanGroup === g.id;
                  const famGoals = getGroupFamilyGoals(g.id);
                  const assignedCount = famGoals.filter(
                    (goal) =>
                      plan?.assignments?.[goal.id]?.weekNumber !== null &&
                      plan?.assignments?.[goal.id]?.weekNumber !== undefined
                  ).length;

                  return (
                    <div key={g.id} className="py-4 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                            <span className={statusMeta.tone}>{statusMeta.label}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-emerald-800 tabular-nums">
                              موزّع {assignedCount} / {famGoals.length} هدفاً
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#4a695c]">
                              حقيبة {FAMILY_SHORT_LABELS[GROUP_TO_FAMILY[g.id]]}
                            </span>
                          </div>
                          <h3 className="font-display font-bold text-base text-[#0b261d] mt-0.5">
                            مجموعة {g.name}{' '}
                            <span className="text-xs font-medium text-[#4a695c]">
                              ({plan?.submittedBy || g.supervisors[0].name})
                            </span>
                          </h3>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setExpandedPlanGroup(isOpen ? null : g.id)}
                            className="glass-control px-3 py-1.5 rounded-xl text-xs font-bold text-[#0b261d] cursor-pointer"
                          >
                            {isOpen ? 'إخفاء التوزيع' : 'عرض التوزيع'}
                          </button>

                          {status !== 'approved' && (
                            <button
                              type="button"
                              onClick={() => reviewGroupPlan(g.id, 'approved')}
                              className="px-3.5 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 hover:bg-emerald-800 cursor-pointer"
                            >
                              <Check size={14} />
                              <span>اعتماد الخطة</span>
                            </button>
                          )}

                          {status !== 'revision' && (
                            <button
                              type="button"
                              onClick={() =>
                                reviewGroupPlan(
                                  g.id,
                                  'revision',
                                  'يرجى مراجعة أسماء البرامج وطرق التقديم وتوزيع الأهداف على الأسابيع.'
                                )
                              }
                              className="px-3 py-1.5 rounded-xl bg-amber-500/18 text-amber-950 text-xs font-bold inline-flex items-center gap-1 hover:bg-amber-500/28 cursor-pointer"
                            >
                              <RotateCcw size={13} />
                              <span>إعادة للتعديل</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {isOpen && (
                        <div className="space-y-2 pt-2">
                          {Array.from({ length: semesterWeeks }, (_, i) => i + 1).map((w) => {
                            const wGoals = getAgreedWeekGoals(g.id, w);
                            return (
                              <div
                                key={w}
                                className="rounded-xl bg-white/60 border border-white/85 px-3.5 py-2.5 text-xs space-y-1.5"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-extrabold text-emerald-900 tabular-nums">
                                    الأسبوع {w}
                                  </span>
                                  {wGoals.length === 0 && (
                                    <span className="text-[#5b7569]">لم يُعيّن هدف بعد</span>
                                  )}
                                </div>
                                {wGoals.map((wg) => (
                                  <div
                                    key={wg.id}
                                    className="pt-1 border-t border-[#0b261d]/6 first:border-t-0 first:pt-0 space-y-0.5"
                                  >
                                    {wg.programName && (
                                      <p className="font-extrabold text-emerald-900">
                                        البرنامج: {wg.programName}
                                      </p>
                                    )}
                                    <p className="font-bold text-[#0b261d]">{wg.title}</p>
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[#4a695c]">
                                      <span>المجال: {wg.domain}</span>
                                      <span>
                                        طريقة التقديم:{' '}
                                        <strong className="text-emerald-900">
                                          {wg.deliveryMethod || 'غير محددة'}
                                        </strong>
                                      </span>
                                      {wg.notes && (
                                        <span className="text-amber-900">ملاحظة: {wg.notes}</span>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB: Exclusive Admin Evaluations & Motivational Program Control */}
      {adminTab === 'evals_motivation' && (
        <div className="space-y-6">
          {/* Motivational Program Banner Control (Visible at Top of Supervisor Portal) */}
          <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b glass-divider">
              <div>
                <h2 className="font-display font-extrabold text-xl text-[#0b261d] flex items-center gap-2">
                  <Award size={20} className="text-amber-600" />
                  <span>التحكم في البرنامج التحفيزي لمشرفي المجموعات</span>
                </h2>
                <p className="text-xs text-[#4a695c] mt-0.5">
                  يظهر هذا الإعلان التحفيزي في أعلى صفحة كل مشرف بمجرد تفعيله.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateMotivationalProgram({ enabled: !motivationalProgram.enabled })
                }
                className={`min-h-[40px] px-4 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  motivationalProgram.enabled
                    ? 'bg-emerald-700 text-white'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {motivationalProgram.enabled ? <Eye size={14} /> : <EyeOff size={14} />}
                <span>{motivationalProgram.enabled ? 'ظاهر للمشرفين' : 'مخفي حالياً'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="font-bold text-[#375549] block mb-1">عنوان البرنامج التحفيزي</label>
                <input
                  type="text"
                  value={motivationalProgram.title}
                  onChange={(e) => updateMotivationalProgram({ title: e.target.value })}
                  className="w-full glass-input rounded-xl px-3 py-2 text-sm text-[#0b261d] font-bold"
                />
              </div>
              <div>
                <label className="font-bold text-[#375549] block mb-1">وسام / شارة التميز</label>
                <input
                  type="text"
                  value={motivationalProgram.badgeLabel}
                  onChange={(e) => updateMotivationalProgram({ badgeLabel: e.target.value })}
                  className="w-full glass-input rounded-xl px-3 py-2 text-sm text-[#0b261d]"
                />
              </div>
              <div>
                <label className="font-bold text-[#375549] block mb-1">نص الحافز / الجائزة</label>
                <input
                  type="text"
                  value={motivationalProgram.reward}
                  onChange={(e) => updateMotivationalProgram({ reward: e.target.value })}
                  className="w-full glass-input rounded-xl px-3 py-2 text-sm text-[#0b261d]"
                />
              </div>
              <div className="md:col-span-3">
                <label className="font-bold text-[#375549] block mb-1">التفاصيل والمعايير للمشرفين</label>
                <textarea
                  rows={2}
                  value={motivationalProgram.description}
                  onChange={(e) => updateMotivationalProgram({ description: e.target.value })}
                  className="w-full glass-input rounded-xl px-3 py-2 text-sm text-[#0b261d] resize-none"
                />
              </div>
            </div>
          </section>

          {/* Exclusive Admin Evaluation Form + Full Evaluation Log with Visibility Toggle */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section className="lg:col-span-5 glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="pb-3 border-b glass-divider">
                <h2 className="font-display font-extrabold text-lg text-[#0b261d] flex items-center gap-2">
                  <Star size={18} className="text-amber-500 fill-amber-400" />
                  <span>إضافة تقييم برنامج (حصري للإدارة)</span>
                </h2>
                <p className="text-xs text-[#4a695c] mt-0.5">
                  اختر الجهة المقيَّمة (مجموعة أو لجنة البرامج) وتحكم في إظهار التقييم لها أو إبقائه
                  خاصاً بالإدارة.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!evalProgramTitle.trim()) return;
                  saveProgramEvaluation({
                    weekNumber: activeWeek,
                    groupId: evalGroupId,
                    slotId: `admin-eval-${Date.now()}`,
                    programTitle: evalProgramTitle.trim(),
                    programType: evalProgramType,
                    evaluatorRole: 'admin',
                    prepQualityRating: evalPrepRating,
                    executionRating: evalExecRating,
                    notes: evalNotes.trim(),
                    visibleToTarget: evalVisibleToTarget,
                    targetKind: evalTargetKind,
                    targetLabel:
                      evalTargetKind === 'committee'
                        ? 'لجنة الفعاليات والبرامج'
                        : `مجموعة ${GROUP_MAP[evalGroupId].name}`,
                  });
                  setEvalProgramTitle('');
                  setEvalNotes('');
                }}
                className="space-y-3 text-xs"
              >
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEvalTargetKind('group')}
                    className={`min-h-[40px] rounded-xl font-extrabold cursor-pointer ${
                      evalTargetKind === 'group'
                        ? 'bg-[#0b5d44] text-white'
                        : 'bg-white/75 text-[#28473b]'
                    }`}
                  >
                    مجموعة طلابية
                  </button>
                  <button
                    type="button"
                    onClick={() => setEvalTargetKind('committee')}
                    className={`min-h-[40px] rounded-xl font-extrabold cursor-pointer ${
                      evalTargetKind === 'committee'
                        ? 'bg-[#0b5d44] text-white'
                        : 'bg-white/75 text-[#28473b]'
                    }`}
                  >
                    لجنة الفعاليات والبرامج
                  </button>
                </div>

                {evalTargetKind === 'group' && (
                  <div>
                    <label className="font-bold text-[#375549] block mb-1">المجموعة</label>
                    <select
                      value={evalGroupId}
                      onChange={(e) => setEvalGroupId(e.target.value as GroupId)}
                      className="w-full glass-input rounded-xl px-3 py-2 text-xs font-bold text-[#0b261d]"
                    >
                      {GROUPS.map((g) => (
                        <option key={g.id} value={g.id}>
                          مجموعة {g.name} ({g.stageLabel})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="font-bold text-[#375549] block mb-1">اسم البرنامج / الفعالية</label>
                  <input
                    type="text"
                    required
                    value={evalProgramTitle}
                    onChange={(e) => setEvalProgramTitle(e.target.value)}
                    placeholder="مثال: مسابقة فرسان السيرة..."
                    className="w-full glass-input rounded-xl px-3 py-2 text-sm text-[#0b261d]"
                  />
                </div>

                <div>
                  <label className="font-bold text-[#375549] block mb-1">نوع البرنامج</label>
                  <select
                    value={evalProgramType}
                    onChange={(e) => setEvalProgramType(e.target.value as ProgramSlotType)}
                    className="w-full glass-input rounded-xl px-3 py-2 text-xs font-bold text-[#0b261d]"
                  >
                    <option value="qimi">برنامج قيمي</option>
                    <option value="cultural_comp">مسابقة ثقافية</option>
                    <option value="sports_comp">مسابقة رياضية</option>
                    <option value="sports">نشاط رياضي</option>
                    <option value="skills">مهارات وحوار</option>
                    <option value="other">أخرى</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-[#375549] block mb-1 tabular-nums">
                      جودة الإعداد ({evalPrepRating}/5)
                    </label>
                    <input
                      type="range"
                      min={1}
                      max={5}
                      value={evalPrepRating}
                      onChange={(e) => setEvalPrepRating(Number(e.target.value))}
                      className="w-full accent-[#0b5d44]"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#375549] block mb-1 tabular-nums">
                      الأداء والتنفيذ ({evalExecRating}/5)
                    </label>
                    <input
                      type="range"
                      min={1}
                      max={5}
                      value={evalExecRating}
                      onChange={(e) => setEvalExecRating(Number(e.target.value))}
                      className="w-full accent-[#0b5d44]"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-[#375549] block mb-1">ملاحظات وتوصيات المقيم</label>
                  <textarea
                    rows={3}
                    value={evalNotes}
                    onChange={(e) => setEvalNotes(e.target.value)}
                    placeholder="نقاط القوة ومقترحات التحسين للقاء القادم..."
                    className="w-full glass-input rounded-xl px-3 py-2 text-sm text-[#0b261d] resize-none"
                  />
                </div>

                <label className="flex items-center gap-2 rounded-xl bg-white/75 border border-[#0b261d]/10 px-3 py-2 cursor-pointer font-bold text-[#0b261d]">
                  <input
                    type="checkbox"
                    checked={evalVisibleToTarget}
                    onChange={(e) => setEvalVisibleToTarget(e.target.checked)}
                    className="accent-[#0b5d44] w-4 h-4"
                  />
                  <span>إظهار هذا التقييم للمشرف / اللجنة المعنية</span>
                </label>

                <button
                  type="submit"
                  className="w-full min-h-[44px] rounded-xl bg-[#0b5d44] text-white font-extrabold hover:bg-[#084c37] cursor-pointer"
                >
                  حفظ واعتماد التقييم
                </button>
              </form>
            </section>

            <section className="lg:col-span-7 glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b glass-divider">
                <h2 className="font-display font-extrabold text-lg text-[#0b261d]">
                  سجل جميع التقييمات ({programEvaluations.length})
                </h2>
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: 'all', label: 'الكل' },
                      { id: 'group', label: 'المجموعات' },
                      { id: 'committee', label: 'اللجنة' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setEvalFilterKind(f.id)}
                      className={`px-3 py-1 rounded-xl text-xs font-bold cursor-pointer ${
                        evalFilterKind === f.id
                          ? 'bg-[#0b5d44] text-white'
                          : 'bg-white/70 text-[#28473b]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 max-h-[560px] overflow-y-auto">
                {programEvaluations
                  .filter((ev) =>
                    evalFilterKind === 'all'
                      ? true
                      : (ev.targetKind ?? 'group') === evalFilterKind
                  )
                  .map((ev) => (
                    <div
                      key={ev.id}
                      className="rounded-2xl bg-white/75 border border-white/90 p-4 space-y-2 text-xs"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <span className="font-display font-extrabold text-sm text-[#0b261d] block">
                            {ev.programTitle}
                          </span>
                          <span className="text-[#4a695c]">
                            {ev.targetLabel ?? `مجموعة ${GROUP_MAP[ev.groupId].name}`} · الأسبوع{' '}
                            {ev.weekNumber} · {ev.evaluatorName}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleEvaluationVisibility(ev.id)}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                            ev.visibleToTarget
                              ? 'bg-emerald-600/15 text-emerald-950 border border-emerald-700/25'
                              : 'bg-slate-200/80 text-slate-700 border border-slate-300'
                          }`}
                        >
                          {ev.visibleToTarget ? <Eye size={13} /> : <EyeOff size={13} />}
                          <span>{ev.visibleToTarget ? 'ظاهر للجهة المعنية' : 'خاص بالإدارة فقط'}</span>
                        </button>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-amber-800 font-extrabold tabular-nums">
                        <span>الإعداد: ★ {ev.prepQualityRating}/٥</span>
                        <span>التنفيذ: ★ {ev.executionRating}/٥</span>
                      </div>
                      {ev.notes && <p className="text-[#375549] leading-relaxed">{ev.notes}</p>}
                    </div>
                  ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB: Supervisor Engagement & Activity Analytics */}
      {adminTab === 'analytics' && <AdminSupervisorAnalyticsTab />}

      {/* TAB: Real Server-Side AI Weekly Report */}
      {adminTab === 'ai_report' && <AdminAIReportTab />}

      {/* TAB: Warehouse Inventory & ZKTeco Biometric Bridge */}
      {adminTab === 'warehouse_biometric' && (
        <div className="space-y-6">
          <WarehousePanel />
          <div className="pt-2 border-t glass-divider">
            <h2 className="font-display font-extrabold text-xl text-[#0b261d] mb-4 flex items-center gap-2">
              <Fingerprint size={20} className="text-emerald-700" />
              <span>ربط جهاز البصمة (ZKTeco API)</span>
            </h2>
            <BiometricSyncPanel />
          </div>
        </div>
      )}

      {/* TAB 1.2: Multi-Semester Manager & Archiving (الفصول الدراسية) */}
      {adminTab === 'semesters' && <AdminSemestersTab />}

      {/* TAB 1.5: Full-Semester Editable Calendar (الرزنامة الفصلية) */}
      {adminTab === 'calendar' && <SemesterCalendarView viewerAudience="admin" canEdit />}

      {/* TAB 4.5: Trips Approval & Usual Costs Configuration */}
      {adminTab === 'trips' && <AdminTripsTab />}

      {/* TAB 4.8: Weekly Meeting Media (YouTube & Instagram Recaps) */}
      {adminTab === 'weekly_media' && <WeeklyMediaManager />}

      {/* TAB 4.9: Targeted Personalized Announcements (الإعلانات) */}
      {adminTab === 'announcements' && <AdminAnnouncementsTab />}

      {/* TAB 4.95: Groups & Committee Meetings Minutes Oversight */}
      {adminTab === 'meetings' && <MeetingsManager adminOverview />}

      {/* TAB 5: Finance System Directly Inside Admin Portal */}
      {adminTab === 'finance' && <FinancePortal />}

      {/* TAB 6: Students (All 147) & Supervisors + PINs Directory */}
      {adminTab === 'directory' && (
        <section className="glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b glass-divider">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-white/50 border border-white/75">
                <button
                  type="button"
                  onClick={() => setDirectorySubTab('students')}
                  className={`px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap cursor-pointer ${
                    directorySubTab === 'students'
                      ? 'bg-[#0b5d44] text-white'
                      : 'text-[#375549]'
                  }`}
                >
                  كشف الطلاب ({students.length})
                </button>
                <button
                  type="button"
                  onClick={() => setDirectorySubTab('supervisors')}
                  className={`px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap cursor-pointer ${
                    directorySubTab === 'supervisors'
                      ? 'bg-[#0b5d44] text-white'
                      : 'text-[#375549]'
                  }`}
                >
                  المشرفون ورموز الدخول
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0b5d44] text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#084c37] cursor-pointer whitespace-nowrap"
              >
                <Plus size={15} />
                <span>تسجيل طالب جديد</span>
              </button>
            </div>

            {directorySubTab === 'students' && (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 lg:justify-end">
                <div className="relative min-w-[220px]">
                  <Search
                    size={16}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#4a695c]"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث بالاسم أو الصف أو ولي الأمر..."
                    className="w-full glass-input rounded-xl pr-10 pl-3.5 py-2 text-sm text-[#0b261d]"
                  />
                </div>

                <div className="flex items-center gap-1 p-1 rounded-xl bg-white/50 border border-white/75 overflow-x-auto">
                  <button
                    type="button"
                    onClick={() => setGroupFilter('all')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                      groupFilter === 'all' ? 'bg-[#0b5d44] text-white' : 'text-[#375549]'
                    }`}
                  >
                    الكل
                  </button>
                  {GROUPS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGroupFilter(g.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                        groupFilter === g.id ? 'bg-[#0b5d44] text-white' : 'text-[#375549]'
                      }`}
                    >
                      {g.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {directorySubTab === 'students' ? (
            <div className="overflow-x-auto max-h-[560px] overflow-y-auto">
              <table className="w-full text-right border-collapse">
                <thead className="sticky top-0 bg-white/90 backdrop-blur-md z-10">
                  <tr className="border-b glass-divider text-xs font-bold text-[#4a695c]">
                    <th className="py-3 pl-4">الطالب (انقر للملف والرمز)</th>
                    <th className="py-3 px-3">المجموعة</th>
                    <th className="py-3 px-3">الرمز السري</th>
                    <th className="py-3 px-3">الرسوم</th>
                    <th className="py-3 px-3">اللقاءات</th>
                    <th className="py-3 px-3">الأسبوع {activeWeek}</th>
                    <th className="py-3 px-3">النقاط</th>
                    <th className="py-3 pr-3 text-left">التواصل</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0b261d]/8 text-sm">
                  {filteredStudents.map((st) => {
                    const g = GROUP_MAP[st.groupId];
                    const weekStatus = getStudentWeekAttendance(activeWeek, st.id);
                    const alertInfo = evaluateStudentAttendanceAlerts(st, weekStatus);
                    const contactRec = getParentContactRecord(st.id, activeWeek);
                    const StatusIcon =
                      weekStatus === 'present'
                        ? UserCheck
                        : weekStatus === 'late'
                        ? Clock
                        : weekStatus === 'absent'
                        ? UserMinus
                        : null;
                    const statusText =
                      weekStatus === 'present'
                        ? 'حاضر'
                        : weekStatus === 'late'
                        ? 'متأخر'
                        : weekStatus === 'absent'
                        ? 'غائب'
                        : 'لم يُرصد';
                    const statusTone =
                      weekStatus === 'present'
                        ? 'text-emerald-800'
                        : weekStatus === 'late'
                        ? 'text-amber-700'
                        : weekStatus === 'absent'
                        ? 'text-rose-700'
                        : 'text-[#5b7569]';

                    return (
                      <tr key={st.id} className="hover:bg-white/45 transition-colors">
                        <td className="py-3 pl-4">
                          <div className="flex items-center gap-2.5">
                            {st.photoDataUrl && (
                              <button
                                type="button"
                                onClick={() =>
                                  setZoomPhotoStudent({ name: st.name, url: st.photoDataUrl! })
                                }
                                title="اضغط لتكبير صورة الطالب"
                                className="w-8 h-8 rounded-lg overflow-hidden border border-white shrink-0 cursor-zoom-in"
                              >
                                <img
                                  src={st.photoDataUrl}
                                  alt={st.name}
                                  className="w-full h-full object-cover"
                                />
                              </button>
                            )}
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setProfileStudentId(st.id)}
                                  className="font-bold text-[#0b261d] hover:text-emerald-800 hover:underline cursor-pointer text-right"
                                >
                                  {st.name}
                                </button>
                                {alertInfo.hasConsecutiveAbsenceAlert && (
                                  <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-extrabold tabular-nums">
                                    غياب {alertInfo.consecutiveAbsences} متتالية
                                  </span>
                                )}
                                {alertInfo.hasRepeatedLateAlert && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-500 text-white text-[10px] font-extrabold tabular-nums">
                                    تأخر {alertInfo.totalLates} مرات
                                  </span>
                                )}
                                {contactRec && (
                                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-600/15 text-emerald-900 text-[10px] font-extrabold">
                                    <CheckCircle2 size={10} />
                                    تم التواصل ✓
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-[#4a695c]">
                                {st.grade} · المقاس: {st.size}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap font-bold text-[#0b261d]">
                          {g.name}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setProfileStudentId(st.id)}
                            dir="ltr"
                            title="انقر لتعديل الرقم السري"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-700/10 text-emerald-900 text-xs font-extrabold tabular-nums hover:bg-emerald-700/20 cursor-pointer"
                          >
                            <KeyRound size={11} />
                            {st.pinCode}
                          </button>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap text-xs font-bold">
                          {st.feeStatus === 'paid' ? (
                            <span className="text-emerald-800">مسدد ✓</span>
                          ) : (
                            <span className="text-amber-700">غير مسدد</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-xs font-bold text-[#0b261d] tabular-nums whitespace-nowrap">
                          {st.recordedSessionsAttended}/{st.recordedSessionsTotal} (
                          {getStudentEffectiveAttendance(st)}٪)
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1 text-xs font-bold ${statusTone}`}>
                            {StatusIcon && <StatusIcon size={14} />}
                            {statusText}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-extrabold text-amber-700 tabular-nums whitespace-nowrap">
                          {st.points}
                        </td>
                        <td className="py-3 pr-3 text-left whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <WhatsAppButton
                              student={st}
                              groupName={g.name}
                              compact={true}
                              currentWeekStatus={weekStatus}
                              onClick={() => markParentContacted(st.id, activeWeek)}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Official Leadership, Finance/Support, and لجنة الفعاليات (with Full Attendance Toggles) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-emerald-700/8 border border-emerald-700/18 p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs font-extrabold text-emerald-950">
                    <span>فريق الإدارة العليا (تحضير أ{activeWeek})</span>
                    <span className="tabular-nums">رمز الدخول: {PORTAL_ACCESS_PINS.admin}</span>
                  </div>
                  <div className="divide-y divide-emerald-900/10 text-xs">
                    {ADMIN_MEMBERS.map((m) => {
                      const att = getSupervisorAttendance(activeWeek, m.id);
                      return (
                        <div key={m.id} className="py-2 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-bold text-[#0b261d] block">{m.name}</span>
                            <span className="text-[11px] text-[#4a695c]">{m.role}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            {(
                              [
                                { id: 'present', label: 'حاضر', tone: 'bg-emerald-700 text-white' },
                                { id: 'late', label: 'متأخر', tone: 'bg-amber-600 text-white' },
                                { id: 'absent', label: 'غائب', tone: 'bg-rose-600 text-white' },
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  setSupervisorAttendance(
                                    activeWeek,
                                    m.id,
                                    att === opt.id ? null : opt.id
                                  )
                                }
                                className={`px-2 py-0.5 rounded-lg font-bold cursor-pointer ${
                                  att === opt.id
                                    ? opt.tone
                                    : 'bg-white text-[#4a695c] border border-[#0b261d]/10'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl bg-amber-500/10 border border-amber-600/20 p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs font-extrabold text-amber-950">
                    <span>الخدمات المساندة والمالية</span>
                    <span className="tabular-nums">
                      مالي: {PORTAL_ACCESS_PINS.finance} · مساندة: {PORTAL_ACCESS_PINS.support}
                    </span>
                  </div>
                  <div className="divide-y divide-amber-900/10 text-xs">
                    {FINANCE_MEMBERS.map((m) => {
                      const att = getSupervisorAttendance(activeWeek, m.id);
                      return (
                        <div key={m.id} className="py-2 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-bold text-[#0b261d] block">{m.name}</span>
                            <span className="text-[11px] text-[#4a695c]">{m.role}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            {(
                              [
                                { id: 'present', label: 'حاضر', tone: 'bg-emerald-700 text-white' },
                                { id: 'late', label: 'متأخر', tone: 'bg-amber-600 text-white' },
                                { id: 'absent', label: 'غائب', tone: 'bg-rose-600 text-white' },
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  setSupervisorAttendance(
                                    activeWeek,
                                    m.id,
                                    att === opt.id ? null : opt.id
                                  )
                                }
                                className={`px-2 py-0.5 rounded-lg font-bold cursor-pointer ${
                                  att === opt.id
                                    ? opt.tone
                                    : 'bg-white text-[#4a695c] border border-[#0b261d]/10'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl bg-sky-500/10 border border-sky-600/20 p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs font-extrabold text-sky-950">
                    <span>لجنة الفعاليات ({COMMITTEE_MEMBERS.length})</span>
                    <span className="tabular-nums">رمز الدخول: {PORTAL_ACCESS_PINS.committee}</span>
                  </div>
                  <div className="divide-y divide-sky-900/10 text-xs">
                    {COMMITTEE_MEMBERS.map((m) => {
                      const att = getSupervisorAttendance(activeWeek, m.id);
                      return (
                        <div key={m.id} className="py-2 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-bold text-[#0b261d] block">{m.name}</span>
                            <span className="text-[11px] text-[#4a695c]">{m.role}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            {(
                              [
                                { id: 'present', label: 'حاضر', tone: 'bg-emerald-700 text-white' },
                                { id: 'late', label: 'متأخر', tone: 'bg-amber-600 text-white' },
                                { id: 'absent', label: 'غائب', tone: 'bg-rose-600 text-white' },
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  setSupervisorAttendance(
                                    activeWeek,
                                    m.id,
                                    att === opt.id ? null : opt.id
                                  )
                                }
                                className={`px-2 py-0.5 rounded-lg font-bold cursor-pointer ${
                                  att === opt.id
                                    ? opt.tone
                                    : 'bg-white text-[#4a695c] border border-[#0b261d]/10'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {GROUPS.map((g) => (
                  <div
                    key={g.id}
                    className="rounded-2xl bg-white/60 border border-white/85 p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 border-b glass-divider">
                      <div>
                        <h3 className="font-display font-extrabold text-lg text-[#0b261d]">
                          مجموعة {g.name}
                        </h3>
                        <p className="text-xs text-[#4a695c]">
                          {g.stageLabel} · تحضير الأسبوع {activeWeek}
                        </p>
                      </div>
                      <div className="text-left">
                        <span className="text-[11px] text-[#4a695c] block">الرمز السري</span>
                        <span className="font-display font-extrabold text-lg text-emerald-800 tabular-nums">
                          {g.pinCode}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {g.supervisors.map((sup) => {
                        const att = getSupervisorAttendance(activeWeek, sup.id);
                        return (
                          <div
                            key={sup.id}
                            className="flex flex-wrap items-center justify-between gap-2 text-xs py-1"
                          >
                            <div>
                              <span className="font-bold text-[#0b261d] block">{sup.name}</span>
                              <span className="text-[11px] text-[#4a695c]">{sup.roleTitle}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              {(
                                [
                                  { id: 'present', label: 'حاضر', tone: 'bg-emerald-700 text-white' },
                                  { id: 'late', label: 'متأخر', tone: 'bg-amber-600 text-white' },
                                  { id: 'absent', label: 'غائب', tone: 'bg-rose-600 text-white' },
                                ] as const
                              ).map((opt) => (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() =>
                                    setSupervisorAttendance(
                                      activeWeek,
                                      sup.id,
                                      att === opt.id ? null : opt.id
                                    )
                                  }
                                  className={`px-2 py-1 rounded-lg font-bold cursor-pointer ${
                                    att === opt.id
                                      ? opt.tone
                                      : 'bg-white text-[#4a695c] border border-[#0b261d]/10'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Add Student Modal */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0b261d]/30 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsAddModalOpen(false)}
        >
          <div
            className="glass-modal rounded-3xl max-w-md w-full p-6 sm:p-7 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-emerald-800">إدارة التسجيل</p>
                <h3 className="font-display font-bold text-xl text-[#0b261d] mt-0.5">
                  تسجيل طالب جديد في غراس
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                aria-label="إغلاق"
                className="w-9 h-9 rounded-xl glass-control flex items-center justify-center cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddStudentSubmit} className="space-y-3.5">
              <div>
                <label htmlFor="new-st-name" className="block text-xs font-bold text-[#375549] mb-1">
                  اسم الطالب الثلاثي
                </label>
                <input
                  id="new-st-name"
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="مثال: خالد بن محمد العنزي"
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="new-st-group" className="block text-xs font-bold text-[#375549] mb-1">
                    المجموعة (٨ مجموعات)
                  </label>
                  <select
                    id="new-st-group"
                    value={newGroup}
                    onChange={(e) => setNewGroup(e.target.value as GroupId)}
                    className="w-full glass-input rounded-xl px-3 py-2.5 text-sm font-bold text-[#0b261d]"
                  >
                    {GROUPS.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="new-st-size" className="block text-xs font-bold text-[#375549] mb-1">
                    المقاس
                  </label>
                  <input
                    id="new-st-size"
                    type="text"
                    value={newSize}
                    onChange={(e) => setNewSize(e.target.value)}
                    placeholder="36 / M / L"
                    className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="new-st-grade" className="block text-xs font-bold text-[#375549] mb-1">
                  الصف الدراسي
                </label>
                <input
                  id="new-st-grade"
                  type="text"
                  value={newGrade}
                  onChange={(e) => setNewGrade(e.target.value)}
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                />
              </div>

              <div>
                <label htmlFor="new-st-parent" className="block text-xs font-bold text-[#375549] mb-1">
                  اسم ولي الأمر
                </label>
                <input
                  id="new-st-parent"
                  type="text"
                  required
                  value={newParent}
                  onChange={(e) => setNewParent(e.target.value)}
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                />
              </div>

              <div>
                <label htmlFor="new-st-phone" className="block text-xs font-bold text-[#375549] mb-1">
                  جوال ولي الأمر
                </label>
                <input
                  id="new-st-phone"
                  type="text"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="055 123 4567"
                  dir="ltr"
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d] text-right"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="min-h-[42px] px-4 py-2 rounded-xl glass-control text-sm font-bold text-[#375549] cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-[#0b5d44] text-white text-sm font-bold hover:bg-[#084c37] cursor-pointer"
                >
                  إضافة الطالب
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Student Profile Modal (Photo + PIN + Social Status + Admin WhatsApp) */}
      <StudentSocialProfileModal
        student={profileStudent}
        canWhatsApp={true}
        onClose={() => setProfileStudentId(null)}
      />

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
