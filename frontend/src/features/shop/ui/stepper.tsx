import { Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/components/ui/icons';
import { Txt } from '@/components/ui/txt';
import { colors } from '@/theme';

type Props = { value: number; max: number; onChange: (value: number) => void; label: string; error?: boolean; small?: boolean };

/** Bộ chọn số lượng, gờ đáy giống nút nổi. */
export function Stepper({ value, max, onChange, label, error, small }: Props) {
  const step = (name: IconName, text: string, next: number, off: boolean) => (
    <Pressable
      role="button"
      aria-label={`${text} ${label}`}
      disabled={off}
      onPress={() => onChange(next)}
      style={{ outlineColor: colors.main }}
      className="h-full w-[40px] items-center justify-center rounded-[12px] hover:bg-main-soft disabled:opacity-40">
      <Icon name={name} size={18} />
    </Pressable>
  );
  return (
    <View
      role="group"
      aria-label={`Số lượng ${label}`}
      className={`shrink-0 flex-row items-center justify-between self-start overflow-hidden rounded-[14px] border border-b-[4px] bg-surface ${small ? 'h-[40px] w-[116px]' : 'h-[48px] w-[132px]'}`}
      style={{ borderColor: error ? colors.danger : '#C5CAD7' }}>
      {step('minus', 'Bớt', value - 1, value <= 1)}
      <Txt aria-live="polite" className="text-[16px] leading-[24px] font-semibold">{value}</Txt>
      {step('plus', 'Thêm', value + 1, value >= max)}
    </View>
  );
}
