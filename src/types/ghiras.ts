export type RoleId =
  | 'student'
  | 'parent'
  | 'supervisor'
  | 'committee'
  | 'finance'
  | 'support'
  | 'media'
  | 'consultant'
  | 'admin';

export type GroupId =
  | 'qabas1'
  | 'qabas2'
  | 'majd1'
  | 'majd2'
  | 'basel1'
  | 'basel2'
  | 'sumuw'
  | 'tamayuz';

export type StageId = 'elementary' | 'intermediate_secondary';

export type AttendanceStatus = 'present' | 'late' | 'absent';

export type ValueCategory = 'أمانة' | 'صدق' | 'تعاون' | 'حفظ' | 'مبادرة';

export type BadgeId =
  | 'honesty'
  | 'trust'
  | 'cooperation'
  | 'memorization'
  | 'initiative'
  | 'leadership';

export interface SupervisorMember {
  id: string;
  name: string;
  roleTitle: string;
  phone: string;
}

export type StaffCategory = 'admin' | 'committee' | 'support_finance' | 'supervisors';

export interface StaffDirectoryMember {
  id: string;
  name: string;
  roleTitle: string;
  category: StaffCategory;
  groupId?: GroupId;
  groupName?: string;
}

export interface GroupInfo {
  id: GroupId;
  name: string;
  familyName: string;
  pinCode: string;
  stage: StageId;
  stageLabel: string;
  ageRange: string;
  character: string;
  description: string;
  supervisors: SupervisorMember[];
  accentHex: string;
  weeklyValueTitle: string;
  weeklySummary: string;
  homeQuestion: string;
  homeActivity: string;
}

export interface BadgeDef {
  id: BadgeId;
  name: string;
  shortDesc: string;
  valueCategory: ValueCategory;
  color: string;
  bgTint: string;
}

export interface WeeklyTask {
  id: string;
  title: string;
  description: string;
  valueCategory: ValueCategory;
  points: number;
  completed: boolean;
}

export interface MemorizationItem {
  id: string;
  title: string;
  type: 'حديث' | 'سورة';
  reference: string;
  progress: number;
}

export type PlanImpactRating = 'excellent' | 'good' | 'weak';

export interface TraitPlanItem {
  trait: string;
  kind: 'positive' | 'negative';
  plan: string;
  completed: boolean;
  impactRating?: PlanImpactRating;
  isAdditional?: boolean;
  addedAt?: string;
}

export interface PedagogicalNote {
  id: string;
  studentId: string;
  targetScope?: 'student' | 'group';
  groupId?: GroupId;
  author: string;
  category?: 'إشادة' | 'متابعة' | 'توجيه تربوي';
  content: string;
  dateLabel: string;
  positiveTraits?: string[];
  negativeTraits?: string[];
  traitPlans?: TraitPlanItem[];
  treatmentPlan?: string;
  treatmentCompleted?: boolean;
  treatmentImpact?: PlanImpactRating;
  referredToConsultant?: boolean;
  referredAt?: string;
  consultantViewpoint?: string;
  consultantUpdatedBy?: string;
  consultantUpdatedAt?: string;
  consultantStatus?: 'open' | 'follow_up' | 'resolved';
}

export type FeeStatus = 'paid' | 'unpaid';

export type FamilyLivingStatus =
  | 'يعيش مع الوالدين'
  | 'والدان منفصلان'
  | 'يتيم الأب'
  | 'يتيم الأم'
  | 'يعيش مع أحد الأقارب';

export interface StudentSocialProfile {
  livingStatus: FamilyLivingStatus;
  siblingsCount: number;
  birthOrder: string;
  healthOrBehavioralNote: string;
  supervisorGuidance: string;
}

