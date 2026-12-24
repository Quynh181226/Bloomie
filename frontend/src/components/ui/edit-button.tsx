import { Pressable } from 'react-native';

import { colors } from '@/theme';

import { Icon } from './icon';

/** Nút thùng rác viền đỏ, đứng cạnh nút bút chì. */
export function RemoveButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      hitSlop={6}
      style={{ outlineColor: colors.danger, borderWidth: 1.5, borderColor: colors.danger }}
      className="h-[36px] w-[48px] items-center justify-center rounded-full bg-surface hover:bg-frame active:bg-frame">
      <Icon name="trash" size={18} color={colors.danger} />
    </Pressable>
  );
}

/** Nút bút chì ở cuối dòng trong bảng. */
export function EditButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      hitSlop={6}
      style={{ outlineColor: colors.main }}
      className="h-[36px] w-[48px] items-center justify-center rounded-full bg-main hover:bg-main-edge active:bg-main-edge">
      <Icon name="edit" size={18} color="#FFFFFF" />
    </Pressable>
  );
}
