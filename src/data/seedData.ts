import {
  BadgeDef,
  CommitteeCompetition,
  DesignRequest,
  FinanceTransaction,
  GroupId,
  GroupInfo,
  GroupMemory,
  GroupTripPlan,
  MeetingChecklistItem,
  MotivationalProgramConfig,
  ParentMessage,
  PedagogicalNote,
  PointCriterion,
  PointLog,
  PointsProgramRules,
  ProgramQuestion,
  PurchaseRequest,
  ScheduleEvent,
  ScheduleGridMap,
  SemesterCalendarConfig,
  SemesterCalendarEvent,
  StaffDirectoryMember,
  Student,
  SupervisorAttendanceMap,
  SupervisorInvoice,
  TimeSlotDef,
  ToolkitItem,
  TripCostTemplate,
  TripDayDef,
  TripTimeSlot,
  WarehouseItem,
} from '../types/ghiras';
import { buildAll147Students } from './studentsRoster';

export const OFFICIAL_LOGOS = {
  ghiras: '/assets/aistudio/_____74425693.webp',
  takween: '/assets/aistudio/______a561b5cf.jpg',
};

export const PORTAL_ACCESS_PINS = {
  admin: '9999',
  committee: '7777',
  finance: '6666',
  support: '8888',
  media: '3030',
  consultant: '4040',
};

export const ADMIN_MEMBERS = [
  { id: 'adm-1', name: 'أ. عبدالله الداود', role: 'مدير المشروع — الإدارة' },
  { id: 'adm-2', name: 'أ. عبدالعزيز الغيلان', role: 'الإدارة' },
  { id: 'adm-3', name: 'أ. إبراهيم الدويغري', role: 'الإدارة' },
];

export const COMMITTEE_MEMBERS = [
  { id: 'cm-1', name: 'أ. مالك الفريح', role: 'عضو لجنة الفعاليات' },
  { id: 'cm-2', name: 'أ. محمد العريني', role: 'عضو لجنة الفعاليات' },
  { id: 'cm-3', name: 'أ. عبدالملك العيسى', role: 'عضو لجنة الفعاليات' },
  { id: 'cm-4', name: 'أ. صالح القرعاني', role: 'عضو لجنة الفعاليات' },
  { id: 'cm-5', name: 'أ. مالك البدر', role: 'عضو لجنة الفعاليات' },
];

export const FINANCE_MEMBERS = [
  { id: 'fin-1', name: 'أ. محمد الدريبي', role: 'الخدمات المساندة والمالية' },
];

export const SUPPORT_MEMBERS = [
  { id: 'sup-srv-1', name: 'أ. محمد الدريبي', role: 'الخدمات المساندة والمالية' },
];

export const MEDIA_MEMBERS = [
  { id: 'media-1', name: 'المسؤول الإعلامي', role: 'إدارة التصاميم والمقاطع الأسبوعية' },
];

export const CONSULTANT_MEMBERS = [
  { id: 'cons-1', name: 'المستشار التربوي', role: 'التوجيه والإرشاد التربوي' },
];

export const EDUCATIONAL_VALUE_DROPDOWN_OPTIONS = [
  'الصدق',
  'الأمانة',
  'التعاون',
  'بر الوالدين',
  'حفظ اللسان',
  'الاحترام والتقدير',
  'الهمّة والمبادرة',
  'الانضباط والمسؤولية',
  'الأخوة والإيثار',
  'الشجاعة الأدبية',
  'الإتقان',
  'الصبر والحلم',
  'الشكر والقناعة',
  'غير ذلك',
] as const;

export const SUPPORT_FINANCE_PHONE = '055 777 8899';
export const DESIGNER_PHONE = '055 888 9900';

export const POSITIVE_TRAIT_OPTIONS = [
  'جريء',
  'خلوق',
  'مبادر',
  'متعاون',
  'قائد',
] as const;

export const NEGATIVE_TRAIT_OPTIONS = [
  'بذيء اللسان',
  'مقصّر في الصلاة',
  'قلة احترام',
  'أناني',
  'يتململ',
] as const;

export function buildDefaultSupervisorContactByGroup(): Record<GroupId, boolean> {
  return {
    qabas1: true,
    qabas2: true,
    majd1: true,
    majd2: true,
    basel1: true,
    basel2: true,
    sumuw: true,
    tamayuz: true,
  };
}

export const QABAS_MAJD_GROUP_IDS: GroupId[] = ['qabas1', 'qabas2', 'majd1', 'majd2'];
export const MAX_COMPETITIONS_PER_SLOT = 5;

export const GROUPS: GroupInfo[] = [
  {
    id: 'qabas1',
    name: 'قبس 1',
    familyName: 'قبس',
    pinCode: '1111',
    stage: 'elementary',
    stageLabel: 'المرحلة الابتدائية',
    ageRange: 'الصف الثاني والثالث الابتدائي',
    character: 'طابع مرح وقصصي',
    description: 'غرس البذور القيمية الأولى عبر الحكاية الممتعة واللعب التربوي الموجّه.',
    supervisors: [
      { id: 'sup-q1-1', name: 'أ. علي خضير', roleTitle: 'مشرف مجموعة – قبس 1', phone: '055 418 2210' },
      { id: 'sup-q1-2', name: 'أ. عبدالله حافظ', roleTitle: 'مشرف مجموعة – قبس 1', phone: '055 418 2211' },
    ],
    accentHex: '#10b981',
    weeklyValueTitle: 'قيمة الصدق والأمانة في القول والفعل',
    weeklySummary:
      'تعرّف أبطال قبس 1 اليوم على جمال الصدق عبر قصة "بذرة الزرع الصادق"، وكيف يحفظ البطل أمانة الكلمة واللعب مع إخوته وأصدقائه.',
    homeQuestion:
      'يا بطل، لو وجدت شيئاً جميلاً لا يخصك في المدرسة أو الحديقة، ما هو التصرف الذكي الذي يرضي الله؟',
    homeActivity:
      'نشاط "صندوق الأمانة المنزلي": نخصص ركناً صغيراً نعيد إليه الأشياء المستعارة في البيت لمدة ٣ أيام مع نجمة تشجيعية كل مساء.',
  },
  {
    id: 'qabas2',
    name: 'قبس 2',
    familyName: 'قبس',
    pinCode: '1122',
    stage: 'elementary',
    stageLabel: 'المرحلة الابتدائية',
    ageRange: 'الصف الثاني والثالث الابتدائي',
    character: 'طابع مرح وقصصي',
    description: 'تنمية حب القيم عبر التمثيل القصصي والألعاب التعاونية الخفيفة.',
    supervisors: [
      { id: 'sup-q2-1', name: 'أ. علي خضير', roleTitle: 'مشرف مجموعة – قبس 2', phone: '055 418 2210' },
      { id: 'sup-q2-2', name: 'أ. عبدالله حافظ', roleTitle: 'مشرف مجموعة – قبس 2', phone: '055 418 2211' },
    ],
    accentHex: '#059669',
    weeklyValueTitle: 'قيمة بر الوالدين وطاعتهما',
    weeklySummary:
      'استمتع أبطال قبس 2 بحكاية "مفتاح البركة" وتدرّبوا على كلمات الاحترام والمبادرة لمساعدة الوالدين بابتسامة.',
    homeQuestion:
      'ما هو أجمل عمل صغير يمكنك أن تفاجئ به والديك هذا الأسبوع لتدخل السرور على قلبيهما؟',
    homeActivity:
      'بطاقة "بادر بالبر": ينفذ البطل ٣ مبادرات مساعدة يومية في البيت ويوقع له الوالدان عليها قبل اللقاء القادم.',
  },
  {
    id: 'majd1',
    name: 'مجد 1',
    familyName: 'مجد',
    pinCode: '1234',
    stage: 'elementary',
    stageLabel: 'المرحلة الابتدائية',
    ageRange: 'الصف الرابع والخامس الابتدائي',
    character: 'حفظ الأحاديث والتعاون',
    description: 'تثبيت الأحاديث النبوية القصيرة وترجمتها إلى مواقف تعاون يومية داخل المجموعة والبيت.',
    supervisors: [
      { id: 'sup-m1-1', name: 'أ. أسامة الخولاني', roleTitle: 'مشرف مجموعة – مجد 1', phone: '050 832 4915' },
      { id: 'sup-m1-2', name: 'أ. طلحة عبدالجواد', roleTitle: 'مشرف مجموعة – مجد 1', phone: '050 832 4916' },
    ],
    accentHex: '#0d9488',
    weeklyValueTitle: 'الأمانة والتعاون في عمل الفريق',
    weeklySummary:
      'تدرّب طلاب مجد 1 على حفظ حديث "المسلم من سلم المسلمون من لسانه ويده" وطبّقوا لعبة مواقف الأظرف لاستكشاف معنى الأمانة.',
    homeQuestion:
      'ما هو أكثر موقف شعرت فيه اليوم أن تعاونك مع فريقك أو إخوتك صنع فرقاً حقيقياً؟',
    homeActivity:
      'توكيل مهمة منزلية محددة للابن وتقييم الأمانة والإتقان معاً بنهاية الأسبوع.',
  },
  {
    id: 'majd2',
    name: 'مجد 2',
    familyName: 'مجد',
    pinCode: '2222',
    stage: 'elementary',
    stageLabel: 'المرحلة الابتدائية',
    ageRange: 'الصف الرابع والخامس الابتدائي',
    character: 'حفظ الأحاديث والتعاون',
    description: 'تعزيز روح الفريق والتنافس الإيجابي في الحفظ والعمل القيمي المشترك.',
    supervisors: [
      { id: 'sup-m2-1', name: 'أ. البراء العبدالجبار', roleTitle: 'مشرف مجموعة – مجد 2', phone: '054 712 8810' },
      { id: 'sup-m2-2', name: 'أ. فهد المحبوب', roleTitle: 'مشرف مجموعة – مجد 2', phone: '054 712 8811' },
    ],
    accentHex: '#0284c7',
    weeklyValueTitle: 'حفظ اللسان والكلمة الطيبة',
    weeklySummary:
      'تفاعل طلاب مجد 2 في نشاط "فلتر الكلمات" لتعزيز آداب الحوار والبعد عن السخرية وإفشاء السلام بين الأقران.',
    homeQuestion:
      'كيف نحول أي خلاف بسيط مع صديق أو أخ إلى حوار هادئ بكلمات طيبة؟',
    homeActivity:
      'تحدي "يوم بلا تذمّر": نتبادل كلمات الشكر والثناء داخل الأسرة طوال يوم كامل.',
  },
  {
    id: 'basel1',
    name: 'باسل 1',
    familyName: 'باسل',
    pinCode: '3311',
    stage: 'elementary',
    stageLabel: 'سادس ابتدائي وأولى متوسط',
    ageRange: 'الصف السادس والأول المتوسط',
    character: 'القوة والأخوة والقيم',
    description: 'تنمية الثقة والهمّة العالية وروح الأخوة الصادقة والمسؤولية الشخصية.',
    supervisors: [
      { id: 'sup-b1-1', name: 'أ. سعود الموسى', roleTitle: 'مشرف مجموعة – باسل 1', phone: '054 209 7761' },
      { id: 'sup-b1-2', name: 'أ. ياسر العجلان', roleTitle: 'مشرف مجموعة – باسل 1', phone: '054 209 7762' },
    ],
    accentHex: '#65a30d',
    weeklyValueTitle: 'الأخوة وتحمّل المسؤولية',
    weeklySummary:
      'خاض فتيان باسل 1 تحدي "الجسر المتعاون" وتناقشوا حول الشجاعة الأدبية في قول الحق ونصرة الصديق بالنصح الطيب.',
    homeQuestion:
      'كيف يوازن الفتى القوي بين الشجاعة في الحق والرفق مع من هم أصغر منه سناً؟',
    homeActivity:
      'جلسة حوارية مسائية قصيرة مع الأب حول موقف قيادي عاشه في صغره وكيف تعلّم منه تحمل المسؤولية.',
  },
  {
    id: 'basel2',
    name: 'باسل 2',
    familyName: 'باسل',
    pinCode: '3322',
    stage: 'elementary',
    stageLabel: 'سادس ابتدائي وأولى متوسط',
    ageRange: 'الصف السادس والأول المتوسط',
    character: 'القوة والأخوة والقيم',
    description: 'صقل المهارات القيادية المبكرة والانضباط الرياضي والخلق الرفيع.',
    supervisors: [
      { id: 'sup-b2-1', name: 'أ. عمر المبرز', roleTitle: 'مشرف مجموعة – باسل 2', phone: '056 301 5520' },
      { id: 'sup-b2-2', name: 'أ. خالد الدويش', roleTitle: 'مشرف مجموعة – باسل 2', phone: '056 301 5521' },
    ],
    accentHex: '#84cc16',
    weeklyValueTitle: 'الشجاعة الأدبية والانضباط',
    weeklySummary:
      'تدرّب فتيان باسل 2 على اتخاذ القرار الصحيح تحت ضغط الأقران وتطبيق الانضباط في الأنشطة الرياضية والقيادية.',
    homeQuestion:
      'ما الفرق بين القوة الحقيقية التي يمدحها الشرع والاندفاع غير المحسوب؟',
    homeActivity:
      'ممارسة نشاط رياضي مشترك بين الأب والابن ومناقشة قيمة الالتزام بالوقت.',
  },
  {
    id: 'sumuw',
    name: 'سمو',
    familyName: 'سمو',
    pinCode: '4444',
    stage: 'intermediate_secondary',
    stageLabel: 'المرحلة المتوسطة',
    ageRange: 'الثاني والثالث المتوسط',
    character: 'القيادة وبناء الشخصية',
    description: 'بناء الهوية المتوازنة، مهارات الحوار والقيادة، واتخاذ القرار القيمي الواعي.',
    supervisors: [
      { id: 'sup-s-1', name: 'أ. نواف العبدالكريم', roleTitle: 'مشرف مجموعة – سمو', phone: '056 774 3098' },
      { id: 'sup-s-2', name: 'أ. يوسف اليوسف', roleTitle: 'مشرف مجموعة – سمو', phone: '056 774 3099' },
    ],
    accentHex: '#0f766e',
    weeklyValueTitle: 'الأمانة الرقمية والقدوة القيادية',
    weeklySummary:
      'ناقش شباب سمو في ورشة "دائرة القرار" مسؤولية الكلمة في العالم الرقمي وأمانة الوقت وصناعة الأثر الإيجابي.',
    homeQuestion:
      'ما هي القاعدة الذهبية التي تقترح أن نضعها معاً لتنظيم وقت الأجهزة بحيث تخدم أهدافك وطموحك؟',
    homeActivity:
      'كتابة خطة أسبوعية مشتركة تتضمن هدفاً شخصياً للابن ومبادرة تطوعية بسيطة داخل الحي أو المسجد.',
  },
  {
    id: 'tamayuz',
    name: 'تميز',
    familyName: 'تميز',
    pinCode: '5555',
    stage: 'intermediate_secondary',
    stageLabel: 'المرحلة الثانوية',
    ageRange: 'الأول – الثالث الثانوي والجامعي',
    character: 'الريادة والأثر المجتمعي',
    description: 'تمكين الشباب من قيادة المبادرات القيمية، التخطيط الشخصي، والتأثير المجتمعي المستدام.',
    supervisors: [
      { id: 'sup-t-1', name: 'أ. عبدالملك الطريقي', roleTitle: 'مشرف مجموعة – تميز', phone: '055 991 6402' },
      { id: 'sup-t-2', name: 'أ. أسامة الخليفي', roleTitle: 'مشرف مجموعة – تميز', phone: '055 991 6403' },
    ],
    accentHex: '#d97706',
    weeklyValueTitle: 'الريادة القيمية وصناعة الأثر',
    weeklySummary:
      'عمل أعضاء تميز على تصميم مبادرة "غرس الأثر" لخدمة طلاب المرحلة الابتدائية مع تطبيق عملي لقيمة الإتقان والوفاء.',
    homeQuestion:
      'لو أُتيحت لك قيادة مشروع تطوعي يخدم مدينتنا خلال الإجازة القادمة، ما الفكرة التي ستبدأ بها؟',
    homeActivity:
      'مناقشة مشروع المبادرة المصغرة للابن وتقديم تغذية راجعة أسرية تعزز مهارات التخطيط والعرض لديه.',
  },
];