export interface Student {
  id: string;
  name: string;
  groupId: GroupId;
  pinCode: string;
  photoDataUrl?: string;
  grade: string;
  size: string;
  parentName: string;
  parentPhone: string;
  feeStatus: FeeStatus;
  feeAmount: number;
  feePaidDate?: string;
  points: number;
  recordedSessionsAttended: number;
  recordedSessionsTotal: number;
  baseAttendanceRate: number;
  /** Last 3 sessions prior to current week (oldest -> most recent) */
  recentAttendance: AttendanceStatus[];
  todayAttendance?: AttendanceStatus;
  socialProfile: StudentSocialProfile;
  badges: BadgeId[];
  weeklyTasks: WeeklyTask[];
  memorization: MemorizationItem[];
  homeActivityDone: boolean;
  honored: boolean;
  honorTitle: string;
}

export interface PointLog {
  id: string;
  studentId?: string;
  groupId: GroupId;
  amount: number;
  reason: string;
  awardedBy: string;
  note: string;
  timestamp: string;
}

export type ToolkitCategory = 'قصص تربوية' | 'ألعاب تربوية' | 'نقاشات تربوية';

export interface ToolkitItem {
  id: string;
  title: string;
  category: ToolkitCategory;
  valueTag: ValueCategory;
  duration: string;
  targetGroups: string;
  summary: string;
  objectives: string[];
  materials: string[];
  steps: string[];
  guidingQuestions: string[];
}

export interface GroupMemory {
  id: string;
  groupId: GroupId;
  title: string;
  dateLabel: string;
  caption: string;
  metric: string;
  theme: 'emerald' | 'amber' | 'sky' | 'lime';
}

export interface ScheduleEvent {
  id: string;
  title: string;
  dateLabel: string;
  timeLabel: string;
  location: string;
  audience: string;
  type: 'لقاء أسبوعي' | 'شراكة أسرية' | 'حفل ختامي' | 'منافسة قيمية';
}

export interface ParentMessage {
  id: string;
  studentId: string;
  groupId: GroupId;
  parentName: string;
  supervisorName: string;
  text: string;
  timestamp: string;
  reply?: string;
}

export interface ToastNotice {
  id: string;
  message: string;
  tone: 'emerald' | 'amber';
}

/* === Semester Official Educational Curriculum Goals & Assignments === */
export type GroupFamilyId = 'qabas' | 'majd' | 'basel' | 'sumuw' | 'tamayuz';

export interface CurriculumGoal {
  id: string;
  familyId: GroupFamilyId;
  customGroupId?: GroupId;
  domain: string;
  standard: string;
  title: string;
  indicators: string[];
}

export interface GoalAssignment {
  programName?: string;
  deliveryMethod: string;
  weekNumber: number | null;
  notes: string;
}

export type PlanApprovalStatus = 'draft' | 'pending' | 'approved' | 'revision';

export interface GroupCurriculumPlan {
  groupId: GroupId;
  status: PlanApprovalStatus;
  adminComment?: string;
  submittedBy?: string;
  /** Mapping from CurriculumGoal.id -> GoalAssignment (program name, delivery method, week, optional notes) */
  assignments: Record<string, GoalAssignment>;
}

export interface ResolvedWeekGoal {
  id: string;
  title: string;
  programName?: string;
  domain: string;
  standard: string;
  description: string;
  deliveryMethod: string;
  notes: string;
  indicators: string[];
}

/* === Daily Time Schedule System === */
export type ProgramSlotType =
  | 'qimi'
  | 'sports'
  | 'cultural_comp'
  | 'sports_comp'
  | 'skills'
  | 'other';

export type ScheduleFieldId = 'field1' | 'field2';

export interface TimeSlotDef {
  id: string;
  from: string;
  to: string;
  isFixed: boolean;
  fixedLabel?: string;
  fixedKind?: 'prayer' | 'lunch' | 'prayer_lunch' | 'welcome' | 'closing';
}

export interface ScheduleCellEntry {
  type: ProgramSlotType;
  title: string;
  competitionId?: string;
  valueId?: string;
  fieldId?: ScheduleFieldId;
  customNote?: string;
}

