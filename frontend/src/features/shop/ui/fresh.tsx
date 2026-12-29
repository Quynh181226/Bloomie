import { usePathname } from 'expo-router';
import { Fragment, type ReactNode, useEffect } from 'react';

import { ClosedScreen, LoadingScreen, OfflineScreen } from '../screens/errors';
import { PRODUCTS, SITE, startShop, useBoot } from '../store';

/** Không có server thì các trang này không làm được gì. */
const NEEDS_SERVER = /^\/(account|orders|cart|checkout|login|register|forgot-password|services\/booking)(\/|$)/;
/** Web tạm nghỉ thì khách vẫn xem được đơn đã đặt và đọc quy định. */
const STILL_OPEN = /^\/(account|orders|login|register|forgot-password|checkout\/(payment|success)|size-guide|shipping|returns|faq|stores|about|terms)(\/|$)/;

/** "06:00", hoặc "06:00 ngày 28/12" khi không phải hôm nay. */
function untilText(iso: string) {
  const at = new Date(iso);
  const time = at.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const day = `${String(at.getDate()).padStart(2, '0')}/${String(at.getMonth() + 1).padStart(2, '0')}`;
  return at.toDateString() === new Date().toDateString() ? time : `${time} ngày ${day}`;
}

export function useStartShop() {
  useEffect(() => void startShop(), []);
}

/** Bọc từng trang của website: chờ hàng về, báo mất mạng, báo tạm nghỉ, và dựng lại khi hàng hoặc giá vừa đổi. */
export function Fresh({ children }: { children: ReactNode }) {
  const { phase, version } = useBoot();
  const path = usePathname();
  if (phase === 'failed' && (!PRODUCTS.length || NEEDS_SERVER.test(path))) return <OfflineScreen onRetry={startShop} />;
  if (phase !== 'loading' && SITE.reopenAt && new Date(SITE.reopenAt) > new Date() && !STILL_OPEN.test(path)) return <ClosedScreen until={untilText(SITE.reopenAt)} />;
  if (phase === 'loading' && !PRODUCTS.length) return <LoadingScreen />;
  return <Fragment key={version}>{children}</Fragment>;
}
