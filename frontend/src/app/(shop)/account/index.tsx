import type { Metadata } from 'expo-router/server';

import { MyOrdersScreen } from '@/features/shop/screens/account';

export function generateMetadata(): Metadata {
  return { title: 'Đơn hàng | Bloomie', robots: { index: false } };
}

export default MyOrdersScreen;
