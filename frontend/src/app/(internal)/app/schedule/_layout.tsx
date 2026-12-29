import { Slot } from 'expo-router';

import { RegistrationProvider } from '@/features/shifts/mine';

export default function ScheduleLayout() {
  return (
    <RegistrationProvider>
      <Slot />
    </RegistrationProvider>
  );
}
