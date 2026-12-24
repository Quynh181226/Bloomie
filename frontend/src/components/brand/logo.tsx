import Svg, { Path } from 'react-native-svg';

import { colors } from '@/theme';

import { LETTERS, LETTERS_PINK, LOGO_BOX, PETAL_BOX, PETAL_DARK, PETAL_LIGHT } from './paths';

/** Logo chữ Bloomie. Chiều cao tự tính theo bề ngang. `light` là bản chữ trắng cho nền tối. */
export function Logo({ width, light = false }: { width: number; light?: boolean }) {
  const letters = light ? '#FFFFFF' : colors.ink;
  return (
    <Svg width={width} height={(width * 500) / 1720} viewBox={LOGO_BOX} role="img" aria-label="Bloomie">
      <Path d={LETTERS} fill={letters} stroke={letters} strokeWidth={1.5} fillRule="evenodd" />
      <Path d={LETTERS_PINK} fill={colors.pink} fillRule="evenodd" />
      <Path d={PETAL_LIGHT} fill="#B3BACB" fillRule="evenodd" />
      <Path d={PETAL_DARK} fill={colors.main} stroke={colors.main} strokeWidth={2.4} fillRule="evenodd" />
    </Svg>
  );
}

/** Chữ Bloomie in chìm ở chân màn đăng nhập. */
export function LogoWatermark({ width }: { width: number }) {
  return (
    <Svg width={width} height={(width * 500) / 1720} viewBox={LOGO_BOX} aria-hidden>
      <Path d={LETTERS} fill={colors.ink} fillRule="evenodd" />
      <Path d={LETTERS_PINK} fill={colors.pink} fillRule="evenodd" />
    </Svg>
  );
}

type PetalProps = { width: number; dark?: string; light?: string; label?: string };

/** Cánh hoa trong logo, dùng làm logo khi menu thu gọn và làm hình trang trí. */
export function Petal({ width, dark = colors.main, light = '#B3BACB', label }: PetalProps) {
  return (
    <Svg
      width={width}
      height={(width * 164) / 188}
      viewBox={PETAL_BOX}
      style={{ overflow: 'visible' }}
      {...(label ? { role: 'img' as const, 'aria-label': label } : { 'aria-hidden': true })}>
      <Path d={PETAL_LIGHT} fill={light} fillRule="evenodd" />
      <Path d={PETAL_DARK} fill={dark} stroke={dark} strokeWidth={2.4} fillRule="evenodd" />
    </Svg>
  );
}
