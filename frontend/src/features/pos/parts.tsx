import { createContext, type ReactNode, use } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/components/ui/icons';
import { Txt } from '@/components/ui/txt';
import { colors } from '@/theme';

const Scale = createContext(1);

/** Figma vẽ màn này ở 1440×900 và thu đều cho màn 1366×768. */
export function ScaleToScreen({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  return <Scale value={Math.max(0.8, Math.min(1, width / 1440, height / 900))}>{children}</Scale>;
}

/** Đổi số đo trên bản 1440×900 ra số đo của màn đang dùng. */
export function useScale() {
  const scale = use(Scale);
  return (size: number) => Math.round(size * scale);
}

type TProps = { size: number; className?: string; lines?: number; role?: 'heading' | 'alert' | 'status'; children: ReactNode };

export function T({ size, className, lines, role, children }: TProps) {
  const s = useScale();
  return (
    <Txt role={role} numberOfLines={lines} className={className} style={{ fontSize: s(size), lineHeight: s(size * 1.45) }}>
      {children}
    </Txt>
  );
}

/** Nút vuông có gờ: thêm, bớt, xóa món. */
export function SquareButton({ icon, label, danger, disabled, onPress }: { icon: IconName; label: string; danger?: boolean; disabled?: boolean; onPress: () => void }) {
  const s = useScale();
  return (
    <Pressable
      role="button"
      aria-label={label}
      disabled={disabled}
      onPress={onPress}
      className={`items-center justify-center bg-surface hover:bg-frame active:translate-y-[2px] disabled:opacity-50 ${danger ? 'border-danger' : 'border-field'}`}
      style={{
        width: s(46), height: s(46), borderRadius: s(13), borderWidth: danger ? 1.9 : 1.3, outlineColor: colors.main,
        boxShadow: `0 3px 0 ${danger ? colors.danger : colors['key-edge']}`,
      }}>
      <Icon name={icon} size={s(danger ? 23 : 18)} color={danger ? colors.danger : colors.ink} strokeWidth={danger ? 1.7 : 2.4} />
    </Pressable>
  );
}

/** Chữ bấm được. */
export function LinkText({ label, size, className = 'font-semibold text-main', onPress }: { label: string; size: number; className?: string; onPress: () => void }) {
  return (
    <Pressable role="button" aria-label={label} onPress={onPress} hitSlop={10} style={{ outlineColor: colors.main }} className="rounded-[6px] hover:underline">
      <T size={size} className={className}>{label}</T>
    </Pressable>
  );
}

/** Bảng nhỏ thả xuống từ một nút. Chạm ra ngoài thì đóng. */
export function DropPanel({ label, top, right, width, onClose, children }: { label: string; top: number; right: number; width: number; onClose: () => void; children: ReactNode }) {
  const s = useScale();
  return (
    <View className="absolute inset-0" style={{ zIndex: 20 }}>
      <Pressable aria-label="Đóng" onPress={onClose} className="absolute inset-0" style={{ outlineStyle: 'solid', outlineWidth: 0 }} />
      <View
        role="dialog"
        aria-label={label}
        className="absolute overflow-hidden border border-field-off bg-surface"
        style={{ top: s(top), right: s(right), width: s(width), borderRadius: s(18), boxShadow: '0 12px 28px #373F4433' }}>
        {children}
      </View>
    </View>
  );
}
