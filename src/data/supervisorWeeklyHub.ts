export interface SupervisorArticle {
  title: string;
  author: string;
  readMinutes: number;
  summary: string;
  paragraphs: string[];
}

export interface SupervisorVideoTip {
  title: string;
  presenter: string;
  duration: string;
  summary: string;
  takeaways: string[];
  youtubeSearchUrl: string;
}

export interface SupervisorWeeklyActivity {
  title: string;
  duration: string;
  vibe: string;
  description: string;
  steps: string[];
}

export interface SupervisorRestaurantPick {
  name: string;
  cuisine: string;
  areaHint: string;
  recommendedDish: string;
  note: string;
  mapsSearchUrl: string;
}

export interface SupervisorWeeklyBundle {
  weekNumber: number;
  article: SupervisorArticle;
  video: SupervisorVideoTip;
  activity: SupervisorWeeklyActivity;
  restaurant: SupervisorRestaurantPick;
}

/** Realistic join dates (YYYY-MM-DD) per supervisor id/name so tenure counts feel authentic & stable. */
export const SUPERVISOR_JOIN_DATES: Record<string, string> = {
  'sup-q1-1': '2025-09-06',
  'sup-q1-2': '2026-01-17',
  'sup-q2-1': '2025-09-06',
  'sup-q2-2': '2026-01-17',
  'sup-m1-1': '2025-02-01',
  'sup-m1-2': '2025-09-13',
  'sup-m2-1': '2025-08-23',
  'sup-m2-2': '2026-02-07',
  'sup-b1-1': '2024-09-07',
  'sup-b1-2': '2025-09-20',
  'sup-b2-1': '2025-01-18',
  'sup-b2-2': '2026-01-10',
  'sup-s-1': '2024-08-31',
  'sup-s-2': '2025-02-15',
  'sup-t-1': '2023-09-09',
  'sup-t-2': '2024-09-14',
};

export function getSupervisorDaysSinceJoin(supervisorId?: string): {
  days: number;
  hijriJoinLabel: string;
} {
  const iso = (supervisorId && SUPERVISOR_JOIN_DATES[supervisorId]) || '2025-09-06';
  const [y, m, d] = iso.split('-').map(Number);
  const joinDate = new Date(y, (m || 1) - 1, d || 1);
  const now = new Date();
  const diffMs = Math.max(0, now.getTime() - joinDate.getTime());
  const days = Math.max(1, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
  let hijriJoinLabel = iso;
  try {
    hijriJoinLabel = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      month: 'long',
      year: 'numeric',
    }).format(joinDate);
  } catch {
    hijriJoinLabel = iso;
  }
  return { days, hijriJoinLabel };
}

