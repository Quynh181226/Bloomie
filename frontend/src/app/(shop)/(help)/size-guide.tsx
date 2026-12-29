import type { Metadata } from 'expo-router/server';

import { SizeGuideScreen } from '@/features/shop/screens/help';

export function generateMetadata(): Metadata {
  return { title: 'Chọn size | Bloomie', description: 'Bảng size áo, đầm, quần, chân váy và giày ở Bloomie.' };
}

export default SizeGuideScreen;
