import { Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Txt } from '@/components/ui/txt';
import { colors } from '@/theme';

import { useNotifications } from './provider';
import { badge } from './rules';

/** Chuông trên thanh đầu trang, có số chưa đọc. */
export function Bell({ onPress }: { onPress: () => void }) {
  const unread = useNotifications().inbox?.unread ?? 0;
  return (
    <Pressable
      role="button"
      aria-label={unread ? `Thông báo, ${unread} chưa đọc` : 'Thông báo'}
      onPress={onPress}
      style={{ outlineColor: colors.main }}
      className="h-[44px] w-[44px] items-center justify-center rounded-[12px] hover:bg-main-soft">
      <Icon name="bell" size={25} />
      {unread ? (
        <View className="absolute right-[2px] top-[3px] h-[17px] min-w-[18px] items-center justify-center rounded-full bg-main px-[5px]">
          <Txt className="text-[11px] leading-[14px] font-bold text-white">{badge(unread)}</Txt>
        </View>
      ) : null}
    </Pressable>
  );
}
