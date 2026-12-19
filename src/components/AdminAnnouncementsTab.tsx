import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  Megaphone,
  Plus,
  Search,
  Send,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { GROUP_MAP, GROUPS } from '../data/seedData';
import {
  AnnouncementRecipient,
  AnnouncementRecipientRole,
  GroupId,
} from '../types/ghiras';
import { resolveAnnouncementBody } from '../utils/announcementFormat';

const ROLE_LABELS: Record<AnnouncementRecipientRole, string> = {
  parent: 'ولي أمر',
  student: 'طالب',
  supervisor: 'مشرف',
};

const ROLE_BADGE_STYLES: Record<AnnouncementRecipientRole, string> = {
  parent: 'bg-sky-500/12 text-sky-900 border-sky-600/20',
  student: 'bg-emerald-500/12 text-emerald-900 border-emerald-600/20',
  supervisor: 'bg-amber-500/15 text-amber-900 border-amber-600/25',
};

export const AdminAnnouncementsTab: React.FC = () => {
  const { students, announcements, sendAnnouncement, deleteAnnouncement } = useGhiras();

  const [title, setTitle] = useState('');
  const [bodyTemplate, setBodyTemplate] = useState(
    'السلام عليكم {الاسم}، نود تذكيركم بأن لقاء غراس القادم سيكون يوم السبت بإذن الله. نسعد بحضوركم وتفاعلكم.'
  );
  const [recipientTab, setRecipientTab] = useState<AnnouncementRecipientRole>('parent');
  const [groupFilter, setGroupFilter] = useState<GroupId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMap, setSelectedMap] = useState<Record<string, AnnouncementRecipient>>({});
  const [expandedAnnouncementId, setExpandedAnnouncementId] = useState<string | null>(null);

  // Deduplicated supervisor directory (some supervisors oversee 2 groups, e.g. قبس 1 & قبس 2)
  const allSupervisors = useMemo<AnnouncementRecipient[]>(() => {
    const seen = new Set<string>();
    const list: AnnouncementRecipient[] = [];
    GROUPS.forEach((g) => {
      g.supervisors.forEach((sup) => {
        const nameKey = sup.name.trim();
        if (groupFilter === 'all') {
          if (seen.has(nameKey)) return;
          seen.add(nameKey);
        } else if (g.id !== groupFilter) {
          return;
        }
        list.push({
          key: `supervisor:${sup.id}`,
          role: 'supervisor',
          id: sup.id,
          name: sup.name,
          groupId: g.id,
        });
      });
    });
    return list;
  }, [groupFilter]);

  const visibleCandidates = useMemo<AnnouncementRecipient[]>(() => {
    const q = searchQuery.trim().toLowerCase();

    let base: AnnouncementRecipient[] = [];
    if (recipientTab === 'student') {
      base = students
        .filter((s) => groupFilter === 'all' || s.groupId === groupFilter)
        .map((s) => ({
          key: `student:${s.id}`,
          role: 'student' as const,
          id: s.id,
          name: s.name,
          groupId: s.groupId,
        }));
    } else if (recipientTab === 'parent') {
      base = students
        .filter((s) => groupFilter === 'all' || s.groupId === groupFilter)
        .map((s) => ({
          key: `parent:${s.id}`,
          role: 'parent' as const,
          id: s.id,
          name: s.parentName,
          groupId: s.groupId,
        }));
    } else {
      base = allSupervisors;
    }

    if (!q) return base;
    return base.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        (r.groupId && GROUP_MAP[r.groupId].name.toLowerCase().includes(q))
    );
  }, [recipientTab, students, groupFilter, searchQuery, allSupervisors]);

  const selectedList = useMemo(() => Object.values(selectedMap), [selectedMap]);

  const toggleRecipient = (rec: AnnouncementRecipient) => {
    setSelectedMap((prev) => {
      const next = { ...prev };
      if (next[rec.key]) {
        delete next[rec.key];
      } else {
        next[rec.key] = rec;
      }
      return next;
    });
  };

  const selectAllVisible = () => {
    setSelectedMap((prev) => {
      const next = { ...prev };
      visibleCandidates.forEach((r) => {
        next[r.key] = r;
      });
      return next;
    });
  };

  const clearVisible = () => {
    setSelectedMap((prev) => {
      const next = { ...prev };
      visibleCandidates.forEach((r) => {
        delete next[r.key];
      });
      return next;
    });
  };

  const insertPlaceholder = () => {
    setBodyTemplate((prev) => {
      if (!prev) return 'السلام عليكم {الاسم}، ';
      const needsSpace = !/\s$/.test(prev);
      return `${prev}${needsSpace ? ' ' : ''}{الاسم}`;
    });
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !bodyTemplate.trim() || selectedList.length === 0) return;
    sendAnnouncement({
      title,
      bodyTemplate,
      recipients: selectedList,
    });
    setTitle('');
    setSelectedMap({});
  };

  const previewSamples = selectedList.slice(0, 3);
  const allVisibleSelected =
    visibleCandidates.length > 0 && visibleCandidates.every((c) => Boolean(selectedMap[c.key]));

  return (
    <div className="space-y-6">
      {/* Compose Announcement Form */}
      <form
        onSubmit={handleSend}
        className="glass-panel rounded-3xl p-6 sm:p-7 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b glass-divider">
          <div>
            <h2 className="font-display font-bold text-xl text-[#0b261d] flex items-center gap-2">
              <Megaphone size={21} className="text-emerald-700" />
              <span>إرسال إعلان منبثق مخصّص</span>
            </h2>
            <p className="text-sm text-[#466357] mt-0.5">
              أرسل رسالة فردية أو جماعية لطلاب أو أولياء أمور أو مشرفين — تظهر لهم كتبويب منبثق داخل المنصة مع تغيّر الاسم تلقائياً لكل شخص.
            </p>
          </div>
          <span className="text-xs font-extrabold px-3 py-1.5 rounded-xl bg-emerald-600/12 text-emerald-900 border border-emerald-700/20 tabular-nums">
            المحددون: {selectedList.length}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Right 6 cols: Message Composer + Live Preview */}
          <div className="lg:col-span-6 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-[#1b3a2e] block">
                عنوان الإعلان
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثال: تذكير بموعد لقاء السبت / شكر وتقدير"
                className="w-full glass-input rounded-xl px-4 py-2.5 text-sm font-bold text-[#0b261d]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-extrabold text-[#1b3a2e]">
                  نص الرسالة (يتغيّر <code className="text-amber-800">{'{الاسم}'}</code> تلقائياً حسب المستلم)
                </label>
                <button
                  type="button"
                  onClick={insertPlaceholder}
                  className="min-h-[30px] px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-600/30 text-amber-950 text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus size={12} />
                  <span>إدراج {'{الاسم}'}</span>
                </button>
              </div>
              <textarea
                rows={4}
                value={bodyTemplate}
                onChange={(e) => setBodyTemplate(e.target.value)}
                placeholder="اكتب رسالتك هنا واستخدم {الاسم} في الموضع الذي تريد أن يظهر فيه اسم المستلم..."
                className="w-full glass-input rounded-2xl p-4 text-sm text-[#0b261d] leading-relaxed resize-none"
              />
              {!/\{الاسم\}|\[الاسم\]|\{name\}/i.test(bodyTemplate) && (
                <p className="text-[11px] font-bold text-amber-800">
                  تلميح: اضغط «إدراج {'{الاسم}'}» إذا أردت تخصيص اسم كل ولي أمر أو مشرف أو طالب داخل نص الرسالة.
                </p>
              )}
            </div>

            {/* Live Personalized Preview */}
            <div className="rounded-2xl bg-emerald-50/75 border border-emerald-700/15 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-900">
                <Eye size={15} />
                <span>معاينة حيّة كيف ستظهر الرسالة للمستلمين</span>
              </div>
              {previewSamples.length === 0 ? (
                <p className="text-xs text-[#4a695c]">
                  اختر مستلماً واحداً أو أكثر من القائمة المقابلة لتظهر معاينة الرسالة بأسمائهم هنا.
                </p>
              ) : (
                <div className="space-y-2">
                  {previewSamples.map((rec) => (
                    <div
                      key={rec.key}
                      className="rounded-xl bg-white/90 border border-white p-3 space-y-1 shadow-xs"
                    >
                      <div className="flex items-center gap-2 text-[11px]">
                        <span
                          className={`font-extrabold px-2 py-0.5 rounded-md border ${ROLE_BADGE_STYLES[rec.role]}`}
                        >
                          {ROLE_LABELS[rec.role]}
                        </span>
                        <span className="font-bold text-[#0b261d]">{rec.name}</span>
                      </div>
                      <p className="text-xs text-[#28473b] leading-relaxed whitespace-pre-wrap">
                        {resolveAnnouncementBody(bodyTemplate, rec.name)}
                      </p>
                    </div>
                  ))}
                  {selectedList.length > 3 && (
                    <p className="text-[11px] font-bold text-emerald-800">
                      + {selectedList.length - 3} مستلمين آخرين سيستلمون نفس الرسالة بأسمائهم الشخصية.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Selected Recipients Chips */}
            {selectedList.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#1b3a2e]">
                    المستلمون المحددون ({selectedList.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedMap({})}
                    className="text-[11px] font-bold text-rose-700 hover:underline cursor-pointer"
                  >
                    مسح الكل
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1">
                  {selectedList.map((rec) => (
                    <span
                      key={rec.key}
                      className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg border ${ROLE_BADGE_STYLES[rec.role]}`}
                    >
                      <span>{rec.name}</span>
                      <button
                        type="button"
                        onClick={() => toggleRecipient(rec)}
                        aria-label={`إزالة ${rec.name}`}
                        className="hover:opacity-70 cursor-pointer"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={!title.trim() || !bodyTemplate.trim() || selectedList.length === 0}
              className={`w-full min-h-[46px] px-5 py-2.5 rounded-2xl text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-all ${
                title.trim() && bodyTemplate.trim() && selectedList.length > 0
                  ? 'bg-[#0b5d44] hover:bg-[#084c37] text-white cursor-pointer shadow-sm'
                  : 'bg-[#0b261d]/12 text-[#5b7569] cursor-not-allowed'
              }`}
            >
              <Send size={16} />
              <span>
                {selectedList.length > 0
                  ? `إرسال الإعلان الآن لـ ${selectedList.length} مستلم`
                  : 'حدد المستلمين وأكمل نص الرسالة'}
              </span>
            </button>
          </div>

          {/* Left 6 cols: Recipient Selector (Individual or Bulk) */}
          <div className="lg:col-span-6 rounded-2xl bg-white/60 border border-white/85 p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-base text-[#0b261d] flex items-center gap-2">
                <Users size={17} className="text-emerald-700" />
                <span>اختيار المستلمين (فردي أو جماعي)</span>
              </h3>
            </div>

            {/* Category tabs */}
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-white/75 border border-white">
              {(
                [
                  { id: 'parent', label: 'أولياء الأمور' },
                  { id: 'student', label: 'الطلاب' },
                  { id: 'supervisor', label: 'المشرفون' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setRecipientTab(t.id)}
                  className={`min-h-[36px] rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                    recipientTab === t.id
                      ? 'bg-[#0b5d44] text-white shadow-xs'
                      : 'text-[#28473b] hover:bg-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Search + Group filter */}
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search
                  size={15}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#567165]"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث بالاسم..."
                  className="w-full glass-input rounded-xl pr-9 pl-3 py-2 text-xs sm:text-sm font-medium text-[#0b261d]"
                />
              </div>
              <select
                value={groupFilter}
                onChange={(e) => setGroupFilter(e.target.value as GroupId | 'all')}
                className="glass-input rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-[#0b261d] cursor-pointer"
              >
                <option value="all">جميع المجموعات</option>
                {GROUPS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Bulk Select Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#4a695c] tabular-nums">
                المعروضون: {visibleCandidates.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={selectAllVisible}
                  className="px-3 py-1 rounded-lg bg-emerald-600/12 hover:bg-emerald-600/20 text-emerald-900 font-extrabold cursor-pointer transition-colors"
                >
                  {allVisibleSelected ? 'تم تحديد الكل ✓' : 'تحديد كل المعروضين'}
                </button>
                <button
                  type="button"
                  onClick={clearVisible}
                  className="px-3 py-1 rounded-lg bg-white hover:bg-rose-50 text-[#4a695c] hover:text-rose-700 border border-[#0b261d]/10 font-bold cursor-pointer transition-colors"
                >
                  إلغاء المعروضين
                </button>
              </div>
            </div>

            {/* Scrollable Recipients List */}
            <div className="max-h-[340px] overflow-y-auto space-y-1.5 pl-1">
              {visibleCandidates.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#567165]">
                  لا توجد نتائج مطابقة للبحث الحالي.
                </p>
              ) : (
                visibleCandidates.map((rec) => {
                  const checked = Boolean(selectedMap[rec.key]);
                  return (
                    <button
                      key={rec.key}
                      type="button"
                      onClick={() => toggleRecipient(rec)}
                      className={`w-full text-right rounded-xl px-3.5 py-2.5 border flex items-center justify-between gap-2 transition-all cursor-pointer ${
                        checked
                          ? 'bg-emerald-600/12 border-emerald-700/35 text-[#0b261d]'
                          : 'bg-white/80 border-white hover:bg-white text-[#28473b]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            checked
                              ? 'bg-[#0b5d44] border-[#0b5d44] text-white'
                              : 'border-[#0b261d]/25 bg-white'
                          }`}
                        >
                          {checked && <Check size={13} />}
                        </span>
                        <span className="font-bold text-xs sm:text-sm truncate">{rec.name}</span>
                      </div>
                      {rec.groupId && (
                        <span className="text-[11px] font-bold text-[#4a695c] bg-white/80 border border-[#0b261d]/8 px-2 py-0.5 rounded-md shrink-0">
                          {GROUP_MAP[rec.groupId].name}
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </form>

      {/* Sent Announcements Log */}
      <section className="glass-panel rounded-3xl p-6 sm:p-7 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b glass-divider">
          <h3 className="font-display font-bold text-lg text-[#0b261d]">
            سجل الإعلانات المرسلة ({announcements.length})
          </h3>
        </div>

        {announcements.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <Megaphone size={28} className="mx-auto text-emerald-700/40" />
            <p className="text-sm font-bold text-[#0b261d]">لم يتم إرسال أي إعلانات بعد</p>
            <p className="text-xs text-[#567165]">
              عند إرسال أول إعلان من النموذج أعلاه سيظهر هنا مع متابعة عدد من قرؤوه.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {announcements.map((ann) => {
              const readCount = ann.recipients.filter((r) =>
                ann.readByKeys.includes(r.key) ||
                ann.recipients.some(
                  (other) =>
                    other.name.trim() === r.name.trim() &&
                    ann.readByKeys.includes(other.key)
                )
              ).length;
              const isExpanded = expandedAnnouncementId === ann.id;

              return (
                <div
                  key={ann.id}
                  className="rounded-2xl bg-white/75 border border-white/90 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-display font-extrabold text-base text-[#0b261d]">
                          {ann.title}
                        </h4>
                        <span className="text-[11px] font-bold text-[#4a695c] tabular-nums">
                          {ann.createdAt}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#28473b] leading-relaxed whitespace-pre-wrap">
                        {ann.bodyTemplate}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-extrabold px-2.5 py-1 rounded-xl bg-emerald-600/12 text-emerald-900 border border-emerald-700/20 tabular-nums inline-flex items-center gap-1">
                        <CheckCircle2 size={13} />
                        <span>
                          قرأه {readCount} / {ann.recipients.length}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedAnnouncementId(isExpanded ? null : ann.id)
                        }
                        className="min-h-[34px] px-2.5 rounded-xl bg-white hover:bg-emerald-50 border border-[#0b261d]/10 text-xs font-bold text-[#1b3a2e] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>المستلمون</span>
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteAnnouncement(ann.id)}
                        title="حذف الإعلان"
                        className="min-h-[34px] w-9 rounded-xl bg-white hover:bg-rose-50 border border-[#0b261d]/10 text-rose-700 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="pt-3 border-t border-[#0b261d]/8 flex flex-wrap gap-1.5">
                      {ann.recipients.map((r) => {
                        const isRead =
                          ann.readByKeys.includes(r.key) ||
                          ann.recipients.some(
                            (other) =>
                              other.name.trim() === r.name.trim() &&
                              ann.readByKeys.includes(other.key)
                          );
                        return (
                          <span
                            key={r.key}
                            className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border inline-flex items-center gap-1.5 ${
                              isRead
                                ? 'bg-emerald-500/12 text-emerald-950 border-emerald-600/25'
                                : 'bg-white text-[#4a695c] border-[#0b261d]/10'
                            }`}
                          >
                            <span>{r.name}</span>
                            <span className="opacity-70">({ROLE_LABELS[r.role]})</span>
                            {isRead && <CheckCircle2 size={12} className="text-emerald-700" />}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
