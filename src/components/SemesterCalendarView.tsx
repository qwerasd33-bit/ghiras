import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  CalendarPlus,
  Check,
  Clock,
  Compass,
  Edit3,
  Eye,
  ListFilter,
  MapPin,
  Settings2,
  Table2,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { GROUP_MAP, GROUPS } from '../data/seedData';
import {
  CalendarAudience,
  CalendarEventType,
  GroupId,
  SemesterCalendarEvent,
} from '../types/ghiras';

interface SemesterCalendarViewProps {
  viewerAudience: CalendarAudience;
  viewerGroupId?: GroupId;
  canEdit?: boolean;
}

const HIJRI_MONTH_NAMES = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة',
];

function createHijriFormatter(): Intl.DateTimeFormat {
  try {
    return new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    });
  } catch {
    return new Intl.DateTimeFormat('en-US-u-ca-islamic', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    });
  }
}

const HIJRI_NUM_FMT = createHijriFormatter();

function getHijriParts(date: Date): { year: number; month: number; day: number } {
  const parts = HIJRI_NUM_FMT.formatToParts(date);
  const yearVal = parts.find((p) => p.type === 'year')?.value ?? '1448';
  const monthVal = parts.find((p) => p.type === 'month')?.value ?? '1';
  const dayVal = parts.find((p) => p.type === 'day')?.value ?? '1';
  const year = parseInt(yearVal, 10) || 1448;
  const month = Math.min(12, Math.max(1, parseInt(monthVal, 10) || 1));
  const day = parseInt(dayVal, 10) || 1;
  return { year, month, day };
}

const WEEKDAY_HEADERS = [
  { idx: 0, label: 'الأحد', isSaturday: false },
  { idx: 1, label: 'الاثنين', isSaturday: false },
  { idx: 2, label: 'الثلاثاء', isSaturday: false },
  { idx: 3, label: 'الأربعاء', isSaturday: false },
  { idx: 4, label: 'الخميس', isSaturday: false },
  { idx: 5, label: 'الجمعة', isSaturday: false },
  { idx: 6, label: 'السبت', isSaturday: true },
];

export const CALENDAR_AUDIENCE_OPTIONS: { id: CalendarAudience; label: string }[] = [
  { id: 'admin', label: 'الإدارة' },
  { id: 'supervisors', label: 'المشرفون' },
  { id: 'committees', label: 'اللجان' },
  { id: 'parents', label: 'أولياء الأمور' },
  { id: 'students', label: 'الطلاب' },
];

const ALL_AUDIENCES: CalendarAudience[] = [
  'admin',
  'supervisors',
  'committees',
  'parents',
  'students',
];

const EVENT_TYPE_META: Record<
  CalendarEventType,
  {
    label: string;
    cellBg: string;
    chipBg: string;
    textTone: string;
    legendSwatch: string;
  }
> = {
  program: {
    label: 'يوم البرنامج',
    cellBg: 'bg-emerald-600/18 border-emerald-600/45',
    chipBg: 'bg-emerald-700 text-white',
    textTone: 'text-emerald-950',
    legendSwatch: 'bg-emerald-600',
  },
  holiday: {
    label: 'إجازة رسمية',
    cellBg: 'bg-rose-500/14 border-rose-400/50',
    chipBg: 'bg-rose-600 text-white',
    textTone: 'text-rose-950',
    legendSwatch: 'bg-rose-500',
  },
  trip: {
    label: 'رحلة',
    cellBg: 'bg-sky-500/16 border-sky-500/45',
    chipBg: 'bg-sky-700 text-white',
    textTone: 'text-sky-950',
    legendSwatch: 'bg-sky-600',
  },
  event: {
    label: 'فعالية / مسابقة',
    cellBg: 'bg-amber-400/22 border-amber-500/50',
    chipBg: 'bg-amber-600 text-white',
    textTone: 'text-amber-950',
    legendSwatch: 'bg-amber-500',
  },
  ceremony: {
    label: 'حفل / مناسبة',
    cellBg: 'bg-teal-500/18 border-teal-600/45',
    chipBg: 'bg-teal-700 text-white',
    textTone: 'text-teal-950',
    legendSwatch: 'bg-teal-600',
  },
  meeting: {
    label: 'اجتماع / إداري',
    cellBg: 'bg-violet-500/15 border-violet-500/45',
    chipBg: 'bg-violet-700 text-white',
    textTone: 'text-violet-950',
    legendSwatch: 'bg-violet-600',
  },
  other: {
    label: 'حدث آخر',
    cellBg: 'bg-slate-500/12 border-slate-400/40',
    chipBg: 'bg-slate-700 text-white',
    textTone: 'text-slate-900',
    legendSwatch: 'bg-slate-600',
  },
};

function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y || 2027, (m || 1) - 1, d || 1);
}

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatArabicDate(iso: string): string {
  const d = parseIsoDate(iso);
  const weekday = WEEKDAY_HEADERS[d.getDay()]?.label ?? '';
  const h = getHijriParts(d);
  return `${weekday} ${h.day} ${HIJRI_MONTH_NAMES[h.month - 1]} ${h.year} هـ`;
}

function formatShortArabicDate(iso: string): string {
  const d = parseIsoDate(iso);
  const h = getHijriParts(d);
  return `${h.day} ${HIJRI_MONTH_NAMES[h.month - 1]}`;
}

function formatAudienceSummary(audiences: CalendarAudience[]): string {
  if (audiences.length >= ALL_AUDIENCES.length) {
    return 'الجميع (كل الفئات)';
  }
  return CALENDAR_AUDIENCE_OPTIONS.filter((a) => audiences.includes(a.id))
    .map((a) => a.label)
    .join(' · ');
}

interface MonthGrid {
  year: number;
  monthIndex: number; // 1..12 Hijri month
  title: string;
  weeks: (Date | null)[][];
}

function buildMonthsInRange(startIso: string, endIso: string): MonthGrid[] {
  const start = parseIsoDate(startIso);
  const end = parseIsoDate(endIso);
  if (end < start) return [];

  const buckets = new Map<
    string,
    { year: number; month: number; dates: Date[] }
  >();
  const order: string[] = [];

  const cursor = new Date(start.getTime());
  let guard = 0;
  while (cursor <= end && guard < 400) {
    guard += 1;
    const h = getHijriParts(cursor);
    const key = `${h.year}-${h.month}`;
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = { year: h.year, month: h.month, dates: [] };
      buckets.set(key, bucket);
      order.push(key);
    }
    bucket.dates.push(new Date(cursor.getTime()));
    cursor.setDate(cursor.getDate() + 1);
  }

  return order.map((key) => {
    const bucket = buckets.get(key)!;
    // Expand to full Hijri month (include leading/trailing days of that Hijri month)
    const firstIncluded = bucket.dates[0];
    const lastIncluded = bucket.dates[bucket.dates.length - 1];
    const monthDates: Date[] = [];

    const pre = new Date(firstIncluded.getTime());
    let preGuard = 0;
    while (preGuard < 32) {
      pre.setDate(pre.getDate() - 1);
      const hp = getHijriParts(pre);
      if (hp.year === bucket.year && hp.month === bucket.month) {
        monthDates.unshift(new Date(pre.getTime()));
        preGuard += 1;
      } else {
        break;
      }
    }

    monthDates.push(...bucket.dates);

    const post = new Date(lastIncluded.getTime());
    let postGuard = 0;
    while (postGuard < 32) {
      post.setDate(post.getDate() + 1);
      const hp = getHijriParts(post);
      if (hp.year === bucket.year && hp.month === bucket.month) {
        monthDates.push(new Date(post.getTime()));
        postGuard += 1;
      } else {
        break;
      }
    }

    const startWeekday = monthDates[0]?.getDay() ?? 0; // 0 = Sunday .. 6 = Saturday
    const weeks: (Date | null)[][] = [];
    let currentWeek: (Date | null)[] = Array(startWeekday).fill(null);

    for (const d of monthDates) {
      currentWeek.push(d);
      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }
    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) {
        currentWeek.push(null);
      }
      weeks.push(currentWeek);
    }

    return {
      year: bucket.year,
      monthIndex: bucket.month,
      title: `${HIJRI_MONTH_NAMES[bucket.month - 1]} ${bucket.year} هـ`,
      weeks,
    };
  });
}