export const GROUP_MAP: Record<GroupId, GroupInfo> = GROUPS.reduce(
  (acc, g) => {
    acc[g.id] = g;
    return acc;
  },
  {} as Record<GroupId, GroupInfo>
);

export const BADGES: BadgeDef[] = [
  {
    id: 'honesty',
    name: 'وسام الصدق',
    shortDesc: 'للثبات على قول الحق في كل موقف',
    valueCategory: 'صدق',
    color: '#059669',
    bgTint: 'rgba(16, 185, 129, 0.14)',
  },
  {
    id: 'trust',
    name: 'وسام الأمانة',
    shortDesc: 'لحفظ الأمانات والوفاء بالعهود',
    valueCategory: 'أمانة',
    color: '#d97706',
    bgTint: 'rgba(245, 158, 11, 0.15)',
  },
  {
    id: 'cooperation',
    name: 'وسام التعاون',
    shortDesc: 'لمساندة الزملاء وبناء روح الفريق',
    valueCategory: 'تعاون',
    color: '#0284c7',
    bgTint: 'rgba(14, 165, 233, 0.14)',
  },
  {
    id: 'memorization',
    name: 'وسام الإتقان في الحفظ',
    shortDesc: 'لإتقان ورد السور والأحاديث النبوية',
    valueCategory: 'حفظ',
    color: '#65a30d',
    bgTint: 'rgba(132, 204, 22, 0.16)',
  },
  {
    id: 'initiative',
    name: 'وسام المبادرة',
    shortDesc: 'للمسارعة إلى الخير ومساعدة الآخرين',
    valueCategory: 'مبادرة',
    color: '#0d9488',
    bgTint: 'rgba(20, 184, 166, 0.14)',
  },
  {
    id: 'leadership',
    name: 'وسام القدوة القيادية',
    shortDesc: 'لقيادة المجموعات والأنشطة بحكمة وأثر',
    valueCategory: 'مبادرة',
    color: '#b45309',
    bgTint: 'rgba(217, 119, 6, 0.16)',
  },
];

export const BADGE_MAP = BADGES.reduce(
  (acc, b) => {
    acc[b.id] = b;
    return acc;
  },
  {} as Record<string, BadgeDef>
);

export const INITIAL_STUDENTS: Student[] = buildAll147Students();

/* === Default Semester Weeks = 13 (matching PDF) === */
export const DEFAULT_SEMESTER_WEEKS = 13;

/* === Schedule Time Slot Presets (2:00 - 7:00 default + Attached Image preset) === */
export const DEFAULT_TIME_SLOTS: TimeSlotDef[] = [
  { id: 'slot-1', from: '02:00', to: '02:40', isFixed: false },
  {
    id: 'slot-2',
    from: '02:40',
    to: '03:40',
    isFixed: true,
    fixedLabel: 'صلاة العصر والغداء',
    fixedKind: 'prayer_lunch',
  },
  { id: 'slot-3', from: '03:40', to: '04:25', isFixed: false },
  { id: 'slot-4', from: '04:25', to: '05:10', isFixed: false },
  {
    id: 'slot-5',
    from: '05:10',
    to: '05:30',
    isFixed: true,
    fixedLabel: 'صلاة المغرب',
    fixedKind: 'prayer',
  },
  { id: 'slot-6', from: '05:30', to: '06:15', isFixed: false },
  { id: 'slot-7', from: '06:15', to: '07:00', isFixed: false },
];

export const ATTACHED_IMAGE_TIME_SLOTS: TimeSlotDef[] = [
  {
    id: 'slot-0',
    from: '01:45',
    to: '02:00',
    isFixed: true,
    fixedLabel: 'استقبال وترحيب وضيافة وتوجيه للمقرات',
    fixedKind: 'welcome',
  },
  { id: 'slot-1', from: '02:00', to: '02:40', isFixed: false },
  { id: 'slot-3', from: '02:45', to: '03:25', isFixed: false },
  {
    id: 'slot-2a',
    from: '03:30',
    to: '03:55',
    isFixed: true,
    fixedLabel: 'صلاة العصر',
    fixedKind: 'prayer',
  },
  {
    id: 'slot-2b',
    from: '04:00',
    to: '04:25',
    isFixed: true,
    fixedLabel: 'غداء',
    fixedKind: 'lunch',
  },
  { id: 'slot-4', from: '04:30', to: '05:10', isFixed: false },
  { id: 'slot-6', from: '05:15', to: '05:55', isFixed: false },
  {
    id: 'slot-5',
    from: '06:00',
    to: '06:30',
    isFixed: true,
    fixedLabel: 'صلاة المغرب',
    fixedKind: 'prayer',
  },
  {
    id: 'slot-7',
    from: '06:35',
    to: '07:00',
    isFixed: true,
    fixedLabel: 'ماذا تعلمنا',
    fixedKind: 'closing',
  },
];

/* === Committee Competitions (Ready Names for Supervisors' Schedules!) === */
export const INITIAL_COMPETITIONS: CommitteeCompetition[] = [
  {
    id: 'comp-1',
    title: 'مسابقة فرسان المعرفة القيمية',
    type: 'cultural',
    weekNumber: 1,
    targetStage: 'elementary',
    pointsReward: 40,
    embeddedValue: 'العمل الجماعي والتعاون في الخير',
    description: 'مسابقة فرق سريعة تشمل أسئلة في السيرة والأخلاق والألغاز اللغوية.',
    createdBy: 'أ. مالك الفريح',
  },
  {
    id: 'comp-2',
    title: 'تحدي الذاكرة الذهبية والحديث',
    type: 'cultural',
    weekNumber: 1,
    targetStage: 'intermediate_secondary',
    pointsReward: 50,
    embeddedValue: 'الصدق والأمانة العلمية',
    description: 'منافسة ثقافية متقدمة في الثقافة الإسلامية ومواقف القيادة.',
    createdBy: 'أ. محمد العريني',
  },
  {
    id: 'comp-3',
    title: 'دوري التتابع والهمّة الرياضي',
    type: 'sports',
    weekNumber: 1,
    targetStage: 'all',
    pointsReward: 45,
    embeddedValue: 'العمل الجماعي والروح الرياضية',
    description: 'سباق تتابع تعاوني ومحطات مهارية تعزز الروح الرياضية العالية.',
    createdBy: 'أ. عبدالملك العيسى',
  },
  {
    id: 'comp-4',
    title: 'مسابقة الكنز المفقود للأمانة',
    type: 'cultural',
    weekNumber: 2,
    targetStage: 'all',
    pointsReward: 45,
    embeddedValue: 'حفظ الأمانة والتشاور بين الفريق',
    description: 'ألغاز محطات ميدانية لحل شفرة القيمة الأسبوعية بروح الفريق.',
    createdBy: 'أ. صالح القرعاني',
  },
  {
    id: 'comp-5',
    title: 'بطولة غراس لكرة القدم المصغّرة',
    type: 'sports',
    weekNumber: 2,
    targetStage: 'all',
    pointsReward: 50,
    embeddedValue: 'الالتزام بالنظام واحترام المنافس',
    description: 'مباريات ودية داخل المجموعة مع جائزة الطالب الأكثر انضباطاً وروحاً رياضية.',
    createdBy: 'أ. مالك البدر',
  },
  {
    id: 'comp-6',
    title: 'مناظرة الشباب الواعي',
    type: 'cultural',
    weekNumber: 3,
    targetStage: 'intermediate_secondary',
    pointsReward: 55,
    embeddedValue: 'أدب الحوار وتقبّل الرأي الآخر',
    description: 'جولة حوارية تنافسية لتطوير مهارات الإقناع والحجة المنضبطة.',
    createdBy: 'أ. مالك الفريح',
  },
];

export const INITIAL_POINT_CRITERIA: PointCriterion[] = [
  // النقاط الإيجابية (الإضافة)
  { id: 'pc-r-1', label: 'الحضور', kind: 'reward', points: 15 },
  { id: 'pc-r-7', label: 'التأخر (حضور متأخر)', kind: 'reward', points: 10 },
  { id: 'pc-r-2', label: 'لبس الزي', kind: 'reward', points: 10 },
  { id: 'pc-r-3', label: 'المشاركة في برنامج', kind: 'reward', points: 15 },
  { id: 'pc-r-4', label: 'التبكير للصلاة', kind: 'reward', points: 10 },
  { id: 'pc-r-5', label: 'إلقاء كلمة صلاة', kind: 'reward', points: 20 },
  { id: 'pc-r-6', label: 'الأذان', kind: 'reward', points: 15 },
  // نقاط الخصم
  { id: 'pc-d-1', label: 'غياب', kind: 'deduction', points: 5 },
  { id: 'pc-d-3', label: 'إزعاج', kind: 'deduction', points: 10 },
  { id: 'pc-d-4', label: 'تهرب من برنامج', kind: 'deduction', points: 15 },
];

export const INITIAL_POINTS_RULES: PointsProgramRules = {
  attendancePresent: 15,
  attendanceLate: 10,
  weeklyTaskDefault: 20,
  memorizationComplete: 15,
  homeActivityBonus: 15,
  culturalWinnerGroupBonus: 25,
  sportsWinnerGroupBonus: 25,
};

