import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { colors } from '@/theme';

/** Một lựa chọn trong nhóm chỉ chọn được một, viền đậm khi đang chọn. */
export function RadioCard({ on, onPress, className = '', children }: { on: boolean; onPress: () => void; className?: string; children: ReactNode }) {
  return (
    <Pressable
      role="radio"
      aria-checked={on}
      onPress={onPress}
      style={{ outlineColor: colors.main, borderWidth: on ? 2 : 1, margin: on ? 0 : 1 }}
      className={`flex-row items-center gap-[12px] rounded-[14px] px-[16px] py-[12px] ${on ? 'border-main bg-frame' : 'border-steel bg-surface hover:border-main'} ${className}`}>
      <View className={`h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border ${on ? 'border-main bg-main' : 'border-steel bg-surface'}`}>
        {on ? <View className="h-[8px] w-[8px] rounded-full bg-surface" /> : null}
      </View>
      {children}
    </Pressable>
  );
}
