import type { Metadata } from 'expo-router/server';

import { RegisterScreen } from '@/features/shop/screens/auth';

export function generateMetadata(): Metadata {
  return { title: 'Đăng ký | Bloomie', robots: { index: false } };
}

export default RegisterScreen;
