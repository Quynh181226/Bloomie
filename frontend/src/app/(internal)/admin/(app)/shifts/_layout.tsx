import { Slot } from 'expo-router';

import { ShiftsProvider } from '@/features/shifts/provider';

export default function ShiftsLayout() {
  return (
    <ShiftsProvider>
      <Slot />
    </ShiftsProvider>
  );
}