export const SemesterCalendarView: React.FC<SemesterCalendarViewProps> = ({
  viewerAudience,
  viewerGroupId,
  canEdit = false,
}) => {
  const {
    calendarConfig,
    calendarEvents,
    recurringMeetings,
    tripPlans,
    updateCalendarConfig,
    toggleCalendarProgramSaturday,
    addCalendarEvent,
    updateCalendarEvent,
    deleteCalendarEvent,
  } = useGhiras();

  const [viewMode, setViewMode] = useState<'monthly_table' | 'timeline_table'>('monthly_table');
  const [typeFilter, setTypeFilter] = useState<'all' | CalendarEventType>('all');
  const [adminAudiencePreview, setAdminAudiencePreview] = useState<'all' | CalendarAudience>('all');

  // Day detail modal state
  const [selectedDateIso, setSelectedDateIso] = useState<string | null>(null);

  // Admin semester settings collapsible editor
  const [showConfigEditor, setShowConfigEditor] = useState(false);
  const [cfgTitle, setCfgTitle] = useState(calendarConfig.semesterTitle);
  const [cfgStart, setCfgStart] = useState(calendarConfig.startDate);
  const [cfgEnd, setCfgEnd] = useState(calendarConfig.endDate);
  const [cfgTime, setCfgTime] = useState(calendarConfig.programTimeLabel);

  // Admin Add / Edit Event modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [evTitle, setEvTitle] = useState('');
  const [evType, setEvType] = useState<CalendarEventType>('trip');
  const [evStartDate, setEvStartDate] = useState(calendarConfig.startDate);
  const [evEndDate, setEvEndDate] = useState('');
  const [evTimeLabel, setEvTimeLabel] = useState('');
  const [evLocation, setEvLocation] = useState('');
  const [evNotes, setEvNotes] = useState('');
  const [evVisibleTo, setEvVisibleTo] = useState<CalendarAudience[]>(ALL_AUDIENCES);
  const [evTargetGroupId, setEvTargetGroupId] = useState<GroupId | 'all'>('all');
  const [evReminderEnabled, setEvReminderEnabled] = useState(false);
  const [evReminderDaysBefore, setEvReminderDaysBefore] = useState(1);
  const [evReminderNote, setEvReminderNote] = useState('');

  const effectiveAudience: 'all' | CalendarAudience =
    viewerAudience === 'admin' ? adminAudiencePreview : viewerAudience;

  // Expand fixed recurring meetings (strictly visible ONLY to the owning group/committee and Admin!)
  const recurringCalendarEvents = useMemo<SemesterCalendarEvent[]>(() => {
    const rules = Object.values(recurringMeetings).filter((r) => r && r.enabled);
    if (rules.length === 0) return [];

    const start = parseIsoDate(calendarConfig.startDate);
    const end = parseIsoDate(calendarConfig.endDate);
    if (end < start) return [];

    const result: SemesterCalendarEvent[] = [];
    rules.forEach((rule) => {
      const isCommittee = rule.ownerId === 'committee';
      // Strict privacy guard: NEVER visible to students, parents, other groups, or cross-role
      if (viewerAudience !== 'admin') {
        if (isCommittee) {
          if (viewerAudience !== 'committees') return;
        } else {
          if (viewerAudience !== 'supervisors' || viewerGroupId !== rule.ownerId) {
            return;
          }
        }
      }

      const ownerLabel = isCommittee
        ? 'لجنة البرامج والفعاليات'
        : `مجموعة ${GROUP_MAP[rule.ownerId as GroupId]?.name ?? rule.ownerId}`;

      const cursor = new Date(start.getTime());
      let guard = 0;
      while (cursor <= end && guard < 400) {
        if (cursor.getDay() === rule.dayOfWeek) {
          const iso = toIsoDate(cursor);
          result.push({
            id: `rec-meet-${rule.ownerId}-${iso}`,
            title: `${rule.title} (خاص)`,
            type: 'meeting',
            startDate: iso,
            timeLabel: rule.timeLabel,
            location: rule.location,
            notes: `${rule.notes ? `${rule.notes} — ` : ''}اجتماع ثابت يظهر فقط لـ ${ownerLabel} والإدارة.`,
            visibleTo: isCommittee ? ['admin', 'committees'] : ['admin', 'supervisors'],
            targetGroupId: isCommittee ? undefined : (rule.ownerId as GroupId),
            createdBy: ownerLabel,
          });
        }
        cursor.setDate(cursor.getDate() + 1);
        guard += 1;
      }
    });
    return result;
  }, [recurringMeetings, calendarConfig.startDate, calendarConfig.endDate, viewerAudience, viewerGroupId]);

  // Filter events visible to current viewer (and optional category filter)
  const visibleEvents = useMemo(() => {
    const combined = [...calendarEvents, ...recurringCalendarEvents];
    return combined.filter((ev) => {
      // Audience visibility check
      if (effectiveAudience !== 'all' && !ev.visibleTo.includes(effectiveAudience)) {
        return false;
      }
      // Group targeting check (for non-admin viewers belonging to a specific group)
      if (
        viewerAudience !== 'admin' &&
        viewerGroupId &&
        ev.targetGroupId &&
        ev.targetGroupId !== 'all' &&
        ev.targetGroupId !== viewerGroupId
      ) {
        return false;
      }
      // Extra strict guard on recurring meetings when Admin previews other audiences
      if (ev.id.startsWith('rec-meet-') && viewerAudience === 'admin' && adminAudiencePreview !== 'all') {
        if (!ev.visibleTo.includes(adminAudiencePreview)) return false;
      }
      if (typeFilter !== 'all' && ev.type !== typeFilter) {
        return false;
      }
      return true;
    });
  }, [calendarEvents, recurringCalendarEvents, effectiveAudience, viewerAudience, viewerGroupId, adminAudiencePreview, typeFilter]);

  // All holiday ISO dates (always evaluated from events visible to user so holidays cancel green Saturday)
  const holidayDatesSet = useMemo(() => {
    const set = new Set<string>();
    calendarEvents.forEach((ev) => {
      if (ev.type !== 'holiday') return;
      const start = parseIsoDate(ev.startDate);
      const end = parseIsoDate(ev.endDate || ev.startDate);
      const cursor = new Date(start.getTime());
      let guard = 0;
      while (cursor <= end && guard < 120) {
        set.add(toIsoDate(cursor));
        cursor.setDate(cursor.getDate() + 1);
        guard += 1;
      }
    });
    return set;
  }, [calendarEvents]);

  // Sequential numbering for active green Program Saturdays across the semester
  const programSaturdayWeekMap = useMemo(() => {
    const map = new Map<string, number>();
    const start = parseIsoDate(calendarConfig.startDate);
    const end = parseIsoDate(calendarConfig.endDate);
    const cursor = new Date(start.getTime());
    let weekCounter = 0;
    let guard = 0;
    while (cursor <= end && guard < 400) {
      if (cursor.getDay() === 6) {
        const iso = toIsoDate(cursor);
        const isHoliday = holidayDatesSet.has(iso);
        const isDisabled = calendarConfig.disabledProgramSaturdays.includes(iso);
        if (!isHoliday && !isDisabled) {
          weekCounter += 1;
          map.set(iso, weekCounter);
        }
      }
      cursor.setDate(cursor.getDate() + 1);
      guard += 1;
    }
    return map;
  }, [calendarConfig, holidayDatesSet]);

  // Map every ISO date -> visible events occurring on that day
  const eventsByDate = useMemo(() => {
    const map = new Map<string, SemesterCalendarEvent[]>();
    visibleEvents.forEach((ev) => {
      const start = parseIsoDate(ev.startDate);
      const end = parseIsoDate(ev.endDate || ev.startDate);
      const cursor = new Date(start.getTime());
      let guard = 0;
      while (cursor <= end && guard < 120) {
        const iso = toIsoDate(cursor);
        const list = map.get(iso) ?? [];
        list.push(ev);
        map.set(iso, list);
        cursor.setDate(cursor.getDate() + 1);
        guard += 1;
      }
    });
    return map;
  }, [visibleEvents]);

  const months = useMemo(
    () => buildMonthsInRange(calendarConfig.startDate, calendarConfig.endDate),
    [calendarConfig.startDate, calendarConfig.endDate]
  );

  // Summary counters
  const stats = useMemo(() => {
    const programSaturdays = programSaturdayWeekMap.size;
    const holidays = visibleEvents.filter((e) => e.type === 'holiday').length;
    const trips = visibleEvents.filter((e) => e.type === 'trip').length;
    const totalEvents = visibleEvents.length;
    return { programSaturdays, holidays, trips, totalEvents };
  }, [programSaturdayWeekMap, visibleEvents]);

  // Handlers for Admin Add / Edit Modal
  const openCreateModal = (presetDate?: string) => {
    setEditingEventId(null);
    setEvTitle('');
    setEvType('trip');
    setEvStartDate(presetDate || calendarConfig.startDate);
    setEvEndDate('');
    setEvTimeLabel('');
    setEvLocation('');
    setEvNotes('');
    setEvVisibleTo(ALL_AUDIENCES);
    setEvTargetGroupId('all');
    setEvReminderEnabled(false);
    setEvReminderDaysBefore(1);
    setEvReminderNote('');
    setEditorOpen(true);
  };

  const openEditModal = (ev: SemesterCalendarEvent) => {
    setEditingEventId(ev.id);
    setEvTitle(ev.title);
    setEvType(ev.type);
    setEvStartDate(ev.startDate);
    setEvEndDate(ev.endDate || '');
    setEvTimeLabel(ev.timeLabel || '');
    setEvLocation(ev.location || '');
    setEvNotes(ev.notes || '');
    setEvVisibleTo(ev.visibleTo.length > 0 ? ev.visibleTo : ['admin']);
    setEvTargetGroupId(ev.targetGroupId ?? 'all');
    setEvReminderEnabled(Boolean(ev.reminderEnabled));
    setEvReminderDaysBefore(ev.reminderDaysBefore ?? 1);
    setEvReminderNote(ev.reminderNote || '');
    setEditorOpen(true);
  };

  const toggleAudienceChoice = (aud: CalendarAudience) => {
    setEvVisibleTo((prev) => {
      if (prev.includes(aud)) {
        // Keep at least one audience selected
        if (prev.length === 1) return prev;
        return prev.filter((a) => a !== aud);
      }
      return [...prev, aud];
    });
  };

  const handleImportTripPlan = (tripId: string) => {
    const trip = tripPlans.find((t) => t.id === tripId);
    if (!trip) return;
    const grpName = GROUP_MAP[trip.groupId]?.name ?? '';
    setEvType('trip');
    setEvTitle(`رحلة مجموعة ${grpName}: ${trip.destination}`);
    setEvLocation(trip.destination);
    setEvTimeLabel(`الانطلاق: ${trip.departureTime}`);
    setEvTargetGroupId(trip.groupId);
    setEvNotes(
      `الهدف: ${trip.objective}${trip.slogan ? ` · الشعار: ${trip.slogan}` : ''} · القائد: ${trip.tripLeader}`
    );
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim() || !evStartDate) return;
    const payload = {
      title: evTitle.trim(),
      type: evType,
      startDate: evStartDate,
      endDate: evEndDate && evEndDate >= evStartDate ? evEndDate : undefined,
      timeLabel: evTimeLabel.trim() || undefined,
      location: evLocation.trim() || undefined,
      notes: evNotes.trim() || undefined,
      visibleTo: evVisibleTo.length > 0 ? evVisibleTo : (['admin'] as CalendarAudience[]),
      targetGroupId: evTargetGroupId,
      reminderEnabled: evReminderEnabled,
      reminderDaysBefore: evReminderEnabled ? Math.max(0, evReminderDaysBefore) : undefined,
      reminderNote: evReminderEnabled ? evReminderNote.trim() || undefined : undefined,
    };
    if (editingEventId) {
      updateCalendarEvent(editingEventId, payload);
    } else {
      addCalendarEvent(payload);
    }
    setEditorOpen(false);
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cfgStart || !cfgEnd || cfgEnd < cfgStart) return;
    updateCalendarConfig({
      semesterTitle: cfgTitle.trim() || calendarConfig.semesterTitle,
      startDate: cfgStart,
      endDate: cfgEnd,
      programTimeLabel: cfgTime.trim() || calendarConfig.programTimeLabel,
    });
    setShowConfigEditor(false);
  };

  const selectedDayInfo = useMemo(() => {
    if (!selectedDateIso) return null;
    const dateObj = parseIsoDate(selectedDateIso);
    const isSaturday = dateObj.getDay() === 6;
    const inSemesterRange =
      selectedDateIso >= calendarConfig.startDate && selectedDateIso <= calendarConfig.endDate;
    const isHoliday = holidayDatesSet.has(selectedDateIso);
    const isDisabledSaturday = calendarConfig.disabledProgramSaturdays.includes(selectedDateIso);
    const weekNumber = programSaturdayWeekMap.get(selectedDateIso) ?? null;
    const dayEvents = eventsByDate.get(selectedDateIso) ?? [];
    return {
      iso: selectedDateIso,
      formatted: formatArabicDate(selectedDateIso),
      isSaturday,
      inSemesterRange,
      isHoliday,
      isDisabledSaturday,
      weekNumber,
      dayEvents,
    };
  }, [selectedDateIso, calendarConfig, holidayDatesSet, programSaturdayWeekMap, eventsByDate]);

  return (
    <div className="space-y-6">
      {/* Header & Controls Panel */}
      <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b glass-divider">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#4a695c] font-bold">
              <span className="text-emerald-800">الرزنامة الفصلية الكاملة (بالتقويم الهجري)</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{stats.programSaturdays} لقاء سبت أخضر</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">وقت البرنامج: {calendarConfig.programTimeLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{stats.holidays} إجازات</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{stats.trips} رحلات</span>
            </div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#0b261d]">
              {calendarConfig.semesterTitle
                .replace(
                  /\s*\([^)]*(?:يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر)[^)]*\)\s*/g,
                  ' '
                )
                .trim()}
            </h2>
            <p className="text-xs sm:text-sm text-[#4a695c]">
              يوم <strong className="text-emerald-800">السبت باللون الأخضر</strong> يمثل يوم إقامة برنامج غراس الأسبوعي، مع توضيح الإجازات والرحلات والفعاليات. انقر على أي يوم لعرض تفاصيله.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* View Mode Segmented Switch */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-white/60 border border-white/85">
              <button
                type="button"
                onClick={() => setViewMode('monthly_table')}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                  viewMode === 'monthly_table'
                    ? 'bg-[#0b5d44] text-white shadow-xs'
                    : 'text-[#28473b] hover:bg-white/75'
                }`}
              >
                <Table2 size={14} />
                <span>جدول الرزنامة</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('timeline_table')}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                  viewMode === 'timeline_table'
                    ? 'bg-[#0b5d44] text-white shadow-xs'
                    : 'text-[#28473b] hover:bg-white/75'
                }`}
              >
                <CalendarDays size={14} />
                <span>قائمة الأحداث ({stats.totalEvents})</span>
              </button>
            </div>

            {canEdit && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setCfgTitle(calendarConfig.semesterTitle);
                    setCfgStart(calendarConfig.startDate);
                    setCfgEnd(calendarConfig.endDate);
                    setCfgTime(calendarConfig.programTimeLabel);
                    setShowConfigEditor((v) => !v);
                  }}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl glass-control text-xs font-bold text-[#0b261d] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Settings2 size={15} className="text-emerald-800" />
                  <span>إعدادات الفصل</span>
                </button>
                <button
                  type="button"
                  onClick={() => openCreateModal()}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0b5d44] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 hover:bg-[#084c37] shadow-sm whitespace-nowrap cursor-pointer"
                >
                  <CalendarPlus size={16} />
                  <span>إضافة حدث للرزنامة</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Admin Semester Config Collapsible Editor */}
        {canEdit && showConfigEditor && (
          <form
            onSubmit={handleSaveConfig}
            className="rounded-2xl bg-white/70 border border-emerald-700/20 p-4 sm:p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-sm text-[#0b261d]">
                تعديل نطاق وتفاصيل الفصل الدراسي في الرزنامة
              </h3>
              <button
                type="button"
                onClick={() => setShowConfigEditor(false)}
                className="text-[#5b7569] hover:text-[#0b261d] p-1 cursor-pointer"
                aria-label="إغلاق إعدادات الفصل"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-4 space-y-1">
                <label className="block text-xs font-bold text-[#375549]">عنوان الفصل الدراسي</label>
                <input
                  type="text"
                  value={cfgTitle}
                  onChange={(e) => setCfgTitle(e.target.value)}
                  className="w-full glass-input rounded-xl px-3 py-2 text-sm text-[#0b261d]"
                  required
                />
              </div>
              <div className="md:col-span-3 space-y-1">
                <label className="block text-xs font-bold text-[#375549]">تاريخ بداية الفصل</label>
                <input
                  type="date"
                  value={cfgStart}
                  onChange={(e) => setCfgStart(e.target.value)}
                  className="w-full glass-input rounded-xl px-3 py-2 text-sm text-[#0b261d] tabular-nums"
                  required
                />
                {cfgStart && (
                  <p className="text-[11px] font-bold text-emerald-800 tabular-nums">
                    الموافق هجرياً: {formatArabicDate(cfgStart)}
                  </p>
                )}
              </div>
              <div className="md:col-span-3 space-y-1">
                <label className="block text-xs font-bold text-[#375549]">تاريخ نهاية الفصل</label>
                <input
                  type="date"
                  value={cfgEnd}
                  onChange={(e) => setCfgEnd(e.target.value)}
                  className="w-full glass-input rounded-xl px-3 py-2 text-sm text-[#0b261d] tabular-nums"
                  required
                />
                {cfgEnd && (
                  <p className="text-[11px] font-bold text-emerald-800 tabular-nums">
                    الموافق هجرياً: {formatArabicDate(cfgEnd)}
                  </p>
                )}
              </div>
              <div className="md:col-span-2 space-y-1">
                <label className="block text-xs font-bold text-[#375549]">وقت لقاء السبت</label>
                <input
                  type="text"
                  value={cfgTime}
                  onChange={(e) => setCfgTime(e.target.value)}
                  placeholder="١:٣٠ م – ٧:٠٠ م"
                  className="w-full glass-input rounded-xl px-3 py-2 text-sm text-[#0b261d]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowConfigEditor(false)}
                className="min-h-[38px] px-4 py-1.5 rounded-xl glass-control text-xs font-bold text-[#375549] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="min-h-[38px] px-5 py-1.5 rounded-xl bg-[#0b5d44] text-white text-xs font-bold hover:bg-[#084c37] cursor-pointer"
              >
                حفظ إعدادات الفصل
              </button>
            </div>
          </form>
        )}

        {/* Color Key Legend + Category Filters + Admin Audience Preview */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          {/* Interactive Category Filter Bar */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-[#4a695c] inline-flex items-center gap-1 ml-1">
              <ListFilter size={14} />
              <span>تصفية:</span>
            </span>
            {(
              [
                { id: 'all', label: 'الكل' },
                { id: 'program', label: 'البرنامج (السبت)' },
                { id: 'holiday', label: 'الإجازات' },
                { id: 'trip', label: 'الرحلات' },
                { id: 'event', label: 'الفعاليات' },
                { id: 'ceremony', label: 'الحفلات' },
                { id: 'meeting', label: 'الاجتماعات' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setTypeFilter(f.id)}
                className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  typeFilter === f.id
                    ? 'bg-[#0b5d44] text-white shadow-xs'
                    : 'bg-white/65 text-[#28473b] border border-white/85 hover:bg-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Admin Audience Preview Filter */}
          {viewerAudience === 'admin' && (
            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor="cal-audience-preview"
                className="text-xs font-bold text-[#375549] inline-flex items-center gap-1 whitespace-nowrap"
              >
                <Eye size={14} className="text-emerald-700" />
                <span>معاينة الظهور:</span>
              </label>
              <select
                id="cal-audience-preview"
                value={adminAudiencePreview}
                onChange={(e) =>
                  setAdminAudiencePreview(e.target.value as 'all' | CalendarAudience)
                }
                className="glass-input rounded-xl px-3 py-1.5 text-xs font-bold text-[#0b261d] cursor-pointer"
              >
                <option value="all">جميع الأحداث (رؤية الإدارة الكاملة)</option>
                {CALENDAR_AUDIENCE_OPTIONS.map((aud) => (
                  <option key={aud.id} value={aud.id}>
                    ما يظهر لـ: {aud.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Clean Unboxed Color Key Legend (Color + Text Label, never color-only) */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 border-t glass-divider text-xs font-bold text-[#28473b]">
          <span className="inline-flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded bg-emerald-600 inline-block shrink-0" />
            <span>السبت الأخضر — يوم برنامج غراس</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded bg-rose-500 inline-block shrink-0" />
            <span>إجازة رسمية / توقف</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded bg-sky-600 inline-block shrink-0" />
            <span>رحلة</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded bg-amber-500 inline-block shrink-0" />
            <span>فعالية / مسابقة</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded bg-teal-600 inline-block shrink-0" />
            <span>حفل / مناسبة</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded bg-violet-600 inline-block shrink-0" />
            <span>اجتماع / مهمة إدارية</span>
          </span>
        </div>
      </section>

      {/* VIEW 1: Full-Semester Monthly Calendar Tables */}
      {viewMode === 'monthly_table' && (
        <div className="space-y-6">
          {months.length === 0 ? (
            <div className="glass-panel rounded-3xl p-10 text-center text-sm font-bold text-[#4a695c]">
              يرجى تحديد تاريخ بداية ونهاية صحيح للفصل الدراسي من إعدادات الفصل.
            </div>
          ) : (
            months.map((month) => {
              // Count active green program Saturdays in this month
              let monthProgramSaturdays = 0;
              month.weeks.forEach((wk) => {
                wk.forEach((d) => {
                  if (d && programSaturdayWeekMap.has(toIsoDate(d))) {
                    monthProgramSaturdays += 1;
                  }
                });
              });

              return (
                <section
                  key={`${month.year}-${month.monthIndex}`}
                  className="glass-panel rounded-3xl p-4 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b glass-divider">
                    <h3 className="font-display font-extrabold text-lg sm:text-xl text-[#0b261d]">
                      {month.title}
                    </h3>
                    <div className="flex items-center gap-2 text-xs font-bold text-[#4a695c]">
                      <span className="text-emerald-800 tabular-nums">
                        {monthProgramSaturdays} أيام برنامج (السبت)
                      </span>
                      {canEdit && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>انقر على أي يوم للتحرير أو الإضافة</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="overflow-x-auto -mx-2 px-2">
                    <table className="w-full min-w-[760px] border-collapse table-fixed">
                      <thead>
                        <tr>
                          {WEEKDAY_HEADERS.map((wd) => (
                            <th
                              key={wd.idx}
                              className={`py-2.5 px-2 text-center text-xs sm:text-sm font-extrabold border border-[#0b261d]/12 ${
                                wd.isSaturday
                                  ? 'bg-[#0b5d44] text-white'
                                  : 'bg-white/75 text-[#1b3a2e]'
                              }`}
                            >
                              {wd.isSaturday ? `${wd.label} (البرنامج)` : wd.label}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {month.weeks.map((week, wIdx) => (
                          <tr key={wIdx}>
                            {week.map((dateObj, dIdx) => {
                              if (!dateObj) {
                                return (
                                  <td
                                    key={dIdx}
                                    className="h-[108px] bg-white/25 border border-[#0b261d]/8 align-top"
                                  />
                                );
                              }

                              const iso = toIsoDate(dateObj);
                              const inSemester =
                                iso >= calendarConfig.startDate && iso <= calendarConfig.endDate;
                              const isSaturday = dateObj.getDay() === 6;
                              const isHoliday = holidayDatesSet.has(iso);
                              const isDisabledSat =
                                calendarConfig.disabledProgramSaturdays.includes(iso);
                              const programWeekNum = programSaturdayWeekMap.get(iso) ?? null;
                              const dayEvents = eventsByDate.get(iso) ?? [];

                              // Determine cell surface color
                              let cellSurface = 'bg-white/60 hover:bg-white/90';
                              if (!inSemester) {
                                cellSurface = 'bg-white/30 opacity-60 hover:opacity-85';
                              } else if (isHoliday) {
                                cellSurface = 'bg-rose-500/14 hover:bg-rose-500/20';
                              } else if (isSaturday && !isDisabledSat) {
                                // Clear unmistakable Green Saturday = Program Day!
                                cellSurface = 'bg-emerald-500/22 hover:bg-emerald-500/30';
                              } else if (dayEvents.some((e) => e.type === 'trip')) {
                                cellSurface = 'bg-sky-500/14 hover:bg-sky-500/22';
                              } else if (dayEvents.some((e) => e.type === 'ceremony')) {
                                cellSurface = 'bg-teal-500/14 hover:bg-teal-500/22';
                              } else if (dayEvents.some((e) => e.type === 'event')) {
                                cellSurface = 'bg-amber-400/16 hover:bg-amber-400/25';
                              } else if (dayEvents.some((e) => e.type === 'meeting')) {
                                cellSurface = 'bg-violet-500/10 hover:bg-violet-500/18';
                              }

                              return (
                                <td
                                  key={iso}
                                  className={`h-[112px] p-1.5 border align-top transition-colors ${
                                    isSaturday && inSemester && !isHoliday && !isDisabledSat
                                      ? 'border-emerald-700/35'
                                      : 'border-[#0b261d]/10'
                                  } ${cellSurface}`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => setSelectedDateIso(iso)}
                                    className="w-full h-full text-right flex flex-col justify-start gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded-lg p-0.5"
                                  >
                                    {/* Top Row: Day Number + Green Program Week Indicator */}
                                    <div className="flex items-center justify-between gap-1 w-full">
                                      <span
                                        className={`text-xs sm:text-sm font-extrabold tabular-nums ${
                                          isSaturday && inSemester && !isHoliday && !isDisabledSat
                                            ? 'text-emerald-950'
                                            : isHoliday
                                            ? 'text-rose-900'
                                            : 'text-[#0b261d]'
                                        }`}
                                      >
                                        {getHijriParts(dateObj).day}
                                      </span>

                                      {inSemester && programWeekNum !== null && (
                                        <span className="text-[10px] font-extrabold text-emerald-950 bg-emerald-600/25 px-1.5 py-0.5 rounded tabular-nums whitespace-nowrap">
                                          البرنامج · أ{programWeekNum}
                                        </span>
                                      )}

                                      {inSemester && isSaturday && (isHoliday || isDisabledSat) && (
                                        <span className="text-[10px] font-extrabold text-rose-900 bg-rose-500/20 px-1.5 py-0.5 rounded whitespace-nowrap">
                                          لا برنامج
                                        </span>
                                      )}
                                    </div>

                                    {/* Events List Inside Day Cell */}
                                    <div className="space-y-1 w-full overflow-hidden">
                                      {dayEvents.slice(0, 3).map((ev) => {
                                        const meta = EVENT_TYPE_META[ev.type];
                                        const isRestricted =
                                          ev.visibleTo.length < ALL_AUDIENCES.length;
                                        return (
                                          <div
                                            key={ev.id}
                                            className={`px-1.5 py-0.5 rounded text-[10px] sm:text-[11px] font-bold leading-snug truncate ${meta.chipBg}`}
                                            title={`${meta.label}: ${ev.title}`}
                                          >
                                            {viewerAudience === 'admin' && isRestricted ? '🔒 ' : ''}
                                            {ev.title}
                                          </div>
                                        );
                                      })}
                                      {dayEvents.length > 3 && (
                                        <div className="text-[10px] font-extrabold text-[#375549] tabular-nums">
                                          +{dayEvents.length - 3} أحداث أخرى
                                        </div>
                                      )}

                                      {/* Quiet sub-label on clean Green Saturdays with no extra events */}
                                      {inSemester &&
                                        programWeekNum !== null &&
                                        dayEvents.length === 0 && (
                                          <div className="text-[10px] font-bold text-emerald-900/90 leading-snug pt-0.5">
                                            لقاء غراس الأسبوعي
                                          </div>
                                        )}
                                    </div>
                                  </button>
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              );
            })
          )}
        </div>
      )}

      {/* VIEW 2: Full-Semester Tabular Events List */}
      {viewMode === 'timeline_table' && (
        <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b glass-divider">
            <div>
              <h3 className="font-display font-extrabold text-lg text-[#0b261d]">
                جدول أحداث ومحطات الفصل الدراسي
              </h3>
              <p className="text-xs text-[#4a695c]">
                مرتّبة زمنياً من بداية الفصل حتى نهايته
              </p>
            </div>
            <span className="text-xs font-bold text-emerald-800 tabular-nums">
              {visibleEvents.length} حدثاً ظاهراً
            </span>
          </div>

          {visibleEvents.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm font-bold text-[#4a695c]">
                لا توجد أحداث مطابقة لخيار التصفية الحالي.
              </p>
              {canEdit && (
                <button
                  type="button"
                  onClick={() => openCreateModal()}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0b5d44] text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#084c37] cursor-pointer"
                >
                  <CalendarPlus size={15} />
                  <span>إضافة أول حدث</span>
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] text-right border-collapse">
                <thead>
                  <tr className="border-b border-[#0b261d]/12 text-xs font-extrabold text-[#375549]">
                    <th className="py-3 px-3">التاريخ</th>
                    <th className="py-3 px-3">النوع</th>
                    <th className="py-3 px-3">الحدث والتفاصيل</th>
                    <th className="py-3 px-3">الوقت والمكان</th>
                    <th className="py-3 px-3">
                      {viewerAudience === 'admin' ? 'من يظهر له الحدث' : 'النطاق'}
                    </th>
                    {canEdit && <th className="py-3 px-3 text-center">تحرير</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0b261d]/8 text-xs sm:text-sm">
                  {visibleEvents.map((ev) => {
                    const meta = EVENT_TYPE_META[ev.type];
                    const hasRange = Boolean(ev.endDate && ev.endDate !== ev.startDate);
                    return (
                      <tr key={ev.id} className="hover:bg-white/55 transition-colors">
                        <td className="py-3.5 px-3 font-bold text-[#0b261d] tabular-nums whitespace-nowrap">
                          <div>{formatArabicDate(ev.startDate)}</div>
                          {hasRange && ev.endDate && (
                            <div className="text-[11px] text-[#4a695c]">
                              حتى {formatShortArabicDate(ev.endDate)}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${meta.chipBg}`}
                          >
                            {meta.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="font-display font-bold text-[#0b261d]">{ev.title}</div>
                          {ev.notes && (
                            <p className="text-xs text-[#4a695c] mt-0.5 leading-relaxed">
                              {ev.notes}
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-3 text-xs text-[#375549] space-y-0.5">
                          {ev.timeLabel && (
                            <div className="flex items-center gap-1 tabular-nums">
                              <Clock size={12} className="text-emerald-700 shrink-0" />
                              <span>{ev.timeLabel}</span>
                            </div>
                          )}
                          {ev.location && (
                            <div className="flex items-center gap-1">
                              <MapPin size={12} className="text-emerald-700 shrink-0" />
                              <span>{ev.location}</span>
                            </div>
                          )}
                          {!ev.timeLabel && !ev.location && <span className="text-[#6e8a7d]">—</span>}
                        </td>
                        <td className="py-3.5 px-3 text-xs font-bold text-[#28473b]">
                          {viewerAudience === 'admin' ? (
                            <div className="space-y-0.5">
                              <div>{formatAudienceSummary(ev.visibleTo)}</div>
                              {ev.targetGroupId && ev.targetGroupId !== 'all' && (
                                <div className="text-[11px] text-amber-800">
                                  مجموعة {GROUP_MAP[ev.targetGroupId]?.name}
                                </div>
                              )}
                            </div>
                          ) : ev.targetGroupId && ev.targetGroupId !== 'all' ? (
                            <span>مجموعة {GROUP_MAP[ev.targetGroupId]?.name}</span>
                          ) : (
                            <span>جميع المجموعات</span>
                          )}
                        </td>
                        {canEdit && (
                          <td className="py-3.5 px-3">
                            {ev.id.startsWith('rec-meet-') ? (
                              <span className="text-[10px] font-bold text-violet-800 block text-center">
                                ثابت
                              </span>
                            ) : (
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(ev)}
                                  className="w-8 h-8 rounded-lg glass-control flex items-center justify-center text-emerald-800 hover:bg-emerald-50 cursor-pointer"
                                  title="تعديل الحدث"
                                >
                                  <Edit3 size={14} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteCalendarEvent(ev.id)}
                                  className="w-8 h-8 rounded-lg glass-control flex items-center justify-center text-rose-700 hover:bg-rose-50 cursor-pointer"
                                  title="حذف الحدث"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* DAY DETAILS INSPECTOR MODAL */}
      {selectedDayInfo && (
        <div
          className="fixed inset-0 z-50 bg-[#0b261d]/35 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedDateIso(null)}
        >
          <div
            className="glass-modal rounded-3xl max-w-xl w-full max-h-[88vh] overflow-y-auto p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b glass-divider">
              <div>
                <p className="text-xs font-bold text-emerald-800">تفاصيل اليوم في الرزنامة</p>
                <h3 className="font-display font-extrabold text-xl text-[#0b261d] mt-0.5 tabular-nums">
                  {selectedDayInfo.formatted}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDateIso(null)}
                aria-label="إغلاق"
                className="w-9 h-9 rounded-xl glass-control flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Saturday Program Status Banner */}
            {selectedDayInfo.isSaturday && selectedDayInfo.inSemesterRange && (
              <div
                className={`rounded-2xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  selectedDayInfo.isHoliday || selectedDayInfo.isDisabledSaturday
                    ? 'bg-rose-500/12 border-rose-400/40 text-rose-950'
                    : 'bg-emerald-600/16 border-emerald-600/40 text-emerald-950'
                }`}
              >
                <div className="space-y-0.5">
                  <div className="font-display font-extrabold text-sm">
                    {selectedDayInfo.isHoliday
                      ? 'إجازة رسمية — لا يوجد برنامج غراس هذا السبت'
                      : selectedDayInfo.isDisabledSaturday
                      ? 'يوم سبت مستثنى — لا يوجد برنامج'
                      : `يوم برنامج غراس الأسبوعي · الأسبوع ${selectedDayInfo.weekNumber}`}
                  </div>
                  {!selectedDayInfo.isHoliday && !selectedDayInfo.isDisabledSaturday && (
                    <div className="text-xs font-bold opacity-85 tabular-nums">
                      موعد اللقاء: {calendarConfig.programTimeLabel}
                    </div>
                  )}
                </div>

                {canEdit && !selectedDayInfo.isHoliday && (
                  <button
                    type="button"
                    onClick={() => toggleCalendarProgramSaturday(selectedDayInfo.iso)}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white/85 border border-[#0b261d]/15 text-xs font-bold text-[#0b261d] hover:bg-white whitespace-nowrap cursor-pointer"
                  >
                    {selectedDayInfo.isDisabledSaturday
                      ? 'تفعيل كـ يوم برنامج (أخضر)'
                      : 'تعطيل البرنامج هذا السبت'}
                  </button>
                )}
              </div>
            )}

            {/* Events on this day */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-bold text-sm text-[#0b261d]">
                  الأحداث والمناسبات المسجلة ({selectedDayInfo.dayEvents.length})
                </h4>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => {
                      const iso = selectedDayInfo.iso;
                      setSelectedDateIso(null);
                      openCreateModal(iso);
                    }}
                    className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#0b5d44] text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#084c37] cursor-pointer"
                  >
                    <CalendarPlus size={14} />
                    <span>إضافة حدث في هذا اليوم</span>
                  </button>
                )}
              </div>

              {selectedDayInfo.dayEvents.length === 0 ? (
                <p className="text-xs text-[#5b7569] bg-white/55 rounded-2xl p-4 text-center">
                  لا توجد أحداث إضافية مسجلة في هذا اليوم.
                </p>
              ) : (
                <div className="space-y-3">
                  {selectedDayInfo.dayEvents.map((ev) => {
                    const meta = EVENT_TYPE_META[ev.type];
                    return (
                      <div
                        key={ev.id}
                        className={`rounded-2xl border p-4 space-y-2 ${meta.cellBg}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-extrabold ${meta.chipBg}`}
                            >
                              {meta.label}
                            </span>
                            <h5 className={`font-display font-extrabold text-base ${meta.textTone}`}>
                              {ev.title}
                            </h5>
                          </div>
                          {canEdit && !ev.id.startsWith('rec-meet-') && (
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedDateIso(null);
                                  openEditModal(ev);
                                }}
                                className="w-8 h-8 rounded-lg bg-white/85 flex items-center justify-center text-emerald-800 hover:bg-white cursor-pointer"
                                title="تعديل"
                              >
                                <Edit3 size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteCalendarEvent(ev.id)}
                                className="w-8 h-8 rounded-lg bg-white/85 flex items-center justify-center text-rose-700 hover:bg-white cursor-pointer"
                                title="حذف"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold text-[#28473b]">
                          {ev.endDate && ev.endDate !== ev.startDate && (
                            <span className="tabular-nums">
                              الفترة: {formatShortArabicDate(ev.startDate)} –{' '}
                              {formatShortArabicDate(ev.endDate)}
                            </span>
                          )}
                          {ev.timeLabel && (
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Clock size={12} />
                              {ev.timeLabel}
                            </span>
                          )}
                          {ev.location && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin size={12} />
                              {ev.location}
                            </span>
                          )}
                          {ev.targetGroupId && ev.targetGroupId !== 'all' && (
                            <span>مخصص لمجموعة {GROUP_MAP[ev.targetGroupId]?.name}</span>
                          )}
                        </div>

                        {ev.notes && (
                          <p className="text-xs text-[#1b3a2e] leading-relaxed">{ev.notes}</p>
                        )}

                        {viewerAudience === 'admin' && (
                          <div className="pt-2 border-t border-[#0b261d]/10 flex items-center gap-1.5 text-[11px] font-bold text-[#375549]">
                            <Eye size={12} className="text-emerald-800 shrink-0" />
                            <span>يظهر لـ: {formatAudienceSummary(ev.visibleTo)}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ADMIN ADD / EDIT EVENT MODAL */}
      {canEdit && editorOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0b261d]/35 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEditorOpen(false)}
        >
          <div
            className="glass-modal rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b glass-divider">
              <div>
                <p className="text-xs font-bold text-emerald-800">تحرير الرزنامة الفصلية</p>
                <h3 className="font-display font-extrabold text-xl text-[#0b261d] mt-0.5">
                  {editingEventId ? 'تعديل حدث في الرزنامة' : 'إضافة حدث جديد للرزنامة'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="إغلاق"
                className="w-9 h-9 rounded-xl glass-control flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Optional Quick Import from Group Trip Plans */}
            {!editingEventId && tripPlans.length > 0 && (
              <div className="rounded-2xl bg-sky-500/10 border border-sky-500/30 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-sky-950">
                  <Compass size={16} className="text-sky-700 shrink-0" />
                  <span>تعبئة سريعة من خطط الرحلات المرفوعة:</span>
                </div>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) handleImportTripPlan(e.target.value);
                  }}
                  className="glass-input rounded-xl px-3 py-1.5 text-xs font-bold text-[#0b261d] cursor-pointer"
                >
                  <option value="">— اختر رحلة لاستيراد بياناتها —</option>
                  {tripPlans.map((tp) => (
                    <option key={tp.id} value={tp.id}>
                      مجموعة {GROUP_MAP[tp.groupId]?.name}: {tp.destination}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <form onSubmit={handleSaveEvent} className="space-y-4">
              {/* Event Type Selector */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#375549]">نوع الحدث</label>
                <div className="flex flex-wrap gap-1.5">
                  {(Object.keys(EVENT_TYPE_META) as CalendarEventType[]).map((t) => {
                    const m = EVENT_TYPE_META[t];
                    const active = evType === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setEvType(t)}
                        className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                          active
                            ? `${m.chipBg} shadow-xs`
                            : 'bg-white/70 text-[#28473b] border border-white/90 hover:bg-white'
                        }`}
                      >
                        <span
                          className={`w-2.5 h-2.5 rounded-sm ${
                            active ? 'bg-white/90' : m.legendSwatch
                          }`}
                        />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>
                {evType === 'holiday' && (
                  <p className="text-[11px] font-bold text-rose-800">
                    ملاحظة: اختيار نوع «إجازة رسمية» يحوّل أي يوم سبت ضمن الفترة تلقائياً إلى يوم إجازة (بدون برنامج).
                  </p>
                )}
              </div>

              {/* Event Title */}
              <div className="space-y-1">
                <label htmlFor="ev-title" className="block text-xs font-bold text-[#375549]">
                  عنوان الحدث *
                </label>
                <input
                  id="ev-title"
                  type="text"
                  value={evTitle}
                  onChange={(e) => setEvTitle(e.target.value)}
                  placeholder="مثال: رحلة المبيت الربيعية، إجازة منتصف الفصل، اجتماع المشرفين..."
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#0b261d]"
                  required
                />
              </div>

              {/* Start & End Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="ev-start" className="block text-xs font-bold text-[#375549]">
                    تاريخ البداية *
                  </label>
                  <input
                    id="ev-start"
                    type="date"
                    value={evStartDate}
                    onChange={(e) => setEvStartDate(e.target.value)}
                    className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d] tabular-nums"
                    required
                  />
                  {evStartDate && (
                    <p className="text-[11px] font-bold text-emerald-800 tabular-nums">
                      الموافق هجرياً: {formatArabicDate(evStartDate)}
                    </p>
                  )}
                </div>
                <div className="space-y-1">
                  <label htmlFor="ev-end" className="block text-xs font-bold text-[#375549]">
                    تاريخ النهاية (اختياري للرحلات والإجازات متعددة الأيام)
                  </label>
                  <input
                    id="ev-end"
                    type="date"
                    min={evStartDate}
                    value={evEndDate}
                    onChange={(e) => setEvEndDate(e.target.value)}
                    className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d] tabular-nums"
                  />
                  {evEndDate && (
                    <p className="text-[11px] font-bold text-emerald-800 tabular-nums">
                      الموافق هجرياً: {formatArabicDate(evEndDate)}
                    </p>
                  )}
                </div>
              </div>

              {/* Time, Location, Target Group */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label htmlFor="ev-time" className="block text-xs font-bold text-[#375549]">
                    الوقت (اختياري)
                  </label>
                  <input
                    id="ev-time"
                    type="text"
                    value={evTimeLabel}
                    onChange={(e) => setEvTimeLabel(e.target.value)}
                    placeholder="مثال: ٤:٠٠ م – ٧:٠٠ م"
                    className="w-full glass-input rounded-xl px-3 py-2 text-xs sm:text-sm text-[#0b261d]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="ev-loc" className="block text-xs font-bold text-[#375549]">
                    المكان (اختياري)
                  </label>
                  <input
                    id="ev-loc"
                    type="text"
                    value={evLocation}
                    onChange={(e) => setEvLocation(e.target.value)}
                    placeholder="مثال: مقر غراس / العمارية"
                    className="w-full glass-input rounded-xl px-3 py-2 text-xs sm:text-sm text-[#0b261d]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="ev-grp" className="block text-xs font-bold text-[#375549]">
                    المجموعة المستهدفة
                  </label>
                  <select
                    id="ev-grp"
                    value={evTargetGroupId}
                    onChange={(e) => setEvTargetGroupId(e.target.value as GroupId | 'all')}
                    className="w-full glass-input rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-[#0b261d]"
                  >
                    <option value="all">جميع المجموعات الثمان</option>
                    {GROUPS.map((g) => (
                      <option key={g.id} value={g.id}>
                        مجموعة {g.name} فقط
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Audience Visibility Picker (من يظهر له هذا الحدث؟) */}
              <div className="rounded-2xl bg-white/70 border border-emerald-700/20 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#0b261d]">
                    <Users size={15} className="text-emerald-700" />
                    <span>من يظهر له هذا الحدث؟</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEvVisibleTo(ALL_AUDIENCES)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-700/12 text-emerald-900 text-[11px] font-bold hover:bg-emerald-700/20 cursor-pointer"
                    >
                      الجميع
                    </button>
                    <button
                      type="button"
                      onClick={() => setEvVisibleTo(['admin', 'supervisors', 'committees'])}
                      className="px-2.5 py-1 rounded-lg bg-violet-700/12 text-violet-900 text-[11px] font-bold hover:bg-violet-700/20 cursor-pointer"
                    >
                      فريق العمل فقط
                    </button>
                    <button
                      type="button"
                      onClick={() => setEvVisibleTo(['admin', 'supervisors', 'parents'])}
                      className="px-2.5 py-1 rounded-lg bg-amber-600/14 text-amber-950 text-[11px] font-bold hover:bg-amber-600/22 cursor-pointer"
                    >
                      الإدارة والمشرفون وأولياء الأمور
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {CALENDAR_AUDIENCE_OPTIONS.map((aud) => {
                    const checked = evVisibleTo.includes(aud.id);
                    return (
                      <button
                        key={aud.id}
                        type="button"
                        onClick={() => toggleAudienceChoice(aud.id)}
                        className={`min-h-[40px] px-2.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                          checked
                            ? 'bg-[#0b5d44] text-white border-[#0b5d44] shadow-xs'
                            : 'bg-white text-[#375549] border-[#0b261d]/15 hover:bg-emerald-50/60'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                            checked ? 'bg-white/20 text-white' : 'border border-[#375549]/35'
                          }`}
                        >
                          {checked && <Check size={12} />}
                        </span>
                        <span className="whitespace-nowrap">{aud.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label htmlFor="ev-notes" className="block text-xs font-bold text-[#375549]">
                  تفاصيل وملاحظات إضافية (اختياري)
                </label>
                <textarea
                  id="ev-notes"
                  rows={2}
                  value={evNotes}
                  onChange={(e) => setEvNotes(e.target.value)}
                  placeholder="تفاصيل توضيحية تظهر عند الضغط على اليوم أو الحدث..."
                  className="w-full glass-input rounded-xl px-3.5 py-2 text-sm text-[#0b261d]"
                />
              </div>

              {/* Reminder Controls */}
              <div className="rounded-2xl bg-amber-50/80 border border-amber-400/35 p-3.5 space-y-2.5">
                <label className="flex items-center gap-2 text-xs font-extrabold text-amber-950 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={evReminderEnabled}
                    onChange={(e) => setEvReminderEnabled(e.target.checked)}
                    className="w-4 h-4 accent-[#0b5d44]"
                  />
                  <span>تفعيل تذكير تلقائي للحدث عبر إشعارات الجوال (PWA)</span>
                </label>
                {evReminderEnabled && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                    <div>
                      <label className="block text-[11px] font-bold text-amber-900 mb-0.5">
                        التذكير قبل (أيام)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={14}
                        value={evReminderDaysBefore}
                        onChange={(e) => setEvReminderDaysBefore(Number(e.target.value))}
                        className="w-full rounded-xl bg-white border border-amber-300 px-3 py-1.5 text-xs font-bold tabular-nums"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-amber-900 mb-0.5">
                        نص التذكير (اختياري)
                      </label>
                      <input
                        type="text"
                        value={evReminderNote}
                        onChange={(e) => setEvReminderNote(e.target.value)}
                        placeholder="مثال: تجهيز أدوات اللقاء وإرسال إشعار لأولياء الأمور"
                        className="w-full rounded-xl bg-white border border-amber-300 px-3 py-1.5 text-xs font-bold"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t glass-divider">
                {editingEventId ? (
                  <button
                    type="button"
                    onClick={() => {
                      deleteCalendarEvent(editingEventId);
                      setEditorOpen(false);
                    }}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-rose-600/12 text-rose-800 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 hover:bg-rose-600/20 cursor-pointer"
                  >
                    <Trash2 size={15} />
                    <span>حذف الحدث</span>
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditorOpen(false)}
                    className="min-h-[42px] px-4 py-2 rounded-xl glass-control text-xs sm:text-sm font-bold text-[#375549] cursor-pointer"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="min-h-[42px] px-6 py-2 rounded-xl bg-[#0b5d44] text-white text-xs sm:text-sm font-extrabold hover:bg-[#084c37] shadow-sm cursor-pointer"
                  >
                    {editingEventId ? 'حفظ التعديلات' : 'إضافة للرزنامة'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
