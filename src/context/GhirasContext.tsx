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
  DEFAULT_MEETING_CHECKLIST,
  DEFAULT_SEMESTER_WEEKS,
  DEFAULT_TIME_SLOTS,
  DEFAULT_TRIP_COST_TEMPLATES,
  DEFAULT_TRIP_DAYS,
  DEFAULT_TRIP_TIME_SLOTS,
  DESIGNER_PHONE,
  GROUP_MAP,
  GROUPS,
  INITIAL_CALENDAR_EVENTS,
  INITIAL_COMPETITIONS,
  INITIAL_DESIGN_REQUESTS,
  INITIAL_FINANCE_TRANSACTIONS,
  INITIAL_INVOICES,
  INITIAL_MESSAGES,
  INITIAL_MOTIVATIONAL_PROGRAM,
  INITIAL_NOTES,
  INITIAL_POINT_CRITERIA,
  INITIAL_POINT_LOGS,
  INITIAL_POINTS_RULES,
  INITIAL_PROGRAM_QUESTIONS,
  INITIAL_PURCHASE_REQUESTS,
  INITIAL_SCHEDULE_GRID,
  INITIAL_SEMESTER_CALENDAR_CONFIG,
  INITIAL_STUDENTS,
  INITIAL_TRIP_PLANS,
  INITIAL_WAREHOUSE_ITEMS,
  MAX_COMPETITIONS_PER_SLOT,
  QABAS_MAJD_GROUP_IDS,
} from '../data/seedData';
import {
  AIWeeklyReportData,
  AIWeeklyReportRecord,
  AnnouncementMessage,
  AnnouncementRecipient,
  AttendanceStatus,
  AuthSession,
  BadgeId,
  BiometricSyncLogItem,
  CommitteeCompetition,
  CompetitionType,
  CreateNewSemesterPayload,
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
  GroupProgramItem,
  GroupSubTeam,
  GroupTripPlan,
  SubGroupPointLog,
  InvoiceStatus,
  MeetingChecklistItem,
  MeetingMinutes,
  MeetingOwnerId,
  MotivationalProgramConfig,
  ParentContactRecord,
  ParentMessage,
  PedagogicalNote,
  PlanApprovalStatus,
  PlanImpactRating,
  PointCriterion,
  PointLog,
  PointsProgramRules,
  ProgramEvaluation,
  ProgramQuestion,
  ProgramQuestionAnswer,
  ProgramSlotType,
  PurchaseRequest,
  PurchaseStatus,
  RecurringMeetingRule,
  ResolvedWeekGoal,
  ScheduleCellEntry,
  ScheduleFieldId,
  ScheduleGridMap,
  SeerahDailyAnswer,
  SemesterArchiveSnapshot,
  SemesterCalendarConfig,
  SemesterCalendarEvent,
  SemesterStudentSnapshot,
  StageId,
  Student,
  StudentProgramSubmission,
  StudentSocialProfile,
  SupervisorActionType,
  SupervisorActivityLog,
  SupervisorAttendanceMap,
  SupervisorInvoice,
  TimeSlotDef,
  ToastNotice,
  TraitPlanItem,
  TripCostTemplate,
  ValueCategory,
  WarehouseItem,
  WeeklyAttendanceMap,
  WeeklyMediaSummary,
  WeeklyPartnershipCard,
  WeeklyUniformMap,
} from '../types/ghiras';
import { evaluateRequestCutoff } from '../utils/requestCutoff';
import { STUDENT_UNIFORM_POINTS } from '../utils/financeRules';
import {
  getDailySeerahQuestion,
  getLocalDateKey,
  isProgramDaySaturday,
  SEERAH_DAILY_POINTS,
} from '../data/seerahQuestions';
import { DAILY_CHALLENGE_POINTS } from '../data/dailyChallenges';
import { generateNonSequentialPin } from '../data/studentsRoster';
import { STUDENT_PHOTO_MAP } from '../data/studentPhotos';
import {
  getSafeInstagramExternalUrl,
  getSafeYouTubeExternalUrl,
} from '../utils/mediaEmbeds';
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
  weeklyUniform: WeeklyUniformMap;
  programEvaluations: ProgramEvaluation[];
  parentContactedLog: Record<string, ParentContactRecord>;
  weeklyPartnershipCards: Record<string, WeeklyPartnershipCard>;
  showSupervisorContactByGroup: Record<GroupId, boolean>;
  completedToolkitByGroup: Record<string, boolean>;
  groupPrograms: GroupProgram[];
  programSubmissions: Record<string, StudentProgramSubmission>;
  programQuestions: ProgramQuestion[];
  programQuestionAnswers: Record<string, ProgramQuestionAnswer>;
  weeklyMediaSummaries: Record<string, WeeklyMediaSummary>;
  approvedSchedules: Record<string, boolean>;
  designerPhone: string;
  tripPlans: GroupTripPlan[];
  tripCostTemplates: TripCostTemplate[];
  calendarConfig: SemesterCalendarConfig;
  calendarEvents: SemesterCalendarEvent[];
  semesters: SemesterArchiveSnapshot[];
  activeSemesterId: string;
  seerahDailyAnswers: Record<string, SeerahDailyAnswer>;
  announcements: AnnouncementMessage[];
  meetingMinutes: MeetingMinutes[];
  recurringMeetings: Record<string, RecurringMeetingRule>;
  dailyChallengeCompleted: Record<string, string>;
  parentFamilyActivityDone: Record<string, boolean>;
  subGroups: GroupSubTeam[];
  subGroupPointLogs: SubGroupPointLog[];
  warehouseItems: WarehouseItem[];
  motivationalProgram: MotivationalProgramConfig;
  meetingChecklistItems: MeetingChecklistItem[];
  meetingChecklistDone: Record<string, boolean>;
  supervisorActivityLogs: SupervisorActivityLog[];
  aiWeeklyReports: AIWeeklyReportRecord[];
  biometricIdMap: Record<string, string>;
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
  targetScope?: 'student' | 'group';
  groupId?: GroupId;
  author: string;
  category?: 'إشادة' | 'متابعة' | 'توجيه تربوي';
  content: string;
  positiveTraits?: string[];
  negativeTraits?: string[];
  traitPlans?: TraitPlanItem[];
  treatmentPlan?: string;
  referredToConsultant?: boolean;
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
  deleteSupervisorInvoice: (invoiceId: string) => void;
  addFinanceTransaction: (payload: Omit<FinanceTransaction, 'id'>) => void;

  // Support Services Department & Supervisor Attendance
  purchaseRequests: PurchaseRequest[];
  addPurchaseRequest: (payload: Omit<PurchaseRequest, 'id' | 'status' | 'createdAt'>) => void;
  updatePurchaseStatus: (
    id: string,
    status: PurchaseStatus,
    actualCost?: number,
    logToFinance?: boolean,
    reviewNote?: string
  ) => void;
  deletePurchaseRequest: (id: string) => void;
  designRequests: DesignRequest[];
  addDesignRequest: (payload: Omit<DesignRequest, 'id' | 'status' | 'createdAt'>) => void;
  updateDesignStatus: (id: string, status: DesignStatus) => void;
  supervisorAttendance: SupervisorAttendanceMap;
  setSupervisorAttendance: (
    weekNumber: number,
    supervisorId: string,
    status: AttendanceStatus | null
  ) => void;
  clearSupervisorWeekAttendance: (weekNumber: number) => void;
  getSupervisorAttendance: (weekNumber: number, supervisorId: string) => AttendanceStatus | undefined;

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
  weeklyUniform: WeeklyUniformMap;
  getStudentWeekUniform: (weekNumber: number, studentId: string) => boolean;
  setStudentWeekUniform: (weekNumber: number, studentId: string, worn: boolean) => void;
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
    visibleToTarget?: boolean;
    targetKind?: 'group' | 'committee';
    targetLabel?: string;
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
  appendGroupProgramItem: (programId: string, item: Omit<GroupProgramItem, 'id'>) => void;
  deleteGroupProgramItem: (programId: string, itemId: string) => void;
  deleteGroupProgram: (programId: string) => void;
  programSubmissions: Record<string, StudentProgramSubmission>;
  submitProgramItem: (
    studentId: string,
    programId: string,
    itemId: string,
    payload: { photoProofDataUrl?: string; textResponse?: string; readingAnswers?: string[] }
  ) => void;
  unsubmitProgramItem: (studentId: string, programId: string, itemId: string) => void;

  // Internal Sub-Groups inside each Group (التقسيم الداخلي للمجموعات والتنافس المباشر)
  subGroups: GroupSubTeam[];
  subGroupPointLogs: SubGroupPointLog[];
  createSubGroup: (groupId: GroupId, name: string, accentHex?: string) => void;
  updateSubGroup: (subGroupId: string, patch: { name?: string; accentHex?: string }) => void;
  deleteSubGroup: (subGroupId: string) => void;
  assignStudentToSubGroup: (groupId: GroupId, studentId: string, subGroupId: string | null) => void;
  awardSubGroupPoints: (
    subGroupId: string,
    amount: number,
    reason: string,
    awardedBy?: string,
    distributeToStudents?: boolean
  ) => void;

  // Weekly Schedule Approval (الجدول الأسبوعي المعتمد لولي الأمر)
  approvedSchedules: Record<string, boolean>;
  isScheduleApproved: (weekNumber: number, groupId: GroupId) => boolean;
  toggleScheduleApproval: (weekNumber: number, groupId: GroupId) => void;
  setAllSchedulesApprovalForWeek: (weekNumber: number, approved: boolean) => void;

  // Supervisor Program Questions (أسئلة حول البرنامج)
  programQuestions: ProgramQuestion[];
  programQuestionAnswers: Record<string, ProgramQuestionAnswer>;
  addProgramQuestion: (payload: Omit<ProgramQuestion, 'id' | 'createdAt'>) => void;
  deleteProgramQuestion: (questionId: string) => void;
  answerProgramQuestion: (
    studentId: string,
    questionId: string,
    payload: { selectedOptionIndex?: number; textAnswer?: string }
  ) => { correct: boolean; pointsAwarded: number; alreadyAnswered?: boolean };

  // Weekly Meeting Media Summaries (يوتيوب وإنستغرام الأسبوعي لولي الأمر)
  weeklyMediaSummaries: Record<string, WeeklyMediaSummary>;
  getWeeklyMediaSummary: (weekNumber: number) => WeeklyMediaSummary | null;
  saveWeeklyMediaSummary: (
    weekNumber: number,
    payload: {
      youtubeUrl?: string;
      youtubeTitle?: string;
      instagramUrl?: string;
      instagramCaption?: string;
    }
  ) => void;
  clearWeeklyMediaSummary: (weekNumber: number) => void;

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

  // Full-Semester Calendar (الرزنامة الفصلية)
  calendarConfig: SemesterCalendarConfig;
  calendarEvents: SemesterCalendarEvent[];
  updateCalendarConfig: (patch: Partial<SemesterCalendarConfig>) => void;
  toggleCalendarProgramSaturday: (isoDate: string) => void;
  addCalendarEvent: (payload: Omit<SemesterCalendarEvent, 'id' | 'createdBy'>) => void;
  updateCalendarEvent: (
    eventId: string,
    patch: Partial<Omit<SemesterCalendarEvent, 'id'>>
  ) => void;
  deleteCalendarEvent: (eventId: string) => void;

  // Multi-Semester Management & Excel Curriculum Bag Import (إدارة الفصول والحقائب)
  semesters: SemesterArchiveSnapshot[];
  activeSemesterId: string;
  activeSemester: SemesterArchiveSnapshot;
  createNewSemester: (payload: CreateNewSemesterPayload) => void;
  switchSemester: (semesterId: string) => void;
  importCurriculumBagFromExcel: (
    goals: CurriculumGoal[],
    mode: 'replace' | 'append',
    bagName?: string
  ) => void;
  renameActiveCurriculumBag: (bagName: string) => void;

  awardPoints: (payload: AwardPointsPayload) => void;
  addPedagogicalNote: (payload: AddNotePayload) => void;
  addNoteFollowUpPlan: (
    noteId: string,
    payload: { trait: string; kind: 'positive' | 'negative'; plan: string }
  ) => void;
  setNoteTraitImpact: (
    noteId: string,
    traitIndex: number,
    rating: PlanImpactRating | undefined
  ) => void;
  setNoteTreatmentImpact: (noteId: string, rating: PlanImpactRating | undefined) => void;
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
  getStudentAttendanceStreak: (student: Student) => number;

  // Daily Seerah Quiz (سؤال السيرة النبوية اليومي)
  seerahDailyAnswers: Record<string, SeerahDailyAnswer>;
  answerDailySeerahQuestion: (
    studentId: string,
    selectedOptionIndex: number
  ) => {
    correct: boolean;
    pointsAwarded: number;
    alreadyAnswered?: boolean;
    blockedSaturday?: boolean;
  };

  // Targeted Personalized Announcements (الإعلانات والرسائل المنبثقة)
  announcements: AnnouncementMessage[];
  sendAnnouncement: (payload: {
    title: string;
    bodyTemplate: string;
    recipients: AnnouncementRecipient[];
  }) => void;
  deleteAnnouncement: (announcementId: string) => void;
  markAnnouncementRead: (announcementId: string, recipientKey: string) => void;

  // Meetings, Minutes & Fixed Recurring Calendar Meetings (الاجتماعات ومحاضرها)
  meetingMinutes: MeetingMinutes[];
  recurringMeetings: Record<string, RecurringMeetingRule>;
  saveMeetingMinutes: (
    payload: Omit<MeetingMinutes, 'id' | 'createdBy' | 'updatedAt'> & { id?: string }
  ) => string;
  deleteMeetingMinutes: (minutesId: string) => void;
  saveRecurringMeeting: (rule: RecurringMeetingRule) => void;
  removeRecurringMeeting: (ownerId: MeetingOwnerId) => void;

  // Daily Student Interactive Challenge & Parent Weekly Family Activity
  dailyChallengeCompleted: Record<string, string>;
  completeDailyChallenge: (
    studentId: string,
    challengeId: string,
    challengeTitle: string
  ) => void;
  parentFamilyActivityDone: Record<string, boolean>;
  toggleParentFamilyActivity: (studentId: string, weekNumber: number) => void;

  // Educational Consultant (المستشار التربوي) & Parent Absence Replies
  referNoteToConsultant: (noteId: string) => void;
  updateConsultantNote: (
    noteId: string,
    patch: {
      content?: string;
      consultantViewpoint?: string;
      consultantStatus?: 'open' | 'follow_up' | 'resolved';
    }
  ) => void;
  updateParentAbsenceReply: (studentId: string, weekNumber: number, replyNote: string) => void;

  // Evaluation Visibility Toggle
  toggleEvaluationVisibility: (evalId: string) => void;

  // Motivational Program (البرنامج التحفيزي)
  motivationalProgram: MotivationalProgramConfig;
  updateMotivationalProgram: (patch: Partial<MotivationalProgramConfig>) => void;

  // Recurring Supervisor Meeting Checklist (قائمة مهام اللقاء المتكررة)
  meetingChecklistItems: MeetingChecklistItem[];
  meetingChecklistDone: Record<string, boolean>;
  addMeetingChecklistItem: (label: string) => void;
  deleteMeetingChecklistItem: (itemId: string) => void;
  toggleMeetingChecklistItem: (itemId: string, supervisorKey: string, weekNumber?: number) => void;

  // Supervisor Activity Analytics
  supervisorActivityLogs: SupervisorActivityLog[];
  trackSupervisorActivity: (
    actionType: SupervisorActionType,
    summary: string,
    supervisorNameOverride?: string,
    groupIdOverride?: GroupId
  ) => void;

  // Warehouse Inventory & Purchase Fulfillment
  warehouseItems: WarehouseItem[];
  addWarehouseItem: (payload: Omit<WarehouseItem, 'id' | 'updatedAt'>) => void;
  updateWarehouseItem: (id: string, patch: Partial<Omit<WarehouseItem, 'id'>>) => void;
  adjustWarehouseQty: (id: string, delta: number) => void;
  deleteWarehouseItem: (id: string) => void;
  fulfillPurchaseFromWarehouse: (requestId: string, warehouseItemId: string, qty: number) => void;

  // AI Weekly Reports History
  aiWeeklyReports: AIWeeklyReportRecord[];
  saveAIWeeklyReport: (weekNumber: number, report: AIWeeklyReportData) => AIWeeklyReportRecord;
  deleteAIWeeklyReport: (id: string) => void;

  // ZKTeco Biometric Mapping
  biometricIdMap: Record<string, string>;
  setBiometricMapping: (biometricId: string, targetKey: string | null) => void;
  applyBiometricPunches: (punches: BiometricSyncLogItem[], weekNumber?: number) => number;
}

