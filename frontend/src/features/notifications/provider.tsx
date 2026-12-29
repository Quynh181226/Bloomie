import { type Href, useRouter } from 'expo-router';
import { createContext, type ReactNode, use, useCallback, useEffect, useState } from 'react';

import { useSession } from '@/features/auth/session';

import { notificationsService } from './service';
import type { Inbox, Notification } from './types';

type State = {
  /** Chưa tải xong thì null. */
  inbox: Inbox | null;
  /** Giờ của lần tải gần nhất, để ghi "Hôm nay". */
  now: number;
  failed: boolean;
  reload: () => Promise<void>;
  /** Đánh dấu đã đọc rồi mở màn liên quan (sitemap N3). */
  open: (notification: Notification) => void;
};

const REFRESH = 60_000;
const NotificationsContext = createContext<State | null>(null);

/** Hộp thư của người đang đăng nhập, dùng chung cho chuông và danh sách. Tự hỏi lại mỗi phút. */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user, setPlace } = useSession();
  const [inbox, setInbox] = useState<Inbox | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [failed, setFailed] = useState(false);
  const reload = useCallback(
    () =>
      notificationsService.mine().then(
        (next) => {
          setInbox(next);
          setNow(Date.now());
          setFailed(false);
        },
        () => setFailed(true),
      ),
    [],
  );
  useEffect(() => {
    void reload();
    const tick = setInterval(reload, REFRESH);
    return () => clearInterval(tick);
  }, [reload]);

  function open(notification: Notification) {
    if (!notification.readAt) {
      const readAt = new Date().toISOString();
      setInbox(
        (old) =>
          old && {
            unread: Math.max(0, old.unread - 1),
            notifications: old.notifications.map((n) => (n.id === notification.id ? { ...n, readAt } : n)),
          },
      );
      // Mất mạng thì lần tải sau hiện lại là chưa đọc.
      notificationsService.read(notification.id).catch(() => {});
    }
    const link = notification.deepLink;
    if (!link) return;
    // Quản lý trông hai nơi: mở đúng nơi có chuyện.
    const place = user?.places.find((p) => link.endsWith(`place=${p.id}`));
    if (place) setPlace(place);
    router.push(link as Href);
  }

  return <NotificationsContext value={{ inbox, now, failed, reload, open }}>{children}</NotificationsContext>;
}

export function useNotifications() {
  const value = use(NotificationsContext);
  if (!value) throw new Error('useNotifications phải nằm trong NotificationsProvider');
  return value;
}
