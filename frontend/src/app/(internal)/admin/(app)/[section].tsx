import { Unmatched, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { Txt } from '@/components/ui/txt';
import { MENU } from '@/features/admin/menu';

/** Mục chưa code. Code xong thì bỏ khỏi đây, nếu không bản đóng gói sẽ thiếu các trang con của mục đó. */
const WAITING = ['customers', 'attendance', 'payroll', 'reports'];

export const generateStaticParams = () => WAITING.map((section) => ({ section }));

/** Trang tạm cho các mục chưa code. */
export default function NotBuiltYet() {
  const { section } = useLocalSearchParams<{ section: string }>();
  const item = MENU.find((m) => m.slug === section);
  if (!item) return <Unmatched />;
  return (
    <View className="gap-[6px] p-[24px]">
      <Txt role="heading" aria-level={1} className="text-[24px] leading-[33px] font-bold">
        {item.label}
      </Txt>
      <Txt className="text-[16px] leading-[22px] text-muted">Màn này chưa code.</Txt>
    </View>
  );
}
