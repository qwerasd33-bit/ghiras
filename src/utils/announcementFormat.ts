import { AnnouncementMessage, AnnouncementRecipient, AuthSession } from '../types/ghiras';

export function resolveAnnouncementBody(template: string, recipientName: string): string {
  const cleanName = recipientName.trim();
  if (!cleanName) return template;
  if (/\{الاسم\}|\[الاسم\]|\{name\}/i.test(template)) {
    return template
      .replace(/\{الاسم\}/g, cleanName)
      .replace(/\[الاسم\]/g, cleanName)
      .replace(/\{name\}/gi, cleanName);
  }
  return template;
}

export function getSessionRecipientIdentity(
  session: AuthSession | null,
  activeStudentId: string,
  students: { id: string; name: string; parentName: string }[]
): { key: string; name: string; matchFn: (r: AnnouncementRecipient) => boolean } | null {
  if (!session) return null;

  if (session.role === 'student') {
    const sid = session.studentId || activeStudentId;
    const stu = students.find((s) => s.id === sid);
    if (!stu) return null;
    const key = `student:${stu.id}`;
    return {
      key,
      name: stu.name,
      matchFn: (r) => r.role === 'student' && (r.key === key || r.id === stu.id),
    };
  }

  if (session.role === 'parent') {
    const sid = session.studentId || activeStudentId;
    const stu = students.find((s) => s.id === sid);
    if (!stu) return null;
    const key = `parent:${stu.id}`;
    return {
      key,
      name: stu.parentName,
      matchFn: (r) => r.role === 'parent' && (r.key === key || r.id === stu.id),
    };
  }

  if (session.role === 'supervisor') {
    const supId = session.supervisorId || session.displayName;
    const key = `supervisor:${supId}`;
    return {
      key,
      name: session.displayName,
      matchFn: (r) =>
        r.role === 'supervisor' &&
        (r.key === key ||
          (Boolean(session.supervisorId) && r.id === session.supervisorId) ||
          r.name.trim() === session.displayName.trim()),
    };
  }

  return null;
}

export function isAnnouncementReadBy(
  announcement: AnnouncementMessage,
  recipientKey: string,
  recipientName: string
): boolean {
  if (announcement.readByKeys.includes(recipientKey)) return true;
  // Also allow name-matched key check for supervisors assigned to multiple groups (e.g., قبس 1 & قبس 2)
  return announcement.recipients.some(
    (r) => r.name.trim() === recipientName.trim() && announcement.readByKeys.includes(r.key)
  );
}
