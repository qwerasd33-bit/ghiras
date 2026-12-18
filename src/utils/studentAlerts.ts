import { AttendanceStatus, Student } from '../types/ghiras';

export interface StudentAttendanceAlertInfo {
  consecutiveAbsences: number;
  totalLates: number;
  hasConsecutiveAbsenceAlert: boolean; // >= 2 consecutive absences (Supervisor & Admin)
  hasRepeatedLateAlert: boolean; // >= 2 lates (Admin)
  timeline: AttendanceStatus[];
}

export function evaluateStudentAttendanceAlerts(
  student: Student,
  currentWeekStatus?: AttendanceStatus
): StudentAttendanceAlertInfo {
  const recent = Array.isArray(student.recentAttendance) ? student.recentAttendance : [];
  const effectiveToday = currentWeekStatus ?? student.todayAttendance;
  const timeline: AttendanceStatus[] = effectiveToday ? [...recent, effectiveToday] : [...recent];

  // Count consecutive absences ending at the most recent marked session
  let consecutiveAbsences = 0;
  for (let i = timeline.length - 1; i >= 0; i--) {
    if (timeline[i] === 'absent') {
      consecutiveAbsences += 1;
    } else {
      break;
    }
  }

  // Count total lates across recorded recent sessions + marked current session
  const totalLates = timeline.filter((st) => st === 'late').length;

  return {
    consecutiveAbsences,
    totalLates,
    hasConsecutiveAbsenceAlert: consecutiveAbsences >= 2,
    hasRepeatedLateAlert: totalLates >= 2,
    timeline,
  };
}

export function formatSaudiWhatsAppNumber(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.startsWith('966')) return digits;
  if (digits.startsWith('05') && digits.length === 10) {
    return `966${digits.slice(1)}`;
  }
  if (digits.startsWith('5') && digits.length === 9) {
    return `966${digits}`;
  }
  return `966${digits.replace(/^0+/, '')}`;
}

export type WhatsAppMessageKind = 'auto' | 'consecutive_absence' | 'repeated_late' | 'general';

export function buildParentWhatsAppMessage(
  student: Student,
  groupName: string,
  kind: WhatsAppMessageKind = 'auto',
  currentWeekStatus?: AttendanceStatus
): string {
  const effectiveToday = currentWeekStatus ?? student.todayAttendance;
  const alerts = evaluateStudentAttendanceAlerts(student, effectiveToday);

  const resolvedKind: Exclude<WhatsAppMessageKind, 'auto'> =
    kind !== 'auto'
      ? kind
      : alerts.hasConsecutiveAbsenceAlert
      ? 'consecutive_absence'
      : alerts.hasRepeatedLateAlert
      ? 'repeated_late'
      : 'general';

  if (resolvedKind === 'consecutive_absence') {
    return `السلام عليكم ورحمة الله وبركاته، حياكم الله أخي الكريم ${student.parentName}. نطمئن على ابننا البطل ${student.name} في مجموعة ${groupName} بمشروع غراس؛ حيث لوحظ تغيّبه عن ${alerts.consecutiveAbsences >= 2 ? alerts.consecutiveAbsences : 2} لقاءات متتالية، نأمل أن يكون بخير وعافية، ويسعدنا حضوره معنا في اللقاء القادم بإذن الله.`;
  }

  if (resolvedKind === 'repeated_late') {
    return `السلام عليكم ورحمة الله وبركاته، حياكم الله أخي الكريم ${student.parentName}. نشكر لكم حرصكم وتعاونكم معنا في مشروع غراس؛ ونود التنبيه بلطف إلى تكرر تأخر ابننا ${student.name} (مجموعة ${groupName}) عن موعد بداية اللقاء (${alerts.totalLates >= 2 ? alerts.totalLates : 2} مرات)، شاكرين تعاونكم في الحضور مبكراً للاستفادة الكاملة من برامج اللقاء.`;
  }

  if (effectiveToday === 'absent') {
    return `السلام عليكم ورحمة الله وبركاته، حياكم الله أخي الكريم ${student.parentName}. افتقدنا اليوم ابننا البطل ${student.name} في لقاء مجموعة ${groupName} بمشروع غراس، عسى المانع خيراً، ونسعد بالاطمئنان عليه.`;
  }

  if (effectiveToday === 'late') {
    return `السلام عليكم ورحمة الله وبركاته، حياكم الله أخي الكريم ${student.parentName}. نسعد بحضور ابننا ${student.name} اليوم في مجموعة ${groupName} بمشروع غراس، ونأمل الحرص على الحضور في الموعد المحدد في اللقاءات القادمة ليشاركنا منذ البداية.`;
  }

  return `السلام عليكم ورحمة الله وبركاته، حياكم الله أخي الكريم ${student.parentName}. نحييكم من مشروع غراس (مجموعة ${groupName}) ونسعد بمتابعة ابننا البطل ${student.name} والتواصل معكم حول تقدمه القيمي والتربوي.`;
}

export function buildWhatsAppUrl(rawPhone: string, text: string): string {
  const phone = formatSaudiWhatsAppNumber(rawPhone);
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function buildParentWhatsAppUrl(
  student: Student,
  groupName: string,
  kind: WhatsAppMessageKind = 'auto',
  currentWeekStatus?: AttendanceStatus
): string {
  const text = buildParentWhatsAppMessage(student, groupName, kind, currentWeekStatus);
  return buildWhatsAppUrl(student.parentPhone, text);
}

export function isSpecialSocialCase(student: Student): boolean {
  const sp = student.socialProfile;
  if (!sp) return false;
  return sp.livingStatus !== 'يعيش مع الوالدين';
}
