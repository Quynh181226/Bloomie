import { View } from 'react-native';

import { Txt } from '@/components/ui/txt';

import type { Product, Review } from '../types';
import { Photos } from './photo-picker';
import { Thumb } from './product-card';

export function Stars({ value }: { value: number }) {
  return (
    <View role="img" aria-label={`${String(value).replace('.', ',')} trên 5 sao`} className="flex-row gap-[2px]">
      {[1, 2, 3, 4, 5].map((n) => (
        <Txt key={n} aria-hidden className={`text-[15px] leading-[20px] ${n <= Math.round(value) ? 'text-amber' : 'text-steel'}`}>
          {n <= Math.round(value) ? '★' : '☆'}
        </Txt>
      ))}
    </View>
  );
}

/** Các đánh giá, dùng ở trang sản phẩm và trang Tất cả đánh giá. */
export function ReviewList({ product, reviews }: { product: Product; reviews: Review[] }) {
  return (
    <View>
      {reviews.map((review, i) => (
        <View key={`${review.name}${review.date}${i}`} className="gap-[4px] border-b border-field-off py-[16px]">
          <View className="flex-row justify-between gap-[12px]">
            <Txt className="text-[16px] leading-[24px] font-semibold">{review.name}</Txt>
            <Txt className="text-[14px] leading-[20px] text-muted">{review.date}</Txt>
          </View>
          <View className="flex-row items-center gap-[8px]">
            <Stars value={review.stars} />
            <Txt className="text-[14px] leading-[20px] text-muted">{review.variant || 'Đã mua'}</Txt>
          </View>
          {review.text ? <Txt className="text-[16px] leading-[24px]">{review.text}</Txt> : null}
          {review.photos?.length ? (
            <View className="mt-[4px] flex-row flex-wrap gap-[12px]"><Photos photos={review.photos} label={`Ảnh ${review.name} gửi`} /></View>
          ) : null}
          {review.reply ? (
            <View className="mt-[4px] rounded-[12px] border border-card-line px-[12px] py-[8px]">
              <Txt className="text-[14px] leading-[20px] font-semibold">Bloomie trả lời</Txt>
              <Txt className="text-[16px] leading-[24px]">{review.reply}</Txt>
            </View>
          ) : null}
          {review.photo ? (
            <View role="img" aria-label={`Ảnh ${review.name} gửi`} className="mt-[4px] flex-row">
              <Thumb product={product} variant={review.variant} className="h-[86px] w-[72px]" />
            </View>
          ) : null}
        </View>
      ))}
    </View>
  );
}
