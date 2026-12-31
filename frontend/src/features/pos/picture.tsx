import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Icon } from '@/components/ui/icon';
import { colors } from '@/theme';

import { useScale } from './parts';
import type { ProductCard } from './rules';

const GREY = '#EAEAEC';
const PALE = '#FBE8E8';
const PINK = '#F9DEDE';

/** Hình minh họa tạm theo nhóm hàng, nét vẽ lấy từ Figma W-10. */
const PICTURES: Record<string, { fill: string; d: string }> = {
  Áo: {
    fill: GREY,
    d: 'M56.83 18.11L44.57 11.14C44.57 14.1 43.4 16.93 41.31 19.02C39.22 21.11 36.38 22.29 33.43 22.29C30.47 22.29 27.64 21.11 25.55 19.02C23.46 16.93 22.29 14.1 22.29 11.14L10.03 18.11L13.93 30.64H19.5V55.71H47.36V30.64H52.93L56.83 18.11Z',
  },
  'Chống nắng': { fill: PALE, d: 'M25.07 44.57V58.5H41.79V44.57M22.29 8.36H44.57L47.36 44.57H19.5L22.29 8.36Z' },
  Váy: { fill: PINK, d: 'M25.07 8.36V19.5L22.29 27.86L11.14 58.5H55.71L44.57 27.86L41.79 19.5V8.36' },
  'Son môi': { fill: PALE, d: 'M27.86 30.64V16.71L39 8.36V30.64M22.29 30.64H44.57V58.5H22.29V30.64Z' },
  Quần: { fill: GREY, d: 'M19.5 8.36H47.36L50.14 58.5H39L33.43 27.86L27.86 58.5H16.71L19.5 8.36Z' },
  'Túi và ví': {
    fill: PINK,
    d: 'M22.29 22.29C22.29 19.33 23.46 16.5 25.55 14.41C27.64 12.32 30.47 11.14 33.43 11.14C36.38 11.14 39.22 12.32 41.31 14.41C43.4 16.5 44.57 19.33 44.57 22.29M13.93 22.29H52.93L55.71 58.5H11.14L13.93 22.29Z',
  },
};
/** Nhóm chưa có hình trong Figma. */
const FALLBACK = { fashion: { fill: GREY, icon: 'hanger' }, cosmetic: { fill: PALE, icon: 'drop' }, accessory: { fill: PINK, icon: 'tag' } } as const;

export function SalePicture({ card }: { card: ProductCard }) {
  const s = useScale();
  const picture = PICTURES[card.category];
  const other = FALLBACK[card.industry];
  return (
    <View
      aria-hidden
      className="w-full items-center justify-center"
      style={{ height: s(118), borderRadius: s(13), backgroundColor: picture?.fill ?? other.fill }}>
      {picture ? (
        <Svg width={s(67)} height={s(67)} viewBox="0 0 66.86 66.86" fill="none">
          <Path d={picture.d} stroke={colors.ink} strokeWidth={4.74} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      ) : (
        <Icon name={other.icon} size={s(60)} strokeWidth={1.7} />
      )}
    </View>
  );
}
