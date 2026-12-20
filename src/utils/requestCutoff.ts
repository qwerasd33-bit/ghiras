export type DeliveryWindow = 'current_week' | 'next_week';

export interface CutoffEvaluation {
  isAfterWednesday: boolean;
  deliveryWindow: DeliveryWindow;
  dayNameAr: string;
  noticeTitle: string;
  noticeBody: string;
}

const DAY_NAMES_AR = [
  'الأحد',
  'الاثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
];

/**
 * Rule: Design & Purchase requests submitted after Wednesday (Thu/Fri/Sat)
 * are scheduled automatically for delivery in the following week.
 */
export function evaluateRequestCutoff(date: Date = new Date()): CutoffEvaluation {
  const day = date.getDay(); // 0=Sun ... 3=Wed ... 4=Thu, 5=Fri, 6=Sat
  const isAfterWednesday = day === 4 || day === 5 || day === 6;
  const dayNameAr = DAY_NAMES_AR[day] ?? '';

  if (isAfterWednesday) {
    return {
      isAfterWednesday: true,
      deliveryWindow: 'next_week',
      dayNameAr,
      noticeTitle: 'تنبيه موعد التسليم: بعد يوم الأربعاء',
      noticeBody:
        'نظراً لأن الطلب رُفع بعد نهاية يوم الأربعاء، فسيُجدوَل تسليمه وتنفيذه في الأسبوع الذي يليه تلقائياً.',
    };
  }

  return {
    isAfterWednesday: false,
    deliveryWindow: 'current_week',
    dayNameAr,
    noticeTitle: 'ضمن مهلة الأسبوع الحالي',
    noticeBody:
      'تم تقديم الطلب قبل نهاية يوم الأربعاء، ويمكن جدولته وتنفيذه لهذا الأسبوع بإذن الله.',
  };
}

export function getDeliveryWindowLabel(windowType?: DeliveryWindow): string {
  return windowType === 'next_week' ? 'التسليم: الأسبوع القادم' : 'التسليم: هذا الأسبوع';
}