const GhirasContext = createContext<GhirasContextValue | null>(null);

function extractStudentSnapshots(list: Student[]): Record<string, SemesterStudentSnapshot> {
  const map: Record<string, SemesterStudentSnapshot> = {};
  list.forEach((s) => {
    map[s.id] = {
      points: s.points,
      feeStatus: s.feeStatus,
      feeAmount: s.feeAmount,
      feePaidDate: s.feePaidDate,
      recordedSessionsAttended: s.recordedSessionsAttended,
      recordedSessionsTotal: s.recordedSessionsTotal,
      baseAttendanceRate: s.baseAttendanceRate,
      recentAttendance: [...s.recentAttendance],
      todayAttendance: s.todayAttendance,
      weeklyTasks: s.weeklyTasks.map((t) => ({ ...t })),
      homeActivityDone: s.homeActivityDone,
      honored: s.honored,
      honorTitle: s.honorTitle,
    };
  });
  return map;
}

function applyStudentSnapshots(
  list: Student[],
  snaps: Record<string, SemesterStudentSnapshot>
): Student[] {
  return list.map((s) => {
    const snap = snaps[s.id];
    if (!snap) {
      return {
        ...s,
        points: 0,
        feeStatus: 'unpaid',
        feePaidDate: undefined,
        recordedSessionsAttended: 0,
        recordedSessionsTotal: 0,
        baseAttendanceRate: 100,
        recentAttendance: [],
        todayAttendance: undefined,
        weeklyTasks: [],
        homeActivityDone: false,
        honored: false,
      };
    }
    return {
      ...s,
      points: snap.points,
      feeStatus: snap.feeStatus,
      feeAmount: snap.feeAmount,
      feePaidDate: snap.feePaidDate,
      recordedSessionsAttended: snap.recordedSessionsAttended,
      recordedSessionsTotal: snap.recordedSessionsTotal,
      baseAttendanceRate: snap.baseAttendanceRate,
      recentAttendance: [...snap.recentAttendance],
      todayAttendance: snap.todayAttendance,
      weeklyTasks: snap.weeklyTasks.map((t) => ({ ...t })),
      homeActivityDone: snap.homeActivityDone,
      honored: snap.honored,
      honorTitle: snap.honorTitle,
    };
  });
}

function buildEmptyCurriculumPlans(): Record<GroupId, GroupCurriculumPlan> {
  return GROUPS.reduce<Record<GroupId, GroupCurriculumPlan>>((acc, g) => {
    acc[g.id] = {
      groupId: g.id,
      status: 'draft',
      assignments: {},
    };
    return acc;
  }, {} as Record<GroupId, GroupCurriculumPlan>);
}

