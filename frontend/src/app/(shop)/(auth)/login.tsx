import type { Metadata } from 'expo-router/server';

import { LoginScreen } from '@/features/shop/screens/auth';

export function generateMetadata(): Metadata {
  return { title: 'Đăng nhập | Bloomie', robots: { index: false } };
}

export default LoginScreen;
