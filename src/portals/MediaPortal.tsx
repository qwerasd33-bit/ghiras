import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  Palette,
  PlaySquare,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { DesignStudio } from '../components/DesignStudio';
import { WeeklyMediaManager } from '../components/WeeklyMediaManager';
import { useGhiras } from '../context/GhirasContext';
import { GROUP_MAP } from '../data/seedData';
import { DesignStatus } from '../types/ghiras';
import { getDeliveryWindowLabel } from '../utils/requestCutoff';
import { buildWhatsAppUrl } from '../utils/studentAlerts';
import { getStaffGreeting } from '../utils/staffGreeting';

type MediaTab = 'designs' | 'studio' | 'weekly_media';

const DESIGN_STATUS_META: Record<DesignStatus, { label: string; tone: string }> = {
  pending: { label: 'طلب جديد', tone: 'bg-amber-500/15 text-amber-900' },
  in_design: { label: 'تحت التصميم', tone: 'bg-sky-500/15 text-sky-900' },
  completed: { label: 'مكتمل وجاهز', tone: 'bg-emerald-600/15 text-emerald-900' },
};

export const MediaPortal: React.FC = () => {
  const {
    session,
    designRequests,
    updateDesignStatus,
    designerPhone,
    setDesignerPhone,
  } = useGhiras();

  const [activeTab, setActiveTab] = useState<MediaTab>('designs');
  const [statusFilter, setStatusFilter] = useState<'all' | DesignStatus>('all');

  const counts = useMemo(() => {
    const pending = designRequests.filter((d) => d.status === 'pending').length;
    const inDesign = designRequests.filter((d) => d.status === 'in_design').length;
    const completed = designRequests.filter((d) => d.status === 'completed').length;
    return { total: designRequests.length, pending, inDesign, completed };
  }, [designRequests]);

  const filteredDesigns = useMemo(() => {
    if (statusFilter === 'all') return designRequests;
    return designRequests.filter((d) => d.status === statusFilter);
  }, [designRequests, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Header Summary Card */}
      <section className="glass-panel rounded-[28px] p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold text-emerald-800">
            <Sparkles size={15} />
            <span>{getStaffGreeting(session?.displayName)} · بوابة المسؤول الإعلامي</span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0b261d]">
            إدارة التصاميم والمقاطع الأسبوعية
          </h1>
          <p className="text-xs sm:text-sm text-[#4a695c] max-w-2xl">
            استقبال طلبات التصاميم الواردة من المجموعات ومتابعة تنفيذها، وإضافة مقطع اليوتيوب
            الأسبوعي ومنشور الإنستغرام الظاهرين في بوابة أولياء الأمور.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
          <div className="rounded-2xl bg-amber-500/12 border border-amber-500/25 px-4 py-3 text-center">
            <span className="font-display font-extrabold text-2xl text-amber-900 tabular-nums block">
              {counts.pending}
            </span>
            <span className="text-[11px] font-bold text-amber-950">طلبات جديدة</span>
          </div>
          <div className="rounded-2xl bg-sky-500/12 border border-sky-500/25 px-4 py-3 text-center">
            <span className="font-display font-extrabold text-2xl text-sky-900 tabular-nums block">
              {counts.inDesign}
            </span>
            <span className="text-[11px] font-bold text-sky-950">تحت التصميم</span>
          </div>
          <div className="rounded-2xl bg-emerald-600/12 border border-emerald-600/25 px-4 py-3 text-center">
            <span className="font-display font-extrabold text-2xl text-emerald-900 tabular-nums block">
              {counts.completed}
            </span>
            <span className="text-[11px] font-bold text-emerald-950">مكتملة</span>
          </div>
        </div>
      </section>

      {/* Main Navigation Tabs */}
      <div className="glass-panel rounded-2xl p-1.5 inline-flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setActiveTab('designs')}
          className={`min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'designs'
              ? 'bg-[#0b5d44] text-white shadow-sm'
              : 'text-[#28473b] hover:bg-white/80'
          }`}
        >
          <Palette size={16} />
          <span>طلبات التصاميم</span>
          {counts.pending > 0 && (
            <span
              className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold tabular-nums ${
                activeTab === 'designs'
                  ? 'bg-white/25 text-white'
                  : 'bg-amber-500/20 text-amber-950'
              }`}
            >
              {counts.pending}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('studio')}
          className={`min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'studio'
              ? 'bg-[#0b5d44] text-white shadow-sm'
              : 'text-[#28473b] hover:bg-white/80'
          }`}
        >
          <Wand2 size={16} />
          <span>استوديو التصاميم</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('weekly_media')}
          className={`min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'weekly_media'
              ? 'bg-[#0b5d44] text-white shadow-sm'
              : 'text-[#28473b] hover:bg-white/80'
          }`}
        >
          <PlaySquare size={16} />
          <span>مقطع الأسبوع لأولياء الأمور</span>
        </button>
      </div>

      {/* TAB 1: Design Requests */}
      {activeTab === 'designs' && (
        <section className="glass-panel rounded-[28px] p-5 sm:p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b glass-divider">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: `الكل (${counts.total})` },
                  { id: 'pending', label: `جديد (${counts.pending})` },
                  { id: 'in_design', label: `تحت التصميم (${counts.inDesign})` },
                  { id: 'completed', label: `مكتمل (${counts.completed})` },
                ] as { id: 'all' | DesignStatus; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStatusFilter(item.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                    statusFilter === item.id
                      ? 'bg-[#0b5d44] text-white'
                      : 'bg-white/70 text-[#28473b] hover:bg-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 rounded-2xl bg-white/75 border border-white/90 px-3.5 py-2 shrink-0">
              <MessageCircle size={16} className="text-[#25D366] shrink-0" />
              <label
                htmlFor="media-designer-wa-phone"
                className="text-xs font-bold text-[#375549] whitespace-nowrap"
              >
                رقم واتساب المصمم:
              </label>
              <input
                id="media-designer-wa-phone"
                type="text"
                dir="ltr"
                value={designerPhone}
                onChange={(e) => setDesignerPhone(e.target.value)}
                placeholder="055 888 9900"
                className="w-36 glass-input rounded-lg px-2.5 py-1 text-xs font-bold text-[#0b261d] tabular-nums"
              />
            </div>
          </div>

          {filteredDesigns.length === 0 ? (
            <div className="py-12 text-center space-y-2 text-[#4a695c]">
              <Clock size={28} className="mx-auto text-emerald-700/60" />
              <p className="font-bold text-sm">لا توجد طلبات تصاميم ضمن هذا التصنيف حالياً.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredDesigns.map((req) => {
                const meta = DESIGN_STATUS_META[req.status];
                const groupInfo = GROUP_MAP[req.groupId];
                const matchedSupervisor =
                  groupInfo.supervisors.find((s) => s.name === req.requestedBy) ??
                  groupInfo.supervisors[0];

                const designerMessage = [
                  'السلام عليكم ورحمة الله وبركاته، طلب تصميم من المسؤول الإعلامي بمشروع غراس:',
                  `• عنوان التصميم: ${req.title}`,
                  `• المجموعة: ${groupInfo.name}`,
                  `• نوع التصميم: ${req.designType}`,
                  `• المقاس: ${req.dimensions}`,
                  req.deadline ? `• الموعد المطلوب: ${req.deadline}` : '',
                  `• التفاصيل والمحتوى: ${req.details}`,
                  `• مقدم الطلب: ${req.requestedBy}`,
                ]
                  .filter(Boolean)
                  .join('\n');

                const supervisorMessage = [
                  `السلام عليكم ${req.requestedBy}،`,
                  `بخصوص طلب التصميم "${req.title}" لمجموعة ${groupInfo.name}:`,
                  `• الحالة الحالية: ${meta.label}`,
                  `• النوع: ${req.designType} (${req.dimensions})`,
                ].join('\n');

                return (
                  <article
                    key={req.id}
                    className="rounded-2xl bg-white/75 border border-white/90 p-5 space-y-3.5 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-display font-extrabold text-base text-[#0b261d] block">
                            {req.title}
                          </span>
                          <span className="text-xs text-[#4a695c]">
                            مجموعة {groupInfo.name} · {req.requestedBy} · {req.createdAt}
                          </span>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 ${meta.tone}`}
                        >
                          {meta.label}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-[#28473b]">
                        <span>النوع: {req.designType}</span>
                        <span>المقاس: {req.dimensions}</span>
                        {req.deadline && <span>الموعد: {req.deadline}</span>}
                        {req.deliveryWindow && (
                          <span
                            className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold ${
                              req.deliveryWindow === 'next_week'
                                ? 'bg-amber-500/18 text-amber-950'
                                : 'bg-emerald-600/12 text-emerald-900'
                            }`}
                          >
                            {getDeliveryWindowLabel(req.deliveryWindow)}
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-[#4a695c] leading-relaxed">{req.details}</p>
                    </div>

                    <div className="pt-3 border-t glass-divider space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={buildWhatsAppUrl(designerPhone, designerMessage)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors shadow-xs"
                        >
                          <MessageCircle size={14} />
                          <span>إرسال للمصمم</span>
                        </a>
                        {matchedSupervisor?.phone && (
                          <a
                            href={buildWhatsAppUrl(matchedSupervisor.phone, supervisorMessage)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3.5 py-1.5 rounded-xl bg-white/90 border border-emerald-700/25 text-emerald-900 hover:bg-emerald-50 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                          >
                            <MessageCircle size={14} className="text-emerald-700" />
                            <span>تواصل مع المشرف</span>
                          </a>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {req.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => updateDesignStatus(req.id, 'in_design')}
                            className="px-3 py-1.5 rounded-xl bg-sky-700 text-white text-xs font-bold cursor-pointer hover:bg-sky-800"
                          >
                            بدء التصميم
                          </button>
                        )}
                        {req.status !== 'completed' ? (
                          <button
                            type="button"
                            onClick={() => updateDesignStatus(req.id, 'completed')}
                            className="px-3 py-1.5 rounded-xl bg-[#0b5d44] text-white text-xs font-bold cursor-pointer hover:bg-[#084c37] inline-flex items-center gap-1"
                          >
                            <CheckCircle2 size={13} />
                            <span>اعتماد الاكتمال</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => updateDesignStatus(req.id, 'in_design')}
                            className="px-3 py-1.5 rounded-xl bg-white/85 border border-[#0b261d]/15 text-[#375549] text-xs font-bold cursor-pointer hover:bg-white"
                          >
                            إعادة للمراجعة
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: Branded Design Studio (PNG + Canva SVG) */}
      {activeTab === 'studio' && <DesignStudio />}

      {/* TAB 3: Weekly YouTube & Instagram Recap for Parents */}
      {activeTab === 'weekly_media' && <WeeklyMediaManager />}
    </div>
  );
};
