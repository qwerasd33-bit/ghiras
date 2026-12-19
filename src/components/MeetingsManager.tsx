import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CalendarClock,
  Check,
  Clock,
  Edit3,
  Eye,
  FileText,
  Lock,
  MapPin,
  Plus,
  Printer,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { COMMITTEE_MEMBERS, GROUP_MAP, GROUPS } from '../data/seedData';
import {
  MeetingMinutes,
  MeetingOwnerId,
  MeetingRecommendationItem,
} from '../types/ghiras';

interface MeetingsManagerProps {
  /** Required when used by a group supervisor or the events committee. */
  ownerId?: MeetingOwnerId;
  /** When true, Admin can view ALL groups' and committee's recurring meetings & minutes. */
  adminOverview?: boolean;
}

const WEEKDAYS_AR = [
  { value: 0, label: 'الأحد' },
  { value: 1, label: 'الاثنين' },
  { value: 2, label: 'الثلاثاء' },
  { value: 3, label: 'الأربعاء' },
  { value: 4, label: 'الخميس' },
  { value: 5, label: 'الجمعة' },
  { value: 6, label: 'السبت' },
];

function getTodayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatHijriDate(iso: string): string {
  const [y, m, d] = (iso || getTodayIso()).split('-').map(Number);
  const dt = new Date(y || 2027, (m || 1) - 1, d || 1);
  try {
    return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    }).format(dt);
  } catch {
    return new Intl.DateTimeFormat('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(dt);
  }
}

function formatHijriLong(iso: string): string {
  const [y, m, d] = (iso || getTodayIso()).split('-').map(Number);
  const dt = new Date(y || 2027, (m || 1) - 1, d || 1);
  try {
    return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(dt);
  } catch {
    return formatHijriDate(iso);
  }
}

function getOwnerLabel(ownerId: MeetingOwnerId): string {
  if (ownerId === 'committee') return 'لجنة البرامج والفعاليات';
  return `مجموعة ${GROUP_MAP[ownerId]?.name ?? ownerId}`;
}

function getOwnerMembers(ownerId: MeetingOwnerId): string[] {
  if (ownerId === 'committee') return COMMITTEE_MEMBERS.map((m) => m.name);
  return (GROUP_MAP[ownerId]?.supervisors ?? []).map((s) => s.name);
}

