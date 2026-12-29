import type { Metadata } from 'expo-router/server';

import { FavoritesScreen } from '@/features/shop/screens/account';

export function generateMetadata(): Metadata {
  return { title: 'Yêu thích | Bloomie', robots: { index: false } };
}

export default FavoritesScreen;
