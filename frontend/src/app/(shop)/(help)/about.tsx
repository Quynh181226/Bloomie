import type { Metadata } from 'expo-router/server';

import { AboutScreen } from '@/features/shop/screens/help';

export function generateMetadata(): Metadata {
  return { title: 'Về Bloomie | Bloomie', description: 'Bloomie bán quần áo, phụ kiện và mỹ phẩm, có 3 cửa hàng ở Hà Nội.' };
}

export default AboutScreen;
