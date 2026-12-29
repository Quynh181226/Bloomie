import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Tabs } from '@/components/ui/choices';
import type { Column } from '@/components/ui/data-table';
import { Icon } from '@/components/ui/icon';
import { Txt } from '@/components/ui/txt';
import { colors } from '@/theme';

import { useStock } from './provider';
import { itemName } from './rules';
import type { StockItem } from './types';

const HREF = {
  all: '/admin/inventory',
  low: '/admin/inventory/low',
  near: '/admin/inventory/expiring',
} as const;

export function StockTabs({ active }: { active: keyof typeof HREF }) {
  const router = useRouter();
  const { low, near, loading } = useStock();
  const count = (list: unknown[]) => (loading ? '' : ` (${list.length})`);
  return (
    <Tabs
      label="Kho"
      options={[
        { value: 'all', label: 'Tồn kho' },
        { value: 'low', label: `Sắp hết${count(low)}` },
        { value: 'near', label: `Cận hạn${count(near)}` },
      ]}
      value={active}
      onChange={(tab) => router.replace(HREF[tab])}
    />
  );
}

/** Cột nơi, chỉ cần khi Chủ xem Tất cả nơi. Ở điện thoại thì ghi nơi ngay dưới tên món cho vừa màn. */
export function usePlaceColumn<T extends { placeId: string }>(): (compact: boolean) => Column<T>[] {
  const { placeName } = useStock();
  return (compact) =>
    placeName && !compact ? [{ key: 'place', title: 'Nơi', width: 120, render: (row) => placeName(row.placeId) }] : [];
}

type ItemProps = { item: StockItem; note?: string; placeId?: string };

/** Tên món và dòng nhỏ bên dưới. Có placeId thì ghi thêm nơi khi đang xem nhiều nơi. */
export function ItemCell({ item, note, placeId }: ItemProps) {
  const { placeName } = useStock();
  const place = placeId && placeName?.(placeId);
  return (
    <View className="py-[8px]">
      <Txt className="text-[16px] leading-[22px] font-semibold">{itemName(item)}</Txt>
      {note ? <Txt className="text-[14px] leading-[20px] text-muted">{note}</Txt> : null}
      {place ? <Txt className="text-[14px] leading-[20px] text-muted">{place}</Txt> : null}
    </View>
  );
}

export const DaysLeft = ({ days }: { days: number }) =>
  days > 0 ? <Badge kind="wait" label={`còn ${days} ngày`} /> : <Badge kind="bad" label="đã hết hạn" />;

/** Tab cảnh báo không có gì để làm. */
export function AllGood({ title, note }: { title: string; note: string }) {
  return (
    <View role="status" className="flex-grow items-center justify-center gap-[10px] py-[40px]">
      <Icon name="check" size={44} color={colors['success-ink']} strokeWidth={1.6} />
      <Txt className="text-center text-[24px] leading-[33px] font-bold">{title}</Txt>
      <Txt className="text-center text-[16px] leading-[22px] text-muted">{note}</Txt>
    </View>
  );
}
