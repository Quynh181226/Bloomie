import type { Metadata } from 'expo-router/server';

import { ProfileScreen } from '@/features/shop/screens/account-details';

export function generateMetadata(): Metadata {
  return { title: 'Hồ sơ | Bloomie', robots: { index: false } };
}

export default ProfileScreen;
