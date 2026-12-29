import type { Metadata } from 'expo-router/server';

import { SearchScreen } from '@/features/shop/screens/search';

export function generateMetadata(): Metadata {
  return { title: 'Tìm kiếm | Bloomie', robots: { index: false } };
}

export default SearchScreen;
