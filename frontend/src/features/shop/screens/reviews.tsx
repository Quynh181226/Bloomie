import { useState } from 'react';
import { View } from 'react-native';

import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';

import { productHref } from '../hrefs';
import { useReviews } from '../store';
import type { Product, Review } from '../types';
import { ShopPage } from '../ui/page';
import { Card, Crumbs, Pill, Title, Wrap } from '../ui/parts';
import { ReviewList, Stars } from '../ui/reviews';

const PAGE = 5;
type Filter = { label: string; test: (review: Review) => boolean };

/** S-12 Tất cả đánh giá. */
export function ReviewsScreen({ product }: { product: Product }) {
  const { name } = product;
  const { reviews, rating } = useReviews(product);
  const [picked, setPicked] = useState('Tất cả');
  const [all, setAll] = useState(false);
  const countOf = (stars: number) => reviews.filter((r) => r.stars === stars).length;
  const filters = [
    { label: 'Tất cả', test: () => true },
    ...[5, 4, 3, 2, 1].map((stars): Filter => ({ label: `${stars} sao`, test: (r) => r.stars === stars })),
    { label: 'Có ảnh', test: (r: Review) => !!(r.photo || r.photos?.length) },
  ].filter(({ label, test }) => label === 'Tất cả' || reviews.some(test));
  const found = reviews.filter(filters.find((f) => f.label === picked)!.test);
  const shown = all ? found : found.slice(0, PAGE);
  return (
    <ShopPage title={`Đánh giá ${name}`}>
      <Wrap className="gap-[16px] pt-[16px] md:pt-[20px]">
        <Crumbs items={[[name, productHref(product.slug)]]} current="Đánh giá" />
        {rating ? (
          <View className="gap-[16px] lg:flex-row lg:items-start lg:gap-[64px]">
            <Card className="gap-[16px] lg:w-[320px]">
              <Txt role="heading" aria-level={1} aria-label={`Đánh giá ${name}: ${String(rating).replace('.', ',')} trên 5`} className="text-[48px] leading-[62px] font-bold">
                {String(rating).replace('.', ',')}
              </Txt>
              <Stars value={rating} />
              <Txt className="text-[16px] leading-[24px] text-muted">{reviews.length} đánh giá từ khách đã nhận hàng</Txt>
              {[5, 4, 3, 2, 1].map((stars) => (
                <View key={stars} className="flex-row items-center gap-[10px]">
                  <Txt className="w-[44px] text-[14px] leading-[20px]">{stars} sao</Txt>
                  <View aria-hidden className="h-[8px] flex-1 overflow-hidden rounded-full bg-field-off">
                    <View className="h-full rounded-full bg-amber" style={{ width: `${(countOf(stars) / reviews.length) * 100}%` }} />
                  </View>
                  <Txt className="w-[20px] text-[14px] leading-[20px]">{countOf(stars)}</Txt>
                </View>
              ))}
            </Card>
            <View className="gap-[8px] lg:flex-1">
              <View className="flex-row flex-wrap gap-[8px]">
                {filters.map(({ label, test }) => (
                  <Pill
                    key={label}
                    label={`${label} (${reviews.filter(test).length})`}
                    active={label === picked}
                    onPress={() => {
                      setPicked(label);
                      setAll(false);
                    }}
                  />
                ))}
              </View>
              <ReviewList product={product} reviews={shown} />
              {found.length > shown.length ? (
                <View className="mt-[16px] items-center">
                  <RaisedButton kind="secondary" label={`Xem thêm ${found.length - shown.length} đánh giá`} onPress={() => setAll(true)} />
                </View>
              ) : null}
            </View>
          </View>
        ) : (
          <>
            <Title level={1}>Đánh giá {name}</Title>
            <Txt className="text-[16px] leading-[24px] text-muted">Chưa có đánh giá nào.</Txt>
          </>
        )}
      </Wrap>
    </ShopPage>
  );
}