/* === Initial Week 1 Master Timetable (Compliant with 2 Fields, Qabas/Majd Qimi Rule, Max 5 Competitions) === */
export const INITIAL_SCHEDULE_GRID: ScheduleGridMap = {
  // قبس 1
  '1:qabas1:slot-1': { type: 'sports', title: 'ألعاب حركية تعارفية', fieldId: 'field1' },
  '1:qabas1:slot-3': {
    type: 'qimi',
    title: 'يمارس مهارة التصنيف والترتيب',
    valueId: 'goal-qabas-1',
    customNote: 'ورشة عمل وتطبيق عملي',
  },
  '1:qabas1:slot-4': { type: 'skills', title: 'مهارة الإلقاء القصصي' },
  '1:qabas1:slot-6': {
    type: 'cultural_comp',
    title: 'مسابقة فرسان المعرفة القيمية',
    competitionId: 'comp-1',
  },
  '1:qabas1:slot-7': { type: 'other', title: 'ماذا تعلمنا وتكريم النقاط' },

  // قبس 2
  '1:qabas2:slot-1': { type: 'sports', title: 'تحدي الكرات الملونة', fieldId: 'field2' },
  '1:qabas2:slot-3': { type: 'skills', title: 'مهارة الترتيب والنظام' },
  '1:qabas2:slot-4': {
    type: 'qimi',
    title: 'يستخرج العبر والعظات من قصص الحيوان التي وردت في القرآن الكريم',
    valueId: 'goal-qabas-13',
    customNote: 'حوار ومناقشة',
  },
  '1:qabas2:slot-6': {
    type: 'cultural_comp',
    title: 'مسابقة فرسان المعرفة القيمية',
    competitionId: 'comp-1',
  },
  '1:qabas2:slot-7': { type: 'other', title: 'ماذا تعلمنا وتكريم النقاط' },

  // مجد 1
  '1:majd1:slot-1': {
    type: 'cultural_comp',
    title: 'مسابقة فرسان المعرفة القيمية',
    competitionId: 'comp-1',
  },
  '1:majd1:slot-3': {
    type: 'sports_comp',
    title: 'دوري التتابع والهمّة الرياضي',
    competitionId: 'comp-3',
    fieldId: 'field1',
  },
  '1:majd1:slot-4': { type: 'skills', title: 'مهارة الحفظ التعاوني' },
  '1:majd1:slot-6': {
    type: 'qimi',
    title: 'يتمكن من التمييز بين الرأي والحقيقة',
    valueId: 'goal-majd-1',
    customNote: 'ورشة عمل وتطبيق عملي',
  },
  '1:majd1:slot-7': { type: 'other', title: 'ماذا تعلمنا ومراجعة الحديث' },

  // مجد 2
  '1:majd2:slot-1': {
    type: 'cultural_comp',
    title: 'مسابقة فرسان المعرفة القيمية',
    competitionId: 'comp-1',
  },
  '1:majd2:slot-3': {
    type: 'sports_comp',
    title: 'دوري التتابع والهمّة الرياضي',
    competitionId: 'comp-3',
    fieldId: 'field2',
  },
  '1:majd2:slot-4': { type: 'skills', title: 'مهارة العمل الجماعي' },
  '1:majd2:slot-6': { type: 'other', title: 'جلسة حوارية ومراجعة الحديث' },
  '1:majd2:slot-7': {
    type: 'qimi',
    title: 'يحرص على الاستفادة من التقنيات وفق الضوابط الصحيحة',
    valueId: 'goal-majd-12',
    customNote: 'عرض مرئي',
  },

  // باسل 1
  '1:basel1:slot-1': { type: 'skills', title: 'ورشة القيادة المبكرة' },
  '1:basel1:slot-3': {
    type: 'qimi',
    title: 'يطبق مهارة تحديد الأهداف',
    valueId: 'goal-basel-1',
    customNote: 'ورشة عمل وتطبيق عملي',
  },
  '1:basel1:slot-4': {
    type: 'cultural_comp',
    title: 'مسابقة فرسان المعرفة القيمية',
    competitionId: 'comp-1',
  },
  '1:basel1:slot-6': {
    type: 'sports_comp',
    title: 'دوري التتابع والهمّة الرياضي',
    competitionId: 'comp-3',
    fieldId: 'field1',
  },
  '1:basel1:slot-7': { type: 'other', title: 'ماذا تعلمنا وتكريم الأبطال' },

  // باسل 2
  '1:basel2:slot-1': {
    type: 'qimi',
    title: 'يوظف شبكة الإنترنت في مشاريع عملية مفيدة',
    valueId: 'goal-basel-13',
    customNote: 'عرض مرئي',
  },
  '1:basel2:slot-3': { type: 'skills', title: 'مهارة بناء الثقة بالنفس' },
  '1:basel2:slot-4': {
    type: 'cultural_comp',
    title: 'مسابقة فرسان المعرفة القيمية',
    competitionId: 'comp-1',
  },
  '1:basel2:slot-6': {
    type: 'sports_comp',
    title: 'دوري التتابع والهمّة الرياضي',
    competitionId: 'comp-3',
    fieldId: 'field2',
  },
  '1:basel2:slot-7': { type: 'other', title: 'ماذا تعلمنا وختام اللقاء' },

  // سمو
  '1:sumuw:slot-1': {
    type: 'qimi',
    title: 'يطبق مهارات التفكير الإبداعي',
    valueId: 'goal-sumuw-1',
    customNote: 'ورشة عمل وتطبيق عملي',
  },
  '1:sumuw:slot-3': {
    type: 'cultural_comp',
    title: 'تحدي الذاكرة الذهبية والحديث',
    competitionId: 'comp-2',
  },
  '1:sumuw:slot-4': {
    type: 'sports_comp',
    title: 'دوري التتابع والهمّة الرياضي',
    competitionId: 'comp-3',
    fieldId: 'field1',
  },
  '1:sumuw:slot-6': { type: 'skills', title: 'مهارة الحوار والتفكير النقدي' },
  '1:sumuw:slot-7': { type: 'other', title: 'ماذا تعلمنا وميثاق الأسبوع' },

  // تميز
  '1:tamayuz:slot-1': { type: 'skills', title: 'ورشة التخطيط الشخصي والمبادرات' },
  '1:tamayuz:slot-3': {
    type: 'qimi',
    title: 'يمارس مهارات الاستذكار بشكل فعال',
    valueId: 'goal-tamayuz-1',
    customNote: 'ورشة عمل وتطبيق عملي',
  },
  '1:tamayuz:slot-4': {
    type: 'sports_comp',
    title: 'دوري التتابع والهمّة الرياضي',
    competitionId: 'comp-3',
    fieldId: 'field2',
  },
  '1:tamayuz:slot-6': {
    type: 'cultural_comp',
    title: 'تحدي الذاكرة الذهبية والحديث',
    competitionId: 'comp-2',
  },
  '1:tamayuz:slot-7': { type: 'other', title: 'ماذا تعلمنا وتقييم المبادرة' },
};

export const INITIAL_NOTES: PedagogicalNote[] = [
  {
    id: 'n-1',
    studentId: 'st-1',
    author: 'أ. علي خضير',
    category: 'إشادة',
    content: 'مشاركة إيجابية واضحة ومبادرة صادقة في مساعدة زملائه أثناء اللقاء.',
    dateLabel: 'اللقاء الثامن · ٥:٢٠ م',
    positiveTraits: ['خلوق', 'مبادر'],
    negativeTraits: [],
    treatmentPlan: 'تطوير مهارة الإلقاء بتكليفه بتقديم فقرة قصة قصيرة في اللقاء القادم.',
    treatmentCompleted: true,
  },
  {
    id: 'n-2',
    studentId: 'st-4',
    author: 'أ. عبدالله حافظ',
    category: 'إشادة',
    content: 'التزام مميز في الصلاة وروح تعاون عالية مع زملائه.',
    dateLabel: 'اللقاء الثامن',
    positiveTraits: ['متعاون', 'قائد'],
    negativeTraits: [],
    treatmentPlan: 'إسناد قيادة فريق الألعاب التربوية له لتنمية القيادة المبكرة.',
    treatmentCompleted: false,
  },
  {
    id: 'n-3',
    studentId: 'st-34',
    author: 'أ. أسامة الخولاني',
    category: 'توجيه تربوي',
    content: 'حماسي جداً وجريء في النقاش، لكنه يتململ أحياناً في الفقرات الهادئة.',
    dateLabel: 'اللقاء التاسع · ٦:٠٠ م',
    positiveTraits: ['جريء', 'مبادر'],
    negativeTraits: ['يتململ'],
    treatmentPlan: 'إشراكه بدور نشط كمقرر للمجموعة أثناء النقاش القيمي وتوجيه حماسه بإيجابية.',
    treatmentCompleted: false,
  },
  {
    id: 'n-4',
    studentId: 'st-108',
    author: 'أ. نواف العبدالكريم',
    category: 'توجيه تربوي',
    content: 'يمتلك حضوراً قيادياً مميزاً؛ تم تكليفه بإدارة فقرة الحوار في اللقاء القادم.',
    dateLabel: 'اللقاء العاشر · ٦:١٥ م',
    positiveTraits: ['قائد', 'جريء'],
    negativeTraits: [],
    treatmentPlan: 'إشراكه في إعداد وتقديم كلمة الصلاة الأسبوعية.',
    treatmentCompleted: true,
  },
  {
    id: 'n-5',
    studentId: 'st-135',
    author: 'أ. عبدالملك الطريقي',
    category: 'إشادة',
    content: 'قدّم مقترحاً متكاملاً لمبادرة خدمة طلاب قبس بانضباط عالٍ.',
    dateLabel: 'اللقاء التاسع · ٦:٤٥ م',
    positiveTraits: ['خلوق', 'مبادر', 'قائد'],
    negativeTraits: [],
    treatmentPlan: 'دعمه لقيادة فريق المبادرة التطوعية مع زملائه في مجموعة تميز.',
    treatmentCompleted: true,
  },
];

export const INITIAL_POINT_LOGS: PointLog[] = [
  {
    id: 'pl-1',
    studentId: 'st-2',
    groupId: 'qabas1',
    amount: 15,
    reason: 'الأذان',
    awardedBy: 'أ. علي خضير',
    note: 'رفع أذان صلاة العصر بصوت جميل وانضباط',
    timestamp: 'اليوم · ٥:١٥ م',
  },
  {
    id: 'pl-2',
    studentId: 'st-34',
    groupId: 'majd1',
    amount: 20,
    reason: 'إلقاء كلمة صلاة',
    awardedBy: 'أ. أسامة الخولاني',
    note: 'كلمة مؤثرة بعد صلاة المغرب عن الأمانة',
    timestamp: 'اليوم · ٥:٤٠ م',
  },
  {
    id: 'pl-3',
    studentId: 'st-69',
    groupId: 'basel1',
    amount: 15,
    reason: 'المشاركة في برنامج',
    awardedBy: 'أ. مالك الفريح (لجنة الفعاليات)',
    note: 'تميّز فردي في مسابقة فرسان المعرفة داخل باسل 1',
    timestamp: 'اليوم · ٦:٠٥ م',
  },
  {
    id: 'pl-4',
    studentId: 'st-108',
    groupId: 'sumuw',
    amount: 10,
    reason: 'التبكير للصلاة',
    awardedBy: 'أ. نواف العبدالكريم',
    note: 'المبادرة للصف الأول قبل الإقامة',
    timestamp: 'أمس · ٦:٣٠ م',
  },
  {
    id: 'pl-5',
    studentId: 'st-136',
    groupId: 'tamayuz',
    amount: -5,
    reason: 'تأخر',
    awardedBy: 'أ. محمد العريني (لجنة الفعاليات)',
    note: 'تأخر عن بداية الفقرة الأولى داخل المجموعة',
    timestamp: 'أمس · ٦:٥٠ م',
  },
];

