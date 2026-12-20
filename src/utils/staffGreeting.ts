export const STAFF_KUNYAS: Record<string, string> = {
  'عبدالله الداود': 'أبو محمد',
  'عبدالعزيز الغيلان': 'أبو بدر',
  'إبراهيم الدويغري': 'أبو خالد',
  'يوسف اليوسف': 'أبو عبدالعزيز',
  'سعود الموسى': 'أبو عبدالله',
  'محمد الدريبي': 'أبو أنس',
  'مالك الفريح': 'أبو عبدالله',
  'مالك البدر': 'أبو بدر',
  'عدنان العقيل': 'أبو عمر',
};

function normalizeArabicName(input: string): string {
  return input
    .replace(/^(أ\.|أ\/|الشيخ|المشرف|م\.|د\.)\s*/g, '')
    .replace(/[إأآا]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getStaffKunya(name?: string | null): string | null {
  if (!name) return null;
  const trimmed = name.trim();
  if (!trimmed) return null;

  const normalizedInput = normalizeArabicName(trimmed);
  for (const [fullName, kunya] of Object.entries(STAFF_KUNYAS)) {
    const normalizedKey = normalizeArabicName(fullName);
    if (normalizedInput === normalizedKey || normalizedInput.includes(normalizedKey)) {
      return kunya;
    }
  }
  return null;
}

export function getStaffGreeting(name?: string | null): string {
  const kunya = getStaffKunya(name);
  if (kunya) {
    return `حي الله ${kunya}`;
  }
  if (!name || !name.trim()) {
    return 'حي الله المشرف';
  }
  return `حي الله ${name.trim()}`;
}