/** key: `${weekNumber}:${groupId}:${slotId}` */
export type ScheduleGridMap = Record<string, ScheduleCellEntry>;

/* === Committee Competitions & Points Rules === */
export type CompetitionType = 'cultural' | 'sports';

export interface CommitteeCompetition {
  id: string;
  title: string;
  type: CompetitionType;
  weekNumber: number;
  targetStage: 'all' | StageId;
  pointsReward: number;
  embeddedValue?: string;
  executorName?: string;
  description: string;
  createdBy: string;
}

export type PointCriterionKind = 'reward' | 'deduction';

export interface PointCriterion {
  id: string;
  label: string;
  kind: PointCriterionKind;
  points: number; // Always stored as positive magnitude; kind determines + or -
}

export interface PointsProgramRules {
  attendancePresent: number;
  attendanceLate: number;
  weeklyTaskDefault: number;
  memorizationComplete: number;
  homeActivityBonus: number;
  culturalWinnerGroupBonus: number;
  sportsWinnerGroupBonus: number;
}

/* === Financial System (النظام المالي والمسؤول المالي) === */
export type InvoiceCategory =
  | 'ضيافة وتغذية'
  | 'أدوات قرطاسية وأنشطة'
  | 'جوائز وهدايا'
  | 'مستلزمات رياضية'
  | 'مطبوعات وتصاميم'
  | 'أخرى';

export type InvoiceStatus = 'pending' | 'approved' | 'rejected';

export interface InvoiceItemLine {
  name: string;
  price?: number;
}

export interface SupervisorInvoice {
  id: string;
  groupId: GroupId;
  departmentLabel?: string;
  submittedBy: string;
  vendor: string;
  amount: number;
  date: string;
  category: InvoiceCategory;
  summary: string;
  items?: InvoiceItemLine[];
  imageDataUrl?: string;
  status: InvoiceStatus;
  reviewedBy?: string;
  reviewNote?: string;
  createdAt: string;
  aiRecognized: boolean;
}

export interface FinanceTransaction {
  id: string;
  kind: 'income' | 'expense';
  title: string;
  category: string;
  amount: number;
  date: string;
  groupId?: GroupId;
  source: 'manual' | 'support_purchase' | 'sponsorship';
  recordedBy: string;
}

/* === Support Services Department (إدارة الخدمات المساندة) === */
export type PurchaseStatus = 'pending' | 'purchasing' | 'delivered' | 'rejected';

export interface PurchaseRequest {
  id: string;
  groupId: GroupId;
  requestedBy: string;
  itemTitle: string;
  quantity: number;
  estimatedCost: number;
  actualCost?: number;
  neededBy: string;
  notes: string;
  status: PurchaseStatus;
  reviewNote?: string;
  reviewedBy?: string;
  loggedToFinance?: boolean;
  deliveryWindow?: 'current_week' | 'next_week';
  fulfilledFromWarehouse?: boolean;
  createdAt: string;
}

export type DesignType = 'بنر' | 'بوستر' | 'بطاقة' | 'شهادة' | 'عرض تقديمي';
export type DesignStatus = 'pending' | 'in_design' | 'completed';

export interface DesignRequest {
  id: string;
  groupId: GroupId;
  requestedBy: string;
  title: string;
  designType: DesignType;
  dimensions: string;
  deadline: string;
  details: string;
  status: DesignStatus;
  deliveryWindow?: 'current_week' | 'next_week';
  createdAt: string;
}

/** key: `${weekNumber}:${supervisorId}` -> AttendanceStatus */
export type SupervisorAttendanceMap = Record<string, AttendanceStatus>;

/** key: `${weekNumber}:${studentId}` -> AttendanceStatus (undefined means unmarked) */
export type WeeklyAttendanceMap = Record<string, AttendanceStatus>;

