import type { Metadata } from 'expo-router/server';

import { SuccessScreen } from '@/features/shop/screens/order-result';

export function generateMetadata(): Metadata {
  return { title: 'Đã đặt hàng | Bloomie', robots: { index: false } };
}

export default SuccessScreen;
