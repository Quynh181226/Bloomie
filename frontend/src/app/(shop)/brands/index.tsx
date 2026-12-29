import type { Metadata } from 'expo-router/server';

import { BrandsScreen } from '@/features/shop/screens/brands';

export function generateMetadata(): Metadata {
  return { title: 'Thương hiệu | Bloomie', description: 'Các thương hiệu quần áo, phụ kiện và mỹ phẩm bán ở Bloomie.' };
}

export default BrandsScreen;
