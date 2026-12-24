import type { Metadata } from 'expo-router/server';

import { HomeScreen } from '@/features/shop/screens/home';

export function generateMetadata(): Metadata {
  return {
    title: 'Bloomie | Thời trang, phụ kiện và mỹ phẩm',
    description: 'Quần áo, túi, giày, trang sức, trang điểm và chăm sóc da của 10 nhãn. Giao tận nhà trên toàn quốc.',
  };
}

export default HomeScreen;
