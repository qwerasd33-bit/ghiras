import { SemesterCalendarEvent } from '../types/ghiras';

const SENT_REMINDERS_KEY = 'ghiras_sent_reminders_v1';

export function isNotificationsSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (!isNotificationsSupported()) return 'unsupported';
  return Notification.permission;
}

export async function requestMobileNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (!isNotificationsSupported()) return 'unsupported';
  try {
    return await Notification.requestPermission();
  } catch {
    return 'denied';
  }
}

function getSentSet(): Set<string> {
  try {
    const raw = localStorage.getItem(SENT_REMINDERS_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function markSent(key: string): void {
  try {
    const set = getSentSet();
    set.add(key);
    localStorage.setItem(SENT_REMINDERS_KEY, JSON.stringify(Array.from(set).slice(-100)));
  } catch {
    // Ignore storage issues
  }
}

export function sendBrowserNotification(title: string, body: string, tag?: string): boolean {
  if (!isNotificationsSupported() || Notification.permission !== 'granted') return false;
  try {
    const notif = new Notification(title, {
      body,
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      tag,
      dir: 'rtl',
      lang: 'ar',
    });
    notif.onclick = () => {
      window.focus();
      notif.close();
    };
    return true;
  } catch {
    return false;
  }
}

function daysBetweenToday(isoDate: string): number {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return 999;
  const target = new Date(y, m - 1, d).getTime();
  return Math.round((target - todayStart) / (1000 * 60 * 60 * 24));
}

export function checkAndDispatchDueReminders(events: SemesterCalendarEvent[]): number {
  if (!isNotificationsSupported() || Notification.permission !== 'granted') return 0;
  const sent = getSentSet();
  const todayKey = new Date().toISOString().slice(0, 10);
  let dispatched = 0;

  // 1) Calendar event reminders
  events.forEach((ev) => {
    if (!ev.reminderEnabled) return;
    const daysAhead = ev.reminderDaysBefore ?? 1;
    const diff = daysBetweenToday(ev.startDate);
    if (diff >= 0 && diff <= daysAhead) {
      const key = `ev:${ev.id}:${todayKey}`;
      if (!sent.has(key)) {
        const whenLabel = diff === 0 ? 'اليوم' : diff === 1 ? 'غداً' : `بعد ${diff} أيام`;
        const body = ev.reminderNote?.trim() || `${ev.title} (${whenLabel}${ev.timeLabel ? ` · ${ev.timeLabel}` : ''})`;
        if (sendBrowserNotification(`تذكير رزنامة غراس — ${ev.title}`, body, key)) {
          markSent(key);
          dispatched += 1;
        }
      }
    }
  });

  // 2) Weekly Wednesday cutoff reminder (Wed morning) & Friday evening meeting reminder
  const day = new Date().getDay();
  if (day === 3) {
    const wedKey = `wed-cutoff:${todayKey}`;
    if (!sent.has(wedKey)) {
      if (
        sendBrowserNotification(
          'تذكير غراس: آخر يوم لطلبات الأسبوع',
          'طلبات التصاميم والمشتريات بعد اليوم الأربعاء تُجدوَل للأسبوع الذي يليه.',
          wedKey
        )
      ) {
        markSent(wedKey);
        dispatched += 1;
      }
    }
  } else if (day === 5) {
    const friKey = `fri-meeting:${todayKey}`;
    if (!sent.has(friKey)) {
      if (
        sendBrowserNotification(
          'تذكير غراس: لقاء السبت غداً',
          'راجع الجدول الأسبوعي، قائمة مهام اللقاء، وتحضير مجموعتك.',
          friKey
        )
      ) {
        markSent(friKey);
        dispatched += 1;
      }
    }
  }

  return dispatched;
}
