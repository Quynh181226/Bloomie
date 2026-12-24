import { View } from 'react-native';

import { colors } from '@/theme';

import { Icon } from './icon';
import { Txt } from './txt';

/** Dòng báo lỗi: nền trắng, viền đỏ, có icon cảnh báo. */
export function ErrorLine({ children }: { children: string }) {
  return (
    <View
      role="alert"
      className="flex-row items-center gap-[10px] rounded-[12px] border-[1.5px] border-danger bg-surface px-[14px] py-[9px]">
      <Icon name="alert" color={colors.danger} />
      <Txt className="shrink grow text-[15px] leading-[21px] font-semibold text-danger">{children}</Txt>
    </View>
  );
}
