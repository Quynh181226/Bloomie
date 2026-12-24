import type { Metadata } from 'expo-router/server';

import { PaymentScreen } from '@/features/shop/screens/order-result';

export function generateMetadata(): Metadata {
  return { title: 'Chuyển khoản | Bloomie', robots: { index: false } };
}

export default PaymentScreen;
