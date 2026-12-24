import { View } from 'react-native';

import { colors } from '@/theme';

import { Icon } from './icon';
import { Txt } from './txt';

/** Dòng báo trong trang hoặc hộp thoại, giữ tới khi xử lý xong. Nền trắng, chỉ viền và chữ có màu. */
export function Banner({ children, error = false }: { children: string; error?: boolean }) {
  return (
    <View
      role={error ? 'alert' : undefined}
      className="flex-row items-center gap-[12px] rounded-[12px] bg-surface px-[16px] py-[12px]"
      style={{ borderWidth: 1.5, borderColor: error ? colors.danger : colors.main }}>
      <Icon name={error ? 'alert' : 'info'} size={24} color={error ? colors.danger : colors.main} />
      <Txt className={`flex-1 text-[16px] leading-[22px] font-semibold ${error ? 'text-danger' : 'text-main'}`}>
        {children}
      </Txt>
    </View>
  );
}