/* === Emergency Zero-Prep Supervisor Toolkit (5 Stories + 5 Games + 5 Discussions = 15 items, ZERO tools/prep!) === */
export const TOOLKIT_ITEMS: ToolkitItem[] = [
  // 1) قصص تربوية (5 قصص بدون أدوات أو إعداد مسبق)
  {
    id: 'tk-st-1',
    title: 'قصة الراعي الأمين واختبار الشاة',
    category: 'قصص تربوية',
    valueTag: 'أمانة',
    duration: '١٠ دقائق',
    targetGroups: 'جميع المجموعات',
    summary:
      'قصة واقعية قصيرة عن راعٍ عُرض عليه بيع شاة لا يملكها بحجة أن سيدها لن يعلم، فأجاب بكلمة هزّت القلوب: «فأين الله؟».',
    objectives: [
      'ترسيخ استشعار مراقبة الله في السر والعلن.',
      'بناء شجاعة رفض الخطأ مهما كان الإغراء.',
    ],
    materials: ['لا يتطلب أي أدوات أو إعداد مسبق'],
    steps: [
      'اجلس مع الطلاب في حلقة دائرية وابدأ بسؤال سريع: لو أعطاك أحد شيئاً ثميناً ولا يراك أحد، ماذا تفعل؟',
      'اسرد قصة عبدالله بن عمر رضي الله عنهما مع الراعي بأسلوب شائق وبنبرة تفاعلية.',
      'توقف قبل إجابة الراعي ودع ٣ طلاب يتوقعون ماذا سيرد.',
      'اختم بكلمة «فأين الله؟» واربطها بموقف يومي في المدرسة والبيت.',
    ],
    guidingQuestions: [
      'لماذا لم يقبل الراعي المال رغم حاجته وعدم وجود سيده؟',
      'أذكر موقفاً واحداً يمكنك أن تستحضر فيه «فأين الله؟» هذا الأسبوع.',
    ],
  },
  {
    id: 'tk-st-2',
    title: 'قصة البذرة التي لم تنبت (اختبار الصدق)',
    category: 'قصص تربوية',
    valueTag: 'صدق',
    duration: '١٠ دقائق',
    targetGroups: 'قبس · مجد · باسل',
    summary:
      'حكاية تربوية مشوّقة عن فتى تسلّم بذرة ليزرعها مع أقرانه، ولم تنبت بذرته فحضر بوعاء فارغ صادقاً ليكتشف أن جميع البذور كانت مطبوخة!',
    objectives: [
      'غرس محبة الصدق الشجاع وتنفير النفس من الغش والتظاهر.',
      'ربط اسم برنامج غراس بالنماء الحقيقي القائم على الصدق.',
    ],
    materials: ['لا يتطلب أي أدوات أو إعداد مسبق'],
    steps: [
      'اطلب من الطلاب تخيل مسابقة لاختيار القائد الأمين عبر زراعة بذرة خلال شهر.',
      'اسرد حيرة البطل حين لم تنبت بذرته بينما أحضر الجميع نباتات خضراء جميلة.',
      'اسأل الطلاب: لو كنت مكانه، هل ستستبدل البذرة أم تعترف بالصدق؟',
      'اكشف المفاجأة في النهاية أن الصدق هو الذي جعله الفائز الحقيقي.',
    ],
    guidingQuestions: [
      'ما الذي جعل البطل يصمد على الصدق رغم إحراجه أمام الجميع؟',
      'هل النجاح المزيف يسعد صاحبه فعلاً؟',
    ],
  },
  {
    id: 'tk-st-3',
    title: 'قصة الصخرة في منتصف الطريق',
    category: 'قصص تربوية',
    valueTag: 'مبادرة',
    duration: '١٠ دقائق',
    targetGroups: 'جميع المجموعات',
    summary:
      'قصة عن صخرة كبيرة سدت طريق القرية فتذمّر المارة وتجاوزوها، حتى جاء فتى مبادر ودفعها بجهده فوجد تحتها رسالة شكر ومكافأة للمبادرين.',
    objectives: [
      'تعزيز روح المبادرة وإماطة الأذى دون انتظار الآخرين.',
      'نبذ السلبية والتذمر والاعتماد على الغير.',
    ],
    materials: ['لا يتطلب أي أدوات أو إعداد مسبق'],
    steps: [
      'ابدأ بوصف مشهد طريق مزدحم تسده صخرة كبيرة وتنوع ردود أفعال المارة.',
      'اسرد موقف الفتى الذي قرر أن يفعل شيئاً بدلاً من التذمر.',
      'اربط القصة بحديث النبي ﷺ: «وإماطة الأذى عن الطريق صدقة».',
      'اطلب من كل طالب ذكر مبادرة بسيطة يقوم بها اليوم في المقر أو المنزل.',
    ],
    guidingQuestions: [
      'ما الفرق بين الشخص المتذمّر والشخص المبادر؟',
      'ما «الصخرة الصغيرة» التي تراها أحياناً وتتجاوزها ويمكنك إزالتها اليوم؟',
    ],
  },
  {
    id: 'tk-st-4',
    title: 'قصة الثلاثة الذين أطبقت عليهم الصخرة في الغار',
    category: 'قصص تربوية',
    valueTag: 'صدق',
    duration: '١٢ دقيقة',
    targetGroups: 'مجد · باسل · سمو · تميز',
    summary:
      'القصة النبوية العظيمة للثلاثة الذين لجؤوا إلى الغار فانطبقت عليهم الصخرة فتوسّل كل واحد منهم بأخلص عمل صالح (بر الوالدين، العفة، وأداء الأمانة).',
    objectives: [
      'بيان أثر الإخلاص والعمل الصالح في تفريج الكربات.',
      'ربط بر الوالدين والأمانة والعفة بقوة التوكل على الله.',
    ],
    materials: ['لا يتطلب أي أدوات أو إعداد مسبق'],
    steps: [
      'مهّد بجو مشوّق عن المطر الشديد والغار الذي أُغلق تماماً بصخرة لا تتحرك.',
      'اسرد موقف كل رجل من الثلاثة باختصار مع إبراز تحريك الصخرة شيئاً فشيئاً.',
      'اسأل الطلاب: أي موقف من الثلاثة أثّر فيك أكثر ولماذا؟',
      'اختم بفكرة «رصيد الأعمال الخفية» التي لا يعلمها إلا الله.',
    ],
    guidingQuestions: [
      'لو كنت مكانهم، ما العمل الخالص الذي تتمنى أن تذكره لله؟',
      'كيف نصنع لأنفسنا أعمالاً خفية بيننا وبين الله؟',
    ],
  },
  {
    id: 'tk-st-5',
    title: 'قصة الإيثار في معركة اليرموك',
    category: 'قصص تربوية',
    valueTag: 'تعاون',
    duration: '١٠ دقائق',
    targetGroups: 'باسل · سمو · تميز',
    summary:
      'قصة الصحابة الثلاثة الجرحى الذين آثر كل واحد منهم أخاه بشربة الماء في لحظة عطش شديد حتى فاضت أرواحهم وهم قدوة في الأخوة.',
    objectives: [
      'غرس معنى الإيثار والأخوة الصادقة وتقديم مصلحة الجماعة.',
      'معالجة الأنانية بقدوات عملية من السيرة والتاريخ الإسلامي.',
    ],
    materials: ['لا يتطلب أي أدوات أو إعداد مسبق'],
    steps: [
      'اسرد المشهد بهدوء ووقار مع التركيز على انتقال الماء من الأول للثاني للثالث.',
      'توقف لثوانٍ ليعيش الطلاب عظمة الموقف دون إطالة.',
      'اطلب من الطلاب ذكر صور إيثار يومية ممكنة بين الإخوة والأصدقاء (في اللعب، المقعد، الدور).',
    ],
    guidingQuestions: [
      'ما الفرق بين الإيثار وبين التنازل عن الحق؟',
      'كيف نطبّق خلق الإيثار داخل مجموعتنا اليوم؟',
    ],
  },

  // 2) ألعاب تربوية (5 ألعاب طوارئ بدون أدوات أو إعداد مسبق)
  {
    id: 'tk-gm-1',
    title: 'لعبة القائد الخفي (الملاحظة والانتباه)',
    category: 'ألعاب تربوية',
    valueTag: 'تعاون',
    duration: '١٠ دقائق',
    targetGroups: 'جميع المجموعات',
    summary:
      'لعبة حركية دائرية فورية دون أي أدوات: يخرج طالب لثوانٍ ويختار البقية قائداً يغيّر الحركات (تصفيق، طرق، رفع يد) ويحاول الطالب اكتشافه في ٣ محاولات.',
    objectives: [
      'تفريغ الطاقة بضبط وهدوء وتقوية قوة الملاحظة الجماعية.',
      'تعزيز الانسجام والانتباه داخل المجموعة في أوقات الفراغ المفاجئة.',
    ],
    materials: ['لا يتطلب أي أدوات أو إعداد مسبق'],
    steps: [
      'اجلس الطلاب في دائرة واضحة واطلب من متطوع الخروج لثوانٍ معدودة.',
      'عيّن بالإشارة قائداً للحركات يغيّر حركته بهدوء كل ١٠ ثوانٍ والجميع يقلّده دون النظر إليه مباشرة.',
      'يعود المتطوع لوسط الدائرة وله ٣ فرص لاكتشاف القائد.',
      'كرّر جولتين ثم اربطها بأهمية اختيار القدوة الصالحة التي نقتدي بها.',
    ],
    guidingQuestions: [
      'كيف استطعتم التناغم دون أن ينكشف القائد سريعاً؟',
      'من هم القادة الإيجابيون الذين نحرص على تقليدهم في حياتنا؟',
    ],
  },
  {
    id: 'tk-gm-2',
    title: 'لعبة سلسلة الكلمات القيمية (آخر حرف)',
    category: 'ألعاب تربوية',
    valueTag: 'مبادرة',
    duration: '١٠ دقائق',
    targetGroups: 'جميع المجموعات',
    summary:
      'تحدٍ شفهي سريع: يقول المشرف قيمة أو خلقاً أو اسماً من السيرة، وعلى الطالب التالي أن يأتي بكلمة إيجابية تبدأ بآخر حرف خلال ٥ ثوانٍ.',
    objectives: [
      'تنشيط الذهن وسرعة البديهة وبناء حصيلة لغوية قيمية.',
      'إشراك الطلاب الخجولين بسهولة دون أي تجهيز.',
    ],
    materials: ['لا يتطلب أي أدوات أو إعداد مسبق'],
    steps: [
      'ابدأ بكلمة مثل «أمانة» (تنتهي بالتاء/الهاء) أو «صدق» (تنتهي بالقاف).',
      'ينتقل الدور بالتتابع في الحلقة وبحد زمني ٥ ثوانٍ لكل طالب.',
      'لرفع الحماس مع الكبار: اجعل الكلمات محصورة في الأخلاق أو أسماء الصحابة أو المدن الإسلامية.',
      'كافئ آخر ٣ طلاب صمدوا بالتشجيع والنقاط.',
    ],
    guidingQuestions: [
      'ما أجمل قيمة ذُكرت في اللعبة ولم تخطر ببالك من قبل؟',
    ],
  },
  {
    id: 'tk-gm-3',
    title: 'لعبة «صحيح أم خطأ» بالحركة (يمين / يسار)',
    category: 'ألعاب تربوية',
    valueTag: 'صدق',
    duration: '١٢ دقيقة',
    targetGroups: 'قبس · مجد · باسل',
    summary:
      'يقف الطلاب في صف واحد؛ يذكر المشرف معلومة شرعية أو ثقافية أو موقفاً سلوكياً، فإن كان صحيحاً يخطو الطالب يميناً وإن كان خطأ يخطو يساراً.',
    objectives: [
      'تصحيح المفاهيم والأخطاء السلوكية بطريقة حركية ممتعة.',
      'كسر الملل وتنشيط التركيز الفوري في أي مكان.',
    ],
    materials: ['لا يتطلب أي أدوات أو إعداد مسبق'],
    steps: [
      'حدد للطلاب جهة اليمين لـ «صحيح» وجهة اليسار لـ «خطأ».',
      'اطرح ١٠ جمل متنوعة (مثلاً: التبسم في وجه أخيك صدقة / المزاح بالكذب مباح لإضحاك الناس / عدد ركعات المغرب أربع).',
      'ناقش باختصار سبب الإجابة الصحيحة بعد كل جملة مثيرة للجدل.',
    ],
    guidingQuestions: [
      'أي معلومة كانت مفاجئة لك اليوم وستحرص على تذكرها؟',
    ],
  },
  {
    id: 'tk-gm-4',
    title: 'لعبة «تحدي العشرين سؤالاً» (من أنا؟)',
    category: 'ألعاب تربوية',
    valueTag: 'حفظ',
    duration: '١٥ دقيقة',
    targetGroups: 'جميع المجموعات',
    summary:
      'يضمر المشرف (أو طالب) شخصية صحابي أو نبي أو عبادة أو مكاناً مباركاً، ويسأل الطلاب أسئلة تُجاب بـ «نعم» أو «لا» فقط لاكتشافها قبل ٢٠ سؤالاً.',
    objectives: [
      'تنمية التفكير المنطقي وطرح الأسئلة الذكية.',
      'مراجعة معلومات السيرة والقرآن بأسلوب تفاعلي شيّق.',
    ],
    materials: ['لا يتطلب أي أدوات أو إعداد مسبق'],
    steps: [
      'اختر شخصية معروفة (مثل عمر بن الخطاب رضي الله عنه أو نبي الله يونس عليه السلام).',
      'اشترط أن يكون السؤال يُجاب عنه بـ «نعم» أو «لا» فقط، وابدأ العد التنازلي من ٢٠.',
      'شجّع الطلاب على التعاون وعدم تكرار الأسئلة.',
      'بعد كشف الشخصية، اطلب من طالب ذكر فضيلة واحدة عنها.',
    ],
    guidingQuestions: [
      'ما أذكى سؤال ساعدكم في تضييق الاحتمالات سريعاً؟',
    ],
  },
  {
    id: 'tk-gm-5',
    title: 'لعبة «العدّ التعاوني الصامت» حتى ٢٠',
    category: 'ألعاب تربوية',
    valueTag: 'تعاون',
    duration: '١٠ دقائق',
    targetGroups: 'مجد · باسل · سمو · تميز',
    summary:
      'تحدٍ جماعي مثير: يجب على المجموعة العدّ من ١ إلى ٢٠ بصوت عالٍ دون ترتيب مسبق أو إشارات؛ إذا نطق طالبان في نفس اللحظة يعود العدّ إلى ١!',
    objectives: [
      'تعزيز الإنصات للآخرين وضبط الاندفاع والتناغم الجماعي.',
      'إثبات أن نجاح الفريق يتطلب هدوءاً وإفساحاً للمجال لا تنافساً عشوائياً.',
    ],
    materials: ['لا يتطلب أي أدوات أو إعداد مسبق'],
    steps: [
      'اشرح القاعدة: نريد الوصول إلى الرقم ٢٠ دون اتفاق على الترتيب ودون تداخل صوتين معاً.',
      'ابدأ المحاولة الأولى وستجد ضحكاً وحماساً عند التداخل والعودة للصفر.',
      'بعد ٣ محاولات، اسألهم: ما الذي تحتاجونه لتنجحوا؟ ثم جرّبوا بهدوء وتركيز.',
      'اربط التجربة بآداب الحوار والاستماع في المجالس.',
    ],
    guidingQuestions: [
      'لماذا فشلنا في البداية وكيف نجحنا في النهاية؟',
      'ماذا يعني الإنصات للآخرين في حياتنا اليومية؟',
    ],
  },

  // 3) نقاشات تربوية (5 نقاشات فورية بدون أدوات أو إعداد مسبق)
  {
    id: 'tk-ds-1',
    title: 'نقاش: كيف أتصرف مع «ضغط الأقران» حين يدعونني لخطأ؟',
    category: 'نقاشات تربوية',
    valueTag: 'صدق',
    duration: '١٥ دقيقة',
    targetGroups: 'باسل · سمو · تميز',
    summary:
      'حوار مفتوح وواقعي حول المواقف التي يحاول فيها بعض الأصدقاء جرّ الطالب للسخرية أو الغش أو التقصير في الصلاة، وكيف يقول «لا» بثقة وأدب.',
    objectives: [
      'بناء شخصية مستقلة غير إمّعة تعتز بمبادئها.',
      'تدريب الطالب على عبارات عملية ذكية للرفض اللبق.',
    ],
    materials: ['لا يتطلب أي أدوات أو إعداد مسبق'],
    steps: [
      'اطرح موقفاً: «زميلك يطلب منك مشاركته في السخرية من طالب آخر، ويقول: لا تكن معقداً!».',
      'استمع لآراء الطلاب بحرية دون مقاطعة، وسجّل في ذهنك أفضل ٣ ردود.',
      'اسأل: هل الصديق الحقيقي هو من يوافقك على الخطأ أم من يحميك منه؟',
      'اختم بقاعدة نبوية: «لا تكن إمّعة» مع ٣ عبارات جاهزة للرفض بثقة.',
    ],
    guidingQuestions: [
      'لماذا يصعب أحياناً قول «لا» أمام الأصدقاء؟',
      'كيف تنسحب من مجلس فيه غيبة أو سخرية بأسلوب ذكي؟',
    ],
  },
  {
    id: 'tk-ds-2',
    title: 'نقاش: لو مُنحت ساعة إضافية كل يوم، أين ستستثمرها؟',
    category: 'نقاشات تربوية',
    valueTag: 'مبادرة',
    duration: '١٢ دقيقة',
    targetGroups: 'جميع المجموعات',
    summary:
      'حلقة نقاشية خفيفة تكشف للطلاب أين يذهب وقتهم اليومي بين الشاشات واللعب، وتساعدهم على اكتشاف عادة واحدة نافعة يتمنون إضافتها ليومهم.',
    objectives: [
      'توعية الطلاب بقيمة الوقت وأمانته منذ الصغر.',
      'تحفيز كل طالب على اختيار هدف يومي بسيط وعملي.',
    ],
    materials: ['لا يتطلب أي أدوات أو إعداد مسبق'],
    steps: [
      'اطرح السؤال التخيلي: «أصبح اليوم ٢٥ ساعة بدلاً من ٢٤، بشرط أن تستخدم الساعة الزائدة في شيء ينفعك».',
      'مرّ على الطلاب في الحلقة ليستعرض كل منهم فكرته في جملة واحدة.',
      'اسأل: ما الشيء الذي يسرق منا هذه الساعة يومياً دون أن نشعر؟',
      'تحدَّ المجموعة بتخصيص ١٥ دقيقة يومياً لهدفهم هذا الأسبوع.',
    ],
    guidingQuestions: [
      'ما أكثر تطبيق أو لعبة تستهلك وقتك دون فائدة حقيقية؟',
      'ما أول عادة صغيرة ستبدأ بها الليلة؟',
    ],
  },
  {
    id: 'tk-ds-3',
    title: 'نقاش: كيف نغضب بطريقة صحيحة دون أن نجرح غيرنا؟',
    category: 'نقاشات تربوية',
    valueTag: 'أمانة',
    duration: '١٥ دقيقة',
    targetGroups: 'جميع المجموعات',
    summary:
      'حوار عملي عن إدارة الغضب في اللعب والبيت والمدرسة، وتطبيق الوصايا النبوية (الاستعاذة، تغيير الوضعية، السكوت، الوضوء).',
    objectives: [
      'تعليم الطلاب خطوات فورية عملية لضبط النفس وقت الانفعال.',
      'التفريق بين القوة الحقيقية وبين التسرع والأذى اللفظي.',
    ],
    materials: ['لا يتطلب أي أدوات أو إعداد مسبق'],
    steps: [
      'اسأل: ما أكثر موقف يغضبك بسرعة أثناء اللعب أو في البيت؟',
      'اذكر حديث: «ليس الشديد بالصُّرعة، إنما الشديد الذي يملك نفسه عند الغضب».',
      'دع الطلاب يستخرجون معك ٤ خطوات نبوية فورية عند الغضب.',
      'تدرّبوا معاً على العدّ الهادئ والاستعاذة في موقف تمثيلي سريع.',
    ],
    guidingQuestions: [
      'هل ندمت يوماً على كلمة قلتها وقت الغضب؟',
      'أي خطوة من خطوات ضبط الغضب ستجربها في أقرب موقف؟',
    ],
  },
  {
    id: 'tk-ds-4',
    title: 'نقاش: أثر الكلمة الطيبة مقابل السخرية والألقاب',
    category: 'نقاشات تربوية',
    valueTag: 'تعاون',
    duration: '١٢ دقيقة',
    targetGroups: 'قبس · مجد · باسل',
    summary:
      'نقاش صريح ودافئ حول المزاح الثقيل والنداء بالألقاب غير المحببة، وكيف تصنع الكلمة الطيبة بيئة أخوية محبوبة داخل المجموعة.',
    objectives: [
      'تقليل الألفاظ السلبية والسخرية بين الطلاب.',
      'تعويد الألسنة على التشجيع والاعتذار عند الخطأ.',
    ],
    materials: ['لا يتطلب أي أدوات أو إعداد مسبق'],
    steps: [
      'اسأل الطلاب: هل تتذكرون كلمة جميلة قالها لكم أحدهم وأسعدتكم طوال اليوم؟',
      'قارن ذلك بأثر كلمة ساخرة يظن قائلها أنها «مجرد مزاح».',
      'اقرأ الآية: ﴿وَلَا تَنَابَزُوا بِالْأَلْقَابِ﴾ وفسّر معناها بلطف.',
      'اختم بتحدٍ فوري: يوجه كل طالب كلمة شكر أو مدح صادقة للزميل الجالس عن يمينه.',
    ],
    guidingQuestions: [
      'متى يتحول المزاح المباح إلى أذى غير مقبول؟',
      'كيف نعتذر بشجاعة إذا أخطأنا في حق زميل؟',
    ],
  },
  {
    id: 'tk-ds-5',
    title: 'نقاش: لماذا نصلّي؟ كيف نجعل الصلاة راحة لا عبئاً؟',
    category: 'نقاشات تربوية',
    valueTag: 'حفظ',
    duration: '١٥ دقيقة',
    targetGroups: 'جميع المجموعات',
    summary:
      'جلسة إيمانية دافئة تناقش أسباب التثاقل عن الصلاة، وتستحضر جمال الوقوف بين يدي الله وقول النبي ﷺ: «أرحنا بها يا بلال».',
    objectives: [
      'تحبيب الصلاة للطلاب وربطها بالطمأنينة لا بالتأنيب.',
      'معالجة التقصير أو التأخر عن الصلاة بخطوات عملية يسيرة.',
    ],
    materials: ['لا يتطلب أي أدوات أو إعداد مسبق'],
    steps: [
      'ابدأ بسؤال صادق: ما أصعب صلاة تحافظون عليها في وقتها؟ (الفجر، العصر، ...).',
      'تحدّث بلطف عن الفرق بين من يقول «أرحنا منها» ومن يقول «أرحنا بها».',
      'شارك ٣ مفاتيح عملية: الوضوء فور الأذان، التبكير قبل الإقامة، والخشوع في الفاتحة.',
      'اتفق مع المجموعة على تحدي التبكير لصلاة العصر والمغرب في المقر.',
    ],
    guidingQuestions: [
      'ما الشيء الذي يساعدك فعلياً على الاستيقاظ أو ترك اللعب فور سماع الأذان؟',
      'كيف يعين الأصدقاء بعضهم على المحافظة على الصلاة؟',
    ],
  },
];

