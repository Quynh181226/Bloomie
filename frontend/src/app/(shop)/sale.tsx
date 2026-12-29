import type { Metadata } from 'expo-router/server';

import { SaleScreen } from '@/features/shop/screens/sale';

export function generateMetadata(): Metadata {
  return { title: 'Khuyến mãi | Bloomie', description: 'Các món đang giảm giá ở Bloomie.' };
}

export default SaleScreen;
