import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';



import { Icon } from './icon';
import { Txt } from './txt';

/** Thông báo thành công ở góc trên bên phải. */
export function Toast({ title, note }: { title: string; note?: string }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      role="status"
      pointerEvents="none"
      className="absolute right-[20px] min-w-[270px] flex-row items-center gap-[12px] rounded-[14px] border border-line bg-surface px-[16px] py-[12px]"
      style={{ top: insets.top + 20, zIndex: 50, boxShadow: '0 12px 28px #373F4429' }}>
      <View className="h-[32px] w-[32px] items-center justify-center rounded-full bg-success">
        <Icon name="check" size={20} color="#FFFFFF" />
      </View>
      <View className="shrink">
        <Txt className="text-[16px] leading-[22px] font-semibold">{title}</Txt>
        {note ? <Txt className="text-[14px] leading-[20px] text-muted">{note}</Txt> : null}
      </View>
    </View>
  );
}
