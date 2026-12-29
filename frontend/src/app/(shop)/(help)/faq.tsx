import type { Metadata } from 'expo-router/server';

import { FaqScreen } from '@/features/shop/screens/help';

export function generateMetadata(): Metadata {
  return { title: 'Câu hỏi thường gặp | Bloomie', description: 'Trả lời các câu hay hỏi khi mua hàng ở Bloomie.' };
}

export default FaqScreen;
