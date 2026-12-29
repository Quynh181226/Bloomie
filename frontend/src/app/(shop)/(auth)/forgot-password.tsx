import type { Metadata } from 'expo-router/server';

import { ForgotScreen } from '@/features/shop/screens/auth';

export function generateMetadata(): Metadata {
  return { title: 'Quên mật khẩu | Bloomie', robots: { index: false } };
}

export default ForgotScreen;
