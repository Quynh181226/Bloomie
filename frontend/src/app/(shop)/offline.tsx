import type { Metadata } from 'expo-router/server';

import { OfflineScreen } from '@/features/shop/screens/errors';

export function generateMetadata(): Metadata {
  return { title: 'Chưa tải được trang | Bloomie', robots: { index: false } };
}

export default OfflineScreen;
