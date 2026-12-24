import type { Metadata } from 'expo-router/server';

import { CheckoutScreen } from '@/features/shop/screens/checkout';

export function generateMetadata(): Metadata {
  return { title: 'Đặt hàng | Bloomie', robots: { index: false } };
}

export default CheckoutScreen;
