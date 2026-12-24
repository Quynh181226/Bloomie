import { type ReactNode, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';

import { colors } from '@/theme';

import { Txt } from './txt';

const EDGE = 5;
const LOOK = {
  primary: { face: colors.main, edge: colors['main-edge'], text: '#FFFFFF', ring: undefined },
  secondary: { face: '#FFFFFF', edge: '#C5CAD7', text: colors['main-ink'], ring: '#C5CAD7' },
  danger: { face: '#FFFFFF', edge: '#DDA9B1', text: colors.danger, ring: colors.danger },
  disabled: { face: colors['field-off'], edge: colors.steel, text: colors.muted, ring: undefined },
};

const sweep = {
  '0%': { transform: [{ translateX: 0 }], opacity: 1 },
  '45%': { transform: [{ translateX: 240 }], opacity: 1 },
  '46%': { transform: [{ translateX: -240 }], opacity: 0 },
  '50%': { transform: [{ translateX: -200 }], opacity: 1 },
  '100%': { transform: [{ translateX: 0 }], opacity: 1 },
};
const STRIPES = [
  { left: 0, width: 9 },
  { left: 17, width: 24 },
  { left: 49, width: 9 },
];

type Props = {
  label: string;
  /** Tên đọc cho trình đọc màn hình khi chữ trên nút chưa đủ rõ. */
  accessibleLabel?: string;
  /** Hình đứng trước chữ. */
  icon?: ReactNode;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'danger';
  /** Chiều cao tính cả gờ đáy. */
  height?: number;
  radius?: number;
  edge?: number;
  minWidth?: number;
  paddingX?: number;
  fontSize?: number;
  /** Vân chéo bên phải, lướt qua một lượt khi rê chuột. Chỉ dùng ở màn đăng nhập. */
  striped?: boolean;
  disabled?: boolean;
  busy?: boolean;
};

/** Nút nổi có gờ đáy. Bấm xuống thì mặt nút lún theo gờ. */
export function RaisedButton({
  label,
  accessibleLabel = label,
  icon,
  onPress,
  kind = 'primary',
  height = 48,
  radius = 16,
  edge = EDGE,
  minWidth,
  paddingX = 22,
  fontSize = 16,
  striped = false,
  disabled = false,
  busy = false,
}: Props) {
  const [hover, setHover] = useState(false);
  const [down, setDown] = useState(false);
  const [focus, setFocus] = useState(false);
  const still = useReducedMotion();
  const look = disabled ? LOOK.disabled : LOOK[kind];
  const shift = down && !disabled ? edge - 2 : 0;

  return (
    <Pressable
      role="button"
      aria-label={accessibleLabel}
      aria-disabled={disabled || busy}
      aria-busy={busy}
      disabled={disabled || busy}
      onPress={onPress}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      onPressIn={() => setDown(true)}
      onPressOut={() => setDown(false)}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      style={{
        height,
        minWidth,
        borderRadius: radius,
        backgroundColor: look.edge,
        paddingHorizontal: paddingX,
        paddingBottom: edge,
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        // Đã có viền sáng riêng. Để 'solid' vì kiểu 'auto' vẫn bị trình duyệt vẽ dù bề dày bằng 0.
        outlineStyle: 'solid',
        outlineWidth: 0,
        boxShadow: focus ? '0 0 0 3px #8E9AC466' : undefined,
      }}>
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: shift,
          bottom: edge - shift,
          borderRadius: radius,
          backgroundColor: look.face,
          borderWidth: look.ring ? 1 : 0,
          borderColor: look.ring,
          overflow: 'hidden',
        }}>
        {striped && !disabled ? (
          <Animated.View
            style={[
              { position: 'absolute', right: '5%', width: 58, top: -4, bottom: -4 },
              hover && !still
                ? {
                    animationName: sweep,
                    animationDuration: 850,
                    animationTimingFunction: cubicBezier(0.5, 0.1, 0.3, 1),
                  }
                : null,
            ]}>
            {STRIPES.map((s) => (
              <View
                key={s.left}
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: s.left,
                  width: s.width,
                  backgroundColor: '#FFFFFF',
                  opacity: 0.17,
                  transform: [{ skewX: '-26deg' }],
                }}
              />
            ))}
          </Animated.View>
        ) : null}
        {hover && !disabled ? (
          <View
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: kind === 'primary' ? '#FFFFFF' : colors.main,
              opacity: 0.06,
            }}
          />
        ) : null}
      </View>
      <View className="flex-row items-center gap-[8px]" style={{ top: shift }}>
        {icon}
        <Txt
          className="font-semibold"
          numberOfLines={1}
          style={{ color: look.text, fontSize, lineHeight: Math.round(fontSize * 1.4) }}>
          {label}
        </Txt>
      </View>
    </Pressable>
  );
}