/* === Per-Group Memories (2 dedicated memories for EACH of the 8 groups) === */
export const GROUP_MEMORIES: GroupMemory[] = [
  // قبس 1
  {
    id: 'mem-q1-1',
    groupId: 'qabas1',
    title: 'مبادرة غرس الشتلات الأولى',
    dateLabel: 'اللقاء الرابع',
    caption: 'غرس أبطال قبس 1 شتلات خضراء بأسمائهم وتعلموا كيف تنمو القيمة بالرعاية المستمرة.',
    metric: '١٤ شتلة مغروسة',
    theme: 'emerald',
  },
  {
    id: 'mem-q1-2',
    groupId: 'qabas1',
    title: 'مسرحية قصة البذرة الصادقة',
    dateLabel: 'اللقاء السابع',
    caption: 'قدّم أشبال قبس 1 مشهداً تمثيلياً مبهجاً عن الصدق والأمانة بتفاعل رائع.',
    metric: 'مشاركة ١٠٠٪',
    theme: 'amber',
  },
  // قبس 2
  {
    id: 'mem-q2-1',
    groupId: 'qabas2',
    title: 'تحدي بطاقة «بادر بالبر»',
    dateLabel: 'اللقاء الخامس',
    caption: 'تنافس أبطال قبس 2 في مبادرات بر الوالدين ومساعدة الأسرة بحماس لافت.',
    metric: '٤٨ مبادرة منزلية',
    theme: 'emerald',
  },
  {
    id: 'mem-q2-2',
    groupId: 'qabas2',
    title: 'مهرجان الألعاب الحركية التعاونية',
    dateLabel: 'اللقاء الثامن',
    caption: 'أمسية رياضية مرحة عززت روح الفريق والانضباط بين طلاب قبس 2.',
    metric: '١٦ بطلاً مشاركاً',
    theme: 'sky',
  },
  // مجد 1
  {
    id: 'mem-m1-1',
    groupId: 'majd1',
    title: 'تحدي أبطال الفكر والتمييز',
    dateLabel: 'اللقاء السادس',
    caption: 'أبدع طلاب مجد 1 في ورشة التمييز بين الرأي والحقيقة بروح تنافسية إيجابية.',
    metric: '١٨ مشاركاً متميزاً',
    theme: 'amber',
  },
  {
    id: 'mem-m1-2',
    groupId: 'majd1',
    title: 'دوري التتابع والهمّة داخل مجد 1',
    dateLabel: 'اللقاء الثامن',
    caption: 'منافسة رياضية حماسية بين فرق مجد 1 أظهرت أروع صور الروح الرياضية.',
    metric: '٤ فرق متعاونة',
    theme: 'emerald',
  },
  // مجد 2
  {
    id: 'mem-m2-1',
    groupId: 'majd2',
    title: 'ورشة فلتر الكلمات الطيبة',
    dateLabel: 'اللقاء الخامس',
    caption: 'طبّق طلاب مجد 2 أنشطة عملية في آداب الحوار والكلمة الطيبة مع الأقران.',
    metric: '٢٠ طالباً متفاعلاً',
    theme: 'sky',
  },
  {
    id: 'mem-m2-2',
    groupId: 'majd2',
    title: 'مسابقة فرسان المعرفة لمجد 2',
    dateLabel: 'اللقاء التاسع',
    caption: 'جولة ثقافية مثيرة تنافس فيها أبطال مجد 2 على نقاط المعرفة والأمانة.',
    metric: '٥ جولات حماسية',
    theme: 'amber',
  },
  // باسل 1
  {
    id: 'mem-b1-1',
    groupId: 'basel1',
    title: 'يوم الأخوة والتحدي الرياضي',
    dateLabel: 'اللقاء الخامس',
    caption: 'منافسات حركية وقيادية عززت روح الفريق والروح الرياضية العالية بين فتيان باسل 1.',
    metric: '٤ فرق متنافسة',
    theme: 'lime',
  },
  {
    id: 'mem-b1-2',
    groupId: 'basel1',
    title: 'ورشة رسم الأهداف الشخصية',
    dateLabel: 'اللقاء الثامن',
    caption: 'كتب كل طالب في باسل 1 خطته الشهرية للأهداف الدراسية والقيمية.',
    metric: '١٩ خطة شخصية',
    theme: 'emerald',
  },
  // باسل 2
  {
    id: 'mem-b2-1',
    groupId: 'basel2',
    title: 'تحدي الانضباط والشجاعة الأدبية',
    dateLabel: 'اللقاء السادس',
    caption: 'جلسات حوارية ومواقف عملية لتعزيز الثقة بالنفس واتخاذ القرار الصحيح.',
    metric: '٢٠ فتى متفاعلاً',
    theme: 'lime',
  },
  {
    id: 'mem-b2-2',
    groupId: 'basel2',
    title: 'بطولة باسل 2 لكرة القدم المصغرة',
    dateLabel: 'اللقاء التاسع',
    caption: 'مباريات أخوية سادها الاحترام والتعاون والروح الرياضية الرفيعة.',
    metric: '٦ مباريات ممتعة',
    theme: 'sky',
  },
  // سمو
  {
    id: 'mem-s-1',
    groupId: 'sumuw',
    title: 'مجلس الحوار القيادي',
    dateLabel: 'اللقاء السابع',
    caption: 'جلسة حوارية ملهمة تناولت أمانة الكلمة وصناعة الهدف للشباب في مجموعة سمو.',
    metric: '٢٣ شاباً مشاركاً',
    theme: 'sky',
  },
  {
    id: 'mem-s-2',
    groupId: 'sumuw',
    title: 'ورشة التفكير الإبداعي وحل المشكلات',
    dateLabel: 'اللقاء التاسع',
    caption: 'صمّم شباب سمو حلولاً ابتكارية لمبادرات تخدم الحي والمسجد.',
    metric: '٥ مبادرات شبابية',
    theme: 'emerald',
  },
  // تميز
  {
    id: 'mem-t-1',
    groupId: 'tamayuz',
    title: 'إطلاق مبادرة «أخي الصغير»',
    dateLabel: 'اللقاء الثامن',
    caption: 'تطوّع شباب تميز لإعداد أركان قصصية وهدايا تشجيعية لطلاب مجموعتي قبس.',
    metric: '٣٥ ساعة أثر',
    theme: 'amber',
  },
  {
    id: 'mem-t-2',
    groupId: 'tamayuz',
    title: 'مناظرة الشباب الواعي',
    dateLabel: 'اللقاء التاسع',
    caption: 'مناظرة ثرية بين فرق تميز في مهارات الإقناع والتخطيط المستقبلي.',
    metric: '١٧ شاباً مشاركاً',
    theme: 'emerald',
  },
];

