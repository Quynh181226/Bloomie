import type { Metadata } from 'expo-router/server';

import { ReturnScreen } from '@/features/shop/screens/return';

export function generateMetadata(): Metadata {
  return { title: 'Đổi trả đơn hàng | Bloomie', robots: { index: false } };
}

export default ReturnScreen;
