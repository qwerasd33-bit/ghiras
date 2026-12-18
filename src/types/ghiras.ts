export type RoleId =
  | 'student'
  | 'parent'
  | 'supervisor'
  | 'committee'
  | 'finance'
  | 'support'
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

export interface TraitPlanItem {
  trait: string;
  kind: 'positive' | 'negative';
  plan: string;
  completed: boolean;
}

export interface PedagogicalNote {
  id: string;
  studentId: string;
  author: string;
  category?: 'إشادة' | 'متابعة' | 'توجيه تربوي';
  content: string;
  dateLabel: string;
  positiveTraits?: string[];
  negativeTraits?: string[];
  traitPlans?: TraitPlanItem[];
  treatmentPlan?: string;
  treatmentCompleted?: boolean;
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
  loggedToFinance?: boolean;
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
  createdAt: string;
}

/** key: `${weekNumber}:${supervisorId}` -> AttendanceStatus */
export type SupervisorAttendanceMap = Record<string, AttendanceStatus>;

/** key: `${weekNumber}:${studentId}` -> AttendanceStatus (undefined means unmarked) */
export type WeeklyAttendanceMap = Record<string, AttendanceStatus>;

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
  pageAttachmentDataUrl?: string;
  pageAttachmentName?: string;
  requirePhotoProof: boolean;
  requireTextResponse: boolean;
  points: number;
}

export interface GroupProgram {
  id: string;
  groupId: GroupId;
  title: string;
  type: GroupProgramType;
  description: string;
  createdBy: string;
  createdAt: string;
  items: GroupProgramItem[];
}

export interface StudentProgramSubmission {
  completed: boolean;
  photoProofDataUrl?: string;
  textResponse?: string;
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

/* === Active Session Identity === */
export interface AuthSession {
  role: RoleId;
  displayName: string;
  groupId?: GroupId;
  supervisorId?: string;
  studentId?: string;
}