export const UPCOMING_SCHEDULE: ScheduleEvent[] = [
  {
    id: 'ev-1',
    title: 'اللقاء الأسبوعي القادم للمجموعات الثمان',
    dateLabel: 'السبت القادم · ١٨ جمادى الآخرة',
    timeLabel: '٢:٠٠ م – ٧:٠٠ م',
    location: 'مقر مشروع غراس – القاعات المخصصة',
    audience: 'جميع المجموعات (قبس 1 – تميز)',
    type: 'لقاء أسبوعي',
  },
  {
    id: 'ev-2',
    title: 'مسابقة فرسان المعرفة ودوري التتابع',
    dateLabel: 'السبت · ٢٥ جمادى الآخرة',
    timeLabel: '٣:٤٠ م – ٦:٣٠ م',
    location: 'ساحة الأنشطة والملعب التربوي',
    audience: 'تنظيم لجنة الفعاليات',
    type: 'منافسة قيمية',
  },
  {
    id: 'ev-3',
    title: 'لقاء الشراكة الأسرية مع أولياء الأمور',
    dateLabel: 'الإثنين · ٢٧ جمادى الآخرة',
    timeLabel: '٧:٣٠ م – ٨:٤٥ م',
    location: 'قاعة تكوين القيم للاجتماعات',
    audience: 'أولياء الأمور والمشرفون',
    type: 'شراكة أسرية',
  },
];

export const INITIAL_MESSAGES: ParentMessage[] = [
  {
    id: 'msg-1',
    studentId: 'st-1',
    groupId: 'qabas1',
    parentName: 'وائل الدهاسي',
    supervisorName: 'أ. علي خضير',
    text: 'السلام عليكم أستاذ علي، لاحظنا بحمد الله حماس عبدالرحمن الكبير لتطبيق قصة الصدق في البيت هذا الأسبوع، جزاكم الله خيراً.',
    timestamp: 'أمس · ٨:٤٠ م',
    reply:
      'وعليكم السلام ورحمة الله أبو عبدالرحمن، ما شاء الله عليه متميز ومبادر، ونسعد بشراكتكم الدائمة.',
  },
  {
    id: 'msg-2',
    studentId: 'st-34',
    groupId: 'majd1',
    parentName: 'محمد الصالح',
    supervisorName: 'أ. أسامة الخولاني',
    text: 'جزاكم الله خيراً على متابعة سلطان، نأمل تنبيهنا في حال وجود أي نشاط منزلي يحتاج تجهيزاً مسبقاً.',
    timestamp: 'اليوم · ١١:٢٠ ص',
  },
  {
    id: 'msg-3',
    studentId: 'st-108',
    groupId: 'sumuw',
    parentName: 'خالد السبيعي',
    supervisorName: 'أ. نواف العبدالكريم',
    text: 'نشكر لكم الأثر الإيجابي الواضح على شخصية تركي وانضباطه في الصلاة هذا الفصل.',
    timestamp: 'قبل يومين · ٩:٠٥ م',
    reply: 'بارك الله فيه وفيكم، تركي من النماذج القيادية المميزة في مجموعة سمو.',
  },
];

/* === Initial Finance Invoices & Ledger === */
export const INITIAL_INVOICES: SupervisorInvoice[] = [
  {
    id: 'inv-1',
    groupId: 'qabas1',
    submittedBy: 'أ. علي خضير',
    vendor: 'مكتبة جرير — فرع الرياض',
    amount: 245,
    date: '2026-12-10',
    category: 'أدوات قرطاسية وأنشطة',
    summary: 'أظرف ملونة، بطاقات قيمية، وأقلام سبورة للنشاط التفاعلي',
    items: [
      { name: 'مجموعة أظرف وبطاقات', price: 95 },
      { name: 'أقلام ملونة ولوحات', price: 150 },
    ],
    status: 'approved',
    reviewedBy: 'أ. محمد الدريبي',
    createdAt: 'قبل ٣ أيام',
    aiRecognized: true,
  },
  {
    id: 'inv-2',
    groupId: 'majd1',
    submittedBy: 'أ. أسامة الخولاني',
    vendor: 'تموينات النخيل للضيافة',
    amount: 320,
    date: '2026-12-14',
    category: 'ضيافة وتغذية',
    summary: 'ضيافة وعصائر وماء للقاء الأسبوعي لمجموعة مجد 1',
    items: [
      { name: 'كرتون مياه صحية', price: 45 },
      { name: 'فطائر وعصائر للطلاب', price: 275 },
    ],
    status: 'pending',
    createdAt: 'اليوم · ٣:١٥ م',
    aiRecognized: true,
  },
  {
    id: 'inv-3',
    groupId: 'basel1',
    submittedBy: 'أ. سعود الموسى',
    vendor: 'الرياضي المتميز للمستلزمات',
    amount: 480,
    date: '2026-12-12',
    category: 'مستلزمات رياضية',
    summary: 'كرات قدم وأقماع تدريب وصدريات لفرق باسل',
    items: [
      { name: '٣ كرات قدم تدريبية', price: 300 },
      { name: 'طقم أقماع وصدريات', price: 180 },
    ],
    status: 'approved',
    reviewedBy: 'أ. محمد الدريبي',
    createdAt: 'قبل يومين',
    aiRecognized: true,
  },
  {
    id: 'inv-4',
    groupId: 'tamayuz',
    submittedBy: 'أ. عبدالملك الطريقي',
    vendor: 'روائع الهدايا التذكارية',
    amount: 390,
    date: '2026-12-16',
    category: 'جوائز وهدايا',
    summary: 'جوائز تحفيزية لطلاب مبادرة أخي الصغير',
    status: 'pending',
    createdAt: 'أمس · ٧:٢٠ م',
    aiRecognized: true,
  },
];

export const INITIAL_FINANCE_TRANSACTIONS: FinanceTransaction[] = [
  {
    id: 'ft-1',
    kind: 'income',
    title: 'رعاية موسمية من وقف تكوين القيم',
    category: 'رعاية ودعم',
    amount: 15000,
    date: '2026-12-01',
    source: 'sponsorship',
    recordedBy: 'أ. محمد الدريبي',
  },
  {
    id: 'ft-2',
    kind: 'expense',
    title: 'تجهيز وجبات الغداء المركزية للأسبوع الأول',
    category: 'ضيافة وتغذية',
    amount: 3200,
    date: '2026-12-09',
    source: 'support_purchase',
    recordedBy: 'أ. محمد الدريبي',
  },
  {
    id: 'ft-3',
    kind: 'expense',
    title: 'طباعة الحقائب التربوية واللافتات الإرشادية',
    category: 'مطبوعات وتصاميم',
    amount: 1850,
    date: '2026-12-05',
    source: 'support_purchase',
    recordedBy: 'أ. محمد الدريبي',
  },
];

/* === Initial Support Services Requests & Supervisor Attendance === */
export const INITIAL_PURCHASE_REQUESTS: PurchaseRequest[] = [
  {
    id: 'pr-1',
    groupId: 'qabas1',
    requestedBy: 'أ. علي خضير',
    itemTitle: 'شتلات زراعية صغيرة وأكواب شفافة لنشاط الغرس',
    quantity: 35,
    estimatedCost: 280,
    neededBy: 'الأربعاء القادم',
    notes: 'يفضل شتلات نعناع أو ريحان سهلة العناية للطلاب الصغار.',
    status: 'purchasing',
    createdAt: 'أمس',
  },
  {
    id: 'pr-2',
    groupId: 'majd2',
    requestedBy: 'أ. البراء العبدالجبار',
    itemTitle: 'سبورة مغناطيسية متنقلة ولوحة نقاط جدارية',
    quantity: 2,
    estimatedCost: 420,
    neededBy: 'الأسبوع القادم',
    notes: 'لاستخدامها في مسابقة فرسان المعرفة ومتابعة النقاط.',
    status: 'pending',
    createdAt: 'اليوم · ١١:٠٠ ص',
  },
  {
    id: 'pr-3',
    groupId: 'sumuw',
    requestedBy: 'أ. نواف العبدالكريم',
    itemTitle: 'دفاتر ميثاق الأمانة الرقمية وأقلام فاخرة',
    quantity: 25,
    estimatedCost: 310,
    actualCost: 295,
    neededBy: 'الأسبوع الحالي',
    notes: 'تم التسليم لمقر مجموعة سمو بالكامل.',
    status: 'delivered',
    loggedToFinance: true,
    createdAt: 'قبل ٤ أيام',
  },
];

export const INITIAL_DESIGN_REQUESTS: DesignRequest[] = [
  {
    id: 'dr-1',
    groupId: 'qabas2',
    requestedBy: 'أ. عبدالله حافظ',
    title: 'بطاقة "بادر بالبر" للشراكة الأسرية',
    designType: 'بطاقة',
    dimensions: 'A5 للطباعة',
    deadline: 'الأربعاء القادم',
    details: 'تصميم مرح بألوان غراس مع ٣ خانات لتوقيع الوالدين على مبادرات البر.',
    status: 'in_design',
    createdAt: 'أمس',
  },
  {
    id: 'dr-2',
    groupId: 'tamayuz',
    requestedBy: 'أ. عبدالملك الطريقي',
    title: 'بنر إطلاق مبادرة "أخي الصغير"',
    designType: 'بنر',
    dimensions: '٢م × ١م (رول أب)',
    deadline: 'الأسبوع القادم',
    details: 'يشمل شعار غراس وشعار تكوين القيم مع عبارة تحفيزية للشباب.',
    status: 'pending',
    createdAt: 'اليوم · ١:٣٠ م',
  },
  {
    id: 'dr-3',
    groupId: 'majd1',
    requestedBy: 'أ. أسامة الخولاني',
    title: 'شهادات إتقان حفظ الأحاديث النبوية',
    designType: 'شهادة',
    dimensions: 'A4 أفقي',
    deadline: 'تم التسليم',
    details: 'قالب معتمد بمساحة لاسم الطالب وتوقيع المشرف.',
    status: 'completed',
    createdAt: 'قبل ٥ أيام',
  },
];

