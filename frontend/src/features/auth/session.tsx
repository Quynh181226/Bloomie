import { createContext, type ReactNode, use, useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';

import { Logo } from '@/components/brand/logo';

import { authService } from './service';
import type { Place, User } from './types';

type Session = {
  /** Người đã vào được bên trong. */
  user: User | null;
  /** Đăng nhập đúng nhưng còn phải đặt mật khẩu của riêng mình. Giữ mật khẩu vừa nhập để đổi. */
  pending: { user: User; password: string } | null;
  /** Email đang chờ nhập mã đặt lại mật khẩu. Không đưa email lên thanh địa chỉ. */
  reset: { email: string; expiresAt: Date } | null;
  /** Nơi Chủ đang xem, null là tất cả. Người khác luôn xem nơi mình làm. */
  place: Place | null;
  setPlace: (place: Place | null) => void;
  /** Đang hiện thông báo thành công, sắp mở trang bên trong. */
  entering: boolean;
  /** Xong khi trang bên trong đã mở, hoặc khi đã chuyển sang bước đặt mật khẩu lần đầu. */
  signIn: (user: User, password: string) => Promise<void>;
  signOut: () => void;
  startReset: (reset: { email: string; expiresAt: Date } | null) => void;
};

const ENTER_DELAY = 700;

const SessionContext = createContext<Session | null>(null);

const firstPlace = (user: User) => (user.roles.includes('owner') ? null : (user.places[0] ?? null));

/** Người đang đăng nhập. Mở lại trang thì hỏi server xem phiên cũ còn dùng được không. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [restoring, setRestoring] = useState(true);
  const [pending, setPending] = useState<Session['pending']>(null);
  const [entering, setEntering] = useState(false);
  const [place, setPlace] = useState<Place | null>(null);
  const [reset, startReset] = useState<Session['reset']>(null);

  const leave = useCallback(() => {
    setUser(null);
    setPlace(null);
    startReset(null);
    setPending(null);
  }, []);
  const signOut = useCallback(() => {
    leave();
    authService.signOut();
  }, [leave]);

  useEffect(() => authService.onExpired(leave), [leave]);
  useEffect(() => {
    authService
      .restore()
      .then((found) => {
        if (!found) return;
        setUser(found);
        setPlace(firstPlace(found));
      })
      // Mất mạng thì hiện màn đăng nhập, phiên vẫn còn ở máy cho lần mở sau.
      .catch(() => {})
      .finally(() => setRestoring(false));
  }, []);

  if (restoring)
    return (
      <View className="flex-1 items-center justify-center bg-login" aria-busy aria-label="Đang mở Bloomie">
        <Logo width={170} />
      </View>
    );

  return (
    <SessionContext
      value={{
        user,
        pending,
        reset,
        place,
        setPlace,
        entering,
        startReset,
        async signIn(next, password) {
          if (next.mustSetUp) {
            setPending({ user: next, password });
            return;
          }
          setEntering(true);
          await new Promise((done) => setTimeout(done, ENTER_DELAY));
          // Đổi cùng lúc, để màn đang mở không kịp tự chuyển về bước trước.
          setUser(next);
          setPlace(firstPlace(next));
          setPending(null);
          startReset(null);
          setEntering(false);
        },
        signOut,
      }}>
      {children}
    </SessionContext>
  );
}

export function useSession() {
  const value = use(SessionContext);
  if (!value) throw new Error('useSession phải nằm trong SessionProvider');
  return value;
}
