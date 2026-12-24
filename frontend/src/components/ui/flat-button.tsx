import { Pressable } from 'react-native';

import { colors } from '@/theme';

import { Txt } from './txt';

const LOOK = {
  primary: { box: 'border-main bg-main hover:bg-main-edge active:bg-main-edge', text: 'text-white' },
  flat: { box: 'border-flat-line bg-flat hover:bg-main-soft active:bg-main-soft', text: 'text-ink' },
  danger: { box: 'border-danger bg-surface hover:bg-frame active:bg-frame', text: 'text-danger' },
};

type Props = { label: string; onPress: () => void; kind?: keyof typeof LOOK; disabled?: boolean };

/** Nút phẳng trong hộp thoại (D-060). */
export function FlatButton({ label, onPress, kind = 'flat', disabled }: Props) {
  const look = LOOK[kind];
  return (
    <Pressable
      role="button"
      disabled={disabled}
      onPress={onPress}
      style={{ outlineColor: colors.main }}
      className={`h-[48px] shrink-0 items-center justify-center rounded-[16px] border px-[22px] disabled:opacity-50 ${look.box}`}>
      <Txt numberOfLines={1} className={`text-[16px] leading-[22px] font-semibold ${look.text}`}>
        {label}
      </Txt>
    </Pressable>
  );
}