export const SUPERVISOR_WEEKLY_BUNDLES: SupervisorWeeklyBundle[] = [
  {
    weekNumber: 1,
    article: {
      title: 'فنّ البداية المؤثرة: كيف تكسب قلب الطالب من أول لقاء؟',
      author: 'قسم التطوير التربوي — غراس',
      readMinutes: 3,
      summary:
        'اللقاء الأول ليس جدولاً مزدحماً، بل لحظة انتماء يشعر فيها كل طالب أن المشرف يعرف اسمه ويفرح بحضوره.',
      paragraphs: [
        'تؤكد التجارب التربوية أن الانطباع الأول الذي يتكون لدى الطالب خلال أول ١٥ دقيقة يحدد مستوى تفاعله لبقية الفصل الدراسي.',
        'أبسط وأقوى أداة بيد المشرف هي: النداء بالاسم، الابتسامة الصادقة، والتواصل البصري الهادئ مع الطالب الهادئ قبل الطالب الجريء.',
        'حين يشعر الطالب أن وجوده مُلاحَظ ومقدّر حتى قبل أن يربح نقطة أو مسابقة، يتحول الحضور من واجب إلى شغف أسبوعي.',
        'جرّب هذا الأسبوع أن تكتب اسم طالب واحد فقط لم يسبق لك التحدث معه بمفرده، وابحث عن دقيقة واحدة بين الفقرات لتسأله عن هوايته المفضلة.',
      ],
    },
    video: {
      title: 'كيف تبني علاقة تربوية عميقة مع الشباب؟',
      presenter: 'د. محمد الثبيتي — مختارات تربوية',
      duration: '٨ دقائق',
      summary:
        'خلاصة عملية حول الانتقال من أسلوب «إعطاء التعليمات» إلى أسلوب «الصُحبة الملهِمة» داخل المحاضن التربوية.',
      takeaways: [
        'العلاقة الصادقة تسبق التوجيه والنصح دائماً.',
        'الأسئلة المفتوحة تبني فهماً أعمق من المحاضرات الطويلة.',
        'تقدير المحاولة يصنع استمرارية حقيقية في السلوك.',
      ],
      youtubeSearchUrl:
        'https://www.youtube.com/results?search_query=كيف+تبني+علاقة+تربوية+ناجحة+مع+الطلاب+والشباب',
    },
    activity: {
      title: 'تحدي «خريطة المعرفة السريعة»',
      duration: '١٢ دقيقة',
      vibe: 'كسر جليد وتقارب بين أعضاء الفريق',
      description:
        'نشاط خفيف في بداية اللقاء أو اجتماع المشرفين لكشف الاهتمامات المشتركة وتوليد طاقة إيجابية.',
      steps: [
        'ينتشر المشاركون في القاعة ويبحث كل شخص عن زميل يشاركه هواية أو طعاماً أو كتاباً مفضلاً.',
        'عند الإشارة، يقف كل ثنائي ويذكران شيئاً واحداً مشتركاً ومفاجئاً.',
        'اختم بجولة تصفيق سريعة وانتقل للبرنامج القيمي مباشرة.',
      ],
    },
    restaurant: {
      name: 'البيك (أو جلسة مشويات محلية)',
      cuisine: 'وجبات سريعة ومقرمشة',
      areaHint: 'متوفر في معظم الأحياء — خيار سريع بعد اللقاء',
      recommendedDish: 'مسحب حراق أو وجبة روبيان جماعية',
      note: 'خيار عملي ومحبوب لاجتماع المشرفين الخفيف بعد برنامج السبت دون تأخير.',
      mapsSearchUrl: 'https://www.google.com/maps/search/البيك',
    },
  },
  {
    weekNumber: 2,
    article: {
      title: 'إدارة الطالب كثير الحركة دون أن تخسر محبته',
      author: 'قسم التطوير التربوي — غراس',
      readMinutes: 4,
      summary:
        'الطاقة العالية نعمة قيادية إذا وُجّهت لمهام عملية بدلاً من قمعها بالتنبيه المتكرر.',
      paragraphs: [
        'كثيراً ما يُصنَّف الطالب النشط على أنه مشاغب، بينما الحقيقة أنه يمتلك طاقة مبادرة تنتظر وظيفة مناسبة.',
        'إسناد مهمة قيادية صغيرة له (توزيع البطاقات، حساب وقت المسابقة، قيادة صف الفريق) يحوّل طاقته فوراً من الإزعاج إلى الإنتاج.',
        'تجنب الإحراج الجماعي؛ همسة هادئة بجانبه بكلمة «أعتمد عليك يا بطل» تُعطي أثراً أعمق بعشر مرات من نداء مرتفع أمام الجميع.',
      ],
    },
    video: {
      title: 'أسرار إدارة الحلقة والمجموعة بحكمة وهدوء',
      presenter: 'مختارات إشرافية تربوية',
      duration: '١٠ دقائق',
      summary:
        'أفكار تطبيقية لضبط الوقت، توزيع الأدوار، وكسب انتباه جميع الأعمار دون رفع الصوت.',
      takeaways: [
        'التحرك الهادئ بين الطلاب أفضل من الثبات في مكان واحد.',
        'تغيير النشاط كل ١٠–١٢ دقيقة يحافظ على التركيز.',
        'إشارات الصمت المتفق عليها توفر جهداً كبيراً.',
      ],
      youtubeSearchUrl:
        'https://www.youtube.com/results?search_query=مهارات+إدارة+المجموعات+الشبابية+والتربوية',
    },
    activity: {
      title: 'لعبة «دقيقة التحدي الصامت»',
      duration: '١٠ دقائق',
      vibe: 'حماس + انضباط وتعاون',
      description:
        'يطلب المشرف من المجموعة الترتيب حسب تاريخ الميلاد أو طول الاسم دون نطق كلمة واحدة!',
      steps: [
        'اشرح القاعدة: ممنوع الكلام، استخدموا الإشارة فقط.',
        'شغّل المؤقت لدقيقتين ولاحظ من يقود التنظيم بهدوء.',
        'ناقش في دقيقة: كيف نجحتم رغم الصمت؟ وكيف نطبق ذلك في فريقنا؟',
      ],
    },
    restaurant: {
      name: 'شاورمر / ماما نورة',
      cuisine: 'شاورما وعصائر طازجة',
      areaHint: 'خيار رائع لجلسة عشاء سريعة بعد الاجتماع الدوري',
      recommendedDish: 'صحن عربي مشكل مع عصير برتقال طازج',
      note: 'سريع، متنوع، ويناسب مختلف الأذواق في اجتماعات المشرفين.',
      mapsSearchUrl: 'https://www.google.com/maps/search/ماما+نورة+شاورما',
    },
  },
  {
    weekNumber: 3,
    article: {
      title: 'الرسائل الإيجابية الصادقة تصنع التحوّل الهادئ',
      author: 'قسم التطوير التربوي — غراس',
      readMinutes: 3,
      summary:
        'لماذا يحتاج المشرف إلى نسبة ٤ عبارات تشجيع مقابل كل ملاحظة تصحيحية واحدة؟',
      paragraphs: [
        'العقل البشري يتذكر النقد أكثر بكثير من الثناء، لذا فإن الملاحظة الواحدة قد تحتاج عدة كلمات تقدير صادقة لتحافظ على توازن العلاقة.',
        'التشجيع الفعّال يكون محدداً ومرتبطاً بسلوك واضح: «أعجبني أنك ساعدت زميلك في جمع الأدوات دون أن يُطلب منك».',
        'استخدم سجل الملاحظات والخطط التطويرية في المنصة لتوثيق كل تقدم صغير، ثم شارك الطالب ثمرة تحسنه.',
      ],
    },
    video: {
      title: 'أثر الكلمة المشجّعة في بناء شخصية الناشئ',
      presenter: 'مختارات تربوية ملهمة',
      duration: '٧ دقائق',
      summary:
        'قصص واقعية وتطبيقات عملية حول تحويل التشجيع اليومي إلى عادة إشرافية راسخة.',
      takeaways: [
        'امدح السلوك والمبادرة لا المظهر الخارجي.',
        'المكافأة المعنوية أحياناً أقوى من الهدية المادية.',
        'التواصل الإيجابي مع ولي الأمر يعزّز أثر المحضن في البيت.',
      ],
      youtubeSearchUrl:
        'https://www.youtube.com/results?search_query=أثر+التشجيع+والتحفيز+التربوي+على+الأبناء',
    },
    activity: {
      title: 'ورشة «بطاقة الأثر الخفي»',
      duration: '١٥ دقيقة',
      vibe: 'عمق وتقدير متبادل',
      description:
        'يكتب كل مشرف أو طالب عبارة شكر صادقة لشخص واحد في الفريق ويضعها في مظروفه.',
      steps: [
        'وزّع بطاقات صغيرة على الجميع.',
        'اكتب موقفاً جميلاً لم تشكر صاحبه عليه بعد.',
        'اقرأ نماذج مختارة بدون أسماء لإدخال البهجة على الجميع.',
      ],
    },
    restaurant: {
      name: 'القرية النجدية / مطعم تراثي',
      cuisine: 'أكلات سعودية شعبية',
      areaHint: 'مناسب لاجتماع تخطيط رحلة أو احتفالية منتصف الفصل',
      recommendedDish: 'كبسة حاشي مع جريش وقرصان',
      note: 'أجواء عربية أصيلة مثالية للأحاديث الأخوية العميقة بين أعضاء الفريق.',
      mapsSearchUrl: 'https://www.google.com/maps/search/القرية+النجدية',
    },
  },
  {
    weekNumber: 4,
    article: {
      title: 'كيف نحمي أنفسنا كمشرفين من الفتور والإرهاق؟',
      author: 'قسم التطوير التربوي — غراس',
      readMinutes: 3,
      summary:
        'توزيع الأدوار، تجديد النية، ومشاركة الأعباء مفاتيح الاستمرارية طوال العام.',
      paragraphs: [
        'أخطر عدو للمشرف المبدع هو محاولة عمل كل شيء بمفرده حتى يشعر باستنزاف الطاقة.',
        'وزّع مهام السبت بوضوح بينك وبين شريكك في الإشراف: واحد للتحضير والانضباط، وآخر لقيادة البرنامج والتقييم.',
        'تذكّر دوماً أن ثمرة غراس لا تُقطف كلها في أسبوع واحد؛ ما تغرسه اليوم بكلمة طيبة قد يزهر بعد سنوات.',
      ],
    },
    video: {
      title: 'تجديد الشغف والنية في العمل التربوي والتطوعي',
      presenter: 'مختارات قيادية',
      duration: '٩ دقائق',
      summary:
        'تأملات عملية للمربين والمشرفين في الحفاظ على الهمة والابتسامة رغم كثرة المسؤوليات.',
      takeaways: [
        'احتفِ بالانتصارات الصغيرة كل أسبوع.',
        'لا تحمل همّ النتائج كلها — مهمتك الإتقان والبذل.',
        'الصحبة الإيجابية مع فريق الإشراف أكبر معين على الاستمرار.',
      ],
      youtubeSearchUrl:
        'https://www.youtube.com/results?search_query=تجديد+النية+والشغف+في+العمل+التربوي',
    },
    activity: {
      title: 'جلسة «قهوة وفكرة في ٢٠ دقيقة»',
      duration: '٢٠ دقيقة',
      vibe: 'ودّية وتجديد أفكار',
      description:
        'اجتماع قصير خارج الروتين الرسمي لتبادل فكرة واحدة مبتكرة فقط من كل مشرف.',
      steps: [
        'يحضر كل مشرف فكرة واحدة أعجبته (لعبة، سؤال، مكافأة).',
        'دقيقتان لعرض كل فكرة دون نقد.',
        'يصوّت الفريق لأفضل فكرة لتطبيقها السبت القادم.',
      ],
    },
    restaurant: {
      name: 'هاف مليون / مقهى مختص محلي',
      cuisine: 'قهوة مختصة وحلويات',
      areaHint: 'مناسب لاجتماع تخطيط قصير منتصف الأسبوع',
      recommendedDish: 'قهوة اليوم أو سبانيش لاتيه بارد مع كوكيز',
      note: 'مكان هادئ وممتاز لمراجعة جدول السبت وصياغة المحاضر السريعة.',
      mapsSearchUrl: 'https://www.google.com/maps/search/هاف+مليون',
    },
  },
];

