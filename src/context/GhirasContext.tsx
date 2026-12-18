import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  buildInitialOfficialCurriculumPlans,
  GROUP_TO_FAMILY,
  OFFICIAL_CURRICULUM_GOALS,
} from '../data/officialCurriculum';
import {
  ATTACHED_IMAGE_TIME_SLOTS,
  buildDefaultSupervisorContactByGroup,
  buildInitialSupervisorAttendance,
  DEFAULT_SEMESTER_WEEKS,
  DEFAULT_TIME_SLOTS,
  DEFAULT_TRIP_COST_TEMPLATES,
  DEFAULT_TRIP_DAYS,
  DEFAULT_TRIP_TIME_SLOTS,
  DESIGNER_PHONE,
  GROUP_MAP,
  GROUPS,
  INITIAL_COMPETITIONS,
  INITIAL_DESIGN_REQUESTS,
  INITIAL_FINANCE_TRANSACTIONS,
  INITIAL_INVOICES,
  INITIAL_MESSAGES,
  INITIAL_NOTES,
  INITIAL_POINT_CRITERIA,
  INITIAL_POINT_LOGS,
  INITIAL_POINTS_RULES,
  INITIAL_PURCHASE_REQUESTS,
  INITIAL_SCHEDULE_GRID,
  INITIAL_STUDENTS,
  INITIAL_TRIP_PLANS,
  MAX_COMPETITIONS_PER_SLOT,
  QABAS_MAJD_GROUP_IDS,
} from '../data/seedData';
import {
  AttendanceStatus,
  AuthSession,
  BadgeId,
  CommitteeCompetition,
  CompetitionType,
  CurriculumGoal,
  DesignRequest,
  DesignStatus,
  EvaluatorRole,
  FeeStatus,
  FinanceTransaction,
  GoalAssignment,
  GroupCurriculumPlan,
  GroupId,
  GroupProgram,
  GroupTripPlan,
  InvoiceStatus,
  ParentContactRecord,
  ParentMessage,
  PedagogicalNote,
  PlanApprovalStatus,
  PointCriterion,
  PointLog,
  PointsProgramRules,
  ProgramEvaluation,
  ProgramSlotType,
  PurchaseRequest,
  PurchaseStatus,
  ResolvedWeekGoal,
  ScheduleCellEntry,
  ScheduleFieldId,
  ScheduleGridMap,
  StageId,
  Student,
  StudentProgramSubmission,
  StudentSocialProfile,
  SupervisorAttendanceMap,
  SupervisorInvoice,
  TimeSlotDef,
  ToastNotice,
  TraitPlanItem,
  TripCostTemplate,
  ValueCategory,
  WeeklyAttendanceMap,
  WeeklyPartnershipCard,
} from '../types/ghiras';
import { generateNonSequentialPin } from '../data/studentsRoster';
import { STUDENT_PHOTO_MAP } from '../data/studentPhotos';
import { evaluateStudentAttendanceAlerts } from '../utils/studentAlerts';

const STORAGE_KEY = 'ghiras_takween_state_v7';

interface PersistedState {
  students: Student[];
  notes: PedagogicalNote[];
  pointLogs: PointLog[];
  messages: ParentMessage[];
  semesterWeeks: number;
  activeWeek: number;
  curriculumGoals: CurriculumGoal[];
  curriculumPlans: Record<GroupId, GroupCurriculumPlan>;
  timeSlots: TimeSlotDef[];
  scheduleGrid: ScheduleGridMap;
  competitions: CommitteeCompetition[];
  pointsRules: PointsProgramRules;
  pointCriteria: PointCriterion[];
  invoices: SupervisorInvoice[];
  financeTransactions: FinanceTransaction[];
  purchaseRequests: PurchaseRequest[];
  designRequests: DesignRequest[];
  supervisorAttendance: SupervisorAttendanceMap;
  weeklyAttendance: WeeklyAttendanceMap;
  programEvaluations: ProgramEvaluation[];
  parentContactedLog: Record<string, ParentContactRecord>;
  weeklyPartnershipCards: Record<string, WeeklyPartnershipCard>;
  showSupervisorContactByGroup: Record<GroupId, boolean>;
  completedToolkitByGroup: Record<string, boolean>;
  groupPrograms: GroupProgram[];
  programSubmissions: Record<string, StudentProgramSubmission>;
  approvedSchedules: Record<string, boolean>;
  designerPhone: string;
  tripPlans: GroupTripPlan[];
  tripCostTemplates: TripCostTemplate[];
}

interface AwardPointsPayload {
  studentIds: string[];
  amount: number;
  reason: string;
  awardedBy?: string;
  note?: string;
  badgeId?: BadgeId;
}

interface AddNotePayload {
  studentId: string;
  author: string;
  category?: 'إشادة' | 'متابعة' | 'توجيه تربوي';
  content: string;
  positiveTraits?: string[];
  negativeTraits?: string[];
  traitPlans?: TraitPlanItem[];
  treatmentPlan?: string;
}

interface AddStudentPayload {
  name: string;
  groupId: GroupId;
  grade: string;
  size?: string;
  parentName: string;
  parentPhone: string;
}

interface GhirasContextValue {
  // Auth / Gateway Session
  session: AuthSession | null;
  loginSession: (next: AuthSession) => void;
  logoutToGateway: () => void;

  // Active selectors
  activeStudentId: string;
  setActiveStudentId: (id: string) => void;
  activeSupervisorGroupId: GroupId;
  setActiveSupervisorGroupId: (id: GroupId) => void;

  // Core data
  students: Student[];
  notes: PedagogicalNote[];
  pointLogs: PointLog[];
  messages: ParentMessage[];
  toasts: ToastNotice[];
  dismissToast: (id: string) => void;
  notify: (message: string, tone?: 'emerald' | 'amber') => void;

  // Semester & Official Curriculum Goals
  semesterWeeks: number;
  setSemesterWeeks: (weeks: number) => void;
  activeWeek: number;
  setActiveWeek: (week: number) => void;
  curriculumGoals: CurriculumGoal[];
  addCurriculumGoal: (payload: Omit<CurriculumGoal, 'id'>) => void;
  deleteCurriculumGoal: (id: string) => void;
  curriculumPlans: Record<GroupId, GroupCurriculumPlan>;
  updateGoalAssignment: (groupId: GroupId, goalId: string, patch: Partial<GoalAssignment>) => void;
  submitGroupPlanForApproval: (groupId: GroupId, submittedBy: string) => void;
  reviewGroupPlan: (groupId: GroupId, decision: PlanApprovalStatus, comment?: string) => void;
  getGroupFamilyGoals: (groupId: GroupId) => CurriculumGoal[];
  getAgreedWeekGoals: (groupId: GroupId, weekNumber: number) => ResolvedWeekGoal[];
  getAgreedWeekValue: (groupId: GroupId, weekNumber: number) => ResolvedWeekGoal | null;

  // Daily Schedule Matrix + Conflict Guards
  timeSlots: TimeSlotDef[];
  updateTimeSlot: (slotId: string, patch: Partial<TimeSlotDef>) => void;
  addTimeSlot: (slot: Omit<TimeSlotDef, 'id'>) => void;
  removeTimeSlot: (slotId: string) => void;
  applySchedulePreset: (preset: 'default_2_to_7' | 'attached_image') => void;
  scheduleGrid: ScheduleGridMap;
  getFieldOccupant: (
    weekNumber: number,
    slotId: string,
    fieldId: ScheduleFieldId,
    excludeGroupId?: GroupId
  ) => GroupId | null;
  getQimiConflict: (weekNumber: number, slotId: string, groupId: GroupId) => GroupId | null;
  getCompetitionsInSlot: (
    weekNumber: number,
    slotId: string,
    excludeGroupId?: GroupId
  ) => GroupId[];
  setScheduleCell: (
    weekNumber: number,
    groupId: GroupId,
    slotId: string,
    entry: ScheduleCellEntry | null
  ) => boolean;

  // Committee Competitions & Points Governance
  competitions: CommitteeCompetition[];
  addCompetition: (payload: Omit<CommitteeCompetition, 'id'>) => void;
  deleteCompetition: (id: string) => void;
  getReadyCompetitionsForGroupWeek: (
    groupId: GroupId,
    weekNumber: number,
    type: CompetitionType
  ) => CommitteeCompetition[];
  pointsRules: PointsProgramRules;
  updatePointsRules: (patch: Partial<PointsProgramRules>) => void;
  pointCriteria: PointCriterion[];
  addPointCriterion: (payload: Omit<PointCriterion, 'id'>) => void;
  updatePointCriterion: (id: string, patch: Partial<Omit<PointCriterion, 'id'>>) => void;
  deletePointCriterion: (id: string) => void;

  // Financial System
  invoices: SupervisorInvoice[];
  financeTransactions: FinanceTransaction[];
  setStudentFeeStatus: (studentId: string, status: FeeStatus, feeAmount?: number) => void;
  submitSupervisorInvoice: (
    payload: Omit<SupervisorInvoice, 'id' | 'status' | 'createdAt'>
  ) => void;
  reviewSupervisorInvoice: (
    invoiceId: string,
    decision: InvoiceStatus,
    reviewNote?: string
  ) => void;
  addFinanceTransaction: (payload: Omit<FinanceTransaction, 'id'>) => void;

  // Support Services Department & Supervisor Attendance
  purchaseRequests: PurchaseRequest[];
  addPurchaseRequest: (payload: Omit<PurchaseRequest, 'id' | 'status' | 'createdAt'>) => void;
  updatePurchaseStatus: (
    id: string,
    status: PurchaseStatus,
    actualCost?: number,
    logToFinance?: boolean
  ) => void;
  designRequests: DesignRequest[];
  addDesignRequest: (payload: Omit<DesignRequest, 'id' | 'status' | 'createdAt'>) => void;
  updateDesignStatus: (id: string, status: DesignStatus) => void;
  supervisorAttendance: SupervisorAttendanceMap;
  setSupervisorAttendance: (
    weekNumber: number,
    supervisorId: string,
    status: AttendanceStatus
  ) => void;
  getSupervisorAttendance: (weekNumber: number, supervisorId: string) => AttendanceStatus;

  // Student, Parent, Supervisor, Admin actions
  toggleTaskCompletion: (studentId: string, taskId: string) => void;
  addWeeklyTask: (
    target: { groupId: GroupId; studentId?: string },
    payload: { title: string; description: string; valueCategory?: ValueCategory; points: number }
  ) => void;
  deleteWeeklyTask: (studentId: string, taskId: string) => void;
  stepMemorization: (studentId: string, itemId: string) => void;
  weeklyAttendance: WeeklyAttendanceMap;
  getStudentWeekAttendance: (weekNumber: number, studentId: string) => AttendanceStatus | undefined;
  setStudentWeekAttendance: (
    weekNumber: number,
    studentId: string,
    status: AttendanceStatus | null,
    options?: { silent?: boolean }
  ) => void;
  setAttendance: (studentId: string, status: AttendanceStatus) => void;
  updateStudentSocialProfile: (studentId: string, patch: Partial<StudentSocialProfile>) => void;
  updateStudentPin: (studentId: string, newPin: string) => boolean;
  updateStudentPhoto: (studentId: string, photoDataUrl?: string) => void;

