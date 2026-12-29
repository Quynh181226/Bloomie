import type { Metadata } from 'expo-router/server';

import { AppointmentsScreen } from '@/features/shop/screens/appointments';

export function generateMetadata(): Metadata {
  return { title: 'Lịch hẹn | Bloomie', robots: { index: false } };
}

export default AppointmentsScreen;
