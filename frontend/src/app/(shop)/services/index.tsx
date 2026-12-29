import type { Metadata } from 'expo-router/server';

import { ServicesScreen } from '@/features/shop/screens/services';

export function generateMetadata(): Metadata {
  return { title: 'Dịch vụ | Bloomie', description: 'Tư vấn da và phối đồ miễn phí tại 3 cửa hàng Bloomie ở Hà Nội.' };
}

export default ServicesScreen;
