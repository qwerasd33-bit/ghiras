import React, { useMemo, useState } from 'react';
import { Download, FileCode2, Image as ImageIcon, Palette, Sparkles } from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { GROUP_MAP, GROUPS } from '../data/seedData';
import { GroupId } from '../types/ghiras';

type TemplateKind = 'weekly_schedule' | 'student_achievement' | 'event_announcement';

interface DesignStudioProps {
  defaultGroupId?: GroupId;
  defaultTemplate?: TemplateKind;
}

function escapeXml(raw: string): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const SLOT_TYPE_LABELS: Record<string, string> = {
  qimi: 'برنامجي القيمي',
  sports: 'نشاط رياضي',
  cultural_comp: 'مسابقة ثقافية',
  sports_comp: 'مسابقة رياضية',
  skills: 'مهارات وحوار',
  other: 'فقرة أخرى',
};

export const DesignStudio: React.FC<DesignStudioProps> = ({
  defaultGroupId,
  defaultTemplate = 'weekly_schedule',
}) => {
  const {
    activeWeek,
    semesterWeeks,
    timeSlots,
    scheduleGrid,
    students,
    getPartnershipCard,
    notify,
  } = useGhiras();

  const [template, setTemplate] = useState<TemplateKind>(defaultTemplate);
  const [groupId, setGroupId] = useState<GroupId>(defaultGroupId ?? 'qabas1');
  const [weekNum, setWeekNum] = useState<number>(activeWeek);
  const [primaryColor, setPrimaryColor] = useState('#0b5d44');
  const [accentColor, setAccentColor] = useState('#d97706');

  // Weekly schedule extra note
  const [scheduleSubtitle, setScheduleSubtitle] = useState('نلتقي بكم السبت بحماس وبهجة');

  // Student achievement fields
  const groupStudents = useMemo(
    () => students.filter((s) => s.groupId === groupId),
    [students, groupId]
  );
  const [studentId, setStudentId] = useState<string>(groupStudents[0]?.id ?? '');
  const selectedStudent = useMemo(
    () => groupStudents.find((s) => s.id === studentId) ?? groupStudents[0],
    [groupStudents, studentId]
  );
  const [achievementBadge, setAchievementBadge] = useState('نجم الأسبوع');
  const [achievementMessage, setAchievementMessage] = useState(
    'تميّز بحضور فاعل وأخلاق رفيعة ومبادرة مشرّفة مع مجموعته'
  );

  // Event announcement fields
  const [eventTitle, setEventTitle] = useState('لقاء السبت القيمي والرياضي');
  const [eventDate, setEventDate] = useState('السبت القادم · ١:٣٠ م – ٧:٠٠ م');
  const [eventLocation, setEventLocation] = useState('مقر مشروع غراس التربوي');
  const [eventNote, setEventNote] = useState(
    'يسعدنا استقبال أبطالنا في الموعد المحدد بالزي الرسمي'
  );

  const [exportingPng, setExportingPng] = useState(false);

  const groupInfo = GROUP_MAP[groupId];
  const partnership = getPartnershipCard(weekNum, groupId);

  const scheduleRows = useMemo(() => {
    return timeSlots.map((slot) => {
      const cell = scheduleGrid[`${weekNum}:${groupId}:${slot.id}`];
      const title = slot.isFixed
        ? slot.fixedLabel || 'فقرة ثابتة'
        : cell?.title || 'غير محدد';
      const subtitle = slot.isFixed
        ? 'ثابت'
        : cell
        ? SLOT_TYPE_LABELS[cell.type] || 'برنامج'
        : '';
      return {
        id: slot.id,
        time: `${slot.from} - ${slot.to}`,
        title,
        subtitle,
        isFixed: slot.isFixed,
      };
    });
  }, [timeSlots, scheduleGrid, weekNum, groupId]);

  // Pure editable vector SVG — opens cleanly in Canva for direct text/color edits
  const svgMarkup = useMemo(() => {
    const W = 1080;
    const H = template === 'weekly_schedule' ? Math.max(1350, 480 + scheduleRows.length * 86) : 1350;
    const p = escapeXml(primaryColor);
    const a = escapeXml(accentColor);

    const headerBg = `
      <defs>
        <linearGradient id="ghirasBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${p}" />
          <stop offset="100%" stop-color="#063d2d" />
        </linearGradient>
        <linearGradient id="goldAccent" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="${a}" />
          <stop offset="100%" stop-color="#f59e0b" />
        </linearGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="#f6faf8" />
      <rect x="0" y="0" width="${W}" height="300" fill="url(#ghirasBg)" />
      <circle cx="96" cy="96" r="140" fill="#ffffff" fill-opacity="0.06" />
      <circle cx="980" cy="240" r="180" fill="#ffffff" fill-opacity="0.05" />
      <rect x="64" y="290" width="${W - 128}" height="10" rx="5" fill="url(#goldAccent)" />
      <text x="${W - 80}" y="86" text-anchor="end" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="30" font-weight="800" fill="#d1fae5">مشروع غراس التربوي · شركة تكوين القيم</text>
      <text x="${W - 80}" y="156" text-anchor="end" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="60" font-weight="900" fill="#ffffff">${
        template === 'weekly_schedule'
          ? `الجدول الأسبوعي — ${escapeXml(groupInfo.name)}`
          : template === 'student_achievement'
          ? 'بطاقة إنجاز وتميّز'
          : escapeXml(eventTitle)
      }</text>
      <text x="${W - 80}" y="220" text-anchor="end" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="32" font-weight="600" fill="#fef3c7">${
        template === 'weekly_schedule'
          ? `الأسبوع ${weekNum} · ${escapeXml(scheduleSubtitle)}`
          : template === 'student_achievement'
          ? `مجموعة ${escapeXml(groupInfo.name)} · الأسبوع ${weekNum}`
          : escapeXml(eventDate)
      }</text>
    `;

    const footer = `
      <rect x="64" y="${H - 122}" width="${W - 128}" height="2" fill="${p}" fill-opacity="0.18" />
      <text x="${W / 2}" y="${H - 64}" text-anchor="middle" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="26" font-weight="700" fill="${p}">غراس · نبني القيم ونرسم الأثر | واتساب: 9377 611 50 966+</text>
    `;

    let body = '';
    if (template === 'weekly_schedule') {
      const valueBox = `
        <rect x="64" y="330" width="${W - 128}" height="96" rx="22" fill="#fffbeb" stroke="${a}" stroke-opacity="0.35" stroke-width="2" />
        <text x="${W - 96}" y="388" text-anchor="end" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="28" font-weight="800" fill="#92400e">قيمة الأسبوع: ${escapeXml(partnership.valueTitle || groupInfo.weeklyValueTitle)}</text>
      `;
      const rowsSvg = scheduleRows
        .map((row, idx) => {
          const y = 456 + idx * 82;
          const rowFill = row.isFixed ? '#ecfdf5' : '#ffffff';
          const borderCol = row.isFixed ? '#a7f3d0' : '#d1e5dc';
          return `
            <rect x="64" y="${y}" width="${W - 128}" height="68" rx="16" fill="${rowFill}" stroke="${borderCol}" stroke-width="2" />
            <rect x="86" y="${y + 12}" width="215" height="44" rx="12" fill="${p}" fill-opacity="${row.isFixed ? '0.14' : '1'}" />
            <text x="193" y="${y + 42}" text-anchor="middle" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="23" font-weight="800" fill="${row.isFixed ? p : '#ffffff'}">${escapeXml(row.time)}</text>
            <text x="${W - 96}" y="${y + 43}" text-anchor="end" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="27" font-weight="800" fill="#0b261d">${escapeXml(row.title)}</text>
            ${
              row.subtitle
                ? `<text x="330" y="${y + 42}" text-anchor="start" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="20" font-weight="700" fill="#4a695c">${escapeXml(row.subtitle)}</text>`
                : ''
            }
          `;
        })
        .join('\n');
      body = valueBox + rowsSvg;
    } else if (template === 'student_achievement') {
      const sName = selectedStudent?.name ?? 'بطل غراس';
      const sPoints = selectedStudent?.points ?? 0;
      const sBadges = selectedStudent?.badges?.length ?? 0;
      body = `
        <rect x="84" y="360" width="${W - 168}" height="770" rx="36" fill="#ffffff" stroke="${p}" stroke-opacity="0.16" stroke-width="3" />
        <rect x="${W / 2 - 190}" y="420" width="380" height="66" rx="33" fill="${a}" />
        <text x="${W / 2}" y="463" text-anchor="middle" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="30" font-weight="800" fill="#ffffff">${escapeXml(achievementBadge)}</text>
        <text x="${W / 2}" y="585" text-anchor="middle" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="58" font-weight="900" fill="${p}">${escapeXml(sName)}</text>
        <text x="${W / 2}" y="660" text-anchor="middle" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="30" font-weight="700" fill="#375549">${escapeXml(achievementMessage)}</text>
        <rect x="148" y="760" width="360" height="190" rx="28" fill="#ecfdf5" stroke="#a7f3d0" stroke-width="2" />
        <text x="328" y="838" text-anchor="middle" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="72" font-weight="900" fill="${p}">${sPoints}</text>
        <text x="328" y="898" text-anchor="middle" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="28" font-weight="800" fill="#065f46">إجمالي النقاط</text>
        <rect x="572" y="760" width="360" height="190" rx="28" fill="#fffbeb" stroke="#fde68a" stroke-width="2" />
        <text x="752" y="838" text-anchor="middle" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="72" font-weight="900" fill="${a}">${sBadges}</text>
        <text x="752" y="898" text-anchor="middle" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="28" font-weight="800" fill="#92400e">الأوسمة المكتسبة</text>
        <text x="${W / 2}" y="1060" text-anchor="middle" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="28" font-weight="700" fill="#4a695c">شكراً لأسرتكم الكريمة على الشراكة والدعم المستمر</text>
      `;
    } else {
      body = `
        <rect x="84" y="370" width="${W - 168}" height="740" rx="36" fill="#ffffff" stroke="${p}" stroke-opacity="0.16" stroke-width="3" />
        <text x="${W - 140}" y="470" text-anchor="end" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="30" font-weight="800" fill="${a}">المكان</text>
        <text x="${W - 140}" y="530" text-anchor="end" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="40" font-weight="900" fill="#0b261d">${escapeXml(eventLocation)}</text>
        <rect x="140" y="575" width="${W - 280}" height="2" fill="#e2eee8" />
        <text x="${W - 140}" y="655" text-anchor="end" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="30" font-weight="800" fill="${a}">الموعد</text>
        <text x="${W - 140}" y="715" text-anchor="end" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="38" font-weight="800" fill="#0b261d">${escapeXml(eventDate)}</text>
        <rect x="140" y="760" width="${W - 280}" height="2" fill="#e2eee8" />
        <text x="${W - 140}" y="840" text-anchor="end" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="30" font-weight="800" fill="${p}">رسالة الدعوة</text>
        <text x="${W - 140}" y="910" text-anchor="end" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="32" font-weight="700" fill="#28473b">${escapeXml(eventNote)}</text>
        <rect x="140" y="990" width="${W - 280}" height="74" rx="20" fill="${p}" />
        <text x="${W / 2}" y="1038" text-anchor="middle" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="30" font-weight="800" fill="#ffffff">نسعد بحضوركم ومشاركتكم المتميزة</text>
      `;
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" direction="rtl">
      ${headerBg}
      ${body}
      ${footer}
    </svg>`;
  }, [
    template,
    groupInfo,
    weekNum,
    scheduleRows,
    partnership.valueTitle,
    primaryColor,
    accentColor,
    scheduleSubtitle,
    selectedStudent,
    achievementBadge,
    achievementMessage,
    eventTitle,
    eventDate,
    eventLocation,
    eventNote,
  ]);

  const handleDownloadSvg = () => {
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    triggerDownload(blob, `ghiras-${template}-${groupId}-w${weekNum}.svg`);
    notify('تم تنزيل ملف SVG قابل للرفع والتعديل المباشر في كانفا (Canva).');
  };

  const handleDownloadPng = () => {
    setExportingPng(true);
    const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width || 1080;
      canvas.height = img.height || 1350;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#f6faf8';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (pngBlob) => {
            if (pngBlob) {
              triggerDownload(pngBlob, `ghiras-${template}-${groupId}-w${weekNum}.png`);
              notify('تم تصدير الصورة PNG عالية الدقة وجاهزة للإرسال عبر واتساب.');
            }
            URL.revokeObjectURL(url);
            setExportingPng(false);
          },
          'image/png',
          0.95
        );
      } else {
        URL.revokeObjectURL(url);
        setExportingPng(false);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setExportingPng(false);
      notify('تعذّر تحويل الصورة محلياً — يمكنك تنزيل ملف SVG بدلاً منها.', 'amber');
    };
    img.src = url;
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-[26px] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-800 bg-emerald-500/12 px-3 py-1 rounded-full">
            <Palette size={14} />
            <span>استوديو التصاميم بالهوية الرسمية (PNG + كانفا SVG)</span>
          </div>
          <h2 className="font-display font-extrabold text-xl text-[#0b261d]">
            توليد وتصدير تصاميم غراس الجاهزة
          </h2>
          <p className="text-xs text-[#4a695c]">
            يُسحب الجدول الأسبوعي وبيانات الطالب تلقائياً. صدّر صورة PNG للواتس أو ملف SVG قابل للتعديل في Canva.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={exportingPng}
            className="px-4 py-2.5 rounded-xl bg-[#0b5d44] hover:bg-[#084c37] text-white text-xs font-extrabold flex items-center gap-2 cursor-pointer shadow-sm disabled:opacity-60"
          >
            <ImageIcon size={15} />
            <span>{exportingPng ? 'جارٍ التصدير...' : 'تنزيل PNG (للواتس)'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <FileCode2 size={15} />
            <span>تصدير SVG (لكانفا)</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls Column */}
        <div className="lg:col-span-5 glass-panel rounded-[26px] p-5 space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'weekly_schedule', label: 'الجدول الأسبوعي' },
                { id: 'student_achievement', label: 'إنجاز طالب' },
                { id: 'event_announcement', label: 'إعلان فعالية' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTemplate(t.id)}
                className={`py-2.5 px-2 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                  template === t.id
                    ? 'bg-[#0b5d44] text-white shadow-xs'
                    : 'bg-white/65 text-[#28473b] hover:bg-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#375549]">المجموعة</label>
              <select
                value={groupId}
                onChange={(e) => setGroupId(e.target.value as GroupId)}
                className="w-full rounded-xl bg-white/85 border border-[#0b261d]/12 px-3 py-2 text-xs font-bold text-[#0b261d]"
              >
                {GROUPS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#375549]">الأسبوع</label>
              <select
                value={weekNum}
                onChange={(e) => setWeekNum(Number(e.target.value))}
                className="w-full rounded-xl bg-white/85 border border-[#0b261d]/12 px-3 py-2 text-xs font-bold text-[#0b261d] tabular-nums"
              >
                {Array.from({ length: semesterWeeks }, (_, i) => i + 1).map((w) => (
                  <option key={w} value={w}>
                    الأسبوع {w}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {template === 'weekly_schedule' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#375549]">رسالة قصيرة أسفل العنوان</label>
              <input
                type="text"
                value={scheduleSubtitle}
                onChange={(e) => setScheduleSubtitle(e.target.value)}
                className="w-full rounded-xl bg-white/85 border border-[#0b261d]/12 px-3 py-2 text-xs font-bold text-[#0b261d]"
              />
            </div>
          )}

          {template === 'student_achievement' && (
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#375549]">الطالب</label>
                <select
                  value={selectedStudent?.id ?? ''}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="w-full rounded-xl bg-white/85 border border-[#0b261d]/12 px-3 py-2 text-xs font-bold text-[#0b261d]"
                >
                  {groupStudents.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#375549]">عنوان الوسام / التميّز</label>
                <input
                  type="text"
                  value={achievementBadge}
                  onChange={(e) => setAchievementBadge(e.target.value)}
                  className="w-full rounded-xl bg-white/85 border border-[#0b261d]/12 px-3 py-2 text-xs font-bold text-[#0b261d]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#375549]">نص الإشادة</label>
                <textarea
                  rows={2}
                  value={achievementMessage}
                  onChange={(e) => setAchievementMessage(e.target.value)}
                  className="w-full rounded-xl bg-white/85 border border-[#0b261d]/12 px-3 py-2 text-xs font-bold text-[#0b261d]"
                />
              </div>
            </div>
          )}

          {template === 'event_announcement' && (
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#375549]">عنوان الفعالية</label>
                <input
                  type="text"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  className="w-full rounded-xl bg-white/85 border border-[#0b261d]/12 px-3 py-2 text-xs font-bold text-[#0b261d]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#375549]">الموعد</label>
                <input
                  type="text"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full rounded-xl bg-white/85 border border-[#0b261d]/12 px-3 py-2 text-xs font-bold text-[#0b261d]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#375549]">المكان</label>
                <input
                  type="text"
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  className="w-full rounded-xl bg-white/85 border border-[#0b261d]/12 px-3 py-2 text-xs font-bold text-[#0b261d]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#375549]">ملاحظة الدعوة</label>
                <textarea
                  rows={2}
                  value={eventNote}
                  onChange={(e) => setEventNote(e.target.value)}
                  className="w-full rounded-xl bg-white/85 border border-[#0b261d]/12 px-3 py-2 text-xs font-bold text-[#0b261d]"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#0b261d]/8">
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-[#4a695c]">اللون الأساسي</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-9 h-9 rounded-lg border border-white cursor-pointer"
                />
                <span className="text-[11px] font-bold text-[#375549]" dir="ltr">
                  {primaryColor}
                </span>
              </div>
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-[#4a695c]">لون التمييز</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="w-9 h-9 rounded-lg border border-white cursor-pointer"
                />
                <span className="text-[11px] font-bold text-[#375549]" dir="ltr">
                  {accentColor}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-emerald-50/75 border border-emerald-500/20 p-3 text-[11px] text-emerald-900 flex items-start gap-2">
            <Sparkles size={15} className="shrink-0 mt-0.5 text-emerald-700" />
            <span>
              <strong>طريقة التعديل في كانفا:</strong> اضغط «تصدير SVG (لكانفا)» ثم ارفع الملف من قائمة
              التحميلات داخل Canva لتعديل النصوص والألوان بحرية كطبقات متجهة.
            </span>
          </div>
        </div>

        {/* Live Preview Column */}
        <div className="lg:col-span-7 glass-panel rounded-[26px] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-[#375549]">
            <span>المعاينة الحية للتصميم</span>
            <span className="inline-flex items-center gap-1 text-emerald-800">
              <Download size={13} />
              جاهز للتصدير
            </span>
          </div>
          <div className="rounded-2xl overflow-hidden border border-white bg-[#f6faf8] shadow-inner max-h-[680px] flex justify-center">
            <img
              src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`}
              alt="معاينة تصميم غراس"
              className="w-full h-auto max-h-[680px] object-contain"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
