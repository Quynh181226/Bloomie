import { Slot } from 'expo-router';

import { SettingsProvider } from '@/features/settings/settings';

export default function SettingsLayout() {
  return (
    <SettingsProvider>
      <Slot />
    </SettingsProvider>
  );
}
