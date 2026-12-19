export interface ParentWeeklyWisdom {
  weekNumber: number;
  wisdomTitle: string;
  wisdomQuote: string;
  wisdomSource: string;
  educationalBenefitTitle: string;
  educationalBenefit: string;
  familyActivityType: 'discussion' | 'game';
  familyActivityTitle: string;
  familyActivityDuration: string;
  familyActivityIntro: string;
  familyActivityMaterials?: string;
  familyActivitySteps: string[];
}

const PARENT_WEEKLY_CONTENT: ParentWeeklyWisdom[] = [
  {
    weekNumber: 1,
    wisdomTitle: 'قوة القدوة الصامتة',
    wisdomQuote: '«الأبناء لا يتعلمون مما نقول فقط، بل مما نفعله حين لا نظن أنهم يراقبوننا.»',
    wisdomSource: 'حكمة تربوية',
    educationalBenefitTitle: 'فائدة تربوية: مدح الجهد لا النتيجة فقط',
    educationalBenefit:
      'حين تقول لابنك «أعجبني التزامك ومحاولتك الجادة» بدلاً من الاكتفاء بـ«أنت ذكي»، فإنك تبني فيه عقلية النمو والصبر عند مواجهة أي تحدٍّ جديد.',
    familyActivityType: 'discussion',
    familyActivityTitle: 'جلسة نقاش: «أجمل موقف في أسبوعنا»',
    familyActivityDuration: '١٥ دقيقة',
    familyActivityIntro:
      'جلسة مسائية لطيفة بلا هواتف يتشارك فيها كل فرد من الأسرة موقفاً واحداً فقط.',
    familyActivitySteps: [
      'ما أكثر لحظة أسعدتك هذا الأسبوع؟ ولماذا؟',
      'هل واجهت موقفاً صعباً وكيف تصرفت فيه؟',
      'من الشخص الذي تريد أن تقول له «شكراً» اليوم؟',
    ],
  },
  {
    weekNumber: 2,
    wisdomTitle: 'اللين يفتح ما يعجز عنه الحزم',
    wisdomQuote: '«إن الرفق لا يكون في شيء إلا زانه، ولا يُنزع من شيء إلا شانه.»',
    wisdomSource: 'حديث نبوي شريف',
    educationalBenefitTitle: 'فائدة تربوية: قاعدة الـ ٣٠ ثانية قبل التوجيه',
    educationalBenefit:
      'عند صدور خطأ من الابن، تنفّس واصمت نصف دقيقة قبل التعليق. هذا الهدوء يحمي العلاقة ويجعل التوجيه أقرب لقلب الابن وأسرع قبولاً.',
    familyActivityType: 'game',
    familyActivityTitle: 'لعبة أسرية: «من أنا من صفاتنا الجميلة؟»',
    familyActivityDuration: '٢٠ دقيقة',
    familyActivityIntro:
      'لعبة تملأ البيت بالبهجة وتعزّز ثقة الأبناء بأنفسهم عبر إبراز صفاتهم الإيجابية.',
    familyActivityMaterials: 'أوراق صغيرة وقلم لكل فرد (أو شفهياً)',
    familyActivitySteps: [
      'يفكر كل فرد في شخص داخل الأسرة ويذكر ٣ صفات جميلة فيه دون ذكر اسمه.',
      'يحاول البقية تخمين من هو صاحب هذه الصفات.',
      'بعد التخمين، يضيف الجميع كلمة شكر أو دعاء لهذا الشخص.',
    ],
  },
  {
    weekNumber: 3,
    wisdomTitle: 'الاستماع نصف التربية',
    wisdomQuote: '«استمع لابنك في الأمور الصغيرة اليوم، ليأتي إليك في الأمور الكبيرة غداً.»',
    wisdomSource: 'حكمة تربوية',
    educationalBenefitTitle: 'فائدة تربوية: وقت نوعي فردي أسبوعي',
    educationalBenefit:
      '١٠ دقائق أسبوعياً تجلس فيها مع كل ابن بمفرده — دون مقاطعة أو نصائح — تخفض التوتر السلوكي وتزيد من قربه ومبادرته في البيت.',
    familyActivityType: 'discussion',
    familyActivityTitle: 'جلسة نقاش: «لو كنت قائداً ليوم واحد»',
    familyActivityDuration: '١٥ دقيقة',
    familyActivityIntro:
      'امنحوا الابن فرصة لتخيل نفسه مسؤولاً عن يوم أسري كامل واستمعوا لأفكاره بحماس.',
    familyActivitySteps: [
      'لو كانت لك قيادة يوم الإجازة، ما البرنامج الذي ستخططه للأسرة؟',
      'ما العادة الجميلة التي تقترح إضافتها لبيتنا؟',
      'ما الشيء الذي نتفق جميعاً على تنفيذه معاً غداً؟',
    ],
  },
  {
    weekNumber: 4,
    wisdomTitle: 'الالتزام بالصلاة بالمحبة قبل الأمر',
    wisdomQuote: '«ربط القلب بالله أعظم وقاية، والمواظبة في البيت تصنع راسخاً لا تهزه العواصف.»',
    wisdomSource: 'فائدة تربوية',
    educationalBenefitTitle: 'فائدة تربوية: تجنّب المقارنة بين الإخوة',
    educationalBenefit:
      'المقارنة بين الأخ وأخيه تزرع الغيرة وتضعف الدافعية. قارن ابنك بنفسه بالأمس فقط: «تطورت في كذا أكثر من الأسبوع الماضي».',
    familyActivityType: 'game',
    familyActivityTitle: 'لعبة أسرية: «بناء البرج التعاوني»',
    familyActivityDuration: '١٥ دقيقة',
    familyActivityIntro:
      'تحدٍّ عملي ممتع يكشف أهمية التعاون والتخطيط الهادئ بين أفراد الأسرة.',
    familyActivityMaterials: 'أكواب ورقية أو مكعبات أو أوراق مطوية',
    familyActivitySteps: [
      'يُقسّم أفراد الأسرة إلى فريقين (أو فريق واحد ضد الوقت).',
      'الهدف: بناء أعلى برج متماسك خلال ٣ دقائق فقط.',
      'بعد انتهاء الوقت، اسأل: ما الذي ساعدنا على الثبات وما الذي تعلمناه؟',
    ],
  },
  {
    weekNumber: 5,
    wisdomTitle: 'المسؤولية تُنمّي الرجولة المبكرة',
    wisdomQuote: '«كلما حمّلنا الأبناء مسؤولية تناسب أعمارهم، ازدادت ثقتهم وشعورهم بأهميتهم.»',
    wisdomSource: 'حكمة تربوية',
    educationalBenefitTitle: 'فائدة تربوية: الاختيار المحدود يقلل العناد',
    educationalBenefit:
      'بدلاً من أمر مباشر واحد، أعطِ خيارين مقبولين: «تحب تقرأ وردك الآن أم بعد العصر؟». هذا يمنح الابن إحساساً بالتحكم ويقلل المقاومة.',
    familyActivityType: 'discussion',
    familyActivityTitle: 'جلسة نقاش: «قيمة الأمانة في حياتنا الرقمية»',
    familyActivityDuration: '١٥ دقيقة',
    familyActivityIntro:
      'حوار ودي بلا توبيخ حول استخدام الأجهزة والألعاب بطريقة ذكية ومسؤولة.',
    familyActivitySteps: [
      'ما أكثر شيء نافع نتعلمه من الأجهزة حالياً؟',
      'كيف نحافظ على وقتنا وعيوننا ونحن نستخدمها؟',
      'ما القاعدة الذهبية التي يوافق عليها الجميع لتنظيم وقت الشاشة؟',
    ],
  },
  {
    weekNumber: 6,
    wisdomTitle: 'الكلمة الطيبة صدقة وأثرها لا يزول',
    wisdomQuote: '«البيت الذي تكثر فيه عبارات التقدير يخرج منه أبناء واثقون رقيقو القلوب.»',
    wisdomSource: 'حكمة تربوية',
    educationalBenefitTitle: 'فائدة تربوية: إصلاح الخطأ بدلاً من العقاب فقط',
    educationalBenefit:
      'علّم ابنك كيف يصلح أثر خطئه (اعتذار لطيف، إعادة الترتيب، عمل إضافي طيب)؛ فهذا يبني ضميراً حياً أكثر من الخوف.',
    familyActivityType: 'game',
    familyActivityTitle: 'لعبة أسرية: «سلسلة القصص العائلية»',
    familyActivityDuration: '٢٠ دقيقة',
    familyActivityIntro:
      'لعبة خيال وضحك تشجع التعبير عن الذات وتقوي الروابط بين الصغار والكبار.',
    familyActivitySteps: [
      'يبدأ أحد الوالدين بجملة مشوّقة مثل: «في صباح يوم السبت قرر البطل...».',
      'يُكمل كل فرد جملة واحدة فقط ويضيف فكرة أو قيمة جميلة للقصة.',
      'تستمر الدورتان حتى يختم أصغر فرد في الأسرة القصة بنهاية سعيدة.',
    ],
  },
  {
    weekNumber: 7,
    wisdomTitle: 'ثبات الروتين يمنح الطفل أماناً نفسياً',
    wisdomQuote: '«العادات الصغيرة اليومية تصنع الشخصية الكبيرة في المستقبل.»',
    wisdomSource: 'فائدة تربوية',
    educationalBenefitTitle: 'فائدة تربوية: التدرّج في بناء العادة',
    educationalBenefit:
      'لترسيخ عادة جديدة (مثل قراءة صفحة أو ترتيب الغرفة)، ابدأ بنسخة صغيرة جداً لا تتجاوز دقيقتين يومياً لمدة أسبوعين ثم وسّعها تدريجياً.',
    familyActivityType: 'discussion',
    familyActivityTitle: 'جلسة نقاش: «حلم صغير نعمل عليه معاً»',
    familyActivityDuration: '١٥ دقيقة',
    familyActivityIntro:
      'نكتشف طموحات الأبناء ونحوّلها إلى خطوات صغيرة ملموسة خلال الشهر القادم.',
    familyActivitySteps: [
      'ما المهارة الجديدة التي تتمنى تعلمها هذا الفصل؟',
      'كم دقيقة يومياً تكفيك للتحسن فيها؟',
      'كيف يمكن للأسرة أن تدعمك وتشجعك؟',
    ],
  },
  {
    weekNumber: 8,
    wisdomTitle: 'القدوة في ضبط الغضب',
    wisdomQuote: '«أقوى درس يتعلمه ابنك في التحكم بالغضب هو طريقتك أنت حين تغضب.»',
    wisdomSource: 'حكمة تربوية',
    educationalBenefitTitle: 'فائدة تربوية: الاعتذار للابن يعلّمه التواضع',
    educationalBenefit:
      'اعتذار الأب أو الأم إذا تسرّعا في موقف لا يُنقص الهيبة، بل يرفع الاحترام ويعطي الابن درساً عملياً لا يُنسى في الشجاعة الأدبية.',
    familyActivityType: 'game',
    familyActivityTitle: 'لعبة أسرية: «بدون كلام — تمثيل القيم»',
    familyActivityDuration: '٢٠ دقيقة',
    familyActivityIntro:
      'تمثيل صامت ممتع يقرب معاني القيم التربوية للجميع بطريقة مرحة.',
    familyActivitySteps: [
      'يختار أحد المشاركين قيمة أو عملاً طيباً (مساعدة، إماطة أذى، صدق، بر والدين).',
      'يمثّله بالحركة فقط دون نطق أي كلمة.',
      'يخمن بقية أفراد الأسرة القيمة، ويذكرون موقفاً عملياً لها.',
    ],
  },
];

export function getParentWeeklyContent(weekNumber: number): ParentWeeklyWisdom {
  const safe = Math.max(1, weekNumber);
  return PARENT_WEEKLY_CONTENT[(safe - 1) % PARENT_WEEKLY_CONTENT.length];
}