  // Program Evaluations (تقييم البرنامج — الإعداد وجودة الفكرة + الأداء والتنفيذ)
  programEvaluations: ProgramEvaluation[];
  saveProgramEvaluation: (payload: {
    weekNumber: number;
    groupId: GroupId;
    slotId: string;
    programTitle: string;
    programType: ProgramSlotType;
    evaluatorRole: EvaluatorRole;
    prepQualityRating: number;
    executionRating: number;
    notes: string;
  }) => void;

  // Parent Contacted Status (تم التواصل من الإدارة)
  parentContactedLog: Record<string, ParentContactRecord>;
  markParentContacted: (studentId: string, weekNumber?: number) => void;
  toggleParentContacted: (studentId: string, weekNumber?: number) => void;
  getParentContactRecord: (studentId: string, weekNumber?: number) => ParentContactRecord | null;

  // Weekly Partnership Card (بطاقة الشراكة الأسبوعية المعتمدة من المشرف)
  weeklyPartnershipCards: Record<string, WeeklyPartnershipCard>;
  getPartnershipCard: (weekNumber: number, groupId: GroupId) => WeeklyPartnershipCard;
  savePartnershipCard: (
    weekNumber: number,
    groupId: GroupId,
    patch: Partial<Omit<WeeklyPartnershipCard, 'weekNumber' | 'groupId'>>
  ) => void;

  // Admin Per-Group Parent Portal Visibility Setting
  showSupervisorContactByGroup: Record<GroupId, boolean>;
  setGroupSupervisorContactVisibility: (groupId: GroupId, visible: boolean) => void;
  setAllGroupsSupervisorContactVisibility: (visible: boolean) => void;

  // Emergency Toolkit Completed Toggle
  completedToolkitByGroup: Record<string, boolean>;
  toggleToolkitCompleted: (groupId: GroupId, itemId: string) => void;

  // Supervisor-Created Interactive Student Programs
  groupPrograms: GroupProgram[];
  addGroupProgram: (payload: Omit<GroupProgram, 'id' | 'createdAt'>) => void;
  deleteGroupProgram: (programId: string) => void;
  programSubmissions: Record<string, StudentProgramSubmission>;
  submitProgramItem: (
    studentId: string,
    programId: string,
    itemId: string,
    payload: { photoProofDataUrl?: string; textResponse?: string }
  ) => void;
  unsubmitProgramItem: (studentId: string, programId: string, itemId: string) => void;

  // Weekly Schedule Approval (الجدول الأسبوعي المعتمد لولي الأمر)
  approvedSchedules: Record<string, boolean>;
  isScheduleApproved: (weekNumber: number, groupId: GroupId) => boolean;
  toggleScheduleApproval: (weekNumber: number, groupId: GroupId) => void;
  setAllSchedulesApprovalForWeek: (weekNumber: number, approved: boolean) => void;

  // Designer WhatsApp Phone (Support Services)
  designerPhone: string;
  setDesignerPhone: (phone: string) => void;

  // Group Trips & Admin Usual Cost Suggestions (إقامة رحلة وموازنتها واعتمادها)
  tripPlans: GroupTripPlan[];
  tripCostTemplates: TripCostTemplate[];
  createTripPlan: (groupId: GroupId) => string;
  updateTripPlan: (tripId: string, patch: Partial<Omit<GroupTripPlan, 'id' | 'groupId'>>) => void;
  deleteTripPlan: (tripId: string) => void;
  submitTripForApproval: (tripId: string) => void;
  reviewTripPlan: (tripId: string, decision: 'approved' | 'needs_revision', adminNote?: string) => void;
  addTripCostTemplate: (payload: Omit<TripCostTemplate, 'id'>) => void;
  updateTripCostTemplate: (templateId: string, patch: Partial<Omit<TripCostTemplate, 'id'>>) => void;
  deleteTripCostTemplate: (templateId: string) => void;

  awardPoints: (payload: AwardPointsPayload) => void;
  addPedagogicalNote: (payload: AddNotePayload) => void;
  toggleNoteTreatmentCompleted: (noteId: string) => void;
  toggleNoteTraitCompleted: (noteId: string, traitIndex: number) => void;
  toggleHomeActivity: (studentId: string) => void;
  sendParentMessage: (studentId: string, text: string) => void;
  replyParentMessage: (messageId: string, replyText: string) => void;
  toggleStudentHonored: (studentId: string, honorTitle?: string) => void;
  updateHonorTitle: (studentId: string, honorTitle: string) => void;
  addStudent: (payload: AddStudentPayload) => void;
  resetDemoData: () => void;
  getStudentEffectiveAttendance: (student: Student) => number;
}

const GhirasContext = createContext<GhirasContextValue | null>(null);

function getDefaultPersistedState(): PersistedState {
  return {
    students: INITIAL_STUDENTS,
    notes: INITIAL_NOTES,
    pointLogs: INITIAL_POINT_LOGS,
    messages: INITIAL_MESSAGES,
    semesterWeeks: DEFAULT_SEMESTER_WEEKS,
    activeWeek: 1,
    curriculumGoals: OFFICIAL_CURRICULUM_GOALS,
    curriculumPlans: buildInitialOfficialCurriculumPlans(),
    timeSlots: DEFAULT_TIME_SLOTS,
    scheduleGrid: INITIAL_SCHEDULE_GRID,
    competitions: INITIAL_COMPETITIONS,
    pointsRules: INITIAL_POINTS_RULES,
    pointCriteria: INITIAL_POINT_CRITERIA,
    invoices: INITIAL_INVOICES,
    financeTransactions: INITIAL_FINANCE_TRANSACTIONS,
    purchaseRequests: INITIAL_PURCHASE_REQUESTS,
    designRequests: INITIAL_DESIGN_REQUESTS,
    supervisorAttendance: buildInitialSupervisorAttendance(),
    weeklyAttendance: {},
    programEvaluations: [],
    parentContactedLog: {},
    weeklyPartnershipCards: {},
    showSupervisorContactByGroup: buildDefaultSupervisorContactByGroup(),
    completedToolkitByGroup: {},
    groupPrograms: [],
    programSubmissions: {},
    approvedSchedules: GROUPS.reduce<Record<string, boolean>>((acc, g) => {
      acc[`1:${g.id}`] = true;
      return acc;
    }, {}),
    designerPhone: DESIGNER_PHONE,
    tripPlans: INITIAL_TRIP_PLANS,
    tripCostTemplates: DEFAULT_TRIP_COST_TEMPLATES,
  };
}

function loadInitialState(): PersistedState {
  const defaults = getDefaultPersistedState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (
        Array.isArray(parsed.students) &&
        parsed.students.length >= 100 &&
        Boolean(parsed.students[0]?.pinCode) &&
        Boolean(parsed.students[0]?.socialProfile) &&
        Array.isArray(parsed.students[0]?.recentAttendance) &&
        Array.isArray(parsed.curriculumGoals) &&
        parsed.curriculumGoals.length > 0
      ) {
        const mergedStudents = parsed.students.map((s) => ({
          ...s,
          photoDataUrl: s.photoDataUrl ?? STUDENT_PHOTO_MAP[s.id],
        }));
        return {
          students: mergedStudents,
          notes: Array.isArray(parsed.notes) ? parsed.notes : defaults.notes,
          pointLogs: Array.isArray(parsed.pointLogs) ? parsed.pointLogs : defaults.pointLogs,
          messages: Array.isArray(parsed.messages) ? parsed.messages : defaults.messages,
          semesterWeeks:
            typeof parsed.semesterWeeks === 'number' && parsed.semesterWeeks >= 4
              ? parsed.semesterWeeks
              : defaults.semesterWeeks,
          activeWeek:
            typeof parsed.activeWeek === 'number' && parsed.activeWeek >= 1
              ? parsed.activeWeek
              : defaults.activeWeek,
          curriculumGoals: parsed.curriculumGoals,
          curriculumPlans: parsed.curriculumPlans ?? defaults.curriculumPlans,
          timeSlots:
            Array.isArray(parsed.timeSlots) && parsed.timeSlots.length > 0
              ? parsed.timeSlots
              : defaults.timeSlots,
          scheduleGrid: parsed.scheduleGrid ?? defaults.scheduleGrid,
          competitions: Array.isArray(parsed.competitions)
            ? parsed.competitions
            : defaults.competitions,
          pointsRules: parsed.pointsRules ?? defaults.pointsRules,
          pointCriteria:
            Array.isArray(parsed.pointCriteria) && parsed.pointCriteria.length > 0
              ? parsed.pointCriteria
              : defaults.pointCriteria,
          invoices: Array.isArray(parsed.invoices) ? parsed.invoices : defaults.invoices,
          financeTransactions: Array.isArray(parsed.financeTransactions)
            ? parsed.financeTransactions
            : defaults.financeTransactions,
          purchaseRequests: Array.isArray(parsed.purchaseRequests)
            ? parsed.purchaseRequests
            : defaults.purchaseRequests,
          designRequests: Array.isArray(parsed.designRequests)
            ? parsed.designRequests
            : defaults.designRequests,
          supervisorAttendance: parsed.supervisorAttendance ?? defaults.supervisorAttendance,
          weeklyAttendance: parsed.weeklyAttendance ?? defaults.weeklyAttendance,
          programEvaluations: Array.isArray(parsed.programEvaluations)
            ? parsed.programEvaluations
            : defaults.programEvaluations,
          parentContactedLog: parsed.parentContactedLog ?? defaults.parentContactedLog,
          weeklyPartnershipCards: parsed.weeklyPartnershipCards ?? defaults.weeklyPartnershipCards,
          showSupervisorContactByGroup: parsed.showSupervisorContactByGroup
            ? { ...defaults.showSupervisorContactByGroup, ...parsed.showSupervisorContactByGroup }
            : defaults.showSupervisorContactByGroup,
          completedToolkitByGroup:
            parsed.completedToolkitByGroup ?? defaults.completedToolkitByGroup,
          groupPrograms: Array.isArray(parsed.groupPrograms)
            ? parsed.groupPrograms
            : defaults.groupPrograms,
          programSubmissions: parsed.programSubmissions ?? defaults.programSubmissions,
          approvedSchedules: parsed.approvedSchedules ?? defaults.approvedSchedules,
          designerPhone:
            typeof parsed.designerPhone === 'string' && parsed.designerPhone.trim()
              ? parsed.designerPhone
              : defaults.designerPhone,
          tripPlans: Array.isArray(parsed.tripPlans) ? parsed.tripPlans : defaults.tripPlans,
          tripCostTemplates:
            Array.isArray(parsed.tripCostTemplates) && parsed.tripCostTemplates.length > 0
              ? parsed.tripCostTemplates
              : defaults.tripCostTemplates,
        };
      }
    }
  } catch {
    // Fallback cleanly
  }
  return defaults;
}

