import type { Metadata } from 'expo-router/server';

import { WriteReviewScreen } from '@/features/shop/screens/write-review';

export function generateMetadata(): Metadata {
  return { title: 'Viết đánh giá | Bloomie', robots: { index: false } };
}

export default WriteReviewScreen;
