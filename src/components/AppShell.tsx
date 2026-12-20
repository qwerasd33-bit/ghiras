import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BellRing,
  CheckCircle2,
  LogOut,
  RotateCcw,
  X,
} from 'lucide-react';
import { AnnouncementPopupModal } from './AnnouncementPopupModal';
import { OfflineIndicator } from './OfflineIndicator';
import { PWAInstallButton } from './PWAInstallButton';
import { useGhiras } from '../context/GhirasContext';
import { GROUP_MAP, OFFICIAL_LOGOS } from '../data/seedData';
import { RoleId } from '../types/ghiras';
import {
  getSessionRecipientIdentity,
  isAnnouncementReadBy,
} from '../utils/announcementFormat';
import {
  checkAndDispatchDueReminders,
  getNotificationPermission,
  isNotificationsSupported,
  requestMobileNotificationPermission,
} from '../utils/mobileReminders';

const ROLE_LABELS: Record<RoleId, string> = {
  student: 'بوابة الطالب',
  parent: 'بوابة ولي الأمر',
  supervisor: 'بوابة المشرف',
  committee: 'لجنة الفعاليات',
  finance: 'بوابة المسؤول المالي',
  support: 'إدارة الخدمات المساندة',
  media: 'بوابة المسؤول الإعلامي',
  consultant: 'بوابة المستشار التربوي',
  admin: 'إدارة غراس — تكوين القيم',
};

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    session,
    activeStudentId,
    students,
    announcements,
    calendarEvents,
    activeSemester,
    logoutToGateway,
    toasts,
    dismissToast,
    notify,
    resetDemoData,
  } = useGhiras();

  const [inboxOpen, setInboxOpen] = useState(false);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>(
    () => getNotificationPermission()
  );

  useEffect(() => {
    if (notifPermission === 'granted') {
      checkAndDispatchDueReminders(calendarEvents);
    }
  }, [calendarEvents, notifPermission]);

  const handleEnableReminders = async () => {
    const result = await requestMobileNotificationPermission();
    setNotifPermission(result);
    if (result === 'granted') {
      const sent = checkAndDispatchDueReminders(calendarEvents);
      notify(
        sent > 0
          ? `تم تفعيل تنبيهات الجوال وإرسال ${sent} تذكير مستحق.`
          : 'تم تفعيل تنبيهات الجوال التلقائية للرزنامة والتذكير الأسبوعي.'
      );
    } else if (result === 'denied') {
      notify('تم حظر التنبيهات في المتصفح — يمكنك تفعيلها من إعدادات الموقع.', 'amber');
    } else {
      notify('المتصفح الحالي لا يدعم إشعارات الجوال المباشرة.', 'amber');
    }
  };

  const recipientIdentity = useMemo(
    () => getSessionRecipientIdentity(session, activeStudentId, students),
    [session, activeStudentId, students]
  );

  const unreadAnnouncementCount = useMemo(() => {
    if (!recipientIdentity) return 0;
    return announcements.filter(
      (a) =>
        a.recipients.some(recipientIdentity.matchFn) &&
        !isAnnouncementReadBy(a, recipientIdentity.key, recipientIdentity.name)
    ).length;
  }, [announcements, recipientIdentity]);

  const roleLabel = session ? ROLE_LABELS[session.role] : '';
  const groupName = session?.groupId ? GROUP_MAP[session.groupId]?.name : null;

  return (
    <div className="min-h-screen relative text-[#0b261d] flex flex-col">
      {/* Ambient Liquid Mesh Gradient Canvas */}
      <div className="ambient-canvas" aria-hidden="true">
        <div className="ambient-orb ambient-orb-1" />
        <div className="ambient-orb ambient-orb-2" />
        <div className="ambient-orb ambient-orb-3" />
        <div className="ambient-orb ambient-orb-4" />
      </div>

      {/* Liquid Glass Top Navigation Bar (Clean 3-Zone Contract) */}
      <header className="sticky top-0 z-30 glass-nav">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 sm:h-[72px] flex items-center justify-between gap-4 lg:gap-8">
            {/* Zone 1: Brand Wordmark with Official Ghiras Logo */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-white/95 border border-white shadow-sm flex items-center justify-center overflow-hidden p-1">
                <img
                  src={OFFICIAL_LOGOS.ghiras}
                  alt="شعار مشروع غراس"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-display font-extrabold text-xl sm:text-2xl tracking-tight text-[#0b261d] whitespace-nowrap">
                غراس
              </span>
            </div>

            {/* Zone 2: Signed-In Context Identity */}
            {session && (
              <div className="hidden md:flex items-center gap-2 text-sm text-[#28473b] min-w-0">
                <span className="font-bold text-[#0b261d] truncate max-w-[260px]">
                  {session.displayName}
                </span>
                <span aria-hidden="true" className="text-[#6e8a7d]">·</span>
                <span className="text-emerald-800 font-bold whitespace-nowrap">{roleLabel}</span>
                {groupName && (
                  <>
                    <span aria-hidden="true" className="text-[#6e8a7d]">·</span>
                    <span className="font-bold text-amber-800 whitespace-nowrap">
                      مجموعة {groupName}
                    </span>
                  </>
                )}
                <span aria-hidden="true" className="text-[#6e8a7d]">·</span>
                <span className="font-bold text-[#375549] truncate max-w-[190px]">
                  {activeSemester.name}
                </span>
              </div>
            )}

            {/* Zone 3: Umbrella Logo + Switch Portal / Logout */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="hidden sm:flex items-center gap-2 pl-1">
                <div className="w-9 h-9 rounded-xl bg-white/95 border border-white shadow-sm overflow-hidden p-0.5 flex items-center justify-center">
                  <img
                    src={OFFICIAL_LOGOS.takween}
                    alt="شعار برامج شركة تكوين القيم"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>

              <PWAInstallButton />

              {isNotificationsSupported() && notifPermission !== 'granted' && (
                <button
                  type="button"
                  onClick={handleEnableReminders}
                  title="تفعيل تذكيرات الجوال"
                  className="glass-control h-10 w-10 sm:w-auto sm:px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold text-[#28473b] hover:text-[#0b261d] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <BellRing size={14} className="text-amber-600" />
                  <span className="hidden xl:inline">تفعيل التذكيرات</span>
                </button>
              )}

              {recipientIdentity && (
                <button
                  type="button"
                  onClick={() => setInboxOpen(true)}
                  title="الإعلانات والرسائل"
                  className="relative glass-control h-10 w-10 sm:w-auto sm:px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold text-[#28473b] hover:text-[#0b261d] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Bell size={15} className={unreadAnnouncementCount > 0 ? 'text-amber-600' : 'text-emerald-700'} />
                  <span className="hidden xl:inline">الإعلانات</span>
                  {unreadAnnouncementCount > 0 && (
                    <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                      {unreadAnnouncementCount}
                    </span>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={resetDemoData}
                title="إعادة ضبط البيانات التجريبية"
                className="glass-control h-10 w-10 sm:w-auto sm:px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold text-[#28473b] hover:text-[#0b261d] cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw size={14} className="text-emerald-700" />
                <span className="hidden xl:inline">إعادة الضبط</span>
              </button>

              <button
                type="button"
                onClick={logoutToGateway}
                className="h-10 px-3.5 sm:px-4 rounded-xl bg-[#0b5d44] text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 hover:bg-[#084c37] transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm"
              >
                <LogOut size={15} />
                <span>تبديل البوابة</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="relative flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        {children}
      </main>

      {/* Quiet Glass Footer */}
      <footer className="relative mt-10 border-t border-white/60 bg-white/30 backdrop-blur-md">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#466357]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-white/95 border border-white p-0.5 flex items-center justify-center shadow-xs">
              <img
                src={OFFICIAL_LOGOS.ghiras}
                alt="غراس"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="w-8 h-8 rounded-xl bg-white/95 border border-white p-0.5 flex items-center justify-center shadow-xs">
              <img
                src={OFFICIAL_LOGOS.takween}
                alt="برامج شركة تكوين القيم"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="font-medium text-[#1b3a2e]">
              مشروع غراس التربوي · أحد برامج شركة تكوين القيم
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[#567165]">
            <span>قبس 1 و2</span>
            <span aria-hidden="true">·</span>
            <span>مجد 1 و2</span>
            <span aria-hidden="true">·</span>
            <span>باسل 1 و2</span>
            <span aria-hidden="true">·</span>
            <span>سمو</span>
            <span aria-hidden="true">·</span>
            <span>تميز</span>
          </div>
        </div>
      </footer>

      {/* Floating Liquid Glass Toasts */}
      <div
        aria-live="polite"
        className="fixed bottom-5 left-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto glass-modal rounded-2xl px-4 py-3.5 flex items-start gap-3 text-sm font-medium text-[#0b261d]"
          >
            <CheckCircle2
              size={18}
              className={`shrink-0 mt-0.5 ${
                toast.tone === 'amber' ? 'text-amber-600' : 'text-emerald-600'
              }`}
            />
            <span className="flex-1 leading-relaxed">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="إغلاق التنبيه"
              className="text-[#5b7569] hover:text-[#0b261d] p-0.5 rounded-lg cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>
        ))}
      </div>

      {/* Targeted Personalized Announcements Popup & Inbox */}
      <AnnouncementPopupModal
        inboxOpen={inboxOpen}
        onCloseInbox={() => setInboxOpen(false)}
      />

      <OfflineIndicator />
    </div>
  );
};
