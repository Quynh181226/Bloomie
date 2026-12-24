import type { Metadata } from 'expo-router/server';

import { ListScreen } from '@/features/shop/screens/list';
import { findProducts } from '@/features/shop/store';
import { FEATURED } from '@/mocks/shop';

export function generateMetadata(): Metadata {
  return { title: 'Hàng mới | Bloomie', description: 'Hàng lên kệ trong 30 ngày gần đây ở Bloomie.' };
}

export default function NewPage() {
  return <ListScreen title="Hàng mới" note="Hàng lên kệ trong 30 ngày gần đây." products={findProducts(FEATURED.arrivals)} />;
}
