import Svg, { Path } from 'react-native-svg';

import { colors } from '@/theme';

import { ICONS, type IconName } from './icons';

type Props = { name: IconName; size?: number; color?: string; strokeWidth?: number };

/** Icon chỉ để trang trí. Nút chỉ có icon phải tự đặt aria-label. */
export function Icon({ name, size = 21, color = colors.ink, strokeWidth = 2 }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <Path d={ICONS[name]} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
