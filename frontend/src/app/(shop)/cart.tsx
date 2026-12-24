import type { Metadata } from 'expo-router/server';

import { CartScreen } from '@/features/shop/screens/cart';

export function generateMetadata(): Metadata {
  return { title: 'Giỏ hàng | Bloomie', robots: { index: false } };
}

export default CartScreen;