/** key: `${weekNumber}:${studentId}` -> true when student wore uniform */
export type WeeklyUniformMap = Record<string, boolean>;

/* === Program Evaluations (تقييم البرنامج) === */
export type EvaluatorRole = 'admin' | 'supervisor' | 'committee';

export interface ProgramEvaluation {
  id: string;
  weekNumber: number;
  groupId: GroupId;
  slotId: string;
  programTitle: string;
  programType: ProgramSlotType;
  evaluatorName: string;
  evaluatorRole: EvaluatorRole;
  prepQualityRating: number; // 1..5 الإعداد وجودة الفكرة
  executionRating: number; // 1..5 الأداء والتنفيذ
  notes: string;
  visibleToTarget?: boolean;
  targetKind?: 'group' | 'committee';
  targetLabel?: string;
  createdAt: string;
}

/* === Weekly Partnership Card (بطاقة الشراكة الأسبوعية المعتمدة من المشرف) === */
export interface CompetitionValueItem {
  competitionId: string;
  competitionTitle: string;
  valueTitle: string;
}

export interface WeeklyPartnershipCard {
  weekNumber: number;
  groupId: GroupId;
  valueTitle: string;
  summary: string;
  homeQuestion: string;
  homeActivity: string;
  approvedCompetitionValues?: CompetitionValueItem[];
  approved: boolean;
  approvedBy?: string;
  approvedAt?: string;
}

/* === Admin Parent Contact Log (توثيق التواصل مع ولي الأمر) === */
export interface ParentContactRecord {
  studentId: string;
  weekNumber: number;
  contactedBy: string;
  contactedAt: string;
  parentReplyNote?: string;
  parentReplyUpdatedAt?: string;
}

/* === Supervisor-Created Interactive Student Programs (برامج المجموعة للطلاب) === */
export type GroupProgramType =
  | 'reading'
  | 'photo_tasks'
  | 'habits'
  | 'research'
  | 'custom_tasks';

export interface GroupProgramItem {
  id: string;
  title: string;
  weekNumber?: number;
  description?: string;
  youtubeUrl?: string;
  pageAttachmentDataUrl?: string;
  pageAttachmentName?: string;
  readingQuestions?: string[];
  requirePhotoProof: boolean;
  requireTextResponse: boolean;
  points: number;
}

export type GroupProgramTargetMode = 'all' | 'subgroups' | 'students';

export interface GroupProgram {
  id: string;
  groupId: GroupId;
  title: string;
  type: GroupProgramType;
  description: string;
  createdBy: string;
  createdAt: string;
  targetMode?: GroupProgramTargetMode;
  targetSubGroupIds?: string[];
  targetStudentIds?: string[];
  items: GroupProgramItem[];
}

export interface GroupSubTeam {
  id: string;
  groupId: GroupId;
  name: string;
  accentHex: string;
  studentIds: string[];
  bonusPoints: number;
  createdAt: string;
}

export interface SubGroupPointLog {
  id: string;
  groupId: GroupId;
  subGroupId: string;
  amount: number;
  reason: string;
  awardedBy: string;
  distributedToStudents: boolean;
  timestamp: string;
}

export interface StudentProgramSubmission {
  completed: boolean;
  photoProofDataUrl?: string;
  textResponse?: string;
  readingAnswers?: string[];
  submittedAt: string;
}

/* === Group Trip Planning & Budget (إقامة رحلة — ورقة تخطيط رحلة المبيت وموازنتها) === */
export type TripStatus = 'draft' | 'pending' | 'approved' | 'needs_revision';

export type TripSlotType =
  | 'qimi'
  | 'sports'
  | 'sports_comp'
  | 'cultural_comp'
  | 'skills'
  | 'meal'
  | 'prayer_rest'
  | 'transit'
  | 'other';

export interface TripTimeSlot {
  id: string;
  from: string;
  to: string;
}

