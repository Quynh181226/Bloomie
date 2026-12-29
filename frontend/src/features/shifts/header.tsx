import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Tabs } from '@/components/ui/choices';
import { PlacePicker } from '@/features/tasks/parts';

import { useShifts } from './provider';

const OPTIONS = [
  { value: '/admin/shifts', label: 'Lịch tuần' },
  { value: '/admin/shifts/templates', label: 'Ca mẫu' },
] as const;

/** Hai tab của Ca làm, và ô chọn nơi khi Chủ đang xem Tất cả nơi. */
export function ShiftsHeader({ active, side }: { active: (typeof OPTIONS)[number]['value']; side?: ReactNode }) {
  const router = useRouter();
  const { place, choose } = useShifts();
  return (
    <View className="gap-[16px]">
      <PlacePicker label="Xem lịch ở" place={place} choose={choose} />
      <View className="flex-row flex-wrap items-center justify-between gap-[8px]">
        <Tabs label="Ca làm" options={OPTIONS} value={active} onChange={(tab) => router.replace(tab)} />
        {side}
      </View>
    </View>
  );
}
