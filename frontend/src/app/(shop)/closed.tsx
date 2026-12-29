import type { Metadata } from 'expo-router/server';

import { ClosedScreen } from '@/features/shop/screens/errors';

export function generateMetadata(): Metadata {
  return { title: 'Web tạm nghỉ | Bloomie', robots: { index: false } };
}

export default ClosedScreen;