export function getSupervisorWeeklyBundle(weekNumber: number): SupervisorWeeklyBundle {
  const safe = Math.max(1, weekNumber);
  return SUPERVISOR_WEEKLY_BUNDLES[(safe - 1) % SUPERVISOR_WEEKLY_BUNDLES.length];
}

/* === Famous Arabic «كلمة السر» (Password Word-Search) Boards ===
   Each board is generated cleanly on a 6x6 grid:
   - Hidden words run straight (horizontal right-to-left OR vertical top-to-bottom).
   - Unused remaining cells read in row-major order spell EXACTLY `secretPassword`!
*/
export interface PasswordWordPlacement {
  word: string;
  cells: [number, number][]; // [row, col]
}

export interface PasswordGameBoard {
  id: string;
  title: string;
  category: string;
  passwordHint: string;
  secretPassword: string;
  rows: number;
  cols: number;
  grid: string[][];
  placements: PasswordWordPlacement[];
}

function buildPasswordBoard(spec: {
  id: string;
  title: string;
  category: string;
  passwordHint: string;
  secretPassword: string;
  rows: number;
  cols: number;
  words: { word: string; row: number; col: number; dir: 'h' | 'v' }[];
}): PasswordGameBoard {
  const grid: string[][] = Array.from({ length: spec.rows }, () =>
    Array.from({ length: spec.cols }, () => '')
  );
  const placements: PasswordWordPlacement[] = [];

  for (const w of spec.words) {
    const chars = Array.from(w.word);
    const cells: [number, number][] = [];
    chars.forEach((ch, idx) => {
      // RTL horizontal advances col + 1 visually right-to-left (because grid renders dir="rtl")
      const r = w.dir === 'v' ? w.row + idx : w.row;
      const c = w.dir === 'h' ? w.col + idx : w.col;
      grid[r][c] = ch;
      cells.push([r, c]);
    });
    placements.push({ word: w.word, cells });
  }

  // Fill remaining empty cells strictly in reading order with secretPassword chars
  const secretChars = Array.from(spec.secretPassword.replace(/\s+/g, ''));
  let sIdx = 0;
  for (let r = 0; r < spec.rows; r++) {
    for (let c = 0; c < spec.cols; c++) {
      if (!grid[r][c]) {
        grid[r][c] = secretChars[sIdx % secretChars.length] ?? 'ا';
        sIdx += 1;
      }
    }
  }

  return {
    id: spec.id,
    title: spec.title,
    category: spec.category,
    passwordHint: spec.passwordHint,
    secretPassword: spec.secretPassword,
    rows: spec.rows,
    cols: spec.cols,
    grid,
    placements,
  };
}

