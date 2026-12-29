import type { Metadata } from 'expo-router/server';

import { ReturnsScreen } from '@/features/shop/screens/returns';

export function generateMetadata(): Metadata {
  return { title: 'Đổi trả | Bloomie', robots: { index: false } };
}

export default ReturnsScreen;
