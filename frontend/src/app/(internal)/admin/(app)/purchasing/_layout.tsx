import { Slot } from 'expo-router';

import { PurchasingProvider } from '@/features/purchasing/provider';

export default function PurchasingLayout() {
  return (
    <PurchasingProvider>
      <Slot />
    </PurchasingProvider>
  );
}
