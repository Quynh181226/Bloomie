import { Slot } from 'expo-router';

import { CatalogProvider } from '@/features/products/catalog';

export default function ProductsLayout() {
  return (
    <CatalogProvider>
      <Slot />
    </CatalogProvider>
  );
}