function getDefaultPersistedState(): PersistedState {
  const defaultApprovedSchedules = GROUPS.reduce<Record<string, boolean>>((acc, g) => {
    acc[`1:${g.id}`] = true;
    return acc;
  }, {});
  const initialPlans = buildInitialOfficialCurriculumPlans();
  const initialSupAtt = buildInitialSupervisorAttendance();
  const initialSemesterId = 'sem-1448-2';

  const initialSemesterSnapshot: SemesterArchiveSnapshot = {
    id: initialSemesterId,
    name: 'الفصل الدراسي الثاني ١٤٤٨هـ',
    academicYear: '١٤٤٨هـ / ٢٠٢٧م',
    startDate: INITIAL_SEMESTER_CALENDAR_CONFIG.startDate,
    endDate: INITIAL_SEMESTER_CALENDAR_CONFIG.endDate,
    createdAt: 'رجب ١٤٤٨هـ',
    isArchived: false,
    curriculumBagName: 'الحقيبة الرسمية — الفصل الثاني ١٤٤٨هـ',
    semesterWeeks: DEFAULT_SEMESTER_WEEKS,
    activeWeek: 1,
    curriculumGoals: OFFICIAL_CURRICULUM_GOALS,
    curriculumPlans: initialPlans,
    timeSlots: DEFAULT_TIME_SLOTS,
    scheduleGrid: INITIAL_SCHEDULE_GRID,
    approvedSchedules: defaultApprovedSchedules,
    competitions: INITIAL_COMPETITIONS,
    notes: INITIAL_NOTES,
    pointLogs: INITIAL_POINT_LOGS,
    messages: INITIAL_MESSAGES,
    invoices: INITIAL_INVOICES,
    financeTransactions: INITIAL_FINANCE_TRANSACTIONS,
    purchaseRequests: INITIAL_PURCHASE_REQUESTS,
    designRequests: INITIAL_DESIGN_REQUESTS,
    supervisorAttendance: initialSupAtt,
    weeklyAttendance: {},
    programEvaluations: [],
    parentContactedLog: {},
    weeklyPartnershipCards: {},
    completedToolkitByGroup: {},
    groupPrograms: [],
    programSubmissions: {},
    programQuestions: INITIAL_PROGRAM_QUESTIONS,
    programQuestionAnswers: {},
    weeklyMediaSummaries: {},
    tripPlans: INITIAL_TRIP_PLANS,
    calendarConfig: INITIAL_SEMESTER_CALENDAR_CONFIG,
    calendarEvents: INITIAL_CALENDAR_EVENTS,
    studentSnapshots: extractStudentSnapshots(INITIAL_STUDENTS),
  };

  return {
    students: INITIAL_STUDENTS,
    notes: INITIAL_NOTES,
    pointLogs: INITIAL_POINT_LOGS,
    messages: INITIAL_MESSAGES,
    semesterWeeks: DEFAULT_SEMESTER_WEEKS,
    activeWeek: 1,
    curriculumGoals: OFFICIAL_CURRICULUM_GOALS,
    curriculumPlans: initialPlans,
    timeSlots: DEFAULT_TIME_SLOTS,
    scheduleGrid: INITIAL_SCHEDULE_GRID,
    competitions: INITIAL_COMPETITIONS,
    pointsRules: INITIAL_POINTS_RULES,
    pointCriteria: INITIAL_POINT_CRITERIA,
    invoices: INITIAL_INVOICES,
    financeTransactions: INITIAL_FINANCE_TRANSACTIONS,
    purchaseRequests: INITIAL_PURCHASE_REQUESTS,
    designRequests: INITIAL_DESIGN_REQUESTS,
    supervisorAttendance: initialSupAtt,
    weeklyAttendance: {},
    weeklyUniform: {},
    programEvaluations: [],
    parentContactedLog: {},
    weeklyPartnershipCards: {},
    showSupervisorContactByGroup: buildDefaultSupervisorContactByGroup(),
    completedToolkitByGroup: {},
    groupPrograms: [],
    programSubmissions: {},
    programQuestions: INITIAL_PROGRAM_QUESTIONS,
    programQuestionAnswers: {},
    weeklyMediaSummaries: {},
    approvedSchedules: defaultApprovedSchedules,
    designerPhone: DESIGNER_PHONE,
    tripPlans: INITIAL_TRIP_PLANS,
    tripCostTemplates: DEFAULT_TRIP_COST_TEMPLATES,
    calendarConfig: INITIAL_SEMESTER_CALENDAR_CONFIG,
    calendarEvents: INITIAL_CALENDAR_EVENTS,
    semesters: [initialSemesterSnapshot],
    activeSemesterId: initialSemesterId,
    seerahDailyAnswers: {},
    announcements: [],
    meetingMinutes: [],
    recurringMeetings: {},
    dailyChallengeCompleted: {},
    parentFamilyActivityDone: {},
    subGroups: [],
    subGroupPointLogs: [],
    warehouseItems: INITIAL_WAREHOUSE_ITEMS,
    motivationalProgram: INITIAL_MOTIVATIONAL_PROGRAM,
    meetingChecklistItems: DEFAULT_MEETING_CHECKLIST,
    meetingChecklistDone: {},
    supervisorActivityLogs: [],
    aiWeeklyReports: [],
    biometricIdMap: {},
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
          weeklyUniform:
            parsed.weeklyUniform && typeof parsed.weeklyUniform === 'object'
              ? parsed.weeklyUniform
              : {},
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
          programQuestions: Array.isArray(parsed.programQuestions)
            ? parsed.programQuestions
            : defaults.programQuestions,
          programQuestionAnswers:
            parsed.programQuestionAnswers && typeof parsed.programQuestionAnswers === 'object'
              ? parsed.programQuestionAnswers
              : defaults.programQuestionAnswers,
          weeklyMediaSummaries:
            parsed.weeklyMediaSummaries && typeof parsed.weeklyMediaSummaries === 'object'
              ? parsed.weeklyMediaSummaries
              : defaults.weeklyMediaSummaries,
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
          calendarConfig: parsed.calendarConfig
            ? {
                ...defaults.calendarConfig,
                ...parsed.calendarConfig,
                semesterTitle:
                  typeof parsed.calendarConfig.semesterTitle === 'string'
                    ? parsed.calendarConfig.semesterTitle
                        .replace(/\s*\([^)]*(?:يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر)[^)]*\)\s*/g, ' ')
                        .trim() || defaults.calendarConfig.semesterTitle
                    : defaults.calendarConfig.semesterTitle,
                disabledProgramSaturdays: Array.isArray(
                  parsed.calendarConfig.disabledProgramSaturdays
                )
                  ? parsed.calendarConfig.disabledProgramSaturdays
                  : defaults.calendarConfig.disabledProgramSaturdays,
              }
            : defaults.calendarConfig,
          calendarEvents: Array.isArray(parsed.calendarEvents)
            ? parsed.calendarEvents
            : defaults.calendarEvents,
          semesters:
            Array.isArray(parsed.semesters) && parsed.semesters.length > 0
              ? parsed.semesters
              : defaults.semesters,
          activeSemesterId:
            typeof parsed.activeSemesterId === 'string' &&
            Array.isArray(parsed.semesters) &&
            parsed.semesters.some((s) => s.id === parsed.activeSemesterId)
              ? parsed.activeSemesterId
              : Array.isArray(parsed.semesters) && parsed.semesters.length > 0
              ? parsed.semesters[0].id
              : defaults.activeSemesterId,
          seerahDailyAnswers:
            parsed.seerahDailyAnswers && typeof parsed.seerahDailyAnswers === 'object'
              ? parsed.seerahDailyAnswers
              : defaults.seerahDailyAnswers,
          announcements: Array.isArray(parsed.announcements)
            ? parsed.announcements
            : defaults.announcements,
          meetingMinutes: Array.isArray(parsed.meetingMinutes)
            ? parsed.meetingMinutes
            : defaults.meetingMinutes,
          recurringMeetings:
            parsed.recurringMeetings && typeof parsed.recurringMeetings === 'object'
              ? parsed.recurringMeetings
              : defaults.recurringMeetings,
          dailyChallengeCompleted:
            parsed.dailyChallengeCompleted &&
            typeof parsed.dailyChallengeCompleted === 'object'
              ? parsed.dailyChallengeCompleted
              : defaults.dailyChallengeCompleted,
          parentFamilyActivityDone:
            parsed.parentFamilyActivityDone &&
            typeof parsed.parentFamilyActivityDone === 'object'
              ? parsed.parentFamilyActivityDone
              : defaults.parentFamilyActivityDone,
          subGroups: Array.isArray(parsed.subGroups) ? parsed.subGroups : [],
          subGroupPointLogs: Array.isArray(parsed.subGroupPointLogs)
            ? parsed.subGroupPointLogs
            : [],
          warehouseItems:
            Array.isArray(parsed.warehouseItems) && parsed.warehouseItems.length > 0
              ? parsed.warehouseItems
              : defaults.warehouseItems,
          motivationalProgram: parsed.motivationalProgram
            ? { ...defaults.motivationalProgram, ...parsed.motivationalProgram }
            : defaults.motivationalProgram,
          meetingChecklistItems:
            Array.isArray(parsed.meetingChecklistItems) && parsed.meetingChecklistItems.length > 0
              ? parsed.meetingChecklistItems
              : defaults.meetingChecklistItems,
          meetingChecklistDone:
            parsed.meetingChecklistDone && typeof parsed.meetingChecklistDone === 'object'
              ? parsed.meetingChecklistDone
              : {},
          supervisorActivityLogs: Array.isArray(parsed.supervisorActivityLogs)
            ? parsed.supervisorActivityLogs
            : [],
          aiWeeklyReports: Array.isArray(parsed.aiWeeklyReports) ? parsed.aiWeeklyReports : [],
          biometricIdMap:
            parsed.biometricIdMap && typeof parsed.biometricIdMap === 'object'
              ? parsed.biometricIdMap
              : {},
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
  const [weeklyUniform, setWeeklyUniformState] = useState<WeeklyUniformMap>(
    initial.weeklyUniform ?? {}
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
  const [programQuestions, setProgramQuestions] = useState<ProgramQuestion[]>(
    initial.programQuestions
  );
  const [programQuestionAnswers, setProgramQuestionAnswers] = useState<
    Record<string, ProgramQuestionAnswer>
  >(initial.programQuestionAnswers);
  const [weeklyMediaSummaries, setWeeklyMediaSummaries] = useState<
    Record<string, WeeklyMediaSummary>
  >(initial.weeklyMediaSummaries);
  const [approvedSchedules, setApprovedSchedules] = useState<Record<string, boolean>>(
    initial.approvedSchedules
  );
  const [designerPhone, setDesignerPhoneState] = useState<string>(initial.designerPhone);
  const [tripPlans, setTripPlans] = useState<GroupTripPlan[]>(initial.tripPlans);
  const [tripCostTemplates, setTripCostTemplates] = useState<TripCostTemplate[]>(
    initial.tripCostTemplates
  );
  const [calendarConfig, setCalendarConfigState] = useState<SemesterCalendarConfig>(
    initial.calendarConfig
  );
  const [calendarEvents, setCalendarEvents] = useState<SemesterCalendarEvent[]>(
    initial.calendarEvents
  );
  const [semesters, setSemesters] = useState<SemesterArchiveSnapshot[]>(initial.semesters);
  const [activeSemesterId, setActiveSemesterId] = useState<string>(initial.activeSemesterId);
  const [seerahDailyAnswers, setSeerahDailyAnswers] = useState<
    Record<string, SeerahDailyAnswer>
  >(initial.seerahDailyAnswers);
  const [announcements, setAnnouncements] = useState<AnnouncementMessage[]>(
    initial.announcements
  );
  const [meetingMinutes, setMeetingMinutes] = useState<MeetingMinutes[]>(
    initial.meetingMinutes
  );
  const [recurringMeetings, setRecurringMeetings] = useState<
    Record<string, RecurringMeetingRule>
  >(initial.recurringMeetings);
  const [dailyChallengeCompleted, setDailyChallengeCompleted] = useState<
    Record<string, string>
  >(initial.dailyChallengeCompleted);
  const [parentFamilyActivityDone, setParentFamilyActivityDone] = useState<
    Record<string, boolean>
  >(initial.parentFamilyActivityDone);
  const [subGroups, setSubGroups] = useState<GroupSubTeam[]>(initial.subGroups ?? []);
  const [subGroupPointLogs, setSubGroupPointLogs] = useState<SubGroupPointLog[]>(
    initial.subGroupPointLogs ?? []
  );
  const [warehouseItems, setWarehouseItems] = useState<WarehouseItem[]>(
    initial.warehouseItems ?? INITIAL_WAREHOUSE_ITEMS
  );
  const [motivationalProgram, setMotivationalProgram] = useState<MotivationalProgramConfig>(
    initial.motivationalProgram ?? INITIAL_MOTIVATIONAL_PROGRAM
  );
  const [meetingChecklistItems, setMeetingChecklistItems] = useState<MeetingChecklistItem[]>(
    initial.meetingChecklistItems ?? DEFAULT_MEETING_CHECKLIST
  );
  const [meetingChecklistDone, setMeetingChecklistDone] = useState<Record<string, boolean>>(
    initial.meetingChecklistDone ?? {}
  );
  const [supervisorActivityLogs, setSupervisorActivityLogs] = useState<SupervisorActivityLog[]>(
    initial.supervisorActivityLogs ?? []
  );
  const [aiWeeklyReports, setAiWeeklyReports] = useState<AIWeeklyReportRecord[]>(
    initial.aiWeeklyReports ?? []
  );
  const [biometricIdMap, setBiometricIdMap] = useState<Record<string, string>>(
    initial.biometricIdMap ?? {}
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
        weeklyUniform,
        programEvaluations,
        parentContactedLog,
        weeklyPartnershipCards,
        showSupervisorContactByGroup,
        completedToolkitByGroup,
        groupPrograms,
        programSubmissions,
        programQuestions,
        programQuestionAnswers,
        weeklyMediaSummaries,
        approvedSchedules,
        designerPhone,
        tripPlans,
        tripCostTemplates,
        calendarConfig,
        calendarEvents,
        semesters: semesters.map((sem) => ({
          ...sem,
          invoices: sem.invoices.map((inv) =>
            inv.imageDataUrl && inv.imageDataUrl.length > 250000
              ? { ...inv, imageDataUrl: undefined }
              : inv
          ),
        })),
        activeSemesterId,
        seerahDailyAnswers,
        announcements,
        meetingMinutes,
        recurringMeetings,
        dailyChallengeCompleted,
        parentFamilyActivityDone,
        subGroups,
        subGroupPointLogs,
        warehouseItems,
        motivationalProgram,
        meetingChecklistItems,
        meetingChecklistDone,
        supervisorActivityLogs,
        aiWeeklyReports,
        biometricIdMap,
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
    weeklyUniform,
    programEvaluations,
    parentContactedLog,
    weeklyPartnershipCards,
    showSupervisorContactByGroup,
    completedToolkitByGroup,
    groupPrograms,
    programSubmissions,
    programQuestions,
    programQuestionAnswers,
    weeklyMediaSummaries,
    approvedSchedules,
    designerPhone,
    tripPlans,
    tripCostTemplates,
    calendarConfig,
    calendarEvents,
    semesters,
    activeSemesterId,
    seerahDailyAnswers,
    announcements,
    meetingMinutes,
    recurringMeetings,
    dailyChallengeCompleted,
    parentFamilyActivityDone,
    subGroups,
    subGroupPointLogs,
    warehouseItems,
    motivationalProgram,
    meetingChecklistItems,
    meetingChecklistDone,
    supervisorActivityLogs,
    aiWeeklyReports,
    biometricIdMap,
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

  const trackSupervisorActivity = (
    actionType: SupervisorActionType,
    summary: string,
    supervisorNameOverride?: string,
    groupIdOverride?: GroupId
  ) => {
    const actor = supervisorNameOverride || session?.displayName;
    if (!actor) return;
    const entry: SupervisorActivityLog = {
      id: `sal-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      supervisorName: actor,
      groupId: groupIdOverride ?? session?.groupId,
      actionType,
      summary,
      timestamp: new Date().toISOString(),
    };
    setSupervisorActivityLogs((prev) => [entry, ...prev].slice(0, 400));
  };

  const loginSession = (next: AuthSession) => {
    setSession(next);
    if (next.studentId) {
      setActiveStudentId(next.studentId);
    }
    if (next.groupId) {
      setActiveSupervisorGroupId(next.groupId);
    }
    if (next.role === 'supervisor' || next.role === 'committee') {
      trackSupervisorActivity('login', 'دخول إلى المنصة', next.displayName, next.groupId);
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

  const deleteSupervisorInvoice = (invoiceId: string) => {
    const target = invoices.find((inv) => inv.id === invoiceId);
    if (!target) return;
    if (target.status !== 'pending') {
      notify('لا يمكن التراجع عن فاتورة تمت مراجعتها مسبقاً.', 'amber');
      return;
    }
    setInvoices((prev) => prev.filter((inv) => inv.id !== invoiceId));
    notify(`تم التراجع عن الفاتورة "${target.vendor}" وحذفها.`, 'amber');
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
    const cutoff = evaluateRequestCutoff();
    const req: PurchaseRequest = {
      ...payload,
      id: `pr-${Date.now()}`,
      status: 'pending',
      deliveryWindow: payload.deliveryWindow ?? cutoff.deliveryWindow,
      createdAt: 'الآن',
    };
    setPurchaseRequests((prev) => [req, ...prev]);
    notify(
      cutoff.isAfterWednesday
        ? `تم رفع طلب «${payload.itemTitle}» — تنبيه: نظراً لتقديمه بعد الأربعاء سيُنفّذ في الأسبوع القادم.`
        : `تم رفع طلب المشتريات "${payload.itemTitle}" إلى إدارة الخدمات المساندة.`,
      cutoff.isAfterWednesday ? 'amber' : 'emerald'
    );
  };

  const updatePurchaseStatus = (
    id: string,
    status: PurchaseStatus,
    actualCost?: number,
    logToFinance?: boolean,
    reviewNote?: string
  ) => {
    const target = purchaseRequests.find((r) => r.id === id);
    if (!target) return;

    const finalCost =
      typeof actualCost === 'number' && actualCost > 0
        ? actualCost
        : target.actualCost ?? target.estimatedCost;

    const shouldRecordFinance = Boolean(logToFinance && !target.loggedToFinance && finalCost > 0);
    const trimmedNote = reviewNote !== undefined ? reviewNote.trim() : undefined;
    const reviewer = session?.displayName || 'مسؤول المشتريات';

    setPurchaseRequests((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status,
              actualCost: finalCost,
              loggedToFinance: r.loggedToFinance || shouldRecordFinance,
              reviewNote: trimmedNote !== undefined ? trimmedNote || undefined : r.reviewNote,
              reviewedBy: status === 'rejected' || status === 'delivered' || status === 'purchasing' ? reviewer : r.reviewedBy,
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
        recordedBy: reviewer,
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
      notify(
        status === 'rejected'
          ? `تم رد طلب المشتريات "${target.itemTitle}" مع الملاحظات للمشرف.`
          : `تم تحديث حالة طلب المشتريات إلى "${label}".`,
        status === 'rejected' ? 'amber' : 'emerald'
      );
    }
  };

  const deletePurchaseRequest = (id: string) => {
    const target = purchaseRequests.find((r) => r.id === id);
    if (!target) return;
    if (target.status !== 'pending') {
      notify('لا يمكن التراجع عن طلب مشتريات قيد التنفيذ أو مكتمل.', 'amber');
      return;
    }
    setPurchaseRequests((prev) => prev.filter((r) => r.id !== id));
    notify(`تم التراجع عن طلب المشتريات "${target.itemTitle}" وحذفه.`, 'amber');
  };

  const addDesignRequest = (payload: Omit<DesignRequest, 'id' | 'status' | 'createdAt'>) => {
    const cutoff = evaluateRequestCutoff();
    const req: DesignRequest = {
      ...payload,
      id: `dr-${Date.now()}`,
      status: 'pending',
      deliveryWindow: payload.deliveryWindow ?? cutoff.deliveryWindow,
      createdAt: 'الآن',
    };
    setDesignRequests((prev) => [req, ...prev]);
    notify(
      cutoff.isAfterWednesday
        ? `تم إرسال طلب التصميم «${payload.title}» — تنبيه: بعد الأربعاء سيُنفّذ للأسبوع القادم.`
        : `تم إرسال طلب التصميم "${payload.title}" إلى المسؤول الإعلامي.`,
      cutoff.isAfterWednesday ? 'amber' : 'emerald'
    );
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
    status: AttendanceStatus | null
  ) => {
    const key = `${weekNumber}:${supervisorId}`;
    setSupervisorAttendanceState((prev) => {
      const next = { ...prev };
      if (!status) {
        delete next[key];
      } else {
        next[key] = status;
      }
      return next;
    });
    if (!status) {
      notify(`تم مسح تحضير المشرف للأسبوع ${weekNumber}.`, 'amber');
      return;
    }
    const statusAr = status === 'present' ? 'حاضر' : status === 'late' ? 'متأخر' : 'غائب';
    notify(`تم تسجيل تحضير المشرف (${statusAr}) للأسبوع ${weekNumber}.`);
  };

  const clearSupervisorWeekAttendance = (weekNumber: number) => {
    const prefix = `${weekNumber}:`;
    setSupervisorAttendanceState((prev) => {
      const next: SupervisorAttendanceMap = {};
      Object.entries(prev).forEach(([k, v]) => {
        if (!k.startsWith(prefix)) next[k] = v;
      });
      return next;
    });
    notify(`تم تفريغ تحضير المشرفين للأسبوع ${weekNumber}.`, 'amber');
  };

  const getSupervisorAttendance = (
    weekNumber: number,
    supervisorId: string
  ): AttendanceStatus | undefined => {
    return supervisorAttendance[`${weekNumber}:${supervisorId}`];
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

  const getStudentAttendanceStreak = (student: Student): number => {
    let streak = 0;
    let sawAbsent = false;

    // Walk backwards from active week through week 1
    for (let w = activeWeek; w >= 1; w--) {
      const status = weeklyAttendance[`${w}:${student.id}`];
      if (!status) {
        // Ignore current unmarked week; stop only if we already counted a newer marked week or keep checking
        continue;
      }
      if (status === 'absent') {
        sawAbsent = true;
        break;
      }
      streak += 1;
    }

    // If no absence stopped the streak inside weeklyAttendance, continue backwards through recentAttendance
    if (!sawAbsent && Array.isArray(student.recentAttendance)) {
      for (let i = student.recentAttendance.length - 1; i >= 0; i--) {
        const status = student.recentAttendance[i];
        if (status === 'absent') break;
        streak += 1;
      }
    }

    return streak;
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
    const wasUniform = Boolean(weeklyUniform[key]);
    const shouldStripUniform = status === 'absent' && wasUniform;
    const uniformDelta = shouldStripUniform ? -STUDENT_UNIFORM_POINTS : 0;
    const delta = nextPoints - prevPoints + uniformDelta;

    setWeeklyAttendanceState((prev) => {
      const next = { ...prev };
      if (!status) {
        delete next[key];
      } else {
        next[key] = status;
      }
      return next;
    });

    if (shouldStripUniform) {
      setWeeklyUniformState((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }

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
        : shouldStripUniform
        ? `غياب الأسبوع ${weekNumber} (وإزالة نقاط الزي)`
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
      shouldStripUniform
        ? `تم تسجيل ${studentName} (غائب) وإزالة الزي تلقائياً${deltaLabel}.`
        : `تم تسجيل ${studentName} (${statusAr}) للأسبوع ${weekNumber}${deltaLabel}.`,
      status === 'absent' ? 'amber' : 'emerald'
    );
  };

  const getStudentWeekUniform = (weekNumber: number, studentId: string): boolean => {
    return Boolean(weeklyUniform[`${weekNumber}:${studentId}`]);
  };

  const setStudentWeekUniform = (weekNumber: number, studentId: string, worn: boolean) => {
    const key = `${weekNumber}:${studentId}`;
    const target = students.find((s) => s.id === studentId);
    const studentName = target ? target.name.split(' ')[0] : '';
    const currentStatus = weeklyAttendance[key];

    if (worn && currentStatus === 'absent') {
      notify(`لا يمكن احتساب الزي للطالب ${studentName} لأنه مسجّل غائباً.`, 'amber');
      return;
    }

    const prevWorn = Boolean(weeklyUniform[key]);
    if (prevWorn === worn) return;

    const delta = worn ? STUDENT_UNIFORM_POINTS : -STUDENT_UNIFORM_POINTS;

    setWeeklyUniformState((prev) => {
      const next = { ...prev };
      if (!worn) {
        delete next[key];
      } else {
        next[key] = true;
      }
      return next;
    });

    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId ? { ...s, points: Math.max(0, s.points + delta) } : s
      )
    );

    if (target) {
      const logEntry: PointLog = {
        id: `pl-uni-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        studentId,
        groupId: target.groupId,
        amount: delta,
        reason: worn
          ? `لبس الزي — الأسبوع ${weekNumber}`
          : `إلغاء احتساب الزي — الأسبوع ${weekNumber}`,
        awardedBy: session?.displayName || 'نظام التحضير التلقائي',
        note: `تحديث تلقائي لنقاط الزي (${delta > 0 ? `+${delta}` : delta} نقطة)`,
        timestamp: 'الآن',
      };
      setPointLogs((prev) => [logEntry, ...prev]);
    }

    notify(
      worn
        ? `تم احتساب الزي للطالب ${studentName} (+${STUDENT_UNIFORM_POINTS} نقطة).`
        : `تم إلغاء الزي للطالب ${studentName} (-${STUDENT_UNIFORM_POINTS} نقطة).`,
      worn ? 'emerald' : 'amber'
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
    visibleToTarget?: boolean;
    targetKind?: 'group' | 'committee';
    targetLabel?: string;
  }) => {
    const evaluatorName = session?.displayName || 'الإدارة';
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
        visibleToTarget:
          payload.visibleToTarget !== undefined
            ? payload.visibleToTarget
            : existingIdx >= 0
            ? prev[existingIdx].visibleToTarget
            : false,
        targetKind: payload.targetKind ?? 'group',
        targetLabel: payload.targetLabel,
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

  const toggleEvaluationVisibility = (evalId: string) => {
    let nextVisible = false;
    setProgramEvaluations((prev) =>
      prev.map((ev) => {
        if (ev.id !== evalId) return ev;
        nextVisible = !ev.visibleToTarget;
        return { ...ev, visibleToTarget: nextVisible };
      })
    );
    notify(
      nextVisible
        ? 'تم إظهار التقييم للجهة المعنية (المشرف / اللجنة).'
        : 'تم إخفاء التقييم وحصره على الإدارة فقط.',
      nextVisible ? 'emerald' : 'amber'
    );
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
      targetMode: payload.targetMode ?? 'all',
    };
    setGroupPrograms((prev) => [prog, ...prev]);
    const scopeLabel =
      prog.targetMode === 'subgroups'
        ? 'للمجموعات الداخلية المحددة'
        : prog.targetMode === 'students'
        ? 'للطلاب المحددين'
        : `لجميع طلاب ${GROUP_MAP[payload.groupId].name}`;
    notify(`تم نشر برنامج "${payload.title}" وظهرت خطواته مباشرة ${scopeLabel}.`);
  };

  const appendGroupProgramItem = (programId: string, item: Omit<GroupProgramItem, 'id'>) => {
    const newItem: GroupProgramItem = {
      ...item,
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: item.title.trim(),
      description: item.description?.trim() || undefined,
      youtubeUrl: item.youtubeUrl?.trim() || undefined,
      readingQuestions: item.readingQuestions?.map((q) => q.trim()).filter(Boolean),
      points: Math.max(5, Number(item.points) || 15),
    };
    setGroupPrograms((prev) =>
      prev.map((p) => (p.id === programId ? { ...p, items: [...p.items, newItem] } : p))
    );
    notify(`تمت إضافة «${newItem.title}» إلى البرنامج المنشور وتحديثه لدى الطلاب.`);
  };

  const deleteGroupProgramItem = (programId: string, itemId: string) => {
    setGroupPrograms((prev) =>
      prev.map((p) =>
        p.id === programId ? { ...p, items: p.items.filter((it) => it.id !== itemId) } : p
      )
    );
    notify('تم حذف الخطوة من البرنامج.', 'amber');
  };

  const deleteGroupProgram = (programId: string) => {
    setGroupPrograms((prev) => prev.filter((p) => p.id !== programId));
    notify('تم حذف البرنامج من قائمة برامج المجموعة.', 'amber');
  };

  /* === Internal Sub-Groups inside each Group === */
  const createSubGroup = (groupId: GroupId, name: string, accentHex = '#0b5d44') => {
    const clean = name.trim();
    if (!clean) return;
    const team: GroupSubTeam = {
      id: `sg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      groupId,
      name: clean,
      accentHex,
      studentIds: [],
      bonusPoints: 0,
      createdAt: 'الآن',
    };
    setSubGroups((prev) => [...prev, team]);
    notify(`تم إنشاء المجموعة الداخلية «${clean}» داخل ${GROUP_MAP[groupId].name}.`);
  };

  const updateSubGroup = (
    subGroupId: string,
    patch: { name?: string; accentHex?: string }
  ) => {
    setSubGroups((prev) =>
      prev.map((sg) =>
        sg.id === subGroupId
          ? {
              ...sg,
              name: patch.name !== undefined ? patch.name.trim() || sg.name : sg.name,
              accentHex: patch.accentHex ?? sg.accentHex,
            }
          : sg
      )
    );
    notify('تم تحديث بيانات المجموعة الداخلية.');
  };

  const deleteSubGroup = (subGroupId: string) => {
    setSubGroups((prev) => prev.filter((sg) => sg.id !== subGroupId));
    setSubGroupPointLogs((prev) => prev.filter((lg) => lg.subGroupId !== subGroupId));
    notify('تم حذف المجموعة الداخلية.', 'amber');
  };

  const assignStudentToSubGroup = (
    groupId: GroupId,
    studentId: string,
    subGroupId: string | null
  ) => {
    setSubGroups((prev) =>
      prev.map((sg) => {
        if (sg.groupId !== groupId) return sg;
        const withoutStudent = sg.studentIds.filter((id) => id !== studentId);
        if (subGroupId && sg.id === subGroupId) {
          return { ...sg, studentIds: [...withoutStudent, studentId] };
        }
        return { ...sg, studentIds: withoutStudent };
      })
    );
  };

  const awardSubGroupPoints = (
    subGroupId: string,
    amount: number,
    reason: string,
    awardedBy?: string,
    distributeToStudents = false
  ) => {
    const cleanAmt = Math.round(amount);
    if (!cleanAmt) return;
    const team = subGroups.find((sg) => sg.id === subGroupId);
    if (!team) return;
    const cleanReason = reason.trim() || (cleanAmt > 0 ? 'نقاط تميز للمجموعة الداخلية' : 'خصم نقاط');
    const actor = awardedBy || session?.displayName || 'مشرف المجموعة';

    if (distributeToStudents && team.studentIds.length > 0) {
      awardPoints({
        studentIds: team.studentIds,
        amount: cleanAmt,
        reason: `${cleanReason} (فريق ${team.name})`,
        awardedBy: actor,
      });
    } else {
      setSubGroups((prev) =>
        prev.map((sg) =>
          sg.id === subGroupId ? { ...sg, bonusPoints: sg.bonusPoints + cleanAmt } : sg
        )
      );
      notify(
        `${cleanAmt > 0 ? 'تمت إضافة +' : 'تم خصم '}${cleanAmt} نقطة ${
          cleanAmt > 0 ? 'إلى' : 'من'
        } رصيد «${team.name}» مباشرة.`
      );
    }

    const log: SubGroupPointLog = {
      id: `sgl-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      groupId: team.groupId,
      subGroupId,
      amount: cleanAmt,
      reason: cleanReason,
      awardedBy: actor,
      distributedToStudents: distributeToStudents && team.studentIds.length > 0,
      timestamp: 'الآن',
    };
    setSubGroupPointLogs((prev) => [log, ...prev].slice(0, 100));
  };

  const submitProgramItem = (
    studentId: string,
    programId: string,
    itemId: string,
    payload: { photoProofDataUrl?: string; textResponse?: string; readingAnswers?: string[] }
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
        readingAnswers: payload.readingAnswers ?? prev[key]?.readingAnswers,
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
    targetScope = 'student',
    groupId,
    author,
    category,
    content,
    positiveTraits,
    negativeTraits,
    traitPlans,
    treatmentPlan,
    referredToConsultant,
  }: AddNotePayload) => {
    const trimmed = content.trim();
    const cleanedTraitPlans: TraitPlanItem[] = (traitPlans ?? [])
      .filter((item) => item.trait.trim().length > 0)
      .map((item) => ({
        trait: item.trait.trim(),
        kind: item.kind,
        plan: item.plan.trim(),
        completed: Boolean(item.completed),
        impactRating: item.impactRating,
        isAdditional: item.isAdditional,
        addedAt: item.addedAt,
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
      targetScope,
      groupId,
      author,
      category,
      content: trimmed,
      dateLabel: 'اليوم · الآن',
      positiveTraits: pos,
      negativeTraits: neg,
      traitPlans: cleanedTraitPlans.length > 0 ? cleanedTraitPlans : undefined,
      treatmentPlan: plan || undefined,
      treatmentCompleted: false,
      referredToConsultant: Boolean(referredToConsultant),
      referredAt: referredToConsultant ? 'الآن' : undefined,
      consultantStatus: referredToConsultant ? 'open' : undefined,
    };
    setNotes((prev) => [newNote, ...prev]);
    if (session?.role === 'supervisor') {
      trackSupervisorActivity(
        'note',
        referredToConsultant ? 'تدوين ملاحظة وإحالتها للمستشار' : 'تدوين ملاحظة تربوية'
      );
    }
    notify(
      referredToConsultant
        ? 'تم حفظ الملاحظة التربوية وإحالتها مباشرة للمستشار التربوي.'
        : targetScope === 'group'
        ? 'تم حفظ الملاحظة التربوية وخطط التطوير والعلاج للمجموعة كاملة.'
        : 'تم حفظ الملاحظة التربوية وخطط التطوير والعلاج في سجل الطالب.'
    );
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

  const addNoteFollowUpPlan = (
    noteId: string,
    payload: { trait: string; kind: 'positive' | 'negative'; plan: string }
  ) => {
    const cleanPlan = payload.plan.trim();
    const cleanTrait = payload.trait.trim();
    if (!cleanPlan || !cleanTrait) return;

    setNotes((prev) =>
      prev.map((n) => {
        if (n.id !== noteId) return n;
        const basePlans: TraitPlanItem[] =
          n.traitPlans && n.traitPlans.length > 0
            ? [...n.traitPlans]
            : [
                ...(n.treatmentPlan
                  ? [
                      {
                        trait: 'خطة المتابعة السابقة',
                        kind: 'negative' as const,
                        plan: n.treatmentPlan,
                        completed: Boolean(n.treatmentCompleted),
                        impactRating: n.treatmentImpact,
                      },
                    ]
                  : []),
              ];
        basePlans.push({
          trait: cleanTrait,
          kind: payload.kind,
          plan: cleanPlan,
          completed: false,
          isAdditional: true,
          addedAt: 'خطة إضافية · الآن',
        });
        return { ...n, traitPlans: basePlans };
      })
    );
    notify('تمت إضافة خطة التطوير/العلاج الإضافية إلى الملاحظة وملف الطالب.');
  };

  const setNoteTraitImpact = (
    noteId: string,
    traitIndex: number,
    rating: PlanImpactRating | undefined
  ) => {
    setNotes((prev) =>
      prev.map((n) => {
        if (n.id !== noteId || !n.traitPlans) return n;
        const updated = n.traitPlans.map((tp, idx) =>
          idx === traitIndex ? { ...tp, impactRating: rating } : tp
        );
        return { ...n, traitPlans: updated };
      })
    );
    notify('تم حفظ تقييم أثر الخطة.');
  };

  const setNoteTreatmentImpact = (noteId: string, rating: PlanImpactRating | undefined) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === noteId ? { ...n, treatmentImpact: rating } : n))
    );
    notify('تم حفظ تقييم أثر الخطة.');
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

  /* === Full-Semester Calendar Actions (الرزنامة الفصلية — تحرير الإدارة) === */
  const updateCalendarConfig = (patch: Partial<SemesterCalendarConfig>) => {
    setCalendarConfigState((prev) => ({ ...prev, ...patch }));
    notify('تم تحديث إعدادات الرزنامة الفصلية بنجاح.');
  };

  const toggleCalendarProgramSaturday = (isoDate: string) => {
    setCalendarConfigState((prev) => {
      const exists = prev.disabledProgramSaturdays.includes(isoDate);
      const nextDisabled = exists
        ? prev.disabledProgramSaturdays.filter((d) => d !== isoDate)
        : [...prev.disabledProgramSaturdays, isoDate];
      return { ...prev, disabledProgramSaturdays: nextDisabled };
    });
    notify('تم تحديث حالة يوم السبت في الرزنامة.');
  };

  const addCalendarEvent = (payload: Omit<SemesterCalendarEvent, 'id' | 'createdBy'>) => {
    const cleanTitle = payload.title.trim();
    if (!cleanTitle || !payload.startDate) return;
    const item: SemesterCalendarEvent = {
      ...payload,
      id: `cal-ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle,
      endDate:
        payload.endDate && payload.endDate >= payload.startDate ? payload.endDate : undefined,
      visibleTo: payload.visibleTo.length > 0 ? payload.visibleTo : ['admin'],
      targetGroupId: payload.targetGroupId ?? 'all',
      createdBy: session?.displayName || 'الإدارة العامة',
    };
    setCalendarEvents((prev) =>
      [...prev, item].sort((a, b) => a.startDate.localeCompare(b.startDate))
    );
    notify(`تمت إضافة «${cleanTitle}» إلى الرزنامة الفصلية.`);
  };

  const updateCalendarEvent = (
    eventId: string,
    patch: Partial<Omit<SemesterCalendarEvent, 'id'>>
  ) => {
    setCalendarEvents((prev) =>
      prev
        .map((ev) => {
          if (ev.id !== eventId) return ev;
          const nextStart = patch.startDate ?? ev.startDate;
          const rawEnd = patch.endDate !== undefined ? patch.endDate : ev.endDate;
          return {
            ...ev,
            ...patch,
            startDate: nextStart,
            endDate: rawEnd && rawEnd >= nextStart ? rawEnd : undefined,
          };
        })
        .sort((a, b) => a.startDate.localeCompare(b.startDate))
    );
    notify('تم حفظ تعديلات الحدث في الرزنامة الفصلية.');
  };

  const deleteCalendarEvent = (eventId: string) => {
    setCalendarEvents((prev) => prev.filter((ev) => ev.id !== eventId));
    notify('تم حذف الحدث من الرزنامة الفصلية.', 'amber');
  };

  /* === Supervisor Program Questions (أسئلة حول البرنامج) === */
  const addProgramQuestion = (payload: Omit<ProgramQuestion, 'id' | 'createdAt'>) => {
    const cleanPrompt = payload.prompt.trim();
    const cleanProgramTitle = payload.programTitle.trim();
    if (!cleanPrompt || !cleanProgramTitle) return;

    const cleanOptions =
      payload.kind === 'multiple_choice'
        ? (payload.options ?? []).map((o) => o.trim()).filter(Boolean)
        : undefined;

    if (payload.kind === 'multiple_choice' && (!cleanOptions || cleanOptions.length < 2)) {
      notify('يرجى إضافة خيارين على الأقل لسؤال الاختيار من متعدد.', 'amber');
      return;
    }

    const question: ProgramQuestion = {
      ...payload,
      id: `pq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      programTitle: cleanProgramTitle,
      prompt: cleanPrompt,
      options: cleanOptions,
      correctOptionIndex:
        payload.kind === 'multiple_choice'
          ? Math.min(payload.correctOptionIndex ?? 0, (cleanOptions?.length ?? 1) - 1)
          : undefined,
      points: Math.max(1, Math.round(payload.points || 10)),
      createdAt: new Date().toLocaleDateString('ar-SA'),
    };

    setProgramQuestions((prev) => [question, ...prev]);
    notify(`تم نشر سؤال «${cleanProgramTitle}» لطلاب المجموعة (${question.points} نقطة).`);
  };

  const deleteProgramQuestion = (questionId: string) => {
    setProgramQuestions((prev) => prev.filter((q) => q.id !== questionId));
    setProgramQuestionAnswers((prev) => {
      const next: Record<string, ProgramQuestionAnswer> = {};
      Object.entries(prev).forEach(([key, val]) => {
        if (val.questionId !== questionId) {
          next[key] = val;
        }
      });
      return next;
    });
    notify('تم حذف السؤال من المجموعة.', 'amber');
  };

  const answerProgramQuestion = (
    studentId: string,
    questionId: string,
    payload: { selectedOptionIndex?: number; textAnswer?: string }
  ): { correct: boolean; pointsAwarded: number; alreadyAnswered?: boolean } => {
    const question = programQuestions.find((q) => q.id === questionId);
    if (!question) {
      return { correct: false, pointsAwarded: 0 };
    }

    const key = `${studentId}:${questionId}`;
    const existing = programQuestionAnswers[key];
    if (existing && existing.isCorrect) {
      return { correct: true, pointsAwarded: existing.pointsAwarded, alreadyAnswered: true };
    }

    const answeredAt = new Date().toLocaleString('ar-SA', {
      hour: '2-digit',
      minute: '2-digit',
      day: 'numeric',
      month: 'short',
    });

    if (question.kind === 'multiple_choice') {
      const chosen = payload.selectedOptionIndex;
      const isCorrect =
        typeof chosen === 'number' && chosen === (question.correctOptionIndex ?? 0);

      setProgramQuestionAnswers((prev) => ({
        ...prev,
        [key]: {
          questionId,
          studentId,
          selectedOptionIndex: chosen,
          isCorrect,
          pointsAwarded: isCorrect ? question.points : 0,
          answeredAt,
        },
      }));

      if (isCorrect) {
        const student = students.find((s) => s.id === studentId);
        setStudents((prev) =>
          prev.map((s) =>
            s.id === studentId ? { ...s, points: s.points + question.points } : s
          )
        );
        const logEntry: PointLog = {
          id: `pl-pq-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          studentId,
          groupId: question.groupId,
          amount: question.points,
          reason: `إجابة صحيحة على سؤال برنامج: ${question.programTitle}`,
          awardedBy: question.createdBy,
          timestamp: 'الآن',
          note: question.prompt,
        };
        setPointLogs((prev) => [logEntry, ...prev]);
        notify(
          `أحسنت${student ? ` يا ${student.name.split(' ')[0]}` : ''}! إجابة صحيحة وأضيفت لك ${question.points} نقطة.`
        );
        return { correct: true, pointsAwarded: question.points };
      }

      notify('إجابة غير صحيحة، حاول مرة أخرى وستكسب النقاط بإذن الله.', 'amber');
      return { correct: false, pointsAwarded: 0 };
    }

    // Open text answer — award points immediately upon non-empty submission
    const cleanText = (payload.textAnswer ?? '').trim();
    if (!cleanText) {
      notify('يرجى كتابة إجابتك أولاً قبل الإرسال.', 'amber');
      return { correct: false, pointsAwarded: 0 };
    }

    setProgramQuestionAnswers((prev) => ({
      ...prev,
      [key]: {
        questionId,
        studentId,
        textAnswer: cleanText,
        isCorrect: true,
        pointsAwarded: question.points,
        answeredAt,
      },
    }));
    const student = students.find((s) => s.id === studentId);
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId ? { ...s, points: s.points + question.points } : s
      )
    );
    const logEntry: PointLog = {
      id: `pl-pq-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      studentId,
      groupId: question.groupId,
      amount: question.points,
      reason: `إجابة على سؤال برنامج: ${question.programTitle}`,
      awardedBy: question.createdBy,
      timestamp: 'الآن',
      note: cleanText,
    };
    setPointLogs((prev) => [logEntry, ...prev]);
    notify(
      `شكراً لمشاركتك${student ? ` يا ${student.name.split(' ')[0]}` : ''}! تم حفظ إجابتك وإضافة ${question.points} نقطة.`
    );
    return { correct: true, pointsAwarded: question.points };
  };

  /* === Weekly Meeting Media Summaries (يوتيوب وإنستغرام الأسبوعي لولي الأمر) === */
  const getWeeklyMediaSummary = (weekNumber: number): WeeklyMediaSummary | null => {
    return weeklyMediaSummaries[String(weekNumber)] ?? null;
  };

  const saveWeeklyMediaSummary = (
    weekNumber: number,
    payload: {
      youtubeUrl?: string;
      youtubeTitle?: string;
      instagramUrl?: string;
      instagramCaption?: string;
    }
  ) => {
    const rawYt = (payload.youtubeUrl ?? '').trim();
    const rawIg = (payload.instagramUrl ?? '').trim();

    if (rawYt && !getSafeYouTubeExternalUrl(rawYt)) {
      notify('رابط يوتيوب غير صالح — يرجى لصق رابط فيديو يوتيوب صحيح.', 'amber');
      return;
    }
    if (rawIg && !getSafeInstagramExternalUrl(rawIg)) {
      notify('رابط إنستغرام غير صالح — يرجى لصق رابط منشور أو ريل إنستغرام صحيح.', 'amber');
      return;
    }

    const safeYt = rawYt ? getSafeYouTubeExternalUrl(rawYt) ?? undefined : undefined;
    const safeIg = rawIg ? getSafeInstagramExternalUrl(rawIg) ?? undefined : undefined;

    if (!safeYt && !safeIg) {
      clearWeeklyMediaSummary(weekNumber);
      return;
    }

    const record: WeeklyMediaSummary = {
      weekNumber,
      youtubeUrl: safeYt,
      youtubeTitle: payload.youtubeTitle?.trim() || undefined,
      instagramUrl: safeIg,
      instagramCaption: payload.instagramCaption?.trim() || undefined,
      updatedBy: session?.displayName || 'الإدارة / الخدمات المساندة',
      updatedAt: new Date().toLocaleDateString('ar-SA'),
    };

    setWeeklyMediaSummaries((prev) => ({
      ...prev,
      [String(weekNumber)]: record,
    }));
    notify(`تم حفظ ملخص فيديو وصور الأسبوع ${weekNumber} ليظهر في بوابة ولي الأمر.`);
  };

  const clearWeeklyMediaSummary = (weekNumber: number) => {
    setWeeklyMediaSummaries((prev) => {
      const next = { ...prev };
      delete next[String(weekNumber)];
      return next;
    });
    notify(`تم مسح ميديا الأسبوع ${weekNumber}.`, 'amber');
  };

  /* === Multi-Semester Archiving, Switching & Per-Semester Excel Curriculum Bag === */
  const activeSemester = useMemo<SemesterArchiveSnapshot>(() => {
    const found = semesters.find((s) => s.id === activeSemesterId) ?? semesters[0];
    return {
      ...found,
      semesterWeeks,
      activeWeek,
      curriculumGoals,
      curriculumPlans,
      timeSlots,
      scheduleGrid,
      approvedSchedules,
      competitions,
      notes,
      pointLogs,
      messages,
      invoices,
      financeTransactions,
      purchaseRequests,
      designRequests,
      supervisorAttendance,
      weeklyAttendance,
      programEvaluations,
      parentContactedLog,
      weeklyPartnershipCards,
      completedToolkitByGroup,
      groupPrograms,
      programSubmissions,
      programQuestions,
      programQuestionAnswers,
      weeklyMediaSummaries,
      tripPlans,
      calendarConfig,
      calendarEvents,
      studentSnapshots: extractStudentSnapshots(students),
    };
  }, [
    semesters,
    activeSemesterId,
    semesterWeeks,
    activeWeek,
    curriculumGoals,
    curriculumPlans,
    timeSlots,
    scheduleGrid,
    approvedSchedules,
    competitions,
    notes,
    pointLogs,
    messages,
    invoices,
    financeTransactions,
    purchaseRequests,
    designRequests,
    supervisorAttendance,
    weeklyAttendance,
    programEvaluations,
    parentContactedLog,
    weeklyPartnershipCards,
    completedToolkitByGroup,
    groupPrograms,
    programSubmissions,
    programQuestions,
    programQuestionAnswers,
    weeklyMediaSummaries,
    tripPlans,
    calendarConfig,
    calendarEvents,
    students,
  ]);

  const hydrateFromSemesterSnapshot = (snap: SemesterArchiveSnapshot) => {
    setSemesterWeeksState(snap.semesterWeeks);
    setActiveWeekState(snap.activeWeek);
    setCurriculumGoals(snap.curriculumGoals);
    setCurriculumPlans(snap.curriculumPlans);
    setTimeSlots(snap.timeSlots);
    setScheduleGrid(snap.scheduleGrid);
    setApprovedSchedules(snap.approvedSchedules);
    setCompetitions(snap.competitions);
    setNotes(snap.notes);
    setPointLogs(snap.pointLogs);
    setMessages(snap.messages);
    setInvoices(snap.invoices);
    setFinanceTransactions(snap.financeTransactions);
    setPurchaseRequests(snap.purchaseRequests);
    setDesignRequests(snap.designRequests);
    setSupervisorAttendanceState(snap.supervisorAttendance);
    setWeeklyAttendanceState(snap.weeklyAttendance);
    setProgramEvaluations(snap.programEvaluations);
    setParentContactedLog(snap.parentContactedLog);
    setWeeklyPartnershipCards(snap.weeklyPartnershipCards);
    setCompletedToolkitByGroup(snap.completedToolkitByGroup);
    setGroupPrograms(snap.groupPrograms);
    setProgramSubmissions(snap.programSubmissions);
    setProgramQuestions(Array.isArray(snap.programQuestions) ? snap.programQuestions : []);
    setProgramQuestionAnswers(snap.programQuestionAnswers ?? {});
    setWeeklyMediaSummaries(snap.weeklyMediaSummaries ?? {});
    setTripPlans(snap.tripPlans);
    setCalendarConfigState(snap.calendarConfig);
    setCalendarEvents(snap.calendarEvents);
    setStudents((prev) => applyStudentSnapshots(prev, snap.studentSnapshots));
  };

  const switchSemester = (targetSemesterId: string) => {
    if (targetSemesterId === activeSemesterId) return;
    const targetSnap = semesters.find((s) => s.id === targetSemesterId);
    if (!targetSnap) return;

    // Persist current live state back into its semester slot before switching
    setSemesters((prev) =>
      prev.map((sem) => (sem.id === activeSemesterId ? activeSemester : sem))
    );
    setActiveSemesterId(targetSemesterId);
    hydrateFromSemesterSnapshot(targetSnap);
    notify(
      targetSnap.isArchived
        ? `تم فتح أرشيف «${targetSnap.name}» للمراجعة والمقارنة.`
        : `تم الانتقال إلى الفصل النشط «${targetSnap.name}».`
    );
  };

  const createNewSemester = (payload: CreateNewSemesterPayload) => {
    const cleanName = payload.name.trim();
    if (!cleanName) return;

    const newSemesterId = `sem-${Date.now()}`;
    const newGoals: CurriculumGoal[] =
      payload.curriculumMode === 'excel'
        ? payload.importedGoals ?? []
        : payload.curriculumMode === 'copy_current'
        ? curriculumGoals.map((g, idx) => ({
            ...g,
            id: `goal-${newSemesterId}-${idx + 1}`,
            indicators: [...g.indicators],
          }))
        : [];

    const nextStudents: Student[] = students.map((s) => ({
      ...s,
      points: payload.resetStudentPoints ? 0 : s.points,
      feeStatus: payload.resetStudentFees ? 'unpaid' : s.feeStatus,
      feePaidDate: payload.resetStudentFees ? undefined : s.feePaidDate,
      recordedSessionsAttended: 0,
      recordedSessionsTotal: 0,
      baseAttendanceRate: 100,
      recentAttendance: [],
      todayAttendance: undefined,
      weeklyTasks: [],
      homeActivityDone: false,
      honored: false,
    }));

    const newCalendarConfig: SemesterCalendarConfig = {
      semesterTitle: `${cleanName}${payload.academicYear ? ` (${payload.academicYear})` : ''}`,
      startDate: payload.startDate,
      endDate: payload.endDate,
      programTimeLabel: payload.programTimeLabel.trim() || '١:٣٠ م – ٧:٠٠ م',
      disabledProgramSaturdays: [],
    };

    const newCalendarEvents: SemesterCalendarEvent[] = [
      {
        id: `cal-ev-${newSemesterId}-open`,
        title: `انطلاقة ${cleanName}`,
        type: 'program',
        startDate: payload.startDate,
        timeLabel: newCalendarConfig.programTimeLabel,
        location: 'مقر مشروع غراس',
        notes: 'بداية الفصل الدراسي الجديد واستقبال الطلاب وأولياء الأمور.',
        visibleTo: ['admin', 'supervisors', 'committees', 'parents', 'students'],
        targetGroupId: 'all',
        createdBy: session?.displayName || 'الإدارة العامة',
      },
    ];

    const newSemesterSnapshot: SemesterArchiveSnapshot = {
      id: newSemesterId,
      name: cleanName,
      academicYear: payload.academicYear.trim() || '١٤٤٨هـ',
      startDate: payload.startDate,
      endDate: payload.endDate,
      createdAt: new Date().toLocaleDateString('ar-SA'),
      isArchived: false,
      curriculumBagName:
        payload.curriculumBagName.trim() || `حقيبة ${cleanName}`,
      semesterWeeks: Math.max(4, Math.min(20, payload.semesterWeeks)),
      activeWeek: 1,
      curriculumGoals: newGoals,
      curriculumPlans: buildEmptyCurriculumPlans(),
      timeSlots: DEFAULT_TIME_SLOTS,
      scheduleGrid: {},
      approvedSchedules: {},
      competitions: [],
      notes: [],
      pointLogs: [],
      messages: [],
      invoices: [],
      financeTransactions: [],
      purchaseRequests: [],
      designRequests: [],
      supervisorAttendance: {},
      weeklyAttendance: {},
      programEvaluations: [],
      parentContactedLog: {},
      weeklyPartnershipCards: {},
      completedToolkitByGroup: {},
      groupPrograms: [],
      programSubmissions: {},
      programQuestions: [],
      programQuestionAnswers: {},
      weeklyMediaSummaries: {},
      tripPlans: [],
      calendarConfig: newCalendarConfig,
      calendarEvents: newCalendarEvents,
      studentSnapshots: extractStudentSnapshots(nextStudents),
    };

    // Archive current semester snapshot & prepend new active semester
    const archivedCurrent: SemesterArchiveSnapshot = {
      ...activeSemester,
      isArchived: true,
    };

    setSemesters((prev) => [
      newSemesterSnapshot,
      ...prev.map((sem) =>
        sem.id === activeSemesterId ? archivedCurrent : { ...sem, isArchived: true }
      ),
    ]);
    setActiveSemesterId(newSemesterId);
    setStudents(nextStudents);
    hydrateFromSemesterSnapshot(newSemesterSnapshot);
    notify(
      `تم إطلاق «${cleanName}» بنجاح (${newGoals.length} هدفاً في حقيبة الفصل) وأرشفة الفصل السابق.`
    );
  };

  const importCurriculumBagFromExcel = (
    goals: CurriculumGoal[],
    mode: 'replace' | 'append',
    bagName?: string
  ) => {
    if (goals.length === 0) return;
    const cleanBagName = bagName?.trim();
    if (mode === 'replace') {
      setCurriculumGoals(goals);
      setCurriculumPlans(buildEmptyCurriculumPlans());
    } else {
      setCurriculumGoals((prev) => [...prev, ...goals]);
    }
    if (cleanBagName) {
      setSemesters((prev) =>
        prev.map((sem) =>
          sem.id === activeSemesterId
            ? { ...sem, curriculumBagName: cleanBagName }
            : sem
        )
      );
    }
    notify(
      mode === 'replace'
        ? `تم اعتماد حقيبة الفصل الجديدة من ملف إكسل (${goals.length} هدفاً).`
        : `تمت إضافة ${goals.length} هدفاً من ملف إكسل إلى حقيبة الفصل الحالي.`
    );
  };

  const renameActiveCurriculumBag = (bagName: string) => {
    const trimmed = bagName.trim();
    if (!trimmed) return;
    setSemesters((prev) =>
      prev.map((sem) =>
        sem.id === activeSemesterId ? { ...sem, curriculumBagName: trimmed } : sem
      )
    );
    notify(`تم تحديث مسمى حقيبة الفصل إلى «${trimmed}».`);
  };

  /* === Daily Seerah Quiz Action === */
  const answerDailySeerahQuestion = (
    studentId: string,
    selectedOptionIndex: number
  ): {
    correct: boolean;
    pointsAwarded: number;
    alreadyAnswered?: boolean;
    blockedSaturday?: boolean;
  } => {
    if (isProgramDaySaturday()) {
      notify('اليوم هو يوم البرنامج (السبت) — يعود سؤال السيرة اليومي غداً بإذن الله.', 'amber');
      return { correct: false, pointsAwarded: 0, blockedSaturday: true };
    }

    const student = students.find((s) => s.id === studentId);
    if (!student) {
      return { correct: false, pointsAwarded: 0 };
    }

    const dateKey = getLocalDateKey();
    const answerKey = `${studentId}:${dateKey}`;
    const existing = seerahDailyAnswers[answerKey];
    if (existing) {
      return {
        correct: existing.isCorrect,
        pointsAwarded: existing.pointsAwarded,
        alreadyAnswered: true,
      };
    }

    const question = getDailySeerahQuestion(student.groupId);
    const isCorrect = selectedOptionIndex === question.correctOptionIndex;
    const pointsAwarded = isCorrect ? SEERAH_DAILY_POINTS : 0;
    const answeredAt = new Date().toLocaleString('ar-SA', {
      hour: '2-digit',
      minute: '2-digit',
      day: 'numeric',
      month: 'short',
    });

    setSeerahDailyAnswers((prev) => ({
      ...prev,
      [answerKey]: {
        dateKey,
        studentId,
        questionId: question.id,
        selectedOptionIndex,
        isCorrect,
        pointsAwarded,
        answeredAt,
      },
    }));

    if (isCorrect) {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === studentId ? { ...s, points: s.points + SEERAH_DAILY_POINTS } : s
        )
      );
      const logEntry: PointLog = {
        id: `pl-sr-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        studentId,
        groupId: student.groupId,
        amount: SEERAH_DAILY_POINTS,
        reason: 'إجابة صحيحة على سؤال السيرة النبوية اليومي',
        awardedBy: 'تحدي السيرة اليومي',
        timestamp: 'الآن',
        note: question.prompt,
      };
      setPointLogs((prev) => [logEntry, ...prev]);
      notify(
        `أحسنت يا ${student.name.split(' ')[0]}! إجابة صحيحة في السيرة النبوية (+${SEERAH_DAILY_POINTS} نقطتين).`
      );
    } else {
      notify('حظاً أوفر اليوم! اقرأ الفائدة وتعرّف على الإجابة الصحيحة، وغداً سؤال جديد.', 'amber');
    }

    return { correct: isCorrect, pointsAwarded };
  };

  /* === Targeted Personalized Announcements Actions === */
  const sendAnnouncement = (payload: {
    title: string;
    bodyTemplate: string;
    recipients: AnnouncementRecipient[];
  }) => {
    const cleanTitle = payload.title.trim();
    const cleanBody = payload.bodyTemplate.trim();
    if (!cleanTitle || !cleanBody || payload.recipients.length === 0) {
      notify('يرجى إدخال عنوان الرسالة ونصها وتحديد مستلم واحد على الأقل.', 'amber');
      return;
    }

    // Deduplicate recipients by key
    const uniqueMap = new Map<string, AnnouncementRecipient>();
    payload.recipients.forEach((r) => {
      if (!uniqueMap.has(r.key)) uniqueMap.set(r.key, r);
    });
    const recipients = Array.from(uniqueMap.values());

    const senderName = session?.displayName || 'إدارة غراس';
    const senderRoleLabel =
      session?.role === 'supervisor'
        ? 'مشرف المجموعة'
        : session?.role === 'committee'
          ? 'لجنة الفعاليات'
          : 'الإدارة العامة';

    const createdAt = new Date().toLocaleString('ar-SA', {
      hour: '2-digit',
      minute: '2-digit',
      day: 'numeric',
      month: 'short',
    });

    const newAnnouncement: AnnouncementMessage = {
      id: `ann-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle,
      bodyTemplate: cleanBody,
      senderName,
      senderRoleLabel,
      createdAt,
      recipients,
      readByKeys: [],
    };

    setAnnouncements((prev) => [newAnnouncement, ...prev]);
    notify(`تم إرسال الإعلان بنجاح إلى ${recipients.length} مستلم.`);
  };

  const deleteAnnouncement = (announcementId: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== announcementId));
    notify('تم حذف الإعلان.', 'amber');
  };

  const markAnnouncementRead = (announcementId: string, recipientKey: string) => {
    setAnnouncements((prev) =>
      prev.map((a) => {
        if (a.id !== announcementId) return a;
        if (a.readByKeys.includes(recipientKey)) return a;
        return { ...a, readByKeys: [...a.readByKeys, recipientKey] };
      })
    );
  };

  /* === Meetings, Minutes & Fixed Recurring Meetings Actions === */
  const saveMeetingMinutes = (
    payload: Omit<MeetingMinutes, 'id' | 'createdBy' | 'updatedAt'> & { id?: string }
  ): string => {
    const nowLabel = new Date().toLocaleString('ar-SA', {
      hour: '2-digit',
      minute: '2-digit',
      day: 'numeric',
      month: 'short',
    });
    const author = session?.displayName || 'الإدارة';
    const existingId = payload.id;

    if (existingId) {
      setMeetingMinutes((prev) =>
        prev.map((m) =>
          m.id === existingId
            ? {
                ...m,
                ...payload,
                id: existingId,
                updatedAt: nowLabel,
              }
            : m
        )
      );
      notify(`تم تحديث محضر الاجتماع رقم ${payload.meetingNumber}.`);
      return existingId;
    }

    const id = `mtg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const next: MeetingMinutes = {
      ...payload,
      id,
      createdBy: author,
      updatedAt: nowLabel,
    };
    setMeetingMinutes((prev) => [next, ...prev]);
    notify(`تم حفظ محضر الاجتماع رقم ${payload.meetingNumber} بنجاح.`);
    return id;
  };

  const deleteMeetingMinutes = (minutesId: string) => {
    setMeetingMinutes((prev) => prev.filter((m) => m.id !== minutesId));
    notify('تم حذف محضر الاجتماع.', 'amber');
  };

  const saveRecurringMeeting = (rule: RecurringMeetingRule) => {
    setRecurringMeetings((prev) => ({
      ...prev,
      [rule.ownerId]: rule,
    }));
    notify(
      rule.enabled
        ? 'تم حفظ الاجتماع الثابت وإضافته إلى الرزنامة بسرّية تامة للمجموعة/اللجنة والإدارة فقط.'
        : 'تم إيقاف ظهور الاجتماع الثابت في الرزنامة.'
    );
  };

  const removeRecurringMeeting = (ownerId: MeetingOwnerId) => {
    setRecurringMeetings((prev) => {
      const next = { ...prev };
      delete next[ownerId];
      return next;
    });
    notify('تمت إزالة الاجتماع الثابت من الرزنامة.', 'amber');
  };

  /* === Daily Student Interactive Challenge & Parent Weekly Family Activity === */
  const completeDailyChallenge = (
    studentId: string,
    challengeId: string,
    challengeTitle: string
  ) => {
    const dateKey = getLocalDateKey();
    const key = `${studentId}:${dateKey}`;
    if (dailyChallengeCompleted[key]) return;

    const student = students.find((s) => s.id === studentId);
    if (!student) return;

    setDailyChallengeCompleted((prev) => ({
      ...prev,
      [key]: challengeId,
    }));

    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId ? { ...s, points: s.points + DAILY_CHALLENGE_POINTS } : s
      )
    );
    const logEntry: PointLog = {
      id: `pl-dc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      studentId,
      groupId: student.groupId,
      amount: DAILY_CHALLENGE_POINTS,
      reason: `إتمام التحدي اليومي: ${challengeTitle}`,
      awardedBy: 'التحدي اليومي',
      timestamp: 'الآن',
      note: 'لغز / لعبة تفاعلية سريعة',
    };
    setPointLogs((prev) => [logEntry, ...prev]);
    notify(
      `بطل يا ${student.name.split(' ')[0]}! أنجزت تحدي اليوم وحصلت على +${DAILY_CHALLENGE_POINTS} نقطة.`
    );
  };

  const toggleParentFamilyActivity = (studentId: string, weekNumber: number) => {
    const key = `${studentId}:w${weekNumber}`;
    setParentFamilyActivityDone((prev) => {
      const nextDone = !prev[key];
      notify(
        nextDone
          ? `ما شاء الله! تم توثيق تنفيذ الفعالية الأسرية للأسبوع ${weekNumber}.`
          : `تم إلغاء توثيق الفعالية الأسرية للأسبوع ${weekNumber}.`,
        nextDone ? 'emerald' : 'amber'
      );
      return { ...prev, [key]: nextDone };
    });
  };

  /* === Consultant, Parent Replies, Motivational Program, Checklist, Warehouse, AI Reports, Biometric === */
  const referNoteToConsultant = (noteId: string) => {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === noteId
          ? {
              ...n,
              referredToConsultant: true,
              referredAt: 'الآن',
              consultantStatus: n.consultantStatus ?? 'open',
            }
          : n
      )
    );
    notify('تمت إحالة الملاحظة التربوية إلى المستشار التربوي بنجاح.');
  };

  const updateConsultantNote = (
    noteId: string,
    patch: {
      content?: string;
      consultantViewpoint?: string;
      consultantStatus?: 'open' | 'follow_up' | 'resolved';
    }
  ) => {
    const actor = session?.displayName || 'المستشار التربوي';
    setNotes((prev) =>
      prev.map((n) =>
        n.id === noteId
          ? {
              ...n,
              ...(patch.content !== undefined ? { content: patch.content } : {}),
              ...(patch.consultantViewpoint !== undefined
                ? { consultantViewpoint: patch.consultantViewpoint.trim() }
                : {}),
              ...(patch.consultantStatus !== undefined
                ? { consultantStatus: patch.consultantStatus }
                : {}),
              consultantUpdatedBy: actor,
              consultantUpdatedAt: 'الآن',
            }
          : n
      )
    );
    notify('تم حفظ تعديل وتوجيه المستشار التربوي بنجاح.');
  };

  const updateParentAbsenceReply = (studentId: string, weekNumber: number, replyNote: string) => {
    const key = `${weekNumber}:${studentId}`;
    const actor = session?.displayName || 'المشرف';
    setParentContactedLog((prev) => {
      const existing = prev[key];
      return {
        ...prev,
        [key]: {
          studentId,
          weekNumber,
          contactedBy: existing?.contactedBy ?? actor,
          contactedAt: existing?.contactedAt ?? 'الآن',
          parentReplyNote: replyNote.trim() || undefined,
          parentReplyUpdatedAt: 'الآن',
        },
      };
    });
    notify('تم حفظ تعليق ورد ولي الأمر بنجاح.');
  };

  const updateMotivationalProgram = (patch: Partial<MotivationalProgramConfig>) => {
    setMotivationalProgram((prev) => ({
      ...prev,
      ...patch,
      updatedBy: session?.displayName || 'الإدارة',
      updatedAt: 'الآن',
    }));
    notify('تم تحديث إعدادات البرنامج التحفيزي بنجاح.');
  };

  const addMeetingChecklistItem = (label: string) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    setMeetingChecklistItems((prev) => [
      ...prev,
      { id: `chk-${Date.now()}`, label: trimmed, isDefault: false },
    ]);
    notify('تمت إضافة المهمة إلى قائمة اللقاء المتكررة.');
  };

  const deleteMeetingChecklistItem = (itemId: string) => {
    setMeetingChecklistItems((prev) => prev.filter((item) => item.id !== itemId));
    notify('تم حذف المهمة من قائمة اللقاء المتكررة.', 'amber');
  };

  const toggleMeetingChecklistItem = (
    itemId: string,
    supervisorKey: string,
    weekNumber = activeWeek
  ) => {
    const key = `${weekNumber}:${supervisorKey}:${itemId}`;
    setMeetingChecklistDone((prev) => {
      const nextVal = !prev[key];
      if (nextVal && session?.role === 'supervisor') {
        trackSupervisorActivity('checklist', 'إنجاز مهمة من قائمة اللقاء المتكررة');
      }
      return { ...prev, [key]: nextVal };
    });
  };

  const addWarehouseItem = (payload: Omit<WarehouseItem, 'id' | 'updatedAt'>) => {
    const item: WarehouseItem = {
      ...payload,
      id: `wh-${Date.now()}`,
      name: payload.name.trim(),
      updatedAt: 'الآن',
    };
    setWarehouseItems((prev) => [item, ...prev]);
    notify(`تمت إضافة «${item.name}» إلى المستودع.`);
  };

  const updateWarehouseItem = (id: string, patch: Partial<Omit<WarehouseItem, 'id'>>) => {
    setWarehouseItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch, updatedAt: 'الآن' } : item))
    );
    notify('تم تحديث بيانات الصنف في المستودع.');
  };

  const adjustWarehouseQty = (id: string, delta: number) => {
    setWarehouseItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(0, item.quantity + delta), updatedAt: 'الآن' }
          : item
      )
    );
  };

  const deleteWarehouseItem = (id: string) => {
    setWarehouseItems((prev) => prev.filter((item) => item.id !== id));
    notify('تم حذف الصنف من المستودع.', 'amber');
  };

  const fulfillPurchaseFromWarehouse = (
    requestId: string,
    warehouseItemId: string,
    qty: number
  ) => {
    const req = purchaseRequests.find((r) => r.id === requestId);
    const item = warehouseItems.find((w) => w.id === warehouseItemId);
    if (!req || !item) return;
    if (item.quantity < qty) {
      notify('الكمية المتوفرة في المستودع أقل من المطلوب.', 'amber');
      return;
    }
    const reviewer = session?.displayName || 'مسؤول المشتريات';
    setWarehouseItems((prev) =>
      prev.map((w) =>
        w.id === warehouseItemId
          ? { ...w, quantity: Math.max(0, w.quantity - qty), updatedAt: 'الآن' }
          : w
      )
    );
    setPurchaseRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'delivered',
              actualCost: 0,
              fulfilledFromWarehouse: true,
              reviewedBy: reviewer,
              reviewNote: `تم الصرف مباشرة من المستودع (${item.name} — ${qty} ${item.unit}).`,
            }
          : r
      )
    );
    notify(`تم صرف طلب «${req.itemTitle}» مباشرة من المستودع وخصم ${qty} ${item.unit}.`);
  };

  const saveAIWeeklyReport = (
    weekNumber: number,
    report: AIWeeklyReportData
  ): AIWeeklyReportRecord => {
    const rec: AIWeeklyReportRecord = {
      id: `air-${Date.now()}`,
      weekNumber,
      generatedAt: new Date().toISOString(),
      generatedBy: session?.displayName || 'الإدارة',
      report,
    };
    setAiWeeklyReports((prev) => [rec, ...prev]);
    notify(`تم توليد وحفظ التقرير الأسبوعي الذكي للأسبوع ${weekNumber}.`);
    return rec;
  };

  const deleteAIWeeklyReport = (id: string) => {
    setAiWeeklyReports((prev) => prev.filter((r) => r.id !== id));
    notify('تم حذف التقرير من الأرشيف.', 'amber');
  };

  const setBiometricMapping = (biometricId: string, targetKey: string | null) => {
    const clean = biometricId.trim();
    if (!clean) return;
    setBiometricIdMap((prev) => {
      const next = { ...prev };
      if (!targetKey) {
        delete next[clean];
      } else {
        next[clean] = targetKey;
      }
      return next;
    });
  };

  const applyBiometricPunches = (punches: BiometricSyncLogItem[], weekNumber = activeWeek) => {
    let applied = 0;
    const seen = new Set<string>();
    punches.forEach((punch) => {
      const targetKey = biometricIdMap[punch.biometricId];
      if (!targetKey || seen.has(targetKey)) return;
      seen.add(targetKey);
      if (targetKey.startsWith('student:')) {
        const studentId = targetKey.slice('student:'.length);
        setStudentWeekAttendance(weekNumber, studentId, 'present');
        applied += 1;
      } else if (targetKey.startsWith('sup:')) {
        const supervisorId = targetKey.slice('sup:'.length);
        setSupervisorAttendance(weekNumber, supervisorId, 'present');
        applied += 1;
      }
    });
    if (applied > 0) {
      notify(`تم اعتماد حضور ${applied} من خلال بصمات جهاز ZKTeco للأسبوع ${weekNumber}.`);
    } else {
      notify('لا توجد بصمات مربوطة بحسابات مسجّلة بعد لتطبيقها.', 'amber');
    }
    return applied;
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
    setProgramQuestions(fresh.programQuestions);
    setProgramQuestionAnswers(fresh.programQuestionAnswers);
    setWeeklyMediaSummaries(fresh.weeklyMediaSummaries);
    setApprovedSchedules(fresh.approvedSchedules);
    setDesignerPhoneState(fresh.designerPhone);
    setTripPlans(fresh.tripPlans);
    setTripCostTemplates(fresh.tripCostTemplates);
    setCalendarConfigState(fresh.calendarConfig);
    setCalendarEvents(fresh.calendarEvents);
    setSemesters(fresh.semesters);
    setActiveSemesterId(fresh.activeSemesterId);
    setSeerahDailyAnswers(fresh.seerahDailyAnswers);
    setAnnouncements(fresh.announcements);
    setMeetingMinutes(fresh.meetingMinutes);
    setRecurringMeetings(fresh.recurringMeetings);
    setDailyChallengeCompleted(fresh.dailyChallengeCompleted);
    setParentFamilyActivityDone(fresh.parentFamilyActivityDone);
    setWarehouseItems(fresh.warehouseItems);
    setMotivationalProgram(fresh.motivationalProgram);
    setMeetingChecklistItems(fresh.meetingChecklistItems);
    setMeetingChecklistDone(fresh.meetingChecklistDone);
    setSupervisorActivityLogs(fresh.supervisorActivityLogs);
    setAiWeeklyReports(fresh.aiWeeklyReports);
    setBiometricIdMap(fresh.biometricIdMap);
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
        deleteSupervisorInvoice,
        addFinanceTransaction,
        purchaseRequests,
        addPurchaseRequest,
        updatePurchaseStatus,
        deletePurchaseRequest,
        designRequests,
        addDesignRequest,
        updateDesignStatus,
        supervisorAttendance,
        setSupervisorAttendance,
        clearSupervisorWeekAttendance,
        getSupervisorAttendance,
        toggleTaskCompletion,
        addWeeklyTask,
        deleteWeeklyTask,
        stepMemorization,
        weeklyAttendance,
        getStudentWeekAttendance,
        setStudentWeekAttendance,
        weeklyUniform,
        getStudentWeekUniform,
        setStudentWeekUniform,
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
        appendGroupProgramItem,
        deleteGroupProgramItem,
        deleteGroupProgram,
        programSubmissions,
        submitProgramItem,
        unsubmitProgramItem,
        subGroups,
        subGroupPointLogs,
        createSubGroup,
        updateSubGroup,
        deleteSubGroup,
        assignStudentToSubGroup,
        awardSubGroupPoints,
        warehouseItems,
        addWarehouseItem,
        updateWarehouseItem,
        adjustWarehouseQty,
        deleteWarehouseItem,
        fulfillPurchaseFromWarehouse,
        motivationalProgram,
        updateMotivationalProgram,
        meetingChecklistItems,
        meetingChecklistDone,
        addMeetingChecklistItem,
        deleteMeetingChecklistItem,
        toggleMeetingChecklistItem,
        supervisorActivityLogs,
        trackSupervisorActivity,
        aiWeeklyReports,
        saveAIWeeklyReport,
        deleteAIWeeklyReport,
        biometricIdMap,
        setBiometricMapping,
        applyBiometricPunches,
        referNoteToConsultant,
        updateConsultantNote,
        updateParentAbsenceReply,
        toggleEvaluationVisibility,
        approvedSchedules,
        isScheduleApproved,
        toggleScheduleApproval,
        setAllSchedulesApprovalForWeek,
        programQuestions,
        programQuestionAnswers,
        addProgramQuestion,
        deleteProgramQuestion,
        answerProgramQuestion,
        weeklyMediaSummaries,
        getWeeklyMediaSummary,
        saveWeeklyMediaSummary,
        clearWeeklyMediaSummary,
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
        calendarConfig,
        calendarEvents,
        updateCalendarConfig,
        toggleCalendarProgramSaturday,
        addCalendarEvent,
        updateCalendarEvent,
        deleteCalendarEvent,
        semesters,
        activeSemesterId,
        activeSemester,
        createNewSemester,
        switchSemester,
        importCurriculumBagFromExcel,
        renameActiveCurriculumBag,
        awardPoints,
        addPedagogicalNote,
        addNoteFollowUpPlan,
        setNoteTraitImpact,
        setNoteTreatmentImpact,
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
        getStudentAttendanceStreak,
        seerahDailyAnswers,
        answerDailySeerahQuestion,
        announcements,
        sendAnnouncement,
        deleteAnnouncement,
        markAnnouncementRead,
        meetingMinutes,
        recurringMeetings,
        saveMeetingMinutes,
        deleteMeetingMinutes,
        saveRecurringMeeting,
        removeRecurringMeeting,
        dailyChallengeCompleted,
        completeDailyChallenge,
        parentFamilyActivityDone,
        toggleParentFamilyActivity,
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
