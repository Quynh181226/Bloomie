import type { Metadata } from 'expo-router/server';

import { ReturnPolicyScreen } from '@/features/shop/screens/help';

export function generateMetadata(): Metadata {
  return { title: 'Đổi trả | Bloomie', description: 'Món nào đổi trả được, trong bao lâu và làm thế nào.' };
}

export default ReturnPolicyScreen;