export function getStudentRank(points: number): {
  label: string;
  nextThreshold: number;
  progressPercent: number;
} {
  if (points >= 450) {
    return {
      label: 'قدوة غراس',
      nextThreshold: 550,
      progressPercent: Math.min(100, Math.round(((points - 450) / 100) * 100)),
    };
  }
  if (points >= 350) {
    return {
      label: 'فارس القيم',
      nextThreshold: 450,
      progressPercent: Math.round(((points - 350) / 100) * 100),
    };
  }
  if (points >= 250) {
    return {
      label: 'غارس مبادر',
      nextThreshold: 350,
      progressPercent: Math.round(((points - 250) / 100) * 100),
    };
  }
  return {
    label: 'بذرة واعدة',
    nextThreshold: 250,
    progressPercent: Math.min(100, Math.round((points / 250) * 100)),
  };
}

export const GhirasProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => loadInitialState(), []);

  const [session, setSession] = useState<AuthSession | null>(null);
  const [activeStudentId, setActiveStudentId] = useState<string>(initial.students[0]?.id ?? 'st-1');
  const [activeSupervisorGroupId, setActiveSupervisorGroupId] = useState<GroupId>('majd1');

  const [students, setStudents] = useState<Student[]>(initial.students);
  const [notes, setNotes] = useState<PedagogicalNote[]>(initial.notes);
  const [pointLogs, setPointLogs] = useState<PointLog[]>(initial.pointLogs);
  const [messages, setMessages] = useState<ParentMessage[]>(initial.messages);

  const [semesterWeeks, setSemesterWeeksState] = useState<number>(initial.semesterWeeks);
  const [activeWeek, setActiveWeekState] = useState<number>(initial.activeWeek);
  const [curriculumGoals, setCurriculumGoals] = useState<CurriculumGoal[]>(initial.curriculumGoals);
  const [curriculumPlans, setCurriculumPlans] = useState<Record<GroupId, GroupCurriculumPlan>>(
    initial.curriculumPlans
  );
  const [timeSlots, setTimeSlots] = useState<TimeSlotDef[]>(initial.timeSlots);
  const [scheduleGrid, setScheduleGrid] = useState<ScheduleGridMap>(initial.scheduleGrid);
  const [competitions, setCompetitions] = useState<CommitteeCompetition[]>(initial.competitions);
  const [pointsRules, setPointsRules] = useState<PointsProgramRules>(initial.pointsRules);
  const [pointCriteria, setPointCriteria] = useState<PointCriterion[]>(initial.pointCriteria);

  const [invoices, setInvoices] = useState<SupervisorInvoice[]>(initial.invoices);
  const [financeTransactions, setFinanceTransactions] = useState<FinanceTransaction[]>(
    initial.financeTransactions
  );
  const [purchaseRequests, setPurchaseRequests] = useState<PurchaseRequest[]>(
    initial.purchaseRequests
  );
  const [designRequests, setDesignRequests] = useState<DesignRequest[]>(initial.designRequests);
  const [supervisorAttendance, setSupervisorAttendanceState] = useState<SupervisorAttendanceMap>(
    initial.supervisorAttendance
  );
  const [weeklyAttendance, setWeeklyAttendanceState] = useState<WeeklyAttendanceMap>(
    initial.weeklyAttendance
  );
  const [programEvaluations, setProgramEvaluations] = useState<ProgramEvaluation[]>(
    initial.programEvaluations
  );
  const [parentContactedLog, setParentContactedLog] = useState<
    Record<string, ParentContactRecord>
  >(initial.parentContactedLog);
  const [weeklyPartnershipCards, setWeeklyPartnershipCards] = useState<
    Record<string, WeeklyPartnershipCard>
  >(initial.weeklyPartnershipCards);
  const [showSupervisorContactByGroup, setShowSupervisorContactByGroupState] = useState<
    Record<GroupId, boolean>
  >(initial.showSupervisorContactByGroup);
  const [completedToolkitByGroup, setCompletedToolkitByGroup] = useState<Record<string, boolean>>(
    initial.completedToolkitByGroup
  );
  const [groupPrograms, setGroupPrograms] = useState<GroupProgram[]>(initial.groupPrograms);
  const [programSubmissions, setProgramSubmissions] = useState<
    Record<string, StudentProgramSubmission>
  >(initial.programSubmissions);
  const [approvedSchedules, setApprovedSchedules] = useState<Record<string, boolean>>(
    initial.approvedSchedules
  );
  const [designerPhone, setDesignerPhoneState] = useState<string>(initial.designerPhone);
  const [tripPlans, setTripPlans] = useState<GroupTripPlan[]>(initial.tripPlans);
  const [tripCostTemplates, setTripCostTemplates] = useState<TripCostTemplate[]>(
    initial.tripCostTemplates
  );

  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  useEffect(() => {
    try {
      const compactInvoices = invoices.map((inv) =>
        inv.imageDataUrl && inv.imageDataUrl.length > 250000
          ? { ...inv, imageDataUrl: undefined }
          : inv
      );
      const payload: PersistedState = {
        students,
        notes,
        pointLogs,
        messages,
        semesterWeeks,
        activeWeek,
        curriculumGoals,
        curriculumPlans,
        timeSlots,
        scheduleGrid,
        competitions,
        pointsRules,
        pointCriteria,
        invoices: compactInvoices,
        financeTransactions,
        purchaseRequests,
        designRequests,
        supervisorAttendance,
        weeklyAttendance,
        programEvaluations,
        parentContactedLog,
        weeklyPartnershipCards,
        showSupervisorContactByGroup,
        completedToolkitByGroup,
        groupPrograms,
        programSubmissions,
        approvedSchedules,
        designerPhone,
        tripPlans,
        tripCostTemplates,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    students,
    notes,
    pointLogs,
    messages,
    semesterWeeks,
    activeWeek,
    curriculumGoals,
    curriculumPlans,
    timeSlots,
    scheduleGrid,
    competitions,
    pointsRules,
    pointCriteria,
    invoices,
    financeTransactions,
    purchaseRequests,
    designRequests,
    supervisorAttendance,
    weeklyAttendance,
    programEvaluations,
    parentContactedLog,
    weeklyPartnershipCards,
    showSupervisorContactByGroup,
    completedToolkitByGroup,
    groupPrograms,
    programSubmissions,
    approvedSchedules,
    designerPhone,
    tripPlans,
    tripCostTemplates,
  ]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const notify = (message: string, tone: 'emerald' | 'amber' = 'emerald') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const loginSession = (next: AuthSession) => {
    setSession(next);
    if (next.studentId) {
      setActiveStudentId(next.studentId);
    }
    if (next.groupId) {
      setActiveSupervisorGroupId(next.groupId);
    }
    notify(`مرحباً بك، ${next.displayName}.`);
  };

  const logoutToGateway = () => {
    setSession(null);
  };

  const setSemesterWeeks = (weeks: number) => {
    const clamped = Math.max(4, Math.min(20, weeks));
    setSemesterWeeksState(clamped);
    if (activeWeek > clamped) {
      setActiveWeekState(clamped);
    }
    notify(`تم تحديث عدد أسابيع الفصل الدراسي إلى ${clamped} أسبوعاً.`);
  };

  const setActiveWeek = (week: number) => {
    setActiveWeekState(Math.max(1, Math.min(semesterWeeks, week)));
  };

  /* === Official Curriculum Goals & Per-Group Distribution === */
  const addCurriculumGoal = (payload: Omit<CurriculumGoal, 'id'>) => {
    const item: CurriculumGoal = {
      ...payload,
      id: `goal-${payload.customGroupId ?? payload.familyId}-${Date.now()}`,
    };
    setCurriculumGoals((prev) => [...prev, item]);
    notify(
      payload.customGroupId
        ? `تمت إضافة هدف إضافي "${payload.title}" لمجموعة ${GROUP_MAP[payload.customGroupId].name}.`
        : `تمت إضافة الهدف "${payload.title}" إلى الحقيبة التربوية الرسمية.`
    );
  };

  const deleteCurriculumGoal = (id: string) => {
    setCurriculumGoals((prev) => prev.filter((g) => g.id !== id));
    notify('تم حذف الهدف من الحقيبة التربوية.', 'amber');
  };

  const updateGoalAssignment = (
    groupId: GroupId,
    goalId: string,
    patch: Partial<GoalAssignment>
  ) => {
    setCurriculumPlans((prev) => {
      const current = prev[groupId];
      const existing: GoalAssignment = current.assignments?.[goalId] ?? {
        programName: '',
        deliveryMethod: '',
        weekNumber: null,
        notes: '',
      };
      return {
        ...prev,
        [groupId]: {
          ...current,
          status: current.status === 'approved' ? 'draft' : current.status,
          assignments: {
            ...current.assignments,
            [goalId]: {
              ...existing,
              ...patch,
            },
          },
        },
      };
    });
  };

  const submitGroupPlanForApproval = (groupId: GroupId, submittedBy: string) => {
    setCurriculumPlans((prev) => ({
      ...prev,
      [groupId]: {
        ...prev[groupId],
        status: 'pending',
        submittedBy,
        adminComment: undefined,
      },
    }));
    notify(`تم رفع خطة توزيع الحقيبة التربوية لمجموعة ${GROUP_MAP[groupId].name} لاعتماد الإدارة.`);
  };

  const reviewGroupPlan = (groupId: GroupId, decision: PlanApprovalStatus, comment?: string) => {
    setCurriculumPlans((prev) => ({
      ...prev,
      [groupId]: {
        ...prev[groupId],
        status: decision,
        adminComment: comment?.trim() || undefined,
      },
    }));
    notify(
      decision === 'approved'
        ? `تم اعتماد الخطة التربوية لمجموعة ${GROUP_MAP[groupId].name} بنجاح.`
        : `تمت إعادة الخطة التربوية لمجموعة ${GROUP_MAP[groupId].name} للمراجعة.`,
      decision === 'approved' ? 'emerald' : 'amber'
    );
  };

  const getGroupFamilyGoals = (groupId: GroupId): CurriculumGoal[] => {
    const familyId = GROUP_TO_FAMILY[groupId];
    return curriculumGoals.filter(
      (g) => (g.familyId === familyId && !g.customGroupId) || g.customGroupId === groupId
    );
  };

  const getAgreedWeekGoals = (groupId: GroupId, weekNumber: number): ResolvedWeekGoal[] => {
    const plan = curriculumPlans[groupId];
    if (!plan?.assignments) return [];
    const familyGoals = getGroupFamilyGoals(groupId);
    const matched: ResolvedWeekGoal[] = [];

    for (const goal of familyGoals) {
      const assign = plan.assignments[goal.id];
      if (assign && assign.weekNumber === weekNumber) {
        const methodText = assign.deliveryMethod
          ? ` · طريقة التقديم: ${assign.deliveryMethod}`
          : '';
        matched.push({
          id: goal.id,
          title: goal.title,
          programName: assign.programName?.trim() || undefined,
          domain: goal.domain,
          standard: goal.standard,
          description: `المجال ${goal.domain} · ${goal.standard}${methodText}`,
          deliveryMethod: assign.deliveryMethod,
          notes: assign.notes,
          indicators: goal.indicators,
        });
      }
    }
    return matched;
  };

  const getAgreedWeekValue = (groupId: GroupId, weekNumber: number): ResolvedWeekGoal | null => {
    const goals = getAgreedWeekGoals(groupId, weekNumber);
    return goals[0] ?? null;
  };

  /* === Daily Schedule Time Slots, Conflict Checks & Grid === */
  const updateTimeSlot = (slotId: string, patch: Partial<TimeSlotDef>) => {
    setTimeSlots((prev) => prev.map((s) => (s.id === slotId ? { ...s, ...patch } : s)));
  };

  const addTimeSlot = (slot: Omit<TimeSlotDef, 'id'>) => {
    setTimeSlots((prev) => [...prev, { ...slot, id: `slot-${Date.now()}` }]);
    notify('تمت إضافة فترة زمنية جديدة للجدول الأسبوعي.');
  };

  const removeTimeSlot = (slotId: string) => {
    setTimeSlots((prev) => prev.filter((s) => s.id !== slotId));
    notify('تم حذف الفترة الزمنية من الجدول.', 'amber');
  };

  const applySchedulePreset = (preset: 'default_2_to_7' | 'attached_image') => {
    setTimeSlots(preset === 'default_2_to_7' ? DEFAULT_TIME_SLOTS : ATTACHED_IMAGE_TIME_SLOTS);
    notify(
      preset === 'default_2_to_7'
        ? 'تم تطبيق توقيت ٢:٠٠ – ٧:٠٠ (العصر والغداء ٢:٤٠، المغرب ٥:١٠).'
        : 'تم تطبيق توقيت الجدول المرفق (١:٤٥ – ٧:٠٠ مع الاستقبال وختام ماذا تعلمنا).'
    );
  };

  const getFieldOccupant = (
    weekNumber: number,
    slotId: string,
    fieldId: ScheduleFieldId,
    excludeGroupId?: GroupId
  ): GroupId | null => {
    for (const g of GROUPS) {
      if (g.id === excludeGroupId) continue;
      const cell = scheduleGrid[`${weekNumber}:${g.id}:${slotId}`];
      if (cell && (cell.type === 'sports' || cell.type === 'sports_comp') && cell.fieldId === fieldId) {
        return g.id;
      }
    }
    return null;
  };

  const getQimiConflict = (
    weekNumber: number,
    slotId: string,
    groupId: GroupId
  ): GroupId | null => {
    if (!QABAS_MAJD_GROUP_IDS.includes(groupId)) return null;
    for (const otherId of QABAS_MAJD_GROUP_IDS) {
      if (otherId === groupId) continue;
      const cell = scheduleGrid[`${weekNumber}:${otherId}:${slotId}`];
      if (cell && cell.type === 'qimi') {
        return otherId;
      }
    }
    return null;
  };

  const getCompetitionsInSlot = (
    weekNumber: number,
    slotId: string,
    excludeGroupId?: GroupId
  ): GroupId[] => {
    const holders: GroupId[] = [];
    for (const g of GROUPS) {
      if (g.id === excludeGroupId) continue;
      const cell = scheduleGrid[`${weekNumber}:${g.id}:${slotId}`];
      if (cell && (cell.type === 'cultural_comp' || cell.type === 'sports_comp')) {
        holders.push(g.id);
      }
    }
    return holders;
  };

  const setScheduleCell = (
    weekNumber: number,
    groupId: GroupId,
    slotId: string,
    entry: ScheduleCellEntry | null
  ): boolean => {
    const key = `${weekNumber}:${groupId}:${slotId}`;

    if (entry) {
      // Guard 1: Sports / Sports Comp must pick an unoccupied field (ملعب 1 أو ملعب 2)
      if (entry.type === 'sports' || entry.type === 'sports_comp') {
        if (!entry.fieldId) {
          notify('يرجى تحديد ملعب ١ أو ملعب ٢ للبرنامج الرياضي.', 'amber');
          return false;
        }
        const occupant = getFieldOccupant(weekNumber, slotId, entry.fieldId, groupId);
        if (occupant) {
          const fieldLabel = entry.fieldId === 'field1' ? 'ملعب ١' : 'ملعب ٢';
          notify(
            `تعذّر الحجز: ${fieldLabel} محجوز في هذا الوقت لمجموعة ${GROUP_MAP[occupant].name}.`,
            'amber'
          );
          return false;
        }
      }

      // Guard 2: Only ONE group from Qabas 1/2 & Majd 1/2 can hold Qimi at the same slot
      if (entry.type === 'qimi') {
        const qimiHolder = getQimiConflict(weekNumber, slotId, groupId);
        if (qimiHolder) {
          notify(
            `لا يمكن تزامن البرنامج القيمي بين قبس ومجد في نفس الوقت؛ الفترة محجوزة لمجموعة ${GROUP_MAP[qimiHolder].name}.`,
            'amber'
          );
          return false;
        }
      }

      // Guard 3: Max 5 groups simultaneously in competitions
      if (entry.type === 'cultural_comp' || entry.type === 'sports_comp') {
        const compHolders = getCompetitionsInSlot(weekNumber, slotId, groupId);
        if (compHolders.length >= MAX_COMPETITIONS_PER_SLOT) {
          notify(
            `اكتمل الحد الأقصى للمسابقات في هذا الوقت (${MAX_COMPETITIONS_PER_SLOT} مجموعات كحد أقصى).`,
            'amber'
          );
          return false;
        }
      }
    }

    setScheduleGrid((prev) => {
      const next = { ...prev };
      if (!entry) {
        delete next[key];
      } else {
        next[key] = entry;
      }
      return next;
    });

    if (entry) {
      const fieldSuffix = entry.fieldId
        ? ` (${entry.fieldId === 'field1' ? 'ملعب ١' : 'ملعب ٢'})`
        : '';
      notify(
        `تم حفظ "${entry.title}"${fieldSuffix} في جدول ${GROUP_MAP[groupId].name} (الأسبوع ${weekNumber}).`
      );
    } else {
      notify('تم تفريغ الفترة الزمنية بنجاح.', 'amber');
    }
    return true;
  };

  /* === Committee Competitions & Points Rules === */
  const addCompetition = (payload: Omit<CommitteeCompetition, 'id'>) => {
    const comp: CommitteeCompetition = {
      ...payload,
      id: `comp-${Date.now()}`,
    };
    setCompetitions((prev) => [comp, ...prev]);
    notify(
      `تم اعتماد مسابقة "${payload.title}" وظهرت تلقائياً في خيارات جداول المجموعات.`,
      'amber'
    );
  };

  const deleteCompetition = (id: string) => {
    setCompetitions((prev) => prev.filter((c) => c.id !== id));
    notify('تم حذف المسابقة من قائمة اللجنة.', 'amber');
  };

  const getReadyCompetitionsForGroupWeek = (
    groupId: GroupId,
    weekNumber: number,
    type: CompetitionType
  ): CommitteeCompetition[] => {
    const groupStage: StageId = GROUP_MAP[groupId].stage;
    const exactWeek = competitions.filter(
      (c) =>
        c.type === type &&
        c.weekNumber === weekNumber &&
        (c.targetStage === 'all' || c.targetStage === groupStage)
    );
    if (exactWeek.length > 0) return exactWeek;
    return competitions.filter(
      (c) => c.type === type && (c.targetStage === 'all' || c.targetStage === groupStage)
    );
  };

  const updatePointsRules = (patch: Partial<PointsProgramRules>) => {
    setPointsRules((prev) => ({ ...prev, ...patch }));
    notify('تم تحديث لائحة ومعايير برنامج النقاط بنجاح.');
  };

  const addPointCriterion = (payload: Omit<PointCriterion, 'id'>) => {
    const label = payload.label.trim();
    if (!label) return;
    const item: PointCriterion = {
      id: `pc-${Date.now()}`,
      label,
      kind: payload.kind,
      points: Math.max(1, Math.round(Math.abs(payload.points))),
    };
    setPointCriteria((prev) => [...prev, item]);
    notify(
      payload.kind === 'reward'
        ? `تمت إضافة بند تحفيزي "${label}" (+${item.points} نقطة).`
        : `تمت إضافة بند خصم "${label}" (-${item.points} نقطة).`,
      payload.kind === 'reward' ? 'emerald' : 'amber'
    );
  };

  const updatePointCriterion = (id: string, patch: Partial<Omit<PointCriterion, 'id'>>) => {
    setPointCriteria((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              ...patch,
              points:
                typeof patch.points === 'number'
                  ? Math.max(1, Math.round(Math.abs(patch.points)))
                  : c.points,
            }
          : c
      )
    );
    notify('تم تحديث معيار النقاط بنجاح.');
  };

  const deletePointCriterion = (id: string) => {
    setPointCriteria((prev) => prev.filter((c) => c.id !== id));
    notify('تم حذف المعيار من لائحة النقاط.', 'amber');
  };

  /* === Financial System Actions === */
  const setStudentFeeStatus = (studentId: string, status: FeeStatus, feeAmount?: number) => {
    let targetName = '';
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        targetName = s.name.split(' ')[0];
        return {
          ...s,
          feeStatus: status,
          feeAmount: typeof feeAmount === 'number' && feeAmount >= 0 ? feeAmount : s.feeAmount,
          feePaidDate: status === 'paid' ? 'اليوم · مسدد ومعتمد' : undefined,
        };
      })
    );
    notify(
      status === 'paid'
        ? `تم توثيق تسديد رسوم الطالب ${targetName} وظهرت علامة السداد فوراً لدى ولي الأمر.`
        : `تم تحديث حالة رسوم الطالب ${targetName} إلى غير مسدد.`,
      status === 'paid' ? 'emerald' : 'amber'
    );
  };

  const submitSupervisorInvoice = (
    payload: Omit<SupervisorInvoice, 'id' | 'status' | 'createdAt'>
  ) => {
    const newInv: SupervisorInvoice = {
      ...payload,
      id: `inv-${Date.now()}`,
      status: 'pending',
      createdAt: 'الآن',
    };
    setInvoices((prev) => [newInv, ...prev]);
    notify(
      `تم إرسال فاتورة "${payload.vendor}" (${payload.amount} ر.س) إلى المسؤول المالي للمراجعة.`
    );
  };

  const reviewSupervisorInvoice = (
    invoiceId: string,
    decision: InvoiceStatus,
    reviewNote?: string
  ) => {
    const reviewer = session?.displayName || 'المسؤول المالي';
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? {
              ...inv,
              status: decision,
              reviewedBy: reviewer,
              reviewNote: reviewNote?.trim() || undefined,
            }
          : inv
      )
    );
    notify(
      decision === 'approved'
        ? 'تم اعتماد الفاتورة وإدراجها تلقائياً ضمن مصروفات المشروع.'
        : 'تم رفض الفاتورة وتحديث حالتها لدى مشرف المجموعة.',
      decision === 'approved' ? 'emerald' : 'amber'
    );
  };

  const addFinanceTransaction = (payload: Omit<FinanceTransaction, 'id'>) => {
    const tx: FinanceTransaction = {
      ...payload,
      id: `ft-${Date.now()}`,
    };
    setFinanceTransactions((prev) => [tx, ...prev]);
    notify(
      payload.kind === 'income'
        ? `تم تسجيل إيراد جديد (${payload.amount} ر.س) في السجل المالي.`
        : `تم تسجيل مصروف جديد (${payload.amount} ر.س) في السجل المالي.`,
      payload.kind === 'income' ? 'emerald' : 'amber'
    );
  };

  /* === Support Services Actions & Supervisor Attendance === */
  const addPurchaseRequest = (
    payload: Omit<PurchaseRequest, 'id' | 'status' | 'createdAt'>
  ) => {
    const req: PurchaseRequest = {
      ...payload,
      id: `pr-${Date.now()}`,
      status: 'pending',
      createdAt: 'الآن',
    };
    setPurchaseRequests((prev) => [req, ...prev]);
    notify(`تم رفع طلب المشتريات "${payload.itemTitle}" إلى إدارة الخدمات المساندة.`);
  };

  const updatePurchaseStatus = (
    id: string,
    status: PurchaseStatus,
    actualCost?: number,
    logToFinance?: boolean
  ) => {
    const target = purchaseRequests.find((r) => r.id === id);
    if (!target) return;

    const finalCost =
      typeof actualCost === 'number' && actualCost > 0
        ? actualCost
        : target.actualCost ?? target.estimatedCost;

    const shouldRecordFinance = Boolean(logToFinance && !target.loggedToFinance && finalCost > 0);

    setPurchaseRequests((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status,
              actualCost: finalCost,
              loggedToFinance: r.loggedToFinance || shouldRecordFinance,
            }
          : r
      )
    );

    if (shouldRecordFinance) {
      addFinanceTransaction({
        kind: 'expense',
        title: `مشتريات ${GROUP_MAP[target.groupId].name}: ${target.itemTitle}`,
        category: 'مشتريات الخدمات المساندة',
        amount: finalCost,
        date: new Date().toISOString().slice(0, 10),
        groupId: target.groupId,
        source: 'support_purchase',
        recordedBy: session?.displayName || 'إدارة الخدمات المساندة',
      });
    } else {
      const label =
        status === 'purchasing'
          ? 'جاري الشراء'
          : status === 'delivered'
          ? 'تم التسليم للمجموعة'
          : status === 'rejected'
          ? 'مرفوض'
          : 'قيد المراجعة';
      notify(`تم تحديث حالة طلب المشتريات إلى "${label}".`);
    }
  };

  const addDesignRequest = (payload: Omit<DesignRequest, 'id' | 'status' | 'createdAt'>) => {
    const req: DesignRequest = {
      ...payload,
      id: `dr-${Date.now()}`,
      status: 'pending',
      createdAt: 'الآن',
    };
    setDesignRequests((prev) => [req, ...prev]);
    notify(`تم إرسال طلب التصميم "${payload.title}" إلى إدارة الخدمات المساندة.`);
  };

  const updateDesignStatus = (id: string, status: DesignStatus) => {
    setDesignRequests((prev) => prev.map((d) => (d.id === id ? { ...d, status } : d)));
    const label =
      status === 'in_design' ? 'تحت التصميم' : status === 'completed' ? 'مكتمل وجاهز' : 'جديد';
    notify(`تم تحديث حالة طلب التصميم إلى "${label}".`);
  };

  const setSupervisorAttendance = (
    weekNumber: number,
    supervisorId: string,
    status: AttendanceStatus
  ) => {
    const key = `${weekNumber}:${supervisorId}`;
    setSupervisorAttendanceState((prev) => ({
      ...prev,
      [key]: status,
    }));
    const statusAr = status === 'present' ? 'حاضر' : status === 'late' ? 'متأخر' : 'غائب';
    notify(`تم تسجيل تحضير المشرف (${statusAr}) للأسبوع ${weekNumber}.`);
  };

  const getSupervisorAttendance = (weekNumber: number, supervisorId: string): AttendanceStatus => {
    return supervisorAttendance[`${weekNumber}:${supervisorId}`] ?? 'present';
  };

  /* === Core Student / Parent / Supervisor / Admin Actions === */
  const getStudentWeekAttendance = (
    weekNumber: number,
    studentId: string
  ): AttendanceStatus | undefined => {
    return weeklyAttendance[`${weekNumber}:${studentId}`];
  };

  const getStudentEffectiveAttendance = (student: Student): number => {
    const marked = weeklyAttendance[`${activeWeek}:${student.id}`];
    if (!marked) {
      return Math.max(
        0,
        Math.min(
          100,
          Math.round(
            (student.recordedSessionsAttended / Math.max(1, student.recordedSessionsTotal)) * 100
          )
        )
      );
    }
    const extraPresent = marked === 'present' ? 1 : marked === 'late' ? 0.5 : 0;
    const total = student.recordedSessionsTotal + 1;
    const attended = student.recordedSessionsAttended + extraPresent;
    return Math.max(0, Math.min(100, Math.round((attended / Math.max(1, total)) * 100)));
  };

  const toggleTaskCompletion = (studentId: string, taskId: string) => {
    let feedbackMsg = '';
    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== studentId) return student;
        const targetTask = student.weeklyTasks.find((t) => t.id === taskId);
        if (!targetTask) return student;
        const nextDone = !targetTask.completed;
        const delta = nextDone ? targetTask.points : -targetTask.points;
        feedbackMsg = nextDone
          ? `أحسنت! تم إنجاز المهمة وإضافة +${targetTask.points} نقطة لرصيدك.`
          : 'تم التراجع عن إنجاز المهمة وتحديث الرصيد.';
        return {
          ...student,
          points: Math.max(0, student.points + delta),
          weeklyTasks: student.weeklyTasks.map((t) =>
            t.id === taskId ? { ...t, completed: nextDone } : t
          ),
        };
      })
    );
    if (feedbackMsg) {
      notify(feedbackMsg, feedbackMsg.includes('أحسنت') ? 'emerald' : 'amber');
    }
  };

  const addWeeklyTask = (
    target: { groupId: GroupId; studentId?: string },
    payload: { title: string; description: string; valueCategory?: ValueCategory; points: number }
  ) => {
    const trimmedTitle = payload.title.trim();
    if (!trimmedTitle) return;
    const stamp = Date.now();
    setStudents((prev) =>
      prev.map((s) => {
        const isMatch = target.studentId ? s.id === target.studentId : s.groupId === target.groupId;
        if (!isMatch) return s;
        return {
          ...s,
          weeklyTasks: [
            ...s.weeklyTasks,
            {
              id: `wt-${stamp}-${s.id}`,
              title: trimmedTitle,
              description: payload.description.trim() || 'مهمة أسبوعية مضافة من مشرف المجموعة.',
              valueCategory: payload.valueCategory ?? 'مبادرة',
              points: Math.max(5, payload.points || 20),
              completed: false,
            },
          ],
        };
      })
    );
    notify(
      target.studentId
        ? `تمت إضافة المهمة الأسبوعية "${trimmedTitle}" للطالب بنجاح.`
        : `تمت إضافة المهمة الأسبوعية "${trimmedTitle}" لجميع طلاب مجموعة ${GROUP_MAP[target.groupId].name}.`
    );
  };

  const deleteWeeklyTask = (studentId: string, taskId: string) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? { ...s, weeklyTasks: s.weeklyTasks.filter((t) => t.id !== taskId) }
          : s
      )
    );
    notify('تم حذف المهمة الأسبوعية.', 'amber');
  };

  const stepMemorization = (studentId: string, itemId: string) => {
    let feedback = '';
    const bonusAmt = pointsRules.memorizationComplete;
    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== studentId) return student;
        const target = student.memorization.find((m) => m.id === itemId);
        if (!target) return student;
        const nextProgress = target.progress >= 100 ? 25 : Math.min(100, target.progress + 25);
        const earnedBonus = target.progress < 100 && nextProgress === 100 ? bonusAmt : 0;
        feedback =
          earnedBonus > 0
            ? `ما شاء الله! أتممت حفظ "${target.title}" ونلت +${bonusAmt} نقطة إتقان.`
            : `تم تحديث تقدم المراجعة إلى ${nextProgress}٪.`;
        return {
          ...student,
          points: student.points + earnedBonus,
          memorization: student.memorization.map((m) =>
            m.id === itemId ? { ...m, progress: nextProgress } : m
          ),
        };
      })
    );
    if (feedback) notify(feedback, 'emerald');
  };

  const getAttendanceStatusPoints = (status?: AttendanceStatus | null): number => {
    if (status === 'present') return 15;
    if (status === 'late') return 10;
    if (status === 'absent') return -5;
    return 0;
  };

  const setStudentWeekAttendance = (
    weekNumber: number,
    studentId: string,
    status: AttendanceStatus | null,
    options?: { silent?: boolean }
  ) => {
    const key = `${weekNumber}:${studentId}`;
    const target = students.find((s) => s.id === studentId);
    const studentName = target ? target.name.split(' ')[0] : '';
    const prevStatus = weeklyAttendance[key] ?? null;

    const prevPoints = getAttendanceStatusPoints(prevStatus);
    const nextPoints = getAttendanceStatusPoints(status);
    const delta = nextPoints - prevPoints;

    setWeeklyAttendanceState((prev) => {
      const next = { ...prev };
      if (!status) {
        delete next[key];
      } else {
        next[key] = status;
      }
      return next;
    });

    if (delta !== 0 || weekNumber === activeWeek) {
      setStudents((prev) =>
        prev.map((s) => {
          if (s.id !== studentId) return s;
          return {
            ...s,
            points: Math.max(0, s.points + delta),
            ...(weekNumber === activeWeek ? { todayAttendance: status ?? undefined } : {}),
          };
        })
      );
    }

    if (delta !== 0 && target) {
      const reasonLabel = !status
        ? `تراجع عن تحضير الأسبوع ${weekNumber}`
        : status === 'present'
        ? `حضور الأسبوع ${weekNumber}`
        : status === 'late'
        ? `تأخر الأسبوع ${weekNumber}`
        : `غياب الأسبوع ${weekNumber}`;

      const logEntry: PointLog = {
        id: `pl-att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        studentId,
        groupId: target.groupId,
        amount: delta,
        reason: reasonLabel,
        awardedBy: session?.displayName || 'نظام التحضير التلقائي',
        note: `تحديث تلقائي للنقاط عند التحضير (${delta > 0 ? `+${delta}` : delta} نقطة)`,
        timestamp: 'الآن',
      };
      setPointLogs((prev) => [logEntry, ...prev]);
    }

    if (options?.silent) return;

    const deltaLabel =
      delta > 0 ? ` (+${delta} نقطة تلقائياً)` : delta < 0 ? ` (${delta} نقطة تلقائياً)` : '';

    if (!status) {
      notify(`تم مسح تحضير ${studentName} للأسبوع ${weekNumber}${deltaLabel}.`, 'amber');
      return;
    }

    const statusAr = status === 'present' ? 'حاضر' : status === 'late' ? 'متأخر' : 'غائب';

    if (target) {
      const alertAfter = evaluateStudentAttendanceAlerts(target, status);
      if (status === 'absent' && alertAfter.hasConsecutiveAbsenceAlert) {
        notify(
          `تنبيه غياب متتالي: تغيّب ${studentName} (${alertAfter.consecutiveAbsences} لقاءات متتالية)${deltaLabel} — ظهر التنبيه لدى المشرف والإدارة.`,
          'amber'
        );
        return;
      }
      if (status === 'late' && alertAfter.hasRepeatedLateAlert) {
        notify(
          `تنبيه تأخر للإدارة: تكرر تأخر ${studentName} (${alertAfter.totalLates} مرات)${deltaLabel}.`,
          'amber'
        );
        return;
      }
    }

    notify(
      `تم تسجيل ${studentName} (${statusAr}) للأسبوع ${weekNumber}${deltaLabel}.`,
      status === 'absent' ? 'amber' : 'emerald'
    );
  };

  const setAttendance = (studentId: string, status: AttendanceStatus) => {
    setStudentWeekAttendance(activeWeek, studentId, status);
  };

  const updateStudentSocialProfile = (
    studentId: string,
    patch: Partial<StudentSocialProfile>
  ) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              socialProfile: {
                ...s.socialProfile,
                ...patch,
              },
            }
          : s
      )
    );
    notify('تم تحديث بيانات الحالة الاجتماعية للطالب وحفظها بسرية.');
  };

  const updateStudentPin = (studentId: string, newPin: string): boolean => {
    const cleaned = newPin.trim();
    if (!/^\d{4,6}$/.test(cleaned)) {
      notify('الرقم السري يجب أن يتكون من ٤ إلى ٦ أرقام فقط.', 'amber');
      return false;
    }
    const conflict = students.find((s) => s.id !== studentId && s.pinCode === cleaned);
    if (conflict) {
      notify('هذا الرقم السري مستخدم لطالب آخر، يرجى اختيار رقم مختلف.', 'amber');
      return false;
    }
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, pinCode: cleaned } : s))
    );
    notify(`تم تحديث الرقم السري للطالب بنجاح (${cleaned}).`);
    return true;
  };

  const updateStudentPhoto = (studentId: string, photoDataUrl?: string) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, photoDataUrl } : s))
    );
    notify(photoDataUrl ? 'تم حفظ صورة الطالب بنجاح.' : 'تمت إزالة صورة الطالب.', photoDataUrl ? 'emerald' : 'amber');
  };

  const saveProgramEvaluation = (payload: {
    weekNumber: number;
    groupId: GroupId;
    slotId: string;
    programTitle: string;
    programType: ProgramSlotType;
    evaluatorRole: EvaluatorRole;
    prepQualityRating: number;
    executionRating: number;
    notes: string;
  }) => {
    const evaluatorName = session?.displayName || 'مقيّم البرنامج';
    setProgramEvaluations((prev) => {
      const existingIdx = prev.findIndex(
        (ev) =>
          ev.weekNumber === payload.weekNumber &&
          ev.groupId === payload.groupId &&
          ev.slotId === payload.slotId &&
          ev.evaluatorRole === payload.evaluatorRole
      );
      const record: ProgramEvaluation = {
        id: existingIdx >= 0 ? prev[existingIdx].id : `eval-${Date.now()}`,
        weekNumber: payload.weekNumber,
        groupId: payload.groupId,
        slotId: payload.slotId,
        programTitle: payload.programTitle,
        programType: payload.programType,
        evaluatorName,
        evaluatorRole: payload.evaluatorRole,
        prepQualityRating: Math.max(1, Math.min(5, payload.prepQualityRating)),
        executionRating: Math.max(1, Math.min(5, payload.executionRating)),
        notes: payload.notes.trim(),
        createdAt: 'الآن',
      };
      if (existingIdx >= 0) {
        const clone = [...prev];
        clone[existingIdx] = record;
        return clone;
      }
      return [record, ...prev];
    });
    notify(`تم حفظ تقييم برنامج "${payload.programTitle}" بنجاح.`);
  };

  const markParentContacted = (studentId: string, weekNumber = activeWeek) => {
    const key = `${weekNumber}:${studentId}`;
    const actor = session?.displayName || 'الإدارة';
    setParentContactedLog((prev) => ({
      ...prev,
      [key]: {
        studentId,
        weekNumber,
        contactedBy: actor,
        contactedAt: 'الآن',
      },
    }));
    notify('تم توثيق التواصل مع ولي الأمر وظهرت علامة «تم التواصل ✓» لدى المشرف والإدارة.');
  };

  const toggleParentContacted = (studentId: string, weekNumber = activeWeek) => {
    const key = `${weekNumber}:${studentId}`;
    if (parentContactedLog[key]) {
      setParentContactedLog((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
      notify('تم إلغاء علامة «تم التواصل».', 'amber');
    } else {
      markParentContacted(studentId, weekNumber);
    }
  };

  const getParentContactRecord = (
    studentId: string,
    weekNumber = activeWeek
  ): ParentContactRecord | null => {
    return parentContactedLog[`${weekNumber}:${studentId}`] ?? null;
  };

  const getPartnershipCard = (weekNumber: number, groupId: GroupId): WeeklyPartnershipCard => {
    const key = `${weekNumber}:${groupId}`;
    if (weeklyPartnershipCards[key]) {
      return weeklyPartnershipCards[key];
    }
    const g = GROUP_MAP[groupId];
    return {
      weekNumber,
      groupId,
      valueTitle: g.weeklyValueTitle,
      summary: g.weeklySummary,
      homeQuestion: g.homeQuestion,
      homeActivity: g.homeActivity,
      approved: false,
    };
  };

  const savePartnershipCard = (
    weekNumber: number,
    groupId: GroupId,
    patch: Partial<Omit<WeeklyPartnershipCard, 'weekNumber' | 'groupId'>>
  ) => {
    const key = `${weekNumber}:${groupId}`;
    const base = getPartnershipCard(weekNumber, groupId);
    const nextApproved = typeof patch.approved === 'boolean' ? patch.approved : base.approved;
    const updated: WeeklyPartnershipCard = {
      ...base,
      ...patch,
      approved: nextApproved,
      approvedBy: nextApproved
        ? patch.approvedBy || session?.displayName || GROUP_MAP[groupId].supervisors[0]?.name
        : undefined,
      approvedAt: nextApproved ? 'الآن' : undefined,
    };
    setWeeklyPartnershipCards((prev) => ({
      ...prev,
      [key]: updated,
    }));
    if (patch.approved === true) {
      notify(
        `تم اعتماد بطاقة الشراكة الأسبوعية لمجموعة ${GROUP_MAP[groupId].name} (الأسبوع ${weekNumber}) وظهرت الآن في بوابة أولياء الأمور.`
      );
    } else if (patch.approved === false) {
      notify('تم إخفاء بطاقة الشراكة الأسبوعية عن أولياء الأمور حتى إعادة الاعتماد.', 'amber');
    } else {
      notify('تم حفظ مسودة بطاقة الشراكة الأسبوعية.');
    }
  };

  const setGroupSupervisorContactVisibility = (groupId: GroupId, visible: boolean) => {
    setShowSupervisorContactByGroupState((prev) => ({
      ...prev,
      [groupId]: visible,
    }));
    notify(
      visible
        ? `تم إظهار خانة مشرف مجموعة ${GROUP_MAP[groupId].name} والرسائل لأولياء الأمور.`
        : `تم إخفاء خانة مشرف مجموعة ${GROUP_MAP[groupId].name} والرسائل عن أولياء الأمور.`,
      visible ? 'emerald' : 'amber'
    );
  };

  const setAllGroupsSupervisorContactVisibility = (visible: boolean) => {
    const next: Record<GroupId, boolean> = {
      qabas1: visible,
      qabas2: visible,
      majd1: visible,
      majd2: visible,
      basel1: visible,
      basel2: visible,
      sumuw: visible,
      tamayuz: visible,
    };
    setShowSupervisorContactByGroupState(next);
    notify(
      visible
        ? 'تم إظهار خانة المشرف والرسائل في بوابة ولي الأمر لجميع المجموعات.'
        : 'تم إخفاء خانة المشرف والرسائل في بوابة ولي الأمر عن جميع المجموعات.',
      visible ? 'emerald' : 'amber'
    );
  };

  const toggleToolkitCompleted = (groupId: GroupId, itemId: string) => {
    const key = `${groupId}:${itemId}`;
    const willBeDone = !completedToolkitByGroup[key];
    setCompletedToolkitByGroup((prev) => ({
      ...prev,
      [key]: willBeDone,
    }));
    notify(
      willBeDone ? 'تم تأشير النشاط بعلامة «تم التنفيذ ✓».' : 'تم إلغاء علامة «تم التنفيذ».',
      willBeDone ? 'emerald' : 'amber'
    );
  };

  const addGroupProgram = (payload: Omit<GroupProgram, 'id' | 'createdAt'>) => {
    const prog: GroupProgram = {
      ...payload,
      id: `gp-${Date.now()}`,
      createdAt: 'الآن',
    };
    setGroupPrograms((prev) => [prog, ...prev]);
    notify(
      `تم نشر برنامج "${payload.title}" وظهرت خطواته مباشرة في بوابة طلاب ${GROUP_MAP[payload.groupId].name}.`
    );
  };

  const deleteGroupProgram = (programId: string) => {
    setGroupPrograms((prev) => prev.filter((p) => p.id !== programId));
    notify('تم حذف البرنامج من قائمة برامج المجموعة.', 'amber');
  };

  const submitProgramItem = (
    studentId: string,
    programId: string,
    itemId: string,
    payload: { photoProofDataUrl?: string; textResponse?: string }
  ) => {
    const key = `${studentId}:${programId}:${itemId}`;
    const alreadyDone = Boolean(programSubmissions[key]?.completed);
    const prog = groupPrograms.find((p) => p.id === programId);
    const item = prog?.items.find((i) => i.id === itemId);

    setProgramSubmissions((prev) => ({
      ...prev,
      [key]: {
        completed: true,
        photoProofDataUrl: payload.photoProofDataUrl ?? prev[key]?.photoProofDataUrl,
        textResponse: payload.textResponse?.trim() || prev[key]?.textResponse,
        submittedAt: 'الآن',
      },
    }));

    if (!alreadyDone && item && item.points > 0) {
      setStudents((prev) =>
        prev.map((s) => (s.id === studentId ? { ...s, points: s.points + item.points } : s))
      );
      notify(`أحسنت! تم توثيق إنجاز "${item.title}" وإضافة +${item.points} نقطة لرصيدك.`);
    } else {
      notify('تم تحديث التوثيق بنجاح.');
    }
  };

  const unsubmitProgramItem = (studentId: string, programId: string, itemId: string) => {
    const key = `${studentId}:${programId}:${itemId}`;
    const wasDone = Boolean(programSubmissions[key]?.completed);
    const prog = groupPrograms.find((p) => p.id === programId);
    const item = prog?.items.find((i) => i.id === itemId);

    setProgramSubmissions((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });

    if (wasDone && item && item.points > 0) {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === studentId ? { ...s, points: Math.max(0, s.points - item.points) } : s
        )
      );
    }
    notify('تم التراجع عن إنجاز الخطوة.', 'amber');
  };

  const awardPoints = ({
    studentIds,
    amount,
    reason,
    awardedBy,
    note,
    badgeId,
  }: AwardPointsPayload) => {
    if (studentIds.length === 0 || amount === 0) return;
    const nowLabel = 'الآن';
    const actor = awardedBy || session?.displayName || 'مشرف المجموعة';
    const targetStudents = students.filter((s) => studentIds.includes(s.id));
    const groupId = targetStudents[0]?.groupId ?? 'qabas1';
    const isDeduction = amount < 0;

    setStudents((prev) =>
      prev.map((s) => {
        if (!studentIds.includes(s.id)) return s;
        const nextBadges =
          !isDeduction && badgeId && !s.badges.includes(badgeId)
            ? [...s.badges, badgeId]
            : s.badges;
        return {
          ...s,
          points: Math.max(0, s.points + amount),
          badges: nextBadges,
        };
      })
    );

    const logEntry: PointLog = {
      id: `pl-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      studentId: studentIds.length === 1 ? studentIds[0] : undefined,
      groupId,
      amount,
      reason,
      awardedBy: actor,
      note:
        note?.trim() ||
        (studentIds.length > 1
          ? `${isDeduction ? 'خصم' : 'إضافة'} لعدد ${studentIds.length} طالباً داخل المجموعة (${reason})`
          : `${isDeduction ? 'خصم' : 'تميّز'} (${reason})`),
      timestamp: nowLabel,
    };

    setPointLogs((prev) => [logEntry, ...prev].slice(0, 80));

    if (studentIds.length === 1) {
      const target = targetStudents[0];
      notify(
        isDeduction
          ? `تم خصم ${Math.abs(amount)} نقطة من الطالب ${target?.name.split(' ')[0] ?? ''} (${reason}).`
          : `تم منح +${amount} نقطة للطالب ${target?.name.split(' ')[0] ?? ''} (${reason}).`,
        isDeduction ? 'amber' : 'emerald'
      );
    } else {
      notify(
        isDeduction
          ? `تم خصم ${Math.abs(amount)} نقطة من ${studentIds.length} طالباً داخل المجموعة (${reason}).`
          : `تم منح +${amount} نقطة لـ ${studentIds.length} طالباً داخل المجموعة (${reason}).`,
        isDeduction ? 'amber' : 'emerald'
      );
    }
  };

  const isScheduleApproved = (weekNumber: number, groupId: GroupId): boolean => {
    return Boolean(approvedSchedules[`${weekNumber}:${groupId}`]);
  };

  const toggleScheduleApproval = (weekNumber: number, groupId: GroupId) => {
    const key = `${weekNumber}:${groupId}`;
    const nextApproved = !approvedSchedules[key];
    setApprovedSchedules((prev) => ({
      ...prev,
      [key]: nextApproved,
    }));
    notify(
      nextApproved
        ? `تم اعتماد الجدول الأسبوعي لمجموعة ${GROUP_MAP[groupId].name} (الأسبوع ${weekNumber}) وسيظهر الآن لدى أولياء الأمور.`
        : `تم إلغاء اعتماد الجدول الأسبوعي لمجموعة ${GROUP_MAP[groupId].name} (الأسبوع ${weekNumber}).`,
      nextApproved ? 'emerald' : 'amber'
    );
  };

  const setAllSchedulesApprovalForWeek = (weekNumber: number, approved: boolean) => {
    setApprovedSchedules((prev) => {
      const next = { ...prev };
      GROUPS.forEach((g) => {
        next[`${weekNumber}:${g.id}`] = approved;
      });
      return next;
    });
    notify(
      approved
        ? `تم اعتماد الجدول الأسبوعي للأسبوع ${weekNumber} لجميع المجموعات الثمان وظهوره لدى أولياء الأمور.`
        : `تم إخفاء الجدول الأسبوعي للأسبوع ${weekNumber} عن أولياء الأمور حتى إعادة الاعتماد.`,
      approved ? 'emerald' : 'amber'
    );
  };

  const setDesignerPhone = (phone: string) => {
    const cleaned = phone.trim();
    if (!cleaned) return;
    setDesignerPhoneState(cleaned);
    notify('تم تحديث رقم واتساب المصمم بنجاح.');
  };

  /* === Group Trip Planning & Admin Usual Cost Templates === */
  const createTripPlan = (groupId: GroupId): string => {
    const group = GROUP_MAP[groupId];
    const groupCount = students.filter((s) => s.groupId === groupId).length;
    const newId = `trip-${Date.now()}`;
    const newTrip: GroupTripPlan = {
      id: newId,
      groupId,
      destination: '',
      objective: '',
      slogan: '',
      departureTime: 'الخميس ٤:٠٠ عصراً',
      returnTime: 'السبت ٨:٠٠ مساءً',
      daysCount: 3,
      tripLeader: group.supervisors[0]?.name || session?.displayName || 'مشرف المجموعة',
      attendingSupervisors: group.supervisors.map((s) => s.name).join('، '),
      stageAndBeneficiaries: `${group.stageLabel} · ${groupCount} طالباً`,
      beneficiariesCount: Math.max(1, groupCount),
      tasks: [
        {
          id: `tt-${Date.now()}-1`,
          taskOrProgram: '',
          assignees: group.supervisors[0]?.name || '',
          ideaAndExecution: '',
        },
      ],
      days: DEFAULT_TRIP_DAYS.map((d) => ({ ...d })),
      timeSlots: DEFAULT_TRIP_TIME_SLOTS.map((ts) => ({ ...ts })),
      scheduleCells: {},
      openTimePrograms: [''],
      budgetItems: [],
      studentContribution: 0,
      status: 'draft',
      createdBy: session?.displayName || group.supervisors[0]?.name || 'المشرف',
      updatedAt: 'الآن',
    };
    setTripPlans((prev) => [newTrip, ...prev]);
    notify(`تم إنشاء ورقة تخطيط رحلة جديدة لمجموعة ${group.name}.`);
    return newId;
  };

  const updateTripPlan = (
    tripId: string,
    patch: Partial<Omit<GroupTripPlan, 'id' | 'groupId'>>
  ) => {
    setTripPlans((prev) =>
      prev.map((t) => (t.id === tripId ? { ...t, ...patch, updatedAt: 'الآن' } : t))
    );
  };

  const deleteTripPlan = (tripId: string) => {
    setTripPlans((prev) => prev.filter((t) => t.id !== tripId));
    notify('تم حذف خطة الرحلة.', 'amber');
  };

  const submitTripForApproval = (tripId: string) => {
    const trip = tripPlans.find((t) => t.id === tripId);
    if (!trip) return;
    setTripPlans((prev) =>
      prev.map((t) =>
        t.id === tripId
          ? {
              ...t,
              status: 'pending',
              submittedAt: 'الآن',
              updatedAt: 'الآن',
            }
          : t
      )
    );
    notify(
      `تم رفع خطة وموازنة رحلة «${trip.destination || GROUP_MAP[trip.groupId].name}» إلى الإدارة للاعتماد.`
    );
  };

  const reviewTripPlan = (
    tripId: string,
    decision: 'approved' | 'needs_revision',
    adminNote?: string
  ) => {
    const trip = tripPlans.find((t) => t.id === tripId);
    if (!trip) return;
    setTripPlans((prev) =>
      prev.map((t) =>
        t.id === tripId
          ? {
              ...t,
              status: decision,
              reviewedBy: session?.displayName || 'الإدارة',
              reviewedAt: 'الآن',
              adminNote: adminNote?.trim() || undefined,
            }
          : t
      )
    );
    notify(
      decision === 'approved'
        ? `تم اعتماد رحلة مجموعة ${GROUP_MAP[trip.groupId].name} بنجاح ✓`
        : `تمت إعادة خطة رحلة مجموعة ${GROUP_MAP[trip.groupId].name} للتعديل مع الملاحظات.`,
      decision === 'approved' ? 'emerald' : 'amber'
    );
  };

  const addTripCostTemplate = (payload: Omit<TripCostTemplate, 'id'>) => {
    if (!payload.label.trim()) return;
    setTripCostTemplates((prev) => [
      ...prev,
      {
        ...payload,
        id: `tct-${Date.now()}`,
        label: payload.label.trim(),
        unitLabel: payload.unitLabel.trim() || 'وحدة',
        suggestedUnitCost: Math.max(0, Number(payload.suggestedUnitCost) || 0),
        notes: payload.notes?.trim() || undefined,
      },
    ]);
    notify(`تمت إضافة بند التكلفة المقترح «${payload.label.trim()}» لقائمة الرحلات.`);
  };

  const updateTripCostTemplate = (
    templateId: string,
    patch: Partial<Omit<TripCostTemplate, 'id'>>
  ) => {
    setTripCostTemplates((prev) =>
      prev.map((tpl) => (tpl.id === templateId ? { ...tpl, ...patch } : tpl))
    );
  };

  const deleteTripCostTemplate = (templateId: string) => {
    setTripCostTemplates((prev) => prev.filter((tpl) => tpl.id !== templateId));
    notify('تم حذف البند المقترح من قائمة تكاليف الرحلات.', 'amber');
  };

  const addPedagogicalNote = ({
    studentId,
    author,
    category,
    content,
    positiveTraits,
    negativeTraits,
    traitPlans,
    treatmentPlan,
  }: AddNotePayload) => {
    const trimmed = content.trim();
    const cleanedTraitPlans: TraitPlanItem[] = (traitPlans ?? [])
      .filter((item) => item.trait.trim().length > 0)
      .map((item) => ({
        trait: item.trait.trim(),
        kind: item.kind,
        plan: item.plan.trim(),
        completed: Boolean(item.completed),
      }));

    const pos =
      cleanedTraitPlans.length > 0
        ? cleanedTraitPlans.filter((t) => t.kind === 'positive').map((t) => t.trait)
        : (positiveTraits ?? []).map((t) => t.trim()).filter(Boolean);
    const neg =
      cleanedTraitPlans.length > 0
        ? cleanedTraitPlans.filter((t) => t.kind === 'negative').map((t) => t.trait)
        : (negativeTraits ?? []).map((t) => t.trim()).filter(Boolean);
    const plan = treatmentPlan?.trim() || '';

    if (!trimmed && pos.length === 0 && neg.length === 0 && !plan) return;
    const newNote: PedagogicalNote = {
      id: `n-${Date.now()}`,
      studentId,
      author,
      category,
      content: trimmed,
      dateLabel: 'اليوم · الآن',
      positiveTraits: pos,
      negativeTraits: neg,
      traitPlans: cleanedTraitPlans.length > 0 ? cleanedTraitPlans : undefined,
      treatmentPlan: plan || undefined,
      treatmentCompleted: false,
    };
    setNotes((prev) => [newNote, ...prev]);
    notify('تم حفظ الملاحظة التربوية وخطط التطوير والعلاج في سجل الطالب.');
  };

  const toggleNoteTreatmentCompleted = (noteId: string) => {
    let nextState = false;
    setNotes((prev) =>
      prev.map((n) => {
        if (n.id !== noteId) return n;
        nextState = !n.treatmentCompleted;
        return { ...n, treatmentCompleted: nextState };
      })
    );
    notify(
      nextState
        ? 'تم التأشير على خطة العلاج/التطوير بـ «تمت ✓».'
        : 'تم تغيير حالة خطة العلاج/التطوير إلى «لم تتم بعد».',
      nextState ? 'emerald' : 'amber'
    );
  };

  const toggleNoteTraitCompleted = (noteId: string, traitIndex: number) => {
    let nextState = false;
    setNotes((prev) =>
      prev.map((n) => {
        if (n.id !== noteId || !n.traitPlans) return n;
        const updated = n.traitPlans.map((tp, idx) => {
          if (idx !== traitIndex) return tp;
          nextState = !tp.completed;
          return { ...tp, completed: nextState };
        });
        return { ...n, traitPlans: updated };
      })
    );
    notify(
      nextState
        ? 'تم التأشير على خطة الصفة بـ «تمت ✓».'
        : 'تم تغيير حالة خطة الصفة إلى «لم تتم بعد».',
      nextState ? 'emerald' : 'amber'
    );
  };

  const toggleHomeActivity = (studentId: string) => {
    let completedNow = false;
    const bonus = pointsRules.homeActivityBonus;
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        completedNow = !s.homeActivityDone;
        return {
          ...s,
          homeActivityDone: completedNow,
          points: Math.max(0, s.points + (completedNow ? bonus : -bonus)),
        };
      })
    );
    notify(
      completedNow
        ? `شكراً لشراكتكم! تم توثيق النشاط المنزلي وإضافة +${bonus} نقطة للابن.`
        : 'تم إلغاء توثيق النشاط المنزلي.',
      completedNow ? 'emerald' : 'amber'
    );
  };

  const sendParentMessage = (studentId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const student = students.find((s) => s.id === studentId);
    if (!student) return;
    const group = GROUP_MAP[student.groupId];
    const leadSup = group.supervisors[0];
    const msg: ParentMessage = {
      id: `msg-${Date.now()}`,
      studentId,
      groupId: student.groupId,
      parentName: student.parentName,
      supervisorName: leadSup.name,
      text: trimmed,
      timestamp: 'الآن',
    };
    setMessages((prev) => [msg, ...prev]);
    notify(`تم إرسال رسالتك إلى مشرفي مجموعة ${group.name} بنجاح.`);
  };

  const replyParentMessage = (messageId: string, replyText: string) => {
    const trimmed = replyText.trim();
    if (!trimmed) return;
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, reply: trimmed } : m))
    );
    notify('تم إرسال الرد بنجاح وسيظهر مباشرة لدى ولي الأمر.');
  };

  const toggleStudentHonored = (studentId: string, honorTitle?: string) => {
    let isNowHonored = false;
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        isNowHonored = !s.honored;
        return {
          ...s,
          honored: isNowHonored,
          honorTitle: honorTitle?.trim() || s.honorTitle,
        };
      })
    );
    notify(
      isNowHonored
        ? 'تم إدراج الطالب ضمن قائمة المكرمين في الحفل الختامي.'
        : 'تمت إزالة الطالب من قائمة المكرمين.',
      isNowHonored ? 'amber' : 'emerald'
    );
  };

  const updateHonorTitle = (studentId: string, honorTitle: string) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, honorTitle } : s))
    );
  };

  const addStudent = ({ name, groupId, grade, size, parentName, parentPhone }: AddStudentPayload) => {
    const trimmedName = name.trim();
    if (!trimmedName) return;
    const newId = `st-${Date.now()}`;
    const existingPins = new Set(students.map((s) => s.pinCode));
    const pinCode = generateNonSequentialPin(students.length + 17 + (Date.now() % 97), existingPins);

    const newStudent: Student = {
      id: newId,
      name: trimmedName,
      groupId,
      pinCode,
      grade: grade.trim() || 'رابع ابتدائي',
      size: size?.trim() || '-',
      parentName: parentName.trim() || 'ولي الأمر',
      parentPhone: parentPhone.trim() || '055 000 0000',
      feeStatus: 'unpaid',
      feeAmount: 500,
      points: 120,
      recordedSessionsAttended: 1,
      recordedSessionsTotal: 1,
      baseAttendanceRate: 100,
      recentAttendance: ['present', 'present', 'present'],
      todayAttendance: undefined,
      socialProfile: {
        livingStatus: 'يعيش مع الوالدين',
        siblingsCount: 3,
        birthOrder: 'الأوسط',
        healthOrBehavioralNote: 'طالب مستجد؛ لا توجد ملاحظات صحية أو سلوكية.',
        supervisorGuidance: 'الترحيب به ودمجه سريعاً مع أقرانه في المجموعة.',
      },
      badges: ['honesty'],
      weeklyTasks: [],
      memorization: [
        {
          id: `m-${newId}-1`,
          title: 'حديث: عليك بالصدق فإن الصدق يهدي إلى البر',
          type: 'حديث',
          reference: 'متفق عليه',
          progress: 50,
        },
      ],
      homeActivityDone: false,
      honored: false,
      honorTitle: 'نجم غراس الواعد',
    };
    setStudents((prev) => [newStudent, ...prev]);
    notify(
      `تم تسجيل الطالب "${trimmedName}" في مجموعة ${GROUP_MAP[groupId].name} (الرمز السري: ${pinCode}).`
    );
  };

  const resetDemoData = () => {
    const fresh = getDefaultPersistedState();
    setStudents(fresh.students);
    setNotes(fresh.notes);
    setPointLogs(fresh.pointLogs);
    setMessages(fresh.messages);
    setSemesterWeeksState(fresh.semesterWeeks);
    setActiveWeekState(fresh.activeWeek);
    setCurriculumGoals(fresh.curriculumGoals);
    setCurriculumPlans(fresh.curriculumPlans);
    setTimeSlots(fresh.timeSlots);
    setScheduleGrid(fresh.scheduleGrid);
    setCompetitions(fresh.competitions);
    setPointsRules(fresh.pointsRules);
    setPointCriteria(fresh.pointCriteria);
    setInvoices(fresh.invoices);
    setFinanceTransactions(fresh.financeTransactions);
    setPurchaseRequests(fresh.purchaseRequests);
    setDesignRequests(fresh.designRequests);
    setSupervisorAttendanceState(fresh.supervisorAttendance);
    setWeeklyAttendanceState(fresh.weeklyAttendance);
    setProgramEvaluations(fresh.programEvaluations);
    setParentContactedLog(fresh.parentContactedLog);
    setWeeklyPartnershipCards(fresh.weeklyPartnershipCards);
    setShowSupervisorContactByGroupState(fresh.showSupervisorContactByGroup);
    setCompletedToolkitByGroup(fresh.completedToolkitByGroup);
    setGroupPrograms(fresh.groupPrograms);
    setProgramSubmissions(fresh.programSubmissions);
    setApprovedSchedules(fresh.approvedSchedules);
    setDesignerPhoneState(fresh.designerPhone);
    setTripPlans(fresh.tripPlans);
    setTripCostTemplates(fresh.tripCostTemplates);
    localStorage.removeItem(STORAGE_KEY);
    notify('تمت إعادة ضبط جميع بيانات غراس إلى الحالة الافتراضية.', 'amber');
  };

  return (
    <GhirasContext.Provider
      value={{
        session,
        loginSession,
        logoutToGateway,
        activeStudentId,
        setActiveStudentId,
        activeSupervisorGroupId,
        setActiveSupervisorGroupId,
        students,
        notes,
        pointLogs,
        messages,
        toasts,
        dismissToast,
        notify,
        semesterWeeks,
        setSemesterWeeks,
        activeWeek,
        setActiveWeek,
        curriculumGoals,
        addCurriculumGoal,
        deleteCurriculumGoal,
        curriculumPlans,
        updateGoalAssignment,
        submitGroupPlanForApproval,
        reviewGroupPlan,
        getGroupFamilyGoals,
        getAgreedWeekGoals,
        getAgreedWeekValue,
        timeSlots,
        updateTimeSlot,
        addTimeSlot,
        removeTimeSlot,
        applySchedulePreset,
        scheduleGrid,
        getFieldOccupant,
        getQimiConflict,
        getCompetitionsInSlot,
        setScheduleCell,
        competitions,
        addCompetition,
        deleteCompetition,
        getReadyCompetitionsForGroupWeek,
        pointsRules,
        updatePointsRules,
        pointCriteria,
        addPointCriterion,
        updatePointCriterion,
        deletePointCriterion,
        invoices,
        financeTransactions,
        setStudentFeeStatus,
        submitSupervisorInvoice,
        reviewSupervisorInvoice,
        addFinanceTransaction,
        purchaseRequests,
        addPurchaseRequest,
        updatePurchaseStatus,
        designRequests,
        addDesignRequest,
        updateDesignStatus,
        supervisorAttendance,
        setSupervisorAttendance,
        getSupervisorAttendance,
        toggleTaskCompletion,
        addWeeklyTask,
        deleteWeeklyTask,
        stepMemorization,
        weeklyAttendance,
        getStudentWeekAttendance,
        setStudentWeekAttendance,
        setAttendance,
        updateStudentSocialProfile,
        updateStudentPin,
        updateStudentPhoto,
        programEvaluations,
        saveProgramEvaluation,
        parentContactedLog,
        markParentContacted,
        toggleParentContacted,
        getParentContactRecord,
        weeklyPartnershipCards,
        getPartnershipCard,
        savePartnershipCard,
        showSupervisorContactByGroup,
        setGroupSupervisorContactVisibility,
        setAllGroupsSupervisorContactVisibility,
        completedToolkitByGroup,
        toggleToolkitCompleted,
        groupPrograms,
        addGroupProgram,
        deleteGroupProgram,
        programSubmissions,
        submitProgramItem,
        unsubmitProgramItem,
        approvedSchedules,
        isScheduleApproved,
        toggleScheduleApproval,
        setAllSchedulesApprovalForWeek,
        designerPhone,
        setDesignerPhone,
        tripPlans,
        tripCostTemplates,
        createTripPlan,
        updateTripPlan,
        deleteTripPlan,
        submitTripForApproval,
        reviewTripPlan,
        addTripCostTemplate,
        updateTripCostTemplate,
        deleteTripCostTemplate,
        awardPoints,
        addPedagogicalNote,
        toggleNoteTreatmentCompleted,
        toggleNoteTraitCompleted,
        toggleHomeActivity,
        sendParentMessage,
        replyParentMessage,
        toggleStudentHonored,
        updateHonorTitle,
        addStudent,
        resetDemoData,
        getStudentEffectiveAttendance,
      }}
    >
      {children}
    </GhirasContext.Provider>
  );
};

export function useGhiras(): GhirasContextValue {
  const ctx = useContext(GhirasContext);
  if (!ctx) {
    throw new Error('useGhiras must be used inside GhirasProvider');
  }
  return ctx;
}
