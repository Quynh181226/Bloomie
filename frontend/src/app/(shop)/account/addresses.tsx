import type { Metadata } from 'expo-router/server';

import { AddressesScreen } from '@/features/shop/screens/account-details';

export function generateMetadata(): Metadata {
  return { title: 'Sổ địa chỉ | Bloomie', robots: { index: false } };
}

export default AddressesScreen;
