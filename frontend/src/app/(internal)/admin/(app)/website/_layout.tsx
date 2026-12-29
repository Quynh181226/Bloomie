import { Slot } from 'expo-router';

import { WebAdminProvider } from '@/features/web-admin/provider';

export default function WebsiteLayout() {
  return (
    <WebAdminProvider>
      <Slot />
    </WebAdminProvider>
  );
}
