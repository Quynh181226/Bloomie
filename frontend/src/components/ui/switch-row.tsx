import { Pressable, View } from 'react-native';

import { colors } from '@/theme';

import { Txt } from './txt';

type Props = { label: string; hint?: string; /** Chỉ có công tắc, để đặt trong bảng. */ bare?: boolean; value: boolean; onChange: (value: boolean) => void };

/** Một dòng bật tắt: chữ bên trái, công tắc bên phải. Bấm cả dòng đều được. */
export function SwitchRow({ label, hint, bare, value, onChange }: Props) {
  return (
    <Pressable
      role="switch"
      aria-label={label}
      aria-checked={value}
      onPress={() => onChange(!value)}
      style={{ outlineColor: colors.main, outlineOffset: 4 }}
      className="min-h-[48px] flex-row items-center gap-[12px] rounded-[8px]">
      {bare ? null : (
        <View className="flex-1 gap-[2px]">
          <Txt className="text-[16px] leading-[22px] font-semibold">{label}</Txt>
          {hint ? <Txt className="text-[14px] leading-[20px] text-muted">{hint}</Txt> : null}
        </View>
      )}
      <View
        className={`h-[26px] w-[46px] justify-center rounded-full p-[3px] ${value ? 'items-end bg-main' : 'items-start bg-steel'}`}>
        <View className="h-[20px] w-[20px] rounded-full bg-surface" />
      </View>
    </Pressable>
  );
}
