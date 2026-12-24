import { Redirect, Slot } from 'expo-router';

import { useEffect } from 'react';

import { watchIdle } from '@/features/kiosk/idle';
import { useTerminal } from '@/features/kiosk/terminal';
import { AdminShell } from '@/features/admin/shell';
import { useSession } from '@/features/auth/session';

export default function AdminLayout() {
  const { user, signOut } = useSession();
  const terminal = useTerminal();
  useEffect(() => {
    if (terminal && user) return watchIdle(document, signOut);
  }, [terminal, user, signOut]);
  if (!user) return <Redirect href={terminal ? '/pos' : '/admin/login'} />;
  return (
    <AdminShell user={user}>
      <Slot />
    </AdminShell>
  );
}
