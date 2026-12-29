import type { Metadata } from 'expo-router/server';

import { BookingScreen } from '@/features/shop/screens/booking';

export function generateMetadata(): Metadata {
  return { title: 'Đặt lịch hẹn | Bloomie', description: 'Đặt lịch tư vấn da hoặc phối đồ miễn phí tại cửa hàng Bloomie.' };
}

export default BookingScreen;
