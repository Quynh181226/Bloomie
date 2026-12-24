import type { Metadata } from 'expo-router/server';

import { ListScreen } from '@/features/shop/screens/list';
import { PRODUCTS } from '@/features/shop/store';

export function generateMetadata(): Metadata {
  return { title: 'Khuyến mãi | Bloomie', description: 'Các món đang giảm giá ở Bloomie.' };
}

export default function SalePage() {
  return <ListScreen title="Khuyến mãi" note="Giảm giá đến 31/12." products={PRODUCTS.filter((p) => p.was)} />;
}