export const ALL_STAFF_ROSTER: StaffDirectoryMember[] = [
  ...ADMIN_MEMBERS.map((m) => ({
    id: m.id,
    name: m.name,
    roleTitle: m.role,
    category: 'admin' as const,
  })),
  ...COMMITTEE_MEMBERS.map((m) => ({
    id: m.id,
    name: m.name,
    roleTitle: m.role,
    category: 'committee' as const,
  })),
  ...SUPPORT_MEMBERS.map((m) => ({
    id: m.id,
    name: m.name,
    roleTitle: m.role,
    category: 'support_finance' as const,
  })),
  ...GROUPS.flatMap((g) =>
    g.supervisors.map((sup) => ({
      id: sup.id,
      name: sup.name,
      roleTitle: sup.roleTitle,
      category: 'supervisors' as const,
      groupId: g.id,
      groupName: g.name,
    }))
  ),
];

export function buildInitialSupervisorAttendance(): SupervisorAttendanceMap {
  return {};
}

/* === Default Trip Schedule Structure (Matching Attached PDF: ورقة تخطيط رحلة المبيت) === */
export const DEFAULT_TRIP_DAYS: TripDayDef[] = [
  { id: 'day-thu', label: 'الخميس' },
  { id: 'day-fri', label: 'الجمعة' },
  { id: 'day-sat', label: 'السبت' },
  { id: 'day-sun', label: 'الأحد' },
];

export const DEFAULT_TRIP_TIME_SLOTS: TripTimeSlot[] = [
  { id: 'ts-1', from: '6:00', to: '7:00' },
  { id: 'ts-2', from: '8:00', to: '9:00' },
  { id: 'ts-3', from: '10:00', to: '11:00' },
  { id: 'ts-4', from: '12:00', to: '1:00' },
  { id: 'ts-5', from: '2:00', to: '3:00' },
  { id: 'ts-6', from: '4:00', to: '5:00' },
  { id: 'ts-7', from: '6:00', to: '7:00' },
  { id: 'ts-8', from: '8:00', to: '10:00' },
];

/* === Admin-Configurable Suggested Usual Trip Costs (اقتراحات التكاليف المعتادة للرحلات) === */
export const DEFAULT_TRIP_COST_TEMPLATES: TripCostTemplate[] = [
  {
    id: 'tct-1',
    label: 'إيجار الاستراحة / المخيم / الشاليه',
    category: 'سكن واستراحة',
    unitLabel: 'ليلة',
    suggestedUnitCost: 1200,
    defaultQuantityMode: 'per_day',
    notes: 'حسب عدد ليالي المبيت وموقع الرحلة',
  },
  {
    id: 'tct-2',
    label: 'النقل والمواصلات (حافلة / باص)',
    category: 'مواصلات ونقل',
    unitLabel: 'رحلة ذهاب وإياب',
    suggestedUnitCost: 850,
    defaultQuantityMode: 'fixed',
    notes: 'حافلة مكيفة مجهزة مع سائق معتمد',
  },
  {
    id: 'tct-3',
    label: 'الوجبات الرئيسية (غداء وعشاء)',
    category: 'تغذية وضيافة',
    unitLabel: 'طالب / يوم',
    suggestedUnitCost: 45,
    defaultQuantityMode: 'per_student',
    notes: 'متوسط وجبتين رئيسيتين لكل مستفيد',
  },
  {
    id: 'tct-4',
    label: 'الإفطار والضيافة (قهوة، شاي، مياه، فواكه)',
    category: 'تغذية وضيافة',
    unitLabel: 'يوم',
    suggestedUnitCost: 300,
    defaultQuantityMode: 'per_day',
    notes: 'ضيافة الجلسات والماء البارد طوال اليوم',
  },
  {
    id: 'tct-5',
    label: 'أدوات البرامج والمسابقات والجوائز',
    category: 'برامج ومسابقات',
    unitLabel: 'باقة',
    suggestedUnitCost: 400,
    defaultQuantityMode: 'fixed',
    notes: 'جوائز للفرق الفائزة وأدوات الورش التربوية',
  },
  {
    id: 'tct-6',
    label: 'مستلزمات رياضية وأنشطة ميدانية',
    category: 'برامج ومسابقات',
    unitLabel: 'باقة',
    suggestedUnitCost: 250,
    defaultQuantityMode: 'fixed',
    notes: 'كرات، أقماع، حبال تحدّي ومعدات ألعاب حركية',
  },
  {
    id: 'tct-7',
    label: 'حقيبة إسعافات أولية وسلامة',
    category: 'سلامة واحتياطي',
    unitLabel: 'حقيبة',
    suggestedUnitCost: 120,
    defaultQuantityMode: 'fixed',
    notes: 'تجهيز إلزامي لجميع رحلات المبيت',
  },
  {
    id: 'tct-8',
    label: 'مبلغ احتياطي وطوارئ للرحلة',
    category: 'سلامة واحتياطي',
    unitLabel: 'بند',
    suggestedUnitCost: 300,
    defaultQuantityMode: 'fixed',
    notes: 'يُعاد الفائض للمسؤول المالي بعد الرحلة',
  },
];

export const INITIAL_TRIP_PLANS: GroupTripPlan[] = [
  {
    id: 'trip-seed-1',
    groupId: 'sumuw',
    destination: 'منتجع ومخيم الثمامة التربوي',
    objective: 'تعزيز الأخوة والمسؤولية الجماعية وبناء مهارات الاعتماد على النفس في بيئة إيمانية ممتعة',
    slogan: 'صحبة ترتقي.. وهمّة تبني',
    departureTime: 'الخميس ٤:٠٠ عصراً',
    returnTime: 'السبت ٨:٠٠ مساءً',
    daysCount: 3,
    tripLeader: 'أ. نواف العبدالكريم',
    attendingSupervisors: 'أ. نواف العبدالكريم، أ. يوسف اليوسف',
    stageAndBeneficiaries: 'المرحلة المتوسطة · ١٨ طالباً',
    beneficiariesCount: 18,
    tasks: [
      {
        id: 'tt-1',
        taskOrProgram: 'جلسة الافتتاح وميثاق الرحلة',
        assignees: 'أ. نواف العبدالكريم',
        ideaAndExecution: 'توزيع الطلاب إلى ٣ أسر تنافسية وشرح شعار الرحلة وقواعد السلامة والنقاط.',
      },
      {
        id: 'tt-2',
        taskOrProgram: 'دوري التحديات الحركية والرياضية',
        assignees: 'أ. يوسف اليوسف',
        ideaAndExecution: '٤ محطات رياضية جماعية تعزز روح الفريق والتعاون في الملعب الرملي.',
      },
      {
        id: 'tt-3',
        taskOrProgram: 'سمرة القيم وقصص القدوات',
        assignees: 'أ. نواف العبدالكريم',
        ideaAndExecution: 'جلسة مسائية تفاعلية حول النار لمناقشة قيمة الأمانة والمسؤولية ومواقف واقعية.',
      },
    ],
    days: DEFAULT_TRIP_DAYS.slice(0, 3),
    timeSlots: DEFAULT_TRIP_TIME_SLOTS,
    scheduleCells: {
      'day-thu:ts-6': {
        type: 'transit',
        title: 'التجمع والانطلاق والوصول للمخيم',
        assignee: 'قائد الرحلة',
      },
      'day-thu:ts-7': {
        type: 'qimi',
        title: 'الاستقبال وتقسيم الأسر وميثاق الرحلة',
        assignee: 'أ. نواف العبدالكريم',
      },
      'day-thu:ts-8': {
        type: 'meal',
        title: 'العشاء + سمرة القيم الافتتاحية',
        assignee: 'المشرفون',
      },
      'day-fri:ts-1': {
        type: 'prayer_rest',
        title: 'صلاة الفجر وأذكار الصباح والإفطار',
        assignee: 'أ. نواف العبدالكريم',
      },
      'day-fri:ts-2': {
        type: 'sports_comp',
        title: 'مسابقة التحدي الصباحي بين الأسر',
        assignee: 'أ. يوسف اليوسف',
      },
      'day-fri:ts-3': {
        type: 'skills',
        title: 'ورشة مهارية: القيادة وإدارة الوقت',
        assignee: 'أ. نواف العبدالكريم',
      },
      'day-fri:ts-4': {
        type: 'prayer_rest',
        title: 'صلاة الجمعة والغداء والراحة',
        assignee: 'المشرفون',
      },
      'day-fri:ts-6': {
        type: 'sports',
        title: 'دوري كرة القدم والأنشطة الميدانية',
        assignee: 'أ. يوسف اليوسف',
      },
      'day-fri:ts-8': {
        type: 'cultural_comp',
        title: 'المسابقة الثقافية الكبرى + العشاء',
        assignee: 'أ. نواف العبدالكريم',
      },
      'day-sat:ts-2': {
        type: 'qimi',
        title: 'تقييم الأثر ورسائل الشكر والتكريم',
        assignee: 'قائد الرحلة',
      },
      'day-sat:ts-6': {
        type: 'transit',
        title: 'ترتيب المكان والعودة للرياض',
        assignee: 'المشرفون',
      },
    },
    openTimePrograms: [
      'مسابقة أسئلة سريعة وألغاز في الباص أثناء الطريق',
      'بطاقات تعارف وألعاب خفيفة بدون أدوات وقت الاستراحة',
      'تحدي المحافظة على أذكار السفر وتوثيق أجمل موقف أخوي',
    ],
    budgetItems: [
      {
        id: 'tbi-1',
        templateId: 'tct-1',
        title: 'إيجار الاستراحة / المخيم / الشاليه',
        category: 'سكن واستراحة',
        unitLabel: 'ليلة',
        quantity: 2,
        unitCost: 1200,
        notes: 'ليلتا الخميس والجمعة',
      },
      {
        id: 'tbi-2',
        templateId: 'tct-2',
        title: 'النقل والمواصلات (حافلة / باص)',
        category: 'مواصلات ونقل',
        unitLabel: 'رحلة ذهاب وإياب',
        quantity: 1,
        unitCost: 850,
      },
      {
        id: 'tbi-3',
        templateId: 'tct-3',
        title: 'الوجبات الرئيسية (غداء وعشاء)',
        category: 'تغذية وضيافة',
        unitLabel: 'طالب / يوم',
        quantity: 36,
        unitCost: 45,
        notes: '١٨ طالباً × يومين',
      },
      {
        id: 'tbi-4',
        templateId: 'tct-5',
        title: 'أدوات البرامج والمسابقات والجوائز',
        category: 'برامج ومسابقات',
        unitLabel: 'باقة',
        quantity: 1,
        unitCost: 400,
      },
    ],
    studentContribution: 100,
    status: 'pending',
    createdBy: 'أ. نواف العبدالكريم',
    updatedAt: 'اليوم',
    submittedAt: 'اليوم',
  },
];

/* === Full-Semester Calendar (الرزنامة الفصلية — بالتقويم الهجري) === */
export const INITIAL_SEMESTER_CALENDAR_CONFIG: SemesterCalendarConfig = {
  semesterTitle: 'الفصل الدراسي الثاني ١٤٤٨هـ',
  startDate: '2027-01-01',
  endDate: '2027-04-10',
  programTimeLabel: '١:٣٠ م – ٧:٠٠ م',
  disabledProgramSaturdays: ['2027-04-10'],
};