export const MeetingsManager: React.FC<MeetingsManagerProps> = ({
  ownerId,
  adminOverview = false,
}) => {
  const {
    meetingMinutes,
    recurringMeetings,
    saveMeetingMinutes,
    deleteMeetingMinutes,
    saveRecurringMeeting,
    removeRecurringMeeting,
  } = useGhiras();

  // Admin can filter across all owners; Group/Committee is strictly locked to its own ownerId
  const [adminOwnerFilter, setAdminOwnerFilter] = useState<'all' | MeetingOwnerId>('all');
  const activeOwnerId: MeetingOwnerId | null = adminOverview
    ? adminOwnerFilter === 'all'
      ? null
      : adminOwnerFilter
    : ownerId ?? null;

  // Fixed Recurring Meeting Editor State (for non-admin single-owner mode, or when admin picks an owner)
  const effectiveRuleOwner: MeetingOwnerId = activeOwnerId ?? 'committee';
  const existingRule = recurringMeetings[effectiveRuleOwner];
  const [showRuleEditor, setShowRuleEditor] = useState(false);
  const [ruleEnabled, setRuleEnabled] = useState<boolean>(existingRule?.enabled ?? true);
  const [ruleTitle, setRuleTitle] = useState<string>(
    existingRule?.title || `اجتماع ${getOwnerLabel(effectiveRuleOwner)} الدوري`
  );
  const [ruleDay, setRuleDay] = useState<number>(existingRule?.dayOfWeek ?? 2); // الثلاثاء default
  const [ruleTime, setRuleTime] = useState<string>(existingRule?.timeLabel || '٨:٣٠ م');
  const [ruleLocation, setRuleLocation] = useState<string>(existingRule?.location || '');
  const [ruleNotes, setRuleNotes] = useState<string>(existingRule?.notes || '');

  const openRuleEditor = (targetOwner: MeetingOwnerId) => {
    const r = recurringMeetings[targetOwner];
    setRuleEnabled(r?.enabled ?? true);
    setRuleTitle(r?.title || `اجتماع ${getOwnerLabel(targetOwner)} الدوري`);
    setRuleDay(r?.dayOfWeek ?? 2);
    setRuleTime(r?.timeLabel || '٨:٣٠ م');
    setRuleLocation(r?.location || '');
    setRuleNotes(r?.notes || '');
    setShowRuleEditor(true);
  };

  // Minutes Editor State
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingMinutesId, setEditingMinutesId] = useState<string | null>(null);
  const [editorOwnerId, setEditorOwnerId] = useState<MeetingOwnerId>(
    ownerId ?? 'committee'
  );
  const [mNumber, setMNumber] = useState<number>(1);
  const [mDate, setMDate] = useState<string>(getTodayIso());
  const [mLocation, setMLocation] = useState<string>('');
  const [mPreviousDemands, setMPreviousDemands] = useState<string>('');
  const [mAbsentees, setMAbsentees] = useState<string[]>([]);
  const [customAbsenteeInput, setCustomAbsenteeInput] = useState<string>('');
  const [mAgenda, setMAgenda] = useState<string[]>(['']);
  const [mRecommendations, setMRecommendations] = useState<MeetingRecommendationItem[]>([
    { id: `rec-${Date.now()}-1`, result: '', assignee: '', notes: '' },
  ]);

  // Official Preview Modal State
  const [previewMinutes, setPreviewMinutes] = useState<MeetingMinutes | null>(null);

  const visibleMinutes = useMemo(() => {
    const filtered = activeOwnerId
      ? meetingMinutes.filter((m) => m.ownerId === activeOwnerId)
      : meetingMinutes;
    return [...filtered].sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.meetingNumber - a.meetingNumber;
    });
  }, [meetingMinutes, activeOwnerId]);

  const ownerRuleList = useMemo(() => {
    if (activeOwnerId) {
      const rule = recurringMeetings[activeOwnerId];
      return rule ? [rule] : [];
    }
    return Object.values(recurringMeetings).filter(Boolean);
  }, [recurringMeetings, activeOwnerId]);

  const openNewMinutes = (targetOwner: MeetingOwnerId) => {
    const existingForOwner = meetingMinutes.filter((m) => m.ownerId === targetOwner);
    const nextNum =
      existingForOwner.reduce((max, m) => Math.max(max, m.meetingNumber), 0) + 1;
    const savedRule = recurringMeetings[targetOwner];
    setEditingMinutesId(null);
    setEditorOwnerId(targetOwner);
    setMNumber(nextNum);
    setMDate(getTodayIso());
    setMLocation(savedRule?.location || '');
    setMPreviousDemands('');
    setMAbsentees([]);
    setCustomAbsenteeInput('');
    setMAgenda(['', '']);
    setMRecommendations([
      { id: `rec-${Date.now()}-1`, result: '', assignee: '', notes: '' },
    ]);
    setEditorOpen(true);
  };

  const openEditMinutes = (m: MeetingMinutes) => {
    setEditingMinutesId(m.id);
    setEditorOwnerId(m.ownerId);
    setMNumber(m.meetingNumber);
    setMDate(m.date);
    setMLocation(m.location);
    setMPreviousDemands(m.previousDemands);
    setMAbsentees([...m.absentees]);
    setCustomAbsenteeInput('');
    setMAgenda(m.agendaItems.length > 0 ? [...m.agendaItems] : ['']);
    setMRecommendations(
      m.recommendations.length > 0
        ? m.recommendations.map((r) => ({ ...r }))
        : [{ id: `rec-${Date.now()}-1`, result: '', assignee: '', notes: '' }]
    );
    setEditorOpen(true);
  };

  const toggleAbsentee = (name: string) => {
    setMAbsentees((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const addCustomAbsentee = () => {
    const clean = customAbsenteeInput.trim();
    if (!clean) return;
    setMAbsentees((prev) => (prev.includes(clean) ? prev : [...prev, clean]));
    setCustomAbsenteeInput('');
  };

  const updateAgendaItem = (idx: number, value: string) => {
    setMAgenda((prev) => prev.map((item, i) => (i === idx ? value : item)));
  };

  const addAgendaRow = () => setMAgenda((prev) => [...prev, '']);

  const removeAgendaRow = (idx: number) => {
    setMAgenda((prev) => (prev.length <= 1 ? [''] : prev.filter((_, i) => i !== idx)));
  };

  const updateRecommendation = (
    id: string,
    field: keyof Omit<MeetingRecommendationItem, 'id'>,
    value: string
  ) => {
    setMRecommendations((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const addRecommendationRow = () => {
    setMRecommendations((prev) => [
      ...prev,
      {
        id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        result: '',
        assignee: '',
        notes: '',
      },
    ]);
  };

  const removeRecommendationRow = (id: string) => {
    setMRecommendations((prev) =>
      prev.length <= 1 ? prev : prev.filter((r) => r.id !== id)
    );
  };

  const handleSaveRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleTitle.trim()) return;
    saveRecurringMeeting({
      ownerId: effectiveRuleOwner,
      enabled: ruleEnabled,
      title: ruleTitle.trim(),
      dayOfWeek: ruleDay,
      timeLabel: ruleTime.trim() || 'مساءً',
      location: ruleLocation.trim(),
      notes: ruleNotes.trim() || undefined,
    });
    setShowRuleEditor(false);
  };

  const handleSaveMinutes = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedAgenda = mAgenda.map((a) => a.trim()).filter(Boolean);
    const cleanedRecs = mRecommendations
      .map((r) => ({
        ...r,
        result: r.result.trim(),
        assignee: r.assignee.trim(),
        notes: r.notes.trim(),
      }))
      .filter((r) => r.result || r.assignee || r.notes);

    const savedId = saveMeetingMinutes({
      id: editingMinutesId ?? undefined,
      ownerId: editorOwnerId,
      meetingNumber: Math.max(1, Number(mNumber) || 1),
      date: mDate || getTodayIso(),
      location: mLocation.trim(),
      previousDemands: mPreviousDemands.trim(),
      absentees: mAbsentees,
      agendaItems: cleanedAgenda,
      recommendations: cleanedRecs,
    });

    setEditorOpen(false);
    setEditingMinutesId(null);
    // Automatically open preview if brand new so user sees the formatted minutes
    if (!editingMinutesId && savedId) {
      setPreviewMinutes({
        id: savedId,
        ownerId: editorOwnerId,
        meetingNumber: Math.max(1, Number(mNumber) || 1),
        date: mDate || getTodayIso(),
        location: mLocation.trim(),
        previousDemands: mPreviousDemands.trim(),
        absentees: mAbsentees,
        agendaItems: cleanedAgenda,
        recommendations: cleanedRecs,
        createdBy: '',
        updatedAt: 'الآن',
      });
    }
  };

  const editorMembers = getOwnerMembers(editorOwnerId);
  const assigneeSuggestions = [
    'الجميع',
    'مدير المشروع',
    'الإدارة',
    'اللجان المساندة',
    ...editorMembers,
  ];

  // Pair agenda items into 2 columns like the official PDF (left half + right half)
  const renderAgendaPairs = (items: string[]) => {
    const mid = Math.ceil(items.length / 2);
    const rows: { rightIdx: number; right: string; leftIdx?: number; left?: string }[] = [];
    for (let i = 0; i < mid; i++) {
      rows.push({
        rightIdx: i + 1,
        right: items[i],
        leftIdx: items[i + mid] !== undefined ? i + mid + 1 : undefined,
        left: items[i + mid],
      });
    }
    return rows;
  };

  return (
    <div className="space-y-6">
      {/* Header & Admin Filter Bar */}
      <div className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display font-bold text-xl sm:text-2xl text-[#0b261d] flex items-center gap-2">
            <FileText size={22} className="text-amber-700" />
            <span>
              {adminOverview
                ? 'اجتماعات المجموعات ولجنة البرامج'
                : `اجتماعات ${ownerId ? getOwnerLabel(ownerId) : ''}`}
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-[#466357]">
            {adminOverview
              ? 'استعرض المواعيد الثابتة ومحاضر الاجتماعات لجميع المجموعات ولجنة البرامج (سرّية ومخفية عن الطلاب وأولياء الأمور وبقية المجموعات).'
              : 'أضف محضر كل اجتماع وحدد موعد الاجتماع الثابت ليظهر تلقائياً في الروزنامة لمجموعتك/لجنتك والإدارة فقط.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {adminOverview && (
            <select
              value={adminOwnerFilter}
              onChange={(e) => {
                setAdminOwnerFilter(e.target.value as 'all' | MeetingOwnerId);
                setShowRuleEditor(false);
              }}
              className="glass-input rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold text-[#0b261d] cursor-pointer"
            >
              <option value="all">الكل (المجموعات + اللجنة)</option>
              <option value="committee">لجنة البرامج والفعاليات</option>
              {GROUPS.map((g) => (
                <option key={g.id} value={g.id}>
                  مجموعة {g.name}
                </option>
              ))}
            </select>
          )}

          {!adminOverview && ownerId && (
            <button
              type="button"
              onClick={() => openNewMinutes(ownerId)}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0b5d44] hover:bg-[#084c37] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
            >
              <Plus size={16} />
              <span>محضر اجتماع جديد</span>
            </button>
          )}
        </div>
      </div>

      {/* Fixed Recurring Calendar Meeting Card */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4 border border-violet-500/25">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b glass-divider">
          <div className="space-y-1">
            <h3 className="font-display font-bold text-lg text-[#0b261d] flex items-center gap-2">
              <CalendarClock size={20} className="text-violet-700" />
              <span>الاجتماع الثابت في الروزنامة</span>
            </h3>
            <p className="text-xs text-[#4a695c] flex items-center gap-1.5 font-medium">
              <Lock size={13} className="text-violet-700 shrink-0" />
              <span>
                مرئي في الروزنامة فقط لـ{' '}
                <strong className="text-[#0b261d]">
                  {activeOwnerId ? getOwnerLabel(activeOwnerId) : 'كل مجموعة/لجنة على حدة'}
                </strong>{' '}
                و<strong className="text-[#0b261d]">الإدارة</strong> فقط
              </span>
            </p>
          </div>

          {!adminOverview && ownerId && (
            <button
              type="button"
              onClick={() => openRuleEditor(ownerId)}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
            >
              <Edit3 size={14} />
              <span>{recurringMeetings[ownerId] ? 'تعديل الموعد الثابت' : 'تحديد اجتماع ثابت'}</span>
            </button>
          )}
        </div>

        {/* Rule Editor Form */}
        {showRuleEditor && !adminOverview && ownerId && (
          <form
            onSubmit={handleSaveRule}
            className="rounded-2xl bg-violet-50/75 border border-violet-400/35 p-4 sm:p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-violet-950">
                إعداد الاجتماع الثابت الأسبوعي — {getOwnerLabel(ownerId)}
              </span>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-violet-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={ruleEnabled}
                  onChange={(e) => setRuleEnabled(e.target.checked)}
                  className="w-4 h-4 accent-violet-700 cursor-pointer"
                />
                <span>مفعّل في الروزنامة</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-bold text-[#1b3a2e] block">مسمى الاجتماع</label>
                <input
                  type="text"
                  required
                  value={ruleTitle}
                  onChange={(e) => setRuleTitle(e.target.value)}
                  placeholder="مثال: الاجتماع الأسبوعي لمشرفي المجموعة"
                  className="w-full glass-input rounded-xl px-3.5 py-2 text-sm font-bold text-[#0b261d]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#1b3a2e] block">اليوم الثابت</label>
                <select
                  value={ruleDay}
                  onChange={(e) => setRuleDay(Number(e.target.value))}
                  className="w-full glass-input rounded-xl px-3.5 py-2 text-sm font-bold text-[#0b261d] cursor-pointer"
                >
                  {WEEKDAYS_AR.map((d) => (
                    <option key={d.value} value={d.value}>
                      كل يوم {d.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#1b3a2e] block">الوقت</label>
                <input
                  type="text"
                  value={ruleTime}
                  onChange={(e) => setRuleTime(e.target.value)}
                  placeholder="مثال: ٨:٣٠ م"
                  className="w-full glass-input rounded-xl px-3.5 py-2 text-sm font-bold text-[#0b261d]"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-bold text-[#1b3a2e] block">الموقع</label>
                <input
                  type="text"
                  value={ruleLocation}
                  onChange={(e) => setRuleLocation(e.target.value)}
                  placeholder="مثال: المقر الرئيسي / عن بُعد"
                  className="w-full glass-input rounded-xl px-3.5 py-2 text-sm font-bold text-[#0b261d]"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-bold text-[#1b3a2e] block">ملاحظات (اختياري)</label>
                <input
                  type="text"
                  value={ruleNotes}
                  onChange={(e) => setRuleNotes(e.target.value)}
                  placeholder="أي تفاصيل ثابتة للاجتماع"
                  className="w-full glass-input rounded-xl px-3.5 py-2 text-sm text-[#0b261d]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              {recurringMeetings[ownerId] ? (
                <button
                  type="button"
                  onClick={() => {
                    removeRecurringMeeting(ownerId);
                    setShowRuleEditor(false);
                  }}
                  className="text-xs font-bold text-rose-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 size={13} />
                  <span>حذف الموعد الثابت</span>
                </button>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowRuleEditor(false)}
                  className="min-h-[38px] px-4 rounded-xl text-xs font-bold text-[#375549] hover:bg-white cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="min-h-[38px] px-5 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Check size={15} />
                  <span>حفظ الاجتماع الثابت</span>
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Active Recurring Rules Display */}
        {ownerRuleList.length === 0 ? (
          <div className="rounded-2xl bg-white/55 border border-white/80 p-5 text-center text-xs sm:text-sm text-[#4a695c]">
            {adminOverview
              ? 'لم تقم أي مجموعة أو لجنة بتحديد موعد اجتماع ثابت في الروزنامة بعد.'
              : 'لم يتم تحديد موعد اجتماع ثابت في الروزنامة بعد — اضغط «تحديد اجتماع ثابت» لإضافته.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {ownerRuleList.map((rule) => {
              const dayLabel =
                WEEKDAYS_AR.find((w) => w.value === rule.dayOfWeek)?.label ?? '';
              return (
                <div
                  key={rule.ownerId}
                  className={`rounded-2xl p-4 border flex flex-col gap-2 ${
                    rule.enabled
                      ? 'bg-violet-50/75 border-violet-400/35'
                      : 'bg-white/50 border-[#0b261d]/10 opacity-75'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-extrabold text-violet-800">
                        {getOwnerLabel(rule.ownerId)}
                      </span>
                      <h4 className="font-display font-bold text-base text-[#0b261d]">
                        {rule.title}
                      </h4>
                    </div>
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md border shrink-0 ${
                        rule.enabled
                          ? 'bg-violet-700 text-white border-violet-700'
                          : 'bg-slate-200 text-slate-700 border-slate-300'
                      }`}
                    >
                      {rule.enabled ? `كل ${dayLabel}` : 'موقوف'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#375549] font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <Clock size={13} className="text-violet-700" />
                      {rule.timeLabel}
                    </span>
                    {rule.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={13} className="text-violet-700" />
                        {rule.location}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-violet-900">
                      <Lock size={12} />
                      خاص بالإدارة و{getOwnerLabel(rule.ownerId)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Minutes Editor Form */}
      {editorOpen && (
        <form
          onSubmit={handleSaveMinutes}
          className="glass-panel rounded-3xl p-5 sm:p-7 space-y-6 border border-amber-500/35"
        >
          <div className="flex items-center justify-between pb-4 border-b glass-divider">
            <div>
              <h3 className="font-display font-extrabold text-xl text-amber-900">
                {editingMinutesId ? 'تعديل محضر الاجتماع' : 'إضافة محضر اجتماع جديد'}
              </h3>
              <p className="text-xs text-[#4a695c] mt-0.5">
                {getOwnerLabel(editorOwnerId)} · يظهر المحضر للمجموعة/اللجنة والإدارة فقط
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="w-9 h-9 rounded-xl bg-white/80 hover:bg-white text-[#28473b] flex items-center justify-center cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* Meta Bar: Location, Date (Hijri preview), Meeting Number */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-extrabold text-[#1b3a2e] block">الموقع</label>
              <input
                type="text"
                required
                value={mLocation}
                onChange={(e) => setMLocation(e.target.value)}
                placeholder="مثال: مقر المجموعة / عن بُعد"
                className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#0b261d]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-extrabold text-[#1b3a2e] block">التاريخ</label>
              <input
                type="date"
                required
                value={mDate}
                onChange={(e) => setMDate(e.target.value)}
                className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#0b261d]"
              />
              <p className="text-[11px] font-bold text-amber-800">
                بالتقويم الهجري: {formatHijriLong(mDate)}
              </p>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-extrabold text-[#1b3a2e] block">رقم الاجتماع</label>
              <input
                type="number"
                min={1}
                required
                value={mNumber}
                onChange={(e) => setMNumber(Number(e.target.value))}
                className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm font-extrabold text-[#0b261d] tabular-nums"
              />
            </div>
          </div>

          {/* Previous Demands & Absentees */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-[#1b3a2e] block">
                المطاليب السابقة
              </label>
              <textarea
                rows={3}
                value={mPreviousDemands}
                onChange={(e) => setMPreviousDemands(e.target.value)}
                placeholder="اكتب المطاليب السابقة أو اتركها فارغة (ستظهر: لا يوجد)"
                className="w-full glass-input rounded-2xl p-3.5 text-sm text-[#0b261d] resize-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-extrabold text-[#1b3a2e] block">
                المتغيبون عن الاجتماع
              </label>
              <div className="flex flex-wrap gap-1.5">
                {editorMembers.map((name) => {
                  const active = mAbsentees.includes(name);
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() => toggleAbsentee(name)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                        active
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-white/85 text-[#28473b] border-[#0b261d]/10 hover:bg-white'
                      }`}
                    >
                      {name}
                      {active ? ' ✕' : ''}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customAbsenteeInput}
                  onChange={(e) => setCustomAbsenteeInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomAbsentee();
                    }
                  }}
                  placeholder="إضافة اسم متغيب آخر..."
                  className="flex-1 glass-input rounded-xl px-3 py-2 text-xs sm:text-sm text-[#0b261d]"
                />
                <button
                  type="button"
                  onClick={addCustomAbsentee}
                  className="px-3.5 rounded-xl bg-white hover:bg-amber-50 border border-[#0b261d]/12 text-xs font-bold text-[#0b261d] cursor-pointer"
                >
                  إضافة
                </button>
              </div>
              {mAbsentees.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {mAbsentees.map((name) => (
                    <span
                      key={name}
                      className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-rose-500/12 text-rose-900 border border-rose-500/25"
                    >
                      {name}
                      <button
                        type="button"
                        onClick={() => toggleAbsentee(name)}
                        className="cursor-pointer hover:opacity-70"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Agenda Items (المحاور) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="px-4 py-1.5 rounded-xl bg-[#b8860b] text-white text-sm font-extrabold">
                المحاور
              </div>
              <button
                type="button"
                onClick={addAgendaRow}
                className="min-h-[34px] px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-600/30 text-amber-950 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus size={14} />
                <span>إضافة محور</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {mAgenda.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-amber-500/18 text-amber-950 text-xs font-extrabold flex items-center justify-center shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => updateAgendaItem(idx, e.target.value)}
                    placeholder={`المحور ${idx + 1}`}
                    className="flex-1 glass-input rounded-xl px-3 py-2 text-sm text-[#0b261d]"
                  />
                  <button
                    type="button"
                    onClick={() => removeAgendaRow(idx)}
                    title="حذف المحور"
                    className="w-8 h-8 rounded-lg hover:bg-rose-50 text-rose-700 flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations & Decisions (التوصيات والقرارات) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="px-4 py-1.5 rounded-xl bg-[#b8860b] text-white text-sm font-extrabold">
                التوصيات والقرارات
              </div>
              <button
                type="button"
                onClick={addRecommendationRow}
                className="min-h-[34px] px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-600/30 text-amber-950 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus size={14} />
                <span>إضافة توصية / قرار</span>
              </button>
            </div>

            <datalist id="ghiras-meeting-assignees">
              {assigneeSuggestions.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>

            <div className="overflow-x-auto rounded-2xl border border-amber-600/25 bg-white/75">
              <table className="w-full text-right border-collapse min-w-[640px]">
                <thead>
                  <tr className="bg-amber-500/15 text-amber-950 text-xs font-extrabold">
                    <th className="py-2.5 px-3 w-10 text-center">#</th>
                    <th className="py-2.5 px-3">النتيجة</th>
                    <th className="py-2.5 px-3 w-44">المتابع</th>
                    <th className="py-2.5 px-3 w-52">ملاحظات</th>
                    <th className="py-2.5 px-2 w-10" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0b261d]/8">
                  {mRecommendations.map((row, idx) => (
                    <tr key={row.id}>
                      <td className="p-2 text-center text-xs font-extrabold text-amber-900 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={row.result}
                          onChange={(e) =>
                            updateRecommendation(row.id, 'result', e.target.value)
                          }
                          placeholder="القرار أو النتيجة المتفق عليها..."
                          className="w-full glass-input rounded-lg px-2.5 py-1.5 text-sm text-[#0b261d]"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          list="ghiras-meeting-assignees"
                          value={row.assignee}
                          onChange={(e) =>
                            updateRecommendation(row.id, 'assignee', e.target.value)
                          }
                          placeholder="الجميع / اسم المتابع"
                          className="w-full glass-input rounded-lg px-2.5 py-1.5 text-sm text-[#0b261d]"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={row.notes}
                          onChange={(e) =>
                            updateRecommendation(row.id, 'notes', e.target.value)
                          }
                          placeholder="ملاحظات إضافية..."
                          className="w-full glass-input rounded-lg px-2.5 py-1.5 text-sm text-[#0b261d]"
                        />
                      </td>
                      <td className="p-2 text-center">
                        <button
                          type="button"
                          onClick={() => removeRecommendationRow(row.id)}
                          title="حذف الصف"
                          className="w-8 h-8 rounded-lg hover:bg-rose-50 text-rose-700 inline-flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t glass-divider">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="min-h-[42px] px-5 rounded-xl text-sm font-bold text-[#375549] hover:bg-white cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-6 rounded-xl bg-[#0b5d44] hover:bg-[#084c37] text-white text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <Check size={17} />
              <span>{editingMinutesId ? 'حفظ التعديلات' : 'حفظ محضر الاجتماع'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Saved Meeting Minutes List */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b glass-divider">
          <h3 className="font-display font-bold text-lg text-[#0b261d]">
            سجل محاضر الاجتماعات ({visibleMinutes.length})
          </h3>
        </div>

        {visibleMinutes.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <FileText size={32} className="mx-auto text-amber-700/40" />
            <p className="text-sm font-bold text-[#0b261d]">لا توجد محاضر اجتماعات مسجّلة بعد</p>
            <p className="text-xs text-[#567165]">
              {adminOverview
                ? 'عندما تسجّل المجموعات أو لجنة البرامج محاضر اجتماعاتها ستظهر هنا فوراً للمتابعة.'
                : 'اضغط «محضر اجتماع جديد» لتوثيق المحاور والتوصيات والقرارات.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleMinutes.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl bg-white/75 border border-white/95 p-4 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="font-extrabold px-2 py-0.5 rounded-md bg-amber-500/18 text-amber-950 border border-amber-600/25 tabular-nums">
                          محضر رقم {m.meetingNumber}
                        </span>
                        <span className="font-bold text-emerald-800">
                          {getOwnerLabel(m.ownerId)}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-[#375549] mt-1.5">
                        {formatHijriLong(m.date)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPreviewMinutes(m)}
                        title="عرض المحضر الرسمي"
                        className="w-8 h-8 rounded-lg bg-amber-500/12 hover:bg-amber-500/25 text-amber-900 flex items-center justify-center cursor-pointer"
                      >
                        <Eye size={15} />
                      </button>
                      {!adminOverview && (
                        <>
                          <button
                            type="button"
                            onClick={() => openEditMinutes(m)}
                            title="تعديل المحضر"
                            className="w-8 h-8 rounded-lg bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-900 flex items-center justify-center cursor-pointer"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteMeetingMinutes(m.id)}
                            title="حذف المحضر"
                            className="w-8 h-8 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#4a695c]">
                    {m.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={13} />
                        {m.location}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Users size={13} />
                      {m.absentees.length > 0
                        ? `متغيبون: ${m.absentees.length}`
                        : 'اكتمال الحضور'}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-bold">
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-[#0b261d]/8 text-[#1b3a2e] tabular-nums">
                      المحاور: {m.agendaItems.length}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-[#0b261d]/8 text-[#1b3a2e] tabular-nums">
                      التوصيات والقرارات: {m.recommendations.length}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewMinutes(m)}
                  className="w-full min-h-[38px] rounded-xl bg-amber-600/12 hover:bg-amber-600/22 border border-amber-700/25 text-amber-950 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Eye size={14} />
                  <span>فتح محضر الاجتماع الكامل</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Official PDF-Styled Minutes Preview Modal */}
      {previewMinutes &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[115] flex items-center justify-center p-4 sm:p-6 bg-[#061e16]/55 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label="معاينة محضر الاجتماع"
            onClick={(e) => {
              if (e.target === e.currentTarget) setPreviewMinutes(null);
            }}
          >
            <div className="glass-modal w-full max-w-3xl max-h-[90vh] rounded-3xl flex flex-col overflow-hidden bg-white shadow-2xl border border-amber-600/30">
              {/* Modal Controls Header */}
              <div className="px-5 py-3.5 bg-[#faf7ef] border-b border-amber-600/25 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2 text-xs font-extrabold text-amber-950">
                  <FileText size={16} className="text-amber-700" />
                  <span>{getOwnerLabel(previewMinutes.ownerId)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="min-h-[36px] px-3.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer size={14} />
                    <span>طباعة المحضر</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMinutes(null)}
                    aria-label="إغلاق"
                    className="w-9 h-9 rounded-xl bg-white hover:bg-amber-50 border border-amber-600/20 text-[#28473b] flex items-center justify-center cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Official Document Content (Matches Attached PDF Layout) */}
              <div className="flex-1 overflow-y-auto bg-white p-6 sm:p-8 space-y-6 text-[#1a1a1a]">
                <h2 className="text-center font-display font-extrabold text-3xl text-[#b8860b]">
                  محضر اجتماع
                </h2>

                <div className="border-t-2 border-b-2 border-[#333]/60 py-3 space-y-4">
                  {/* Meta Line */}
                  <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-sm font-bold text-[#1a1a1a]">
                    <span>
                      الموقع{' '}
                      <span className="text-[#8a6600]">
                        [ {previewMinutes.location || 'غير محدد'} ]
                      </span>
                    </span>
                    <span className="text-[#888]">|</span>
                    <span>
                      التاريخ{' '}
                      <span className="text-[#8a6600]">
                        [ {formatHijriDate(previewMinutes.date)} ]
                      </span>
                    </span>
                    <span className="text-[#888]">|</span>
                    <span>
                      رقم الاجتماع{' '}
                      <span className="text-[#8a6600] tabular-nums">
                        [ {previewMinutes.meetingNumber} ]
                      </span>
                    </span>
                  </div>

                  {/* Two Columns: Previous Demands & Absentees */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#ccc]">
                    <div className="sm:border-l sm:border-[#b8860b] sm:pl-4 space-y-1">
                      <span className="font-extrabold text-sm text-[#1a1a1a]">
                        المطاليب السابقة:
                      </span>
                      <p className="text-sm text-[#333] leading-relaxed whitespace-pre-wrap">
                        {previewMinutes.previousDemands || 'لا يوجد'}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="font-extrabold text-sm text-[#1a1a1a]">
                        المتغيبون:
                      </span>
                      <p className="text-sm text-[#333] leading-relaxed">
                        {previewMinutes.absentees.length > 0
                          ? previewMinutes.absentees.join(' — ')
                          : 'لا يوجد (اكتمال الحضور)'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Section 1: المحاور */}
                <div className="space-y-0 border border-[#666]/60 rounded-sm overflow-hidden">
                  <div className="bg-[#b8860b] text-white text-center font-extrabold text-sm py-2">
                    المحاور
                  </div>
                  {previewMinutes.agendaItems.length === 0 ? (
                    <div className="p-4 text-center text-sm text-[#666]">
                      لم يتم تسجيل محاور لهذا الاجتماع.
                    </div>
                  ) : (
                    <table className="w-full border-collapse text-sm">
                      <tbody>
                        {renderAgendaPairs(previewMinutes.agendaItems).map((pair) => (
                          <tr key={pair.rightIdx} className="border-t border-[#999]/60">
                            <td className="w-10 text-center font-bold border-l border-[#999]/60 py-2.5 bg-[#faf7ef] tabular-nums">
                              {pair.rightIdx}
                            </td>
                            <td className="py-2.5 px-3 border-l border-[#999]/60 font-medium">
                              {pair.right}
                            </td>
                            <td className="w-10 text-center font-bold border-l border-[#999]/60 py-2.5 bg-[#faf7ef] tabular-nums">
                              {pair.leftIdx ?? ''}
                            </td>
                            <td className="py-2.5 px-3 font-medium">
                              {pair.left ?? ''}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                {/* Section 2: التوصيات والقرارات */}
                <div className="space-y-0 border border-[#666]/60 rounded-sm overflow-hidden">
                  <div className="bg-[#b8860b] text-white text-center font-extrabold text-sm py-2">
                    التوصيات والقرارات
                  </div>
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr className="bg-[#faf7ef] text-[#8a6600] font-extrabold border-b border-[#999]/60">
                        <th className="w-10 text-center py-2 border-l border-[#999]/60">#</th>
                        <th className="py-2 px-3 text-center border-l border-[#999]/60">
                          النتيجة
                        </th>
                        <th className="w-36 py-2 px-3 text-center border-l border-[#999]/60">
                          المتابع
                        </th>
                        <th className="w-40 py-2 px-3 text-center">ملاحظات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {previewMinutes.recommendations.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="p-4 text-center text-[#666]">
                            لم يتم تسجيل توصيات أو قرارات لهذا الاجتماع.
                          </td>
                        </tr>
                      ) : (
                        previewMinutes.recommendations.map((rec, idx) => (
                          <tr key={rec.id} className="border-t border-[#999]/60">
                            <td className="text-center font-bold py-2.5 border-l border-[#999]/60 bg-[#faf7ef] tabular-nums">
                              {idx + 1}
                            </td>
                            <td className="py-2.5 px-3 border-l border-[#999]/60 leading-relaxed">
                              {rec.result}
                            </td>
                            <td className="py-2.5 px-3 text-center border-l border-[#999]/60 font-semibold">
                              {rec.assignee || '—'}
                            </td>
                            <td className="py-2.5 px-3 text-center text-[#444]">
                              {rec.notes || '—'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
