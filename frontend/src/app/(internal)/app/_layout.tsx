import { Redirect, Slot } from 'expo-router';

import { useSession } from '@/features/auth/session';

/** App nhân viên trên điện thoại (màn M-xx). */
export default function StaffAppLayout() {
  const { user } = useSession();
  return user ? <Slot /> : <Redirect href="/admin/login?from=app" />;
}
