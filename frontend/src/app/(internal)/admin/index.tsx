import { Redirect } from 'expo-router';
import { Platform } from 'react-native';

import { useTerminal } from '@/features/kiosk/terminal';
import { homeOf } from '@/features/admin/menu';
import { useSession } from '@/features/auth/session';

export default function Index() {
  const { user } = useSession();
  const terminal = useTerminal();
  // App nhân viên mới có màn Việc của tôi. Xong M-01 thì đổi sang đó (N1).
  if (user && Platform.OS !== 'web') return <Redirect href="/app/tasks" />;
  return <Redirect href={user ? homeOf(user) : terminal ? '/pos' : '/admin/login'} />;
}
