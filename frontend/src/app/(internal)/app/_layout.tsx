import { Redirect, Slot } from 'expo-router';

import { useSession } from '@/features/auth/session';
import { NotificationsProvider } from '@/features/notifications/provider';

/** App nhân viên trên điện thoại (màn M-xx). */
export default function StaffAppLayout() {
  const { user } = useSession();
  if (!user) return <Redirect href="/admin/login?from=app" />;
  return (
    <NotificationsProvider>
      <Slot />
    </NotificationsProvider>
  );
}
