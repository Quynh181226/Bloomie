import { Pressable, View } from 'react-native';

import { colors } from '@/theme';

import { Icon } from './icon';
import { Txt } from './txt';

type Props = { label: string; value: boolean; onChange: (value: boolean) => void };

/** Ô đánh dấu có chữ bên phải. */
export function CheckBox({ label, value, onChange }: Props) {
  return (
    <Pressable
      role="checkbox"
      aria-label={label}
      aria-checked={value}
      onPress={() => onChange(!value)}
      style={{ outlineColor: colors.main }}
      className="h-[48px] flex-row items-center gap-[8px] rounded-[8px]">
      <View
        className={`h-[24px] w-[24px] items-center justify-center rounded-[6px] border ${value ? 'border-main bg-main' : 'border-steel bg-surface'}`}>
        {value ? <Icon name="check" size={16} strokeWidth={3} color="#FFFFFF" /> : null}
      </View>
      <Txt className="text-[16px] leading-[22px]">{label}</Txt>
    </Pressable>
  );
}
