export type DailyChallengeKind = 'riddle' | 'scramble' | 'memory';

export interface RiddleChallenge {
  id: string;
  kind: 'riddle';
  title: string;
  prompt: string;
  hint: string;
  options: [string, string, string, string];
  correctOptionIndex: number;
  explanation: string;
}

export interface ScrambleChallenge {
  id: string;
  kind: 'scramble';
  title: string;
  hint: string;
  targetWord: string; // clean Arabic word without spaces or diacritics
  explanation: string;
}

export interface MemoryChallenge {
  id: string;
  kind: 'memory';
  title: string;
  subtitle: string;
  pairs: { id: string; label: string; symbol: string }[];
  explanation: string;
}

export type DailyChallengeItem =
  | RiddleChallenge
  | ScrambleChallenge
  | MemoryChallenge;

export const DAILY_CHALLENGE_POINTS = 1;

export const DAILY_CHALLENGES: DailyChallengeItem[] = [
  {
    id: 'dc-r-1',
    kind: 'riddle',
    title: 'لغز الذكاء اليومي',
    prompt: 'ما هو الشيء الذي يكتب ولا يقرأ؟',
    hint: 'تستخدمه في المدرسة كل يوم للكتابة في الدفتر.',
    options: ['الكتاب', 'القلم', 'السبورة', 'الممحاة'],
    correctOptionIndex: 1,
    explanation: 'القلم يكتب الحروف والكلمات لكنه لا يستطيع قراءتها!',
  },
  {
    id: 'dc-s-1',
    kind: 'scramble',
    title: 'لعبة ترتيب الحروف',
    hint: 'قيمة عظيمة تعني حفظ الودائع والوعود وقول الحق.',
    targetWord: 'الأمانة',
    explanation: 'الأمانة من أعظم أخلاق المسلم وكان النبي ﷺ يُلقب بالأمين.',
  },
  {
    id: 'dc-m-1',
    kind: 'memory',
    title: 'لعبة الذاكرة السريعة',
    subtitle: 'طابق البطاقات الأربع المتشابهة بأقل عدد من المحاولات!',
    pairs: [
      { id: 'honesty', label: 'الصدق', symbol: '★' },
      { id: 'coop', label: 'التعاون', symbol: '◈' },
      { id: 'trust', label: 'الأمانة', symbol: '◆' },
      { id: 'bravery', label: 'الشجاعة', symbol: '✦' },
    ],
    explanation: 'أحسنت! الذاكرة القوية والتركيز مهارتان مهمتان لكل بطل في غراس.',
  },
  {
    id: 'dc-r-2',
    kind: 'riddle',
    title: 'لغز اليوم',
    prompt: 'ما هو الشيء الذي كلما أخذت منه كَبُر؟',
    hint: 'يمكنك صنعها في الرمل أو الأرض.',
    options: ['الجبل', 'الحفرة', 'البالون', 'السحابة'],
    correctOptionIndex: 1,
    explanation: 'كلما حفرت وأخذت تراباً من الحفرة صارت أكبر وأعمق!',
  },
  {
    id: 'dc-s-2',
    kind: 'scramble',
    title: 'اكتشف الكلمة المخفية',
    hint: 'العمل مع الفريق بروح واحدة لإنجاز هدف مشترك.',
    targetWord: 'التعاون',
    explanation: 'قال الله تعالى: {وتعاونوا على البر والتقوى}.',
  },
  {
    id: 'dc-r-3',
    kind: 'riddle',
    title: 'فزورة سريعة',
    prompt: 'له أوراق كثيرة لكنه ليس شجرة، ويخبرنا بقصص رائعة فما هو؟',
    hint: 'تقرأه في المكتبة أو في برنامج القراءة.',
    options: ['الكتاب', 'القمر', 'الطائر', 'النافذة'],
    correctOptionIndex: 0,
    explanation: 'الكتاب صديق العقل ورفيق الرحلة نحو العلم والتميز.',
  },
  {
    id: 'dc-m-2',
    kind: 'memory',
    title: 'تحدي مطابقة القيم',
    subtitle: 'اكشف كل زوج متطابق من بطاقات الفضاء والمعرفة!',
    pairs: [
      { id: 'sun', label: 'الشمس', symbol: '☀' },
      { id: 'moon', label: 'الهلال', symbol: '☾' },
      { id: 'star', label: 'النجم', symbol: '✦' },
      { id: 'cloud', label: 'الغيمة', symbol: '☁' },
    ],
    explanation: 'رائع! ركّزت وأكملت المطابقة بنجاح.',
  },
  {
    id: 'dc-s-3',
    kind: 'scramble',
    title: 'رتّب الحروف لتكوين الكلمة',
    hint: 'خلق نبوي يعني الثبات على الحق وعدم الخوف من الخطأ.',
    targetWord: 'الشجاعة',
    explanation: 'الشجاعة الحقيقية أن تقول الحق وتبادر للخير بحكمة.',
  },
  {
    id: 'dc-r-4',
    kind: 'riddle',
    title: 'لغز الأرقام والتفكير',
    prompt: 'ما هو الشيء الذي يمشي بلا أرجل ويبكي بلا عيون؟',
    hint: 'تراه في السماء قبل نزول المطر.',
    options: ['الرياح', 'السحاب', 'الظل', 'الساعة'],
    correctOptionIndex: 1,
    explanation: 'السحاب يتحرك في السماء بلا أرجل ويهطل منه المطر!',
  },
  {
    id: 'dc-s-4',
    kind: 'scramble',
    title: 'لعبة الكلمة المبعثرة',
    hint: 'تقديم الخير والمساعدة قبل أن يطلبها الآخرون.',
    targetWord: 'المبادرة',
    explanation: 'المبادرة سمة القادة الأبطال الذين يصنعون أثراً جميلاً.',
  },
  {
    id: 'dc-r-5',
    kind: 'riddle',
    title: 'لغز سريع للأبطال',
    prompt: 'ما هي الكلمة التي إذا قرأتها من اليمين أو اليسار تبقى نفسها؟',
    hint: 'نبات ينبت في الصحراء ويُذكر في القرآن أو صفة لطعام؟ فكّر في الخيارات!',
    options: ['توت', 'قمر', 'بابا', 'عسل'],
    correctOptionIndex: 0,
    explanation: 'كلمة «توت» تُقرأ من اليمين واليسار بنفس الحروف!',
  },
  {
    id: 'dc-s-5',
    kind: 'scramble',
    title: 'رتّب حروف القيمة',
    hint: 'مواجهة الغضب بالهدوء واللطف والتروي.',
    targetWord: 'الحلم',
    explanation: 'قال ﷺ: «إن فيك خصلتين يحبهما الله: الحلم والأناة».',
  },
];

function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff =
    date.getTime() -
    start.getTime() +
    (start.getTimezoneOffset() - date.getTimezoneOffset()) * 60 * 1000;
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export function getDailyChallenge(date: Date = new Date()): DailyChallengeItem {
  const dayNum = getDayOfYear(date);
  return DAILY_CHALLENGES[Math.abs(dayNum) % DAILY_CHALLENGES.length];
}