export interface TripDayDef {
  id: string;
  label: string;
}

export interface TripScheduleCell {
  type: TripSlotType;
  title: string;
  assignee?: string;
  notes?: string;
}

export interface TripTaskItem {
  id: string;
  taskOrProgram: string;
  assignees: string;
  ideaAndExecution: string;
}

export type TripCostCategory =
  | 'سكن واستراحة'
  | 'مواصلات ونقل'
  | 'تغذية وضيافة'
  | 'برامج ومسابقات'
  | 'سلامة واحتياطي'
  | 'أخرى';

export interface TripCostTemplate {
  id: string;
  label: string;
  category: TripCostCategory;
  unitLabel: string;
  suggestedUnitCost: number;
  defaultQuantityMode: 'fixed' | 'per_day' | 'per_student';
  notes?: string;
}

export interface TripBudgetItem {
  id: string;
  templateId?: string;
  title: string;
  category: TripCostCategory;
  unitLabel: string;
  quantity: number;
  unitCost: number;
  notes?: string;
}

export interface GroupTripPlan {
  id: string;
  groupId: GroupId;
  destination: string;
  objective: string;
  slogan: string;
  departureTime: string;
  returnTime: string;
  daysCount: number;
  tripLeader: string;
  attendingSupervisors: string;
  stageAndBeneficiaries: string;
  beneficiariesCount: number;
  tasks: TripTaskItem[];
  days: TripDayDef[];
  timeSlots: TripTimeSlot[];
  /** Key: `${dayId}:${timeSlotId}` */
  scheduleCells: Record<string, TripScheduleCell>;
  openTimePrograms: string[];
  budgetItems: TripBudgetItem[];
  studentContribution: number;
  status: TripStatus;
  createdBy: string;
  updatedAt: string;
  submittedAt?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  adminNote?: string;
}

/* === Full-Semester Calendar (الرزنامة الفصلية) === */
export type CalendarAudience =
  | 'admin'
  | 'supervisors'
  | 'committees'
  | 'parents'
  | 'students';

export type CalendarEventType =
  | 'program'
  | 'holiday'
  | 'trip'
  | 'event'
  | 'meeting'
  | 'ceremony'
  | 'other';

export interface SemesterCalendarConfig {
  semesterTitle: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  programTimeLabel: string;
  /** Saturday ISO dates explicitly marked as off/no-program even without a holiday banner */
  disabledProgramSaturdays: string[];
}

export interface SemesterCalendarEvent {
  id: string;
  title: string;
  type: CalendarEventType;
  startDate: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD (inclusive)
  timeLabel?: string;
  location?: string;
  notes?: string;
  visibleTo: CalendarAudience[];
  targetGroupId?: GroupId | 'all';
  reminderEnabled?: boolean;
  reminderDaysBefore?: number;
  reminderNote?: string;
  createdBy: string;
}

/* === Supervisor Program Questions (أسئلة حول البرنامج) === */
export type ProgramQuestionKind = 'multiple_choice' | 'open_text';

export interface ProgramQuestion {
  id: string;
  groupId: GroupId;
  programId?: string;
  programTitle: string;
  weekNumber: number;
  prompt: string;
  kind: ProgramQuestionKind;
  options?: string[];
  correctOptionIndex?: number;
  points: number;
  createdBy: string;
  createdAt: string;
}

export interface ProgramQuestionAnswer {
  questionId: string;
  studentId: string;
  selectedOptionIndex?: number;
  textAnswer?: string;
  isCorrect: boolean;
  pointsAwarded: number;
  answeredAt: string;
}

/* === Weekly Meeting Media Summary (يوتيوب وإنستغرام الأسبوعي لولي الأمر) === */
export interface WeeklyMediaSummary {
  weekNumber: number;
  youtubeUrl?: string;
  youtubeTitle?: string;
  instagramUrl?: string;
  instagramCaption?: string;
  updatedBy: string;
  updatedAt: string;
}

