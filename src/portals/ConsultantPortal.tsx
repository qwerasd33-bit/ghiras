import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardEdit,
  Filter,
  MessageSquareQuote,
  Save,
  ShieldAlert,
  Sparkles,
  UserRound,
  Users,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { GROUP_MAP, GROUPS } from '../data/seedData';
import { GroupId, PedagogicalNote } from '../types/ghiras';
import { getStaffGreeting } from '../utils/staffGreeting';

type ScopeFilter = 'referred' | 'all';
type StatusFilter = 'all' | 'open' | 'follow_up' | 'resolved';

const STATUS_META: Record<
  'open' | 'follow_up' | 'resolved',
  { label: string; badgeClass: string }
> = {
  open: {
    label: 'جديدة — قيد المراجعة',
    badgeClass: 'bg-amber-500/15 text-amber-900 border-amber-500/30',
  },
  follow_up: {
    label: 'تحت المتابعة',
    badgeClass: 'bg-sky-500/15 text-sky-900 border-sky-500/30',
  },
  resolved: {
    label: 'تم التوجيه والإغلاق',
    badgeClass: 'bg-emerald-500/15 text-emerald-900 border-emerald-500/30',
  },
};

export const ConsultantPortal: React.FC = () => {
  const { session, notes, students, updateConsultantNote, referNoteToConsultant } = useGhiras();

  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('referred');
  const [groupFilter, setGroupFilter] = useState<GroupId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [draftContent, setDraftContent] = useState('');
  const [draftViewpoint, setDraftViewpoint] = useState('');
  const [draftStatus, setDraftStatus] = useState<'open' | 'follow_up' | 'resolved'>('follow_up');

  const studentById = useMemo(() => {
    const map = new Map(students.map((s) => [s.id, s]));
    return map;
  }, [students]);

  const referredCount = useMemo(
    () => notes.filter((n) => n.referredToConsultant).length,
    [notes]
  );
  const resolvedCount = useMemo(
    () => notes.filter((n) => n.referredToConsultant && n.consultantStatus === 'resolved').length,
    [notes]
  );
  const openCount = useMemo(
    () =>
      notes.filter(
        (n) =>
          n.referredToConsultant &&
          (n.consultantStatus === 'open' || !n.consultantStatus)
      ).length,
    [notes]
  );

  const filteredNotes = useMemo(() => {
    return notes.filter((n) => {
      if (scopeFilter === 'referred' && !n.referredToConsultant) return false;
      const resolvedGroupId =
        n.groupId ?? studentById.get(n.studentId)?.groupId;
      if (groupFilter !== 'all' && resolvedGroupId !== groupFilter) return false;
      if (statusFilter !== 'all') {
        const currentStatus = n.consultantStatus ?? 'open';
        if (currentStatus !== statusFilter) return false;
      }
      return true;
    });
  }, [notes, scopeFilter, groupFilter, statusFilter, studentById]);

  const startEditing = (note: PedagogicalNote) => {
    setEditingNoteId(note.id);
    setDraftContent(note.content);
    setDraftViewpoint(note.consultantViewpoint ?? '');
    setDraftStatus(note.consultantStatus ?? 'follow_up');
  };

  const handleSave = (noteId: string) => {
    updateConsultantNote(noteId, {
      content: draftContent,
      consultantViewpoint: draftViewpoint,
      consultantStatus: draftStatus,
    });
    setEditingNoteId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="glass-panel-strong rounded-[28px] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold text-teal-800 bg-teal-500/12 border border-teal-500/25 px-3 py-1 rounded-full">
            <Sparkles size={14} />
            <span>بوابة المستشار التربوي المستقلة</span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0b261d]">
            {getStaffGreeting(session?.displayName || 'المستشار التربوي')}
          </h1>
          <p className="text-sm text-[#3c5a4d] max-w-2xl leading-relaxed">
            استعرض المشاكل والملاحظات التربوية المحالة إليك من مشرفي المجموعات، وحرّر نص الملاحظة
            وأضف وجهة نظرك وتوجيهك التربوي لمتابعة أثرها مباشرة.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 shrink-0">
          <div className="glass-kpi rounded-2xl px-4 py-3 text-center min-w-[96px]">
            <p className="text-[11px] font-bold text-[#4a695c]">محالة إليّ</p>
            <p className="font-display font-extrabold text-2xl text-[#0b261d] tabular-nums mt-0.5">
              {referredCount}
            </p>
          </div>
          <div className="glass-kpi rounded-2xl px-4 py-3 text-center min-w-[96px]">
            <p className="text-[11px] font-bold text-amber-800">قيد المراجعة</p>
            <p className="font-display font-extrabold text-2xl text-amber-700 tabular-nums mt-0.5">
              {openCount}
            </p>
          </div>
          <div className="glass-kpi rounded-2xl px-4 py-3 text-center min-w-[96px]">
            <p className="text-[11px] font-bold text-emerald-800">مغلقة</p>
            <p className="font-display font-extrabold text-2xl text-emerald-700 tabular-nums mt-0.5">
              {resolvedCount}
            </p>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="glass-panel rounded-[24px] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setScopeFilter('referred')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer flex items-center gap-2 ${
              scopeFilter === 'referred'
                ? 'bg-[#0b5d44] text-white shadow-sm'
                : 'bg-white/60 text-[#28473b] hover:bg-white'
            }`}
          >
            <ShieldAlert size={15} />
            <span>الحالات المحالة إليّ ({referredCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setScopeFilter('all')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer flex items-center gap-2 ${
              scopeFilter === 'all'
                ? 'bg-[#0b5d44] text-white shadow-sm'
                : 'bg-white/60 text-[#28473b] hover:bg-white'
            }`}
          >
            <MessageSquareQuote size={15} />
            <span>جميع الملاحظات التربوية ({notes.length})</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#4a695c]">
            <Filter size={14} />
            <span>تصفية:</span>
          </div>
          <select
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value as GroupId | 'all')}
            className="glass-control rounded-xl px-3 py-2 text-xs font-bold text-[#0b261d] min-w-[140px]"
          >
            <option value="all">كل المجموعات</option>
            {GROUPS.map((g) => (
              <option key={g.id} value={g.id}>
                مجموعة {g.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="glass-control rounded-xl px-3 py-2 text-xs font-bold text-[#0b261d] min-w-[150px]"
          >
            <option value="all">كل الحالات</option>
            <option value="open">جديدة — قيد المراجعة</option>
            <option value="follow_up">تحت المتابعة</option>
            <option value="resolved">تم التوجيه والإغلاق</option>
          </select>
        </div>
      </section>

      {/* Notes List */}
      {filteredNotes.length === 0 ? (
        <div className="glass-panel rounded-[26px] p-10 text-center space-y-2">
          <CheckCircle2 size={32} className="mx-auto text-emerald-600/80" />
          <p className="font-display font-bold text-base text-[#0b261d]">
            لا توجد ملاحظات مطابقة للتصفية الحالية
          </p>
          <p className="text-xs text-[#4a695c]">
            {scopeFilter === 'referred'
              ? 'يمكنك التبديل إلى «جميع الملاحظات التربوية» للاطلاع على كافة سجلات المجموعات.'
              : 'جرّب تغيير المجموعة أو الحالة من شريط التصفية أعلاه.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredNotes.map((note) => {
            const student = studentById.get(note.studentId);
            const gId = note.groupId ?? student?.groupId;
            const groupInfo = gId ? GROUP_MAP[gId] : null;
            const isGroupScope = note.targetScope === 'group';
            const statusKey = note.consultantStatus ?? 'open';
            const statusMeta = STATUS_META[statusKey];
            const isEditing = editingNoteId === note.id;

            return (
              <article
                key={note.id}
                className="glass-panel rounded-[26px] p-5 sm:p-6 space-y-4 border border-white/80"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-2.5 py-1 rounded-lg bg-[#0b5d44]/10 text-[#0b5d44]">
                        {isGroupScope ? <Users size={13} /> : <UserRound size={13} />}
                        <span>
                          {isGroupScope
                            ? `ملاحظة للمجموعة كاملة (${groupInfo?.name ?? '—'})`
                            : student?.name ?? 'طالب غير محدد'}
                        </span>
                      </span>
                      {groupInfo && !isGroupScope && (
                        <span className="text-xs font-bold text-[#375549] bg-white/75 border border-white px-2.5 py-1 rounded-lg">
                          {groupInfo.name}
                        </span>
                      )}
                      {note.referredToConsultant && (
                        <span
                          className={`text-xs font-extrabold px-2.5 py-1 rounded-lg border ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-bold text-[#567165]">
                      الراصد: {note.author} · {note.dateLabel}
                      {note.category ? ` · ${note.category}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {!note.referredToConsultant && (
                      <button
                        type="button"
                        onClick={() => referNoteToConsultant(note.id)}
                        className="px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-900 text-xs font-extrabold cursor-pointer"
                      >
                        ضمّ للمتابعة الاستشارية
                      </button>
                    )}
                    {!isEditing && (
                      <button
                        type="button"
                        onClick={() => startEditing(note)}
                        className="px-3.5 py-2 rounded-xl bg-[#0b5d44] hover:bg-[#084c37] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <ClipboardEdit size={14} />
                        <span>تعديل وإضافة وجهة نظر</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Traits Badges */}
                {((note.positiveTraits?.length ?? 0) > 0 ||
                  (note.negativeTraits?.length ?? 0) > 0) && (
                  <div className="flex flex-wrap items-center gap-2">
                    {note.positiveTraits?.map((t, i) => (
                      <span
                        key={`pos-${i}`}
                        className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-500/12 text-emerald-900 border border-emerald-500/25"
                      >
                        + {t}
                      </span>
                    ))}
                    {note.negativeTraits?.map((t, i) => (
                      <span
                        key={`neg-${i}`}
                        className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-rose-500/12 text-rose-900 border border-rose-500/25"
                      >
                        − {t}
                      </span>
                    ))}
                  </div>
                )}

                {isEditing ? (
                  <div className="space-y-4 bg-white/60 border border-white rounded-2xl p-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-extrabold text-[#0b261d]">
                        نص الملاحظة / المشكلة التربوية (قابل للتحرير والتنقيح)
                      </label>
                      <textarea
                        rows={3}
                        value={draftContent}
                        onChange={(e) => setDraftContent(e.target.value)}
                        className="w-full rounded-xl bg-white border border-[#0b261d]/12 px-3.5 py-2.5 text-sm text-[#0b261d] focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-extrabold text-teal-900">
                        وجهة نظر وتوجيه المستشار التربوي
                      </label>
                      <textarea
                        rows={4}
                        value={draftViewpoint}
                        onChange={(e) => setDraftViewpoint(e.target.value)}
                        placeholder="اكتب التحليل التربوي والتوصيات العملية المقترحة للمشرف أو ولي الأمر..."
                        className="w-full rounded-xl bg-white border border-teal-500/30 px-3.5 py-2.5 text-sm text-[#0b261d] focus:outline-none focus:ring-2 focus:ring-teal-600/30"
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#375549]">حالة المتابعة:</span>
                        <select
                          value={draftStatus}
                          onChange={(e) =>
                            setDraftStatus(e.target.value as 'open' | 'follow_up' | 'resolved')
                          }
                          className="rounded-xl bg-white border border-[#0b261d]/15 px-3 py-1.5 text-xs font-bold text-[#0b261d]"
                        >
                          <option value="open">جديدة — قيد المراجعة</option>
                          <option value="follow_up">تحت المتابعة</option>
                          <option value="resolved">تم التوجيه والإغلاق</option>
                        </select>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingNoteId(null)}
                          className="px-4 py-2 rounded-xl bg-white/80 border border-[#0b261d]/12 text-xs font-bold text-[#375549] hover:bg-white cursor-pointer"
                        >
                          إلغاء
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSave(note.id)}
                          className="px-4 py-2 rounded-xl bg-[#0b5d44] hover:bg-[#084c37] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                        >
                          <Save size={14} />
                          <span>حفظ التوجيه</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {note.content && (
                      <p className="text-sm text-[#1b3a2e] leading-relaxed bg-white/55 border border-white/80 rounded-2xl p-3.5">
                        {note.content}
                      </p>
                    )}

                    {note.treatmentPlan && (
                      <div className="text-xs text-[#375549] bg-amber-50/70 border border-amber-200/70 rounded-2xl px-3.5 py-2.5">
                        <span className="font-extrabold text-amber-900">خطة المشرف: </span>
                        <span>{note.treatmentPlan}</span>
                      </div>
                    )}

                    {note.consultantViewpoint && (
                      <div className="rounded-2xl bg-teal-50/90 border border-teal-500/25 p-4 space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-teal-900">
                          <span className="flex items-center gap-1.5">
                            <MessageSquareQuote size={14} />
                            وجهة نظر وتوجيه المستشار التربوي
                          </span>
                          {note.consultantUpdatedAt && (
                            <span className="text-[11px] font-bold text-teal-700">
                              {note.consultantUpdatedBy} · {note.consultantUpdatedAt}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-[#0b261d] leading-relaxed">
                          {note.consultantViewpoint}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
