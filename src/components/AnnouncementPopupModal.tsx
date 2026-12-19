import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Bell, CheckCircle2, ChevronLeft, ChevronRight, Megaphone, X } from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import {
  getSessionRecipientIdentity,
  isAnnouncementReadBy,
  resolveAnnouncementBody,
} from '../utils/announcementFormat';

interface AnnouncementPopupModalProps {
  /** When true, opens the full inbox even if all announcements were already read. */
  inboxOpen: boolean;
  onCloseInbox: () => void;
}

export const AnnouncementPopupModal: React.FC<AnnouncementPopupModalProps> = ({
  inboxOpen,
  onCloseInbox,
}) => {
  const { session, activeStudentId, students, announcements, markAnnouncementRead } =
    useGhiras();

  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [cursorIdx, setCursorIdx] = useState(0);

  const identity = useMemo(
    () => getSessionRecipientIdentity(session, activeStudentId, students),
    [session, activeStudentId, students]
  );

  const myAnnouncements = useMemo(() => {
    if (!identity) return [];
    return announcements.filter((ann) => ann.recipients.some(identity.matchFn));
  }, [announcements, identity]);

  const unreadAnnouncements = useMemo(() => {
    if (!identity) return [];
    return myAnnouncements.filter(
      (ann) =>
        !isAnnouncementReadBy(ann, identity.key, identity.name) &&
        !dismissedIds.includes(ann.id)
    );
  }, [myAnnouncements, identity, dismissedIds]);

  const shouldShowAutoPopup = !inboxOpen && unreadAnnouncements.length > 0;
  const isOpen = inboxOpen || shouldShowAutoPopup;

  if (!identity || !isOpen || typeof document === 'undefined') {
    return null;
  }

  const list = inboxOpen ? myAnnouncements : unreadAnnouncements;
  const safeIdx = Math.min(cursorIdx, Math.max(0, list.length - 1));
  const current = list[safeIdx];

  const handleAcknowledge = () => {
    if (!current) return;
    markAnnouncementRead(current.id, identity.key);
    setDismissedIds((prev) => (prev.includes(current.id) ? prev : [...prev, current.id]));
    if (safeIdx >= list.length - 1) {
      setCursorIdx(0);
    }
    if (inboxOpen && list.length <= 1) {
      onCloseInbox();
    }
  };

  const handleClose = () => {
    if (shouldShowAutoPopup) {
      // Dismiss current popup for this session without losing unread status unless acknowledged
      setDismissedIds((prev) => {
        const next = new Set(prev);
        unreadAnnouncements.forEach((a) => next.add(a.id));
        return Array.from(next);
      });
    }
    setCursorIdx(0);
    onCloseInbox();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[115] flex items-center justify-center p-4 sm:p-6 bg-[#061e16]/55 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="الإعلانات والرسائل"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="glass-modal w-full max-w-lg max-h-[88vh] rounded-3xl flex flex-col overflow-hidden shadow-2xl border border-white/85">
        {/* Pinned Header */}
        <div className="px-6 py-4 bg-gradient-to-l from-[#0b5d44] to-[#0f766e] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/18 border border-white/30 flex items-center justify-center shrink-0">
              <Megaphone size={20} className="text-amber-200" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-emerald-100/90 truncate">
                {shouldShowAutoPopup ? 'إعلان جديد موجّه لك' : 'صندوق الإعلانات والرسائل'}
              </p>
              <h2 className="font-display font-extrabold text-lg leading-tight truncate">
                {current ? current.title : 'لا توجد إعلانات حالياً'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="إغلاق الإعلان"
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {!current ? (
            <div className="py-10 text-center space-y-2">
              <Bell size={32} className="mx-auto text-emerald-700/45" />
              <p className="font-bold text-sm text-[#0b261d]">لا توجد رسائل أو إعلانات موجّهة لك</p>
              <p className="text-xs text-[#567165]">
                عند إرسال الإدارة إعلاناً خاصاً أو جماعياً لك سيظهر هنا مباشرة.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4a695c]">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-emerald-900 bg-emerald-600/12 border border-emerald-700/20 px-2.5 py-0.5 rounded-lg">
                    من: {current.senderName}
                  </span>
                  <span>{current.senderRoleLabel}</span>
                </div>
                <span className="tabular-nums">{current.createdAt}</span>
              </div>

              <div className="rounded-2xl bg-white/85 border border-white p-5 shadow-xs space-y-2">
                <p className="text-[11px] font-bold text-amber-800">
                  إلى: {identity.name}
                </p>
                <p className="text-sm sm:text-base font-semibold text-[#0b261d] leading-8 whitespace-pre-wrap">
                  {resolveAnnouncementBody(current.bodyTemplate, identity.name)}
                </p>
              </div>

              {list.length > 1 && (
                <div className="flex items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    disabled={safeIdx === 0}
                    onClick={() => setCursorIdx((i) => Math.max(0, i - 1))}
                    className={`min-h-[36px] px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1 border ${
                      safeIdx === 0
                        ? 'opacity-40 cursor-not-allowed bg-white/50 border-white'
                        : 'bg-white/80 hover:bg-white border-white text-[#0b261d] cursor-pointer'
                    }`}
                  >
                    <ChevronRight size={15} />
                    <span>السابق</span>
                  </button>

                  <span className="text-xs font-bold text-[#375549] tabular-nums">
                    {safeIdx + 1} من {list.length}
                  </span>

                  <button
                    type="button"
                    disabled={safeIdx >= list.length - 1}
                    onClick={() => setCursorIdx((i) => Math.min(list.length - 1, i + 1))}
                    className={`min-h-[36px] px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1 border ${
                      safeIdx >= list.length - 1
                        ? 'opacity-40 cursor-not-allowed bg-white/50 border-white'
                        : 'bg-white/80 hover:bg-white border-white text-[#0b261d] cursor-pointer'
                    }`}
                  >
                    <span>التالي</span>
                    <ChevronLeft size={15} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Pinned Footer */}
        <div className="px-6 py-3.5 bg-white/60 border-t border-white/80 flex items-center justify-between gap-3 shrink-0">
          {current && !isAnnouncementReadBy(current, identity.key, identity.name) ? (
            <>
              <button
                type="button"
                onClick={handleClose}
                className="min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-bold text-[#375549] hover:bg-white/80 cursor-pointer transition-colors"
              >
                لاحقاً
              </button>
              <button
                type="button"
                onClick={handleAcknowledge}
                className="min-h-[40px] px-5 rounded-xl bg-[#0b5d44] hover:bg-[#084c37] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
              >
                <CheckCircle2 size={16} />
                <span>تمت القراءة</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleClose}
              className="min-h-[40px] px-5 rounded-xl bg-[#0b5d44] hover:bg-[#084c37] text-white text-xs sm:text-sm font-extrabold mr-auto cursor-pointer shadow-sm transition-colors"
            >
              إغلاق
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