/* === Multi-Semester Archiving & Per-Semester Curriculum Bags (إدارة الفصول الدراسية) === */
export interface SemesterStudentSnapshot {
  points: number;
  feeStatus: FeeStatus;
  feeAmount: number;
  feePaidDate?: string;
  recordedSessionsAttended: number;
  recordedSessionsTotal: number;
  baseAttendanceRate: number;
  recentAttendance: AttendanceStatus[];
  todayAttendance?: AttendanceStatus;
  weeklyTasks: WeeklyTask[];
  homeActivityDone: boolean;
  honored: boolean;
  honorTitle: string;
}

export interface SemesterArchiveSnapshot {
  id: string;
  name: string;
  academicYear: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  isArchived: boolean;
  curriculumBagName: string;
  semesterWeeks: number;
  activeWeek: number;
  curriculumGoals: CurriculumGoal[];
  curriculumPlans: Record<GroupId, GroupCurriculumPlan>;
  timeSlots: TimeSlotDef[];
  scheduleGrid: ScheduleGridMap;
  approvedSchedules: Record<string, boolean>;
  competitions: CommitteeCompetition[];
  notes: PedagogicalNote[];
  pointLogs: PointLog[];
  messages: ParentMessage[];
  invoices: SupervisorInvoice[];
  financeTransactions: FinanceTransaction[];
  purchaseRequests: PurchaseRequest[];
  designRequests: DesignRequest[];
  supervisorAttendance: SupervisorAttendanceMap;
  weeklyAttendance: WeeklyAttendanceMap;
  programEvaluations: ProgramEvaluation[];
  parentContactedLog: Record<string, ParentContactRecord>;
  weeklyPartnershipCards: Record<string, WeeklyPartnershipCard>;
  completedToolkitByGroup: Record<string, boolean>;
  groupPrograms: GroupProgram[];
  programSubmissions: Record<string, StudentProgramSubmission>;
  programQuestions: ProgramQuestion[];
  programQuestionAnswers: Record<string, ProgramQuestionAnswer>;
  weeklyMediaSummaries: Record<string, WeeklyMediaSummary>;
  tripPlans: GroupTripPlan[];
  calendarConfig: SemesterCalendarConfig;
  calendarEvents: SemesterCalendarEvent[];
  studentSnapshots: Record<string, SemesterStudentSnapshot>;
}

export interface CreateNewSemesterPayload {
  name: string;
  academicYear: string;
  startDate: string;
  endDate: string;
  semesterWeeks: number;
  programTimeLabel: string;
  curriculumBagName: string;
  curriculumMode: 'excel' | 'empty' | 'copy_current';
  importedGoals?: CurriculumGoal[];
  resetStudentPoints: boolean;
  resetStudentFees: boolean;
}

/* === Daily Seerah Question (سؤال السيرة النبوية اليومي) === */
export type SeerahDifficulty = 'easy' | 'medium' | 'hard';

export interface SeerahQuestion {
  id: string;
  difficulty: SeerahDifficulty;
  prompt: string;
  options: [string, string, string, string];
  correctOptionIndex: number;
  benefit: string;
}

export interface SeerahDailyAnswer {
  dateKey: string; // YYYY-MM-DD
  studentId: string;
  questionId: string;
  selectedOptionIndex: number;
  isCorrect: boolean;
  pointsAwarded: number;
  answeredAt: string;
}

/* === Targeted Personalized Announcements (الإعلانات والرسائل المنبثقة) === */
export type AnnouncementRecipientRole = 'student' | 'parent' | 'supervisor';

export interface AnnouncementRecipient {
  key: string; // e.g., student:st-1, parent:st-1, supervisor:sup-q1-1
  role: AnnouncementRecipientRole;
  id: string;
  name: string;
  groupId?: GroupId;
}