export const INITIAL_CALENDAR_EVENTS: SemesterCalendarEvent[] = [
  {
    id: 'cal-ev-1',
    title: 'اجتماع التهيئة التنسيقي قبل انطلاقة الفصل',
    type: 'meeting',
    startDate: '2027-01-01',
    timeLabel: '٤:٠٠ م – ٦:٠٠ م',
    location: 'قاعة الاجتماعات بمقر غراس',
    notes: 'توزيع الحقائب التربوية، واعتماد خطة المجموعات الثمان وجاهزية اللجان قبل أول سبت.',
    visibleTo: ['admin', 'supervisors', 'committees'],
    targetGroupId: 'all',
    createdBy: 'أ. عبدالله الداود',
  },
  {
    id: 'cal-ev-2',
    title: 'انطلاقة الفصل الدراسي واللقاء الترحيبي',
    type: 'program',
    startDate: '2027-01-02',
    timeLabel: '١:٣٠ م – ٧:٠٠ م',
    location: 'مقر مشروع غراس',
    notes: 'استقبال الطلاب وأولياء الأمور، توزيع البطاقات، والتعريف بمسار القيم والنقاط.',
    visibleTo: ['admin', 'supervisors', 'committees', 'parents', 'students'],
    targetGroupId: 'all',
    createdBy: 'أ. عبدالله الداود',
  },
  {
    id: 'cal-ev-3',
    title: 'إجازة نهاية أسبوع مطوّلة (المدارس)',
    type: 'holiday',
    startDate: '2027-01-14',
    endDate: '2027-01-15',
    notes: 'إجازة مدرسية يومي الخميس والجمعة؛ ويُقام برنامج غراس كالمعتاد يوم السبت.',
    visibleTo: ['admin', 'supervisors', 'committees', 'parents', 'students'],
    targetGroupId: 'all',
    createdBy: 'أ. عبدالعزيز الغيلان',
  },
  {
    id: 'cal-ev-4',
    title: 'دوري غراس الرياضي والثقافي — الجولة الأولى',
    type: 'event',
    startDate: '2027-01-23',
    timeLabel: '٤:٠٠ م – ٦:٣٠ م',
    location: 'الملاعب والصالة الثقافية',
    notes: 'تنظيم لجنة الفعاليات بمشاركة المجموعات الثمان وفق مراحلها العمرية.',
    visibleTo: ['admin', 'supervisors', 'committees', 'parents', 'students'],
    targetGroupId: 'all',
    createdBy: 'أ. إبراهيم الدويغري',
  },
  {
    id: 'cal-ev-5',
    title: 'لقاء الشراكة الأسرية مع أولياء الأمور',
    type: 'meeting',
    startDate: '2027-01-28',
    timeLabel: '٧:٣٠ م – ٩:٠٠ م',
    location: 'القاعة الكبرى — مقر غراس',
    notes: 'لقاء مفتوح لتبادل الرؤى حول مسار الأبناء التربوي وتفعيل الأنشطة المنزلية.',
    visibleTo: ['admin', 'supervisors', 'parents'],
    targetGroupId: 'all',
    createdBy: 'أ. عبدالله الداود',
  },
  {
    id: 'cal-ev-6',
    title: 'رحلة المبيت الربيعية — مجموعة سمو (مزرعة العمارية)',
    type: 'trip',
    startDate: '2027-02-04',
    endDate: '2027-02-06',
    timeLabel: 'الانطلاق الخميس ٣:٣٠ عصراً',
    location: 'مزرعة العمارية — الرياض',
    notes: 'رحلة المبيت التربوية بشعار «همّة وسَمُوّ» — العودة السبت بعد الظهر.',
    visibleTo: ['admin', 'supervisors', 'committees', 'parents', 'students'],
    targetGroupId: 'sumuw',
    createdBy: 'أ. عبدالله الداود',
  },
  {
    id: 'cal-ev-7',
    title: 'مراجعة منتصف الفصل واعتماد تقارير اللجان والمالية',
    type: 'meeting',
    startDate: '2027-02-11',
    timeLabel: '٦:٣٠ م – ٨:٣٠ م',
    location: 'اجتماع إداري داخلي',
    notes: 'مراجعة مؤشرات الحضور وتقييم البرامج وميزانيات المجموعات والرحلات.',
    visibleTo: ['admin', 'supervisors', 'committees'],
    targetGroupId: 'all',
    createdBy: 'أ. عبدالعزيز الغيلان',
  },
  {
    id: 'cal-ev-8',
    title: 'إجازة منتصف الفصل ويوم التأسيس (لا يوجد برنامج)',
    type: 'holiday',
    startDate: '2027-02-18',
    endDate: '2027-02-22',
    notes: 'إجازة رسمية تشمل سبت منتصف الفصل ويوم التأسيس — يتوقف البرنامج هذا الأسبوع.',
    visibleTo: ['admin', 'supervisors', 'committees', 'parents', 'students'],
    targetGroupId: 'all',
    createdBy: 'أ. عبدالله الداود',
  },
  {
    id: 'cal-ev-9',
    title: 'فعالية تحدي فرسان المعرفة للمرحلتين',
    type: 'event',
    startDate: '2027-03-06',
    timeLabel: '٣:٣٠ م – ٥:٣٠ م',
    location: 'مسرح مشروع غراس',
    notes: 'مسابقة ثقافية وقيمية كبرى بإشراف لجنة الفعاليات ومشرفي المجموعات.',
    visibleTo: ['admin', 'supervisors', 'committees', 'parents', 'students'],
    targetGroupId: 'all',
    createdBy: 'أ. إبراهيم الدويغري',
  },
  {
    id: 'cal-ev-10',
    title: 'رحلة ترفيهية مفتوحة لجميع مجموعات غراس',
    type: 'trip',
    startDate: '2027-03-18',
    endDate: '2027-03-19',
    timeLabel: 'الخميس ٢:٠٠ م – الجمعة ٨:٠٠ م',
    location: 'منتجع الريف — شمال الرياض',
    notes: 'رحلة فصلية جامعة تضم أنشطة رياضية ومهارية ومسابقات أخوية.',
    visibleTo: ['admin', 'supervisors', 'committees', 'parents', 'students'],
    targetGroupId: 'all',
    createdBy: 'أ. عبدالله الداود',
  },
  {
    id: 'cal-ev-11',
    title: 'إغلاق العهد المالية وتجهيز جوائز التكريم الختامي',
    type: 'meeting',
    startDate: '2027-03-25',
    timeLabel: '٥:٠٠ م – ٧:٠٠ م',
    location: 'مكتب الخدمات المساندة والمالية',
    notes: 'تسليم جميع الفواتير وطلبات الشهادات والتصاميم قبل الحفل الختامي.',
    visibleTo: ['admin', 'committees'],
    targetGroupId: 'all',
    createdBy: 'أ. إبراهيم الدويغري',
  },
  {
    id: 'cal-ev-12',
    title: 'الحفل الختامي وتكريم الأبطال والمشرفين',
    type: 'ceremony',
    startDate: '2027-04-03',
    timeLabel: '٤:٠٠ م – ٨:٣٠ م',
    location: 'القاعة الكبرى — دعوة عامة لأولياء الأمور',
    notes: 'ختام الفصل الدراسي الثاني، عرض أبرز إنجازات المجموعات وتكريم الطلاب والمشرفين المتميزين.',
    visibleTo: ['admin', 'supervisors', 'committees', 'parents', 'students'],
    targetGroupId: 'all',
    createdBy: 'أ. عبدالله الداود',
  },
  {
    id: 'cal-ev-13',
    title: 'إجازة نهاية الفصل الدراسي الثاني',
    type: 'holiday',
    startDate: '2027-04-04',
    endDate: '2027-04-10',
    notes: 'إجازة نهاية الفصل الدراسي — نلقاكم بإذن الله في الفصل القادم.',
    visibleTo: ['admin', 'supervisors', 'committees', 'parents', 'students'],
    targetGroupId: 'all',
    createdBy: 'أ. عبدالله الداود',
  },
];

export const INITIAL_PROGRAM_QUESTIONS: ProgramQuestion[] = [
  {
    id: 'pq-seed-1',
    groupId: 'qabas1',
    programTitle: 'قيمة الأمانة والمسؤولية',
    weekNumber: 1,
    prompt: 'ما أبرز مظهر من مظاهر الأمانة داخل برنامج يوم السبت؟',
    kind: 'multiple_choice',
    options: [
      'المحافظة على أدوات المجموعة وممتلكات المقر',
      'ترك المهام الموكلة إلى الزملاء',
      'التأخر عن موعد انطلاق اللقاء',
      'إهمال نظافة مكان الجلسة',
    ],
    correctOptionIndex: 0,
    points: 15,
    createdBy: 'مشرف مجموعة قبس ١',
    createdAt: 'الأسبوع ١',
  },
  {
    id: 'pq-seed-2',
    groupId: 'qabas1',
    programTitle: 'اللقاء الحواري الأسبوعي',
    weekNumber: 1,
    prompt: 'اذكر فائدة واحدة تعلمتها من برنامج هذا الأسبوع وكيف ستطبقها في البيت أو المدرسة؟',
    kind: 'open_text',
    points: 20,
    createdBy: 'مشرف مجموعة قبس ١',
    createdAt: 'الأسبوع ١',
  },
  {
    id: 'pq-seed-3',
    groupId: 'majd1',
    programTitle: 'مهارة العمل الجماعي',
    weekNumber: 1,
    prompt: 'ما السلوك الذي يساعد فريقك على إنجاز التحدي بأسرع وأفضل صورة؟',
    kind: 'multiple_choice',
    options: [
      'العمل الفردي دون استشارة الفريق',
      'توزيع الأدوار والاستماع لرأي كل عضو',
      'رفع الصوت عند الاختلاف',
    ],
    correctOptionIndex: 1,
    points: 15,
    createdBy: 'مشرف مجموعة مجد ١',
    createdAt: 'الأسبوع ١',
  },
  {
    id: 'pq-seed-4',
    groupId: 'sumuw',
    programTitle: 'لقاء المبادرة وصناعة الأثر',
    weekNumber: 1,
    prompt: 'اقترح مبادرة بسيطة يمكن لمجموعتك تنفيذها لخدمة زملائكم أو الحي خلال هذا الفصل.',
    kind: 'open_text',
    points: 25,
    createdBy: 'مشرف مجموعة سمو',
    createdAt: 'الأسبوع ١',
  },
];

/* === Initial Warehouse Inventory (المستودع) === */
export const INITIAL_WAREHOUSE_ITEMS: WarehouseItem[] = [
  {
    id: 'wh-1',
    name: 'أوراق طباعة A4',
    category: 'أدوات قرطاسية وأنشطة',
    quantity: 12,
    minThreshold: 5,
    unit: 'رزمة',
    location: 'المخزن الرئيسي — رف أ١',
    notes: 'للطباعة وأوراق العمل الأسبوعية',
    updatedAt: 'محدّث الآن',
  },
  {
    id: 'wh-2',
    name: 'أقلام سبورة وملونة',
    category: 'أدوات قرطاسية وأنشطة',
    quantity: 4,
    minThreshold: 6,
    unit: 'علبة',
    location: 'المخزن الرئيسي — رف أ٢',
    notes: 'تحتاج إعادة تموين قريباً',
    updatedAt: 'محدّث الآن',
  },
  {
    id: 'wh-3',
    name: 'كرات قدم رياضية',
    category: 'مستلزمات رياضية',
    quantity: 8,
    minThreshold: 3,
    unit: 'كرة',
    location: 'غرفة الأنشطة الرياضية',
    updatedAt: 'محدّث الآن',
  },
  {
    id: 'wh-4',
    name: 'أقماع تدريب وتنافس',
    category: 'مستلزمات رياضية',
    quantity: 40,
    minThreshold: 15,
    unit: 'قمع',
    location: 'غرفة الأنشطة الرياضية',
    updatedAt: 'محدّث الآن',
  },
  {
    id: 'wh-5',
    name: 'عبوات مياه صحية',
    category: 'ضيافة وتغذية',
    quantity: 18,
    minThreshold: 10,
    unit: 'كرتون',
    location: 'مستودع الضيافة',
    updatedAt: 'محدّث الآن',
  },
  {
    id: 'wh-6',
    name: 'هدايا وجوائز تشجيعية',
    category: 'جوائز وهدايا',
    quantity: 3,
    minThreshold: 10,
    unit: 'طقم',
    location: 'خزانة الإدارة — الدور الأول',
    notes: 'الرصيد منخفض ويُفضّل التعزيز قبل الحفل القادم',
    updatedAt: 'محدّث الآن',
  },
  {
    id: 'wh-7',
    name: 'بطاقات تميّز وشهادات مطبوعة',
    category: 'مطبوعات وتصاميم',
    quantity: 120,
    minThreshold: 40,
    unit: 'بطاقة',
    location: 'المخزن الرئيسي — رف ب١',
    updatedAt: 'محدّث الآن',
  },
];

/* === Default Motivational Program (البرنامج التحفيزي لمشرفي المجموعات) === */
export const INITIAL_MOTIVATIONAL_PROGRAM: MotivationalProgramConfig = {
  enabled: true,
  title: 'تحدي التميّز الإشرافي لهذا الفصل',
  description:
    'أفضل مجموعة تحقيقاً لانضباط التحضير وتفعيل النقاط القيمية وإغلاق خطط التطوير التربوية وتوثيق التواصل مع أولياء الأمور.',
  target: 'تحضير 100% + تفعيل 3 برامج طلابية + إغلاق خطط التطوير',
  reward: 'درع التميّز + قسيمة تقديرية لكل مشرفي المجموعة الفائزة',
  badgeLabel: 'البرنامج التحفيزي',
  visibleGroupIds: ['qabas1', 'qabas2', 'majd1', 'majd2', 'basel1', 'basel2', 'sumuw', 'tamayuz'],
  updatedBy: 'أ. عبدالله الداود',
  updatedAt: 'بداية الفصل',
};

/* === Default Recurring Meeting Checklist (قائمة مهام اللقاء المتكررة) === */
export const DEFAULT_MEETING_CHECKLIST: MeetingChecklistItem[] = [
  { id: 'chk-1', label: 'تحضير الطلاب وتسجيل الزي في بداية اللقاء', isDefault: true },
  { id: 'chk-2', label: 'مراجعة الجدول الأسبوعي وتجهيز أدوات الفقرة', isDefault: true },
  { id: 'chk-3', label: 'رصد نقاط التفاعل والمنافسة قبل نهاية اللقاء', isDefault: true },
  { id: 'chk-4', label: 'اعتماد بطاقة الشراكة الأسبوعية لإرسالها لولي الأمر', isDefault: true },
  { id: 'chk-5', label: 'تدوين الملاحظات التربوية الهامة أو الإحالة للمستشار', isDefault: true },
];
