import { Stack } from 'expo-router';

import { SessionProvider } from '@/features/auth/session';

/** Phần nội bộ: quản trị (/admin) và máy quầy (/pos). Khách mua hàng không đi qua phiên đăng nhập này. */
export default function InternalLayout() {
  return (
    <SessionProvider>
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />
    </SessionProvider>
  );
}
