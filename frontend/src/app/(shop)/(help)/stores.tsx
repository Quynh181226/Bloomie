import type { Metadata } from 'expo-router/server';

import { StoresScreen } from '@/features/shop/screens/stores';

export function generateMetadata(): Metadata {
  return { title: 'Cửa hàng và liên hệ | Bloomie', description: 'Địa chỉ, giờ mở cửa và cách liên hệ 3 cửa hàng Bloomie ở Hà Nội.' };
}

export default StoresScreen;
