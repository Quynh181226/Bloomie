import { Slot } from 'expo-router';

import { WebAdminProvider } from '@/features/web-admin/provider';

export default function SalesLayout() {
  return (
    <WebAdminProvider>
      <Slot />
    </WebAdminProvider>
  );
}
