import { Slot } from 'expo-router';

import { StockProvider } from '@/features/stock/provider';

export default function InventoryLayout() {
  return (
    <StockProvider>
      <Slot />
    </StockProvider>
  );
}
