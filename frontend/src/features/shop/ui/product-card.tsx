import { Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Txt } from '@/components/ui/txt';
import { money } from '@/lib/format';
import { colors } from '@/theme';

import { productHref } from '../hrefs';
import { isSoldOut, percentOff } from '../rules';
import { toggleFavorite, useFavorite, useTaken } from '../store';
import type { Product } from '../types';
import { Art } from './art';
import { Go } from './parts';

export function HeartButton({ product, framed }: { product: Product; framed?: boolean }) {
  const liked = useFavorite(product.slug);
  return (
    <Pressable
      role="button"
      aria-pressed={liked}
      aria-label={`Yêu thích ${product.name}`}
      onPress={() => toggleFavorite(product.slug)}
      style={{ outlineColor: colors.main }}
      className={
        framed
          ? 'h-[48px] w-[50px] shrink-0 items-center justify-center rounded-[14px] border border-steel bg-surface hover:border-main'
          : 'h-[36px] w-[36px] items-center justify-center rounded-full bg-surface hover:bg-main-soft'
      }>
      <Icon name="heart" size={20} strokeWidth={liked ? 2.6 : 1.8} color={liked ? colors.danger : colors.ink} />
    </Pressable>
  );
}

function Tag({ label, sale }: { label: string; sale?: boolean }) {
  return (
    <View className={`h-[26px] justify-center rounded-full px-[10px] ${sale ? 'bg-danger' : 'bg-main-soft'}`}>
      <Txt className={`text-[12px] leading-[17px] font-semibold ${sale ? 'text-white' : ''}`}>{label}</Txt>
    </View>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const soldOut = isSoldOut(product, useTaken());
  const off = percentOff(product);
  return (
    <View className="relative">
      <Go href={productHref(product.slug)} className="group gap-[2px]">
        <View
          className="mb-[8px] aspect-[294/350] w-full items-center justify-center overflow-hidden rounded-[12px]"
          style={{ backgroundColor: product.tint }}>
          <View className={`aspect-[236/283] w-[86%] md:w-[80%] ${soldOut ? 'opacity-50' : ''}`}>
            <Art product={product} />
          </View>
        </View>
        <Txt className="text-[13px] leading-[19px] text-muted">{product.brand}</Txt>
        <Txt className="text-[16px] leading-[24px] font-semibold group-hover:underline">{product.name}</Txt>
        <View className="flex-row flex-wrap items-baseline gap-x-[8px]">
          <Txt className="text-[16px] leading-[24px] font-bold">{money(product.price)}</Txt>
          {product.was ? (
            <Txt aria-label={`Giá cũ ${money(product.was)}`} className="text-[14px] leading-[20px] text-muted line-through">
              {money(product.was)}
            </Txt>
          ) : null}
        </View>
      </Go>
      {product.colors.length ? (
        <View role="img" aria-label={`Màu: ${product.colors.map((c) => c.name).join(', ')}`} className="mt-[4px] flex-row gap-[6px]">
          {product.colors.map((color) => (
            <View key={color.name} className="h-[14px] w-[14px] rounded-full border border-steel" style={{ backgroundColor: color.hex }} />
          ))}
        </View>
      ) : null}
      <View pointerEvents="none" className="absolute left-[12px] top-[12px] flex-row gap-[6px]">
        {soldOut ? <Tag label="Hết hàng" /> : off ? <Tag label={`-${off}%`} sale /> : product.isNew ? <Tag label="Mới" /> : null}
      </View>
      <View className="absolute right-[8px] top-[8px] md:right-[12px] md:top-[12px]">
        <HeartButton product={product} />
      </View>
    </View>
  );
}

export function ProductGrid({ products, columns = 4 }: { products: Product[]; columns?: 3 | 4 }) {
  return (
    <View
      className={`grid grid-cols-2 gap-x-[16px] gap-y-[24px] md:grid-cols-3 md:gap-x-[24px] md:gap-y-[32px] ${columns === 4 ? 'lg:grid-cols-4' : ''}`}>
      {products.map((product) => (
        <ProductCard key={product.slug} product={product} />
      ))}
    </View>
  );
}

/** Ảnh nhỏ của món trong giỏ và đơn hàng. */
export function Thumb({ product, variant, className }: { product: Product; variant: string; className: string }) {
  const color = product.colors.findIndex((c) => variant === c.name || variant.startsWith(`${c.name} / `));
  return (
    <View className={`shrink-0 items-center justify-center overflow-hidden rounded-[8px] ${className}`} style={{ backgroundColor: product.tint }}>
      <View className="aspect-[236/283] w-[80%]">
        <Art product={product} color={color < 0 ? undefined : color} />
      </View>
    </View>
  );
}
