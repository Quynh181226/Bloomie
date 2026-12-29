import type { Metadata } from 'expo-router/server';

import { TermsScreen } from '@/features/shop/screens/help';

export function generateMetadata(): Metadata {
  return { title: 'Bảo mật và điều khoản | Bloomie', description: 'Bloomie lưu gì, dùng để làm gì và quyền của bạn.' };
}

export default TermsScreen;