export interface AnnouncementMessage {
  id: string;
  title: string;
  bodyTemplate: string; // supports {الاسم} dynamic placeholder per recipient
  senderName: string;
  senderRoleLabel: string;
  createdAt: string;
  recipients: AnnouncementRecipient[];
  readByKeys: string[];
}

/* === Meetings & Minutes (الاجتماعات ومحاضر الاجتماعات والاجتماع الثابت) === */
export type MeetingOwnerId = GroupId | 'committee';

export interface MeetingRecommendationItem {
  id: string;
  result: string; // النتيجة
  assignee: string; // المتابع
  notes: string; // ملاحظات
}

export interface MeetingMinutes {
  id: string;
  ownerId: MeetingOwnerId;
  meetingNumber: number;
  date: string; // YYYY-MM-DD (displayed in Hijri)
  location: string;
  previousDemands: string; // المطاليب السابقة
  absentees: string[]; // المتغيبون
  agendaItems: string[]; // المحاور
  recommendations: MeetingRecommendationItem[]; // التوصيات والقرارات
  createdBy: string;
  updatedAt: string;
}

export interface RecurringMeetingRule {
  ownerId: MeetingOwnerId;
  enabled: boolean;
  title: string;
  dayOfWeek: number; // 0 = الأحد ... 6 = السبت
  timeLabel: string;
  location: string;
  notes?: string;
}

/* === Warehouse Inventory (المستودع) === */
export type WarehouseCategory =
  | 'ضيافة وتغذية'
  | 'أدوات قرطاسية وأنشطة'
  | 'جوائز وهدايا'
  | 'مستلزمات رياضية'
  | 'مطبوعات وتصاميم'
  | 'أخرى';

export interface WarehouseItem {
  id: string;
  name: string;
  category: WarehouseCategory;
  quantity: number;
  minThreshold: number;
  unit: string;
  location: string;
  notes?: string;
  updatedAt: string;
}

/* === Motivational Program (البرنامج التحفيزي لمشرفي المجموعات) === */
export interface MotivationalProgramConfig {
  enabled: boolean;
  title: string;
  description: string;
  target: string;
  reward: string;
  badgeLabel: string;
  visibleGroupIds: GroupId[];
  updatedBy: string;
  updatedAt: string;
}

/* === Recurring Meeting Checklist (قائمة مهام المشرف المتكررة كل لقاء) === */
export interface MeetingChecklistItem {
  id: string;
  label: string;
  isDefault?: boolean;
}

/* === Supervisor Activity Analytics (تحليل تفاعل المشرفين مع المنصة) === */
export type SupervisorActionType =
  | 'login'
  | 'attendance'
  | 'points'
  | 'note'
  | 'program'
  | 'message'
  | 'minutes'
  | 'checklist';

export interface SupervisorActivityLog {
  id: string;
  supervisorName: string;
  groupId?: GroupId;
  actionType: SupervisorActionType;
  summary: string;
  timestamp: string;
}

/* === AI Weekly Report (التقرير الأسبوعي بالذكاء الاصطناعي) === */
export interface AIWeeklyReportData {
  headline: string;
  executiveSummary: string;
  strengths: string[];
  risksAndAlerts: string[];
  recommendations: string[];
  supervisorSpotlight: string;
}

export interface AIWeeklyReportRecord {
  id: string;
  weekNumber: number;
  generatedAt: string;
  generatedBy: string;
  report: AIWeeklyReportData;
}

/* === Biometric Sync Log (سجل البصمة ZKTeco) === */
export interface BiometricSyncLogItem {
  id: string;
  biometricId: string;
  timestamp: string;
  deviceSn?: string;
  punchState?: 'in' | 'out' | 'check';
  source?: 'sync' | 'webhook';
  receivedAt?: string;
}

/* === Active Session Identity === */
export interface AuthSession {
  role: RoleId;
  displayName: string;
  groupId?: GroupId;
  supervisorId?: string;
  studentId?: string;
}
