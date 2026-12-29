import type { Metadata } from 'expo-router/server';

import { ShippingScreen } from '@/features/shop/screens/help';

export function generateMetadata(): Metadata {
  return { title: 'Giao hàng và thanh toán | Bloomie', description: 'Phí giao, thời gian giao và cách trả tiền khi mua ở Bloomie.' };
}

export default ShippingScreen;