/*
Board 1: 5x5 = 25 cells
Words:
- امانة (5) row 0 col 0 h -> cells: 5
- صدق (3)   row 1 col 0 h -> cells: 3
- صبر (3)   row 2 col 0 h -> cells: 3
- علم (3)   row 3 col 0 h -> cells: 3
- بر (2)    row 4 col 0 h -> cells: 2
- خلق (3)   row 1 col 4 v -> (1,4),(2,4),(3,4) -> cells: 3
- ود (2)    row 3 col 3 h? No wait (3,3) empty! Let's check exact used:
Total used = 5+3+3+3+2+3 = 19. Empty = 6!
Let's make secretPassword = "القائد" (6 chars)!
Wait verify zero overlap:
row 0: (0,0)ا (0,1)م (0,2)ا (0,3)ن (0,4)ة  [full]
row 1: (1,0)ص (1,1)د (1,2)ق (1,3)_ (1,4)خ
row 2: (2,0)ص (2,1)ب (2,2)ر (2,3)_ (2,4)ل
row 3: (3,0)ع (3,1)ل (3,2)م (3,3)_ (3,4)ق
row 4: (4,0)ب (4,1)ر (4,2)_ (4,3)_ (4,4)_
Empty cells in reading order: (1,3), (2,3), (3,3), (4,2), (4,3), (4,4) = 6 cells! -> ا ل ق ا ئ د!
PERFECT!
*/
export const PASSWORD_GAME_BOARDS: PasswordGameBoard[] = [
  buildPasswordBoard({
    id: 'pw-1',
    title: 'قيم القائد في غراس',
    category: 'قيم تربوية',
    passwordHint: 'كلمة السر من ٦ حروف: وصف لمن يوجّه فريقه بحكمة وقدوة.',
    secretPassword: 'القائد',
    rows: 5,
    cols: 5,
    words: [
      { word: 'امانة', row: 0, col: 0, dir: 'h' },
      { word: 'صدق', row: 1, col: 0, dir: 'h' },
      { word: 'صبر', row: 2, col: 0, dir: 'h' },
      { word: 'علم', row: 3, col: 0, dir: 'h' },
      { word: 'بر', row: 4, col: 0, dir: 'h' },
      { word: 'خلق', row: 1, col: 4, dir: 'v' },
    ],
  }),
  /*
  Board 2: 5x5 = 25 cells
  row 0: (0,0)ق (0,1)ب (0,2)س (0,3)_ (0,4)_
  row 1: (1,0)م (1,1)ج (1,2)د (1,3)_ (1,4)ح
  row 2: (2,0)ب (2,1)ا (2,2)س (2,3)ل (2,4)ل
  row 3: (3,0)س (3,1)م (3,2)و (3,3)_ (3,4)م
  row 4: (4,0)ت (4,1)م (4,2)ي (4,3)ز (4,4)_
  Words:
  - قبس (3) row 0 col 0 h
  - مجد (3) row 1 col 0 h
  - باسل (4) row 2 col 0 h
  - سمو (3) row 3 col 0 h
  - تميز (4) row 4 col 0 h
  - حلم (3) row 1 col 4 v -> (1,4),(2,4),(3,4)
  Total used = 3+3+4+3+4+3 = 20. Empty = 5 cells!
  Empty cells: (0,3),(0,4),(1,3),(3,3),(4,4) = 5 cells -> "تكوين" (ت ك و ي ن)!
  PERFECT!
  */
  buildPasswordBoard({
    id: 'pw-2',
    title: 'مجموعات غراس',
    category: 'هوية المشروع',
    passwordHint: 'كلمة السر من ٥ حروف: اسم الشركة المظلّة لمشروع غراس.',
    secretPassword: 'تكوين',
    rows: 5,
    cols: 5,
    words: [
      { word: 'قبس', row: 0, col: 0, dir: 'h' },
      { word: 'مجد', row: 1, col: 0, dir: 'h' },
      { word: 'باسل', row: 2, col: 0, dir: 'h' },
      { word: 'سمو', row: 3, col: 0, dir: 'h' },
      { word: 'تميز', row: 4, col: 0, dir: 'h' },
      { word: 'حلم', row: 1, col: 4, dir: 'v' },
    ],
  }),
  /*
  Board 3: 5x5 = 25 cells
  row 0: (0,0)ص (0,1)ل (0,2)ا (0,3)ة (0,4)_
  row 1: (1,0)ز (1,1)ك (1,2)ا (1,3)ة (1,4)_
  row 2: (2,0)ص (2,1)و (2,2)م (2,3)_ (2,4)ح
  row 3: (3,0)د (3,1)ع (3,2)ا (3,3)ء (3,4)ج
  row 4: (4,0)ذ (4,1)ك (4,2)ر (4,3)_ (4,4)_
  Words:
  - صلاة (4) row 0 col 0 h
  - زكاة (4) row 1 col 0 h
  - صوم (3) row 2 col 0 h
  - دعاء (4) row 3 col 0 h
  - ذكر (3) row 4 col 0 h
  - حج (2) row 2 col 4 v -> (2,4),(3,4)
  Total used = 4+4+3+4+3+2 = 20. Empty = 5 cells!
  Empty cells: (0,4),(1,4),(2,3),(4,3),(4,4) = 5 cells -> "تعاون" (ت ع ا و ن)!
  PERFECT!
  */
  buildPasswordBoard({
    id: 'pw-3',
    title: 'عبادات وقربات',
    category: 'إيمانيات',
    passwordHint: 'كلمة السر من ٥ حروف: صفة نجتمع بها على البر والتقوى.',
    secretPassword: 'تعاون',
    rows: 5,
    cols: 5,
    words: [
      { word: 'صلاة', row: 0, col: 0, dir: 'h' },
      { word: 'زكاة', row: 1, col: 0, dir: 'h' },
      { word: 'صوم', row: 2, col: 0, dir: 'h' },
      { word: 'دعاء', row: 3, col: 0, dir: 'h' },
      { word: 'ذكر', row: 4, col: 0, dir: 'h' },
      { word: 'حج', row: 2, col: 4, dir: 'v' },
    ],
  }),
];
