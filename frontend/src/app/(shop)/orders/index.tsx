import type { Metadata } from 'expo-router/server';

import { OrdersScreen } from '@/features/shop/screens/orders';

export function generateMetadata(): Metadata {
  return { title: 'Tra cứu đơn | Bloomie', robots: { index: false } };
}

export default OrdersScreen;
