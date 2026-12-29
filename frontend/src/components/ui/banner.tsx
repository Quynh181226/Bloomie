import { View } from 'react-native';

import { colors } from '@/theme';

import { Icon } from './icon';
import { Txt } from './txt';

type Props = { children: string; error?: boolean; warn?: boolean; done?: boolean };

/** Dòng báo trong trang hoặc hộp thoại, giữ tới khi xử lý xong. Nền trắng, chỉ viền và chữ có màu. */
export function Banner({ children, error = false, warn = false, done = false }: Props) {
  const color = error ? colors.danger : warn ? colors.amber : done ? colors['success-ink'] : colors.main;
  return (
    <View
      role={error ? 'alert' : undefined}
      className="flex-row items-center gap-[12px] rounded-[12px] bg-surface px-[16px] py-[12px]"
      style={{ borderWidth: 1.5, borderColor: color }}>
      <Icon name={error ? 'alert' : warn ? 'clock' : done ? 'check' : 'info'} size={24} color={color} />
      <Txt className="flex-1 text-[16px] leading-[22px] font-semibold" style={{ color }}>
        {children}
      </Txt>
    </View>
  );
}
