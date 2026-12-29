import { View } from 'react-native';

import { Txt } from '@/components/ui/txt';
import { money } from '@/lib/format';

import type { Totals } from '../rules';
import { findProduct } from '../store';
import type { OrderItem } from '../types';
import { Line } from './parts';
import { Thumb } from './product-card';

export function Row({ label, value, good }: { label: string; value: string; good?: boolean }) {
  return (
    <View className="flex-row justify-between gap-[12px]">
      <Txt className="shrink text-[16px] leading-[24px]">{label}</Txt>
      <Txt className={`text-[16px] leading-[24px] font-semibold ${good ? 'text-success-ink' : ''}`}>{value}</Txt>
    </View>
  );
}

const shippingText = (shipping: number | null) =>
  shipping === null ? 'Tính khi đặt hàng' : shipping === 0 ? 'Miễn phí' : money(shipping);

type Props = { totals: Totals; codes: string[]; delivery?: { province: string; days: string } };

/** Tạm tính, mã giảm giá, phí giao và tổng cộng. */
export function TotalRows({ totals, codes, delivery }: Props) {
  return (
    <View className="gap-[12px]">
      <Row label="Tạm tính" value={money(totals.subtotal)} />
      {totals.discount ? <Row good label={`Mã ${codes.filter((code) => code !== 'FREESHIP').join(', ')}`} value={`−${money(totals.discount)}`} /> : null}
      {delivery ? <Row label={`Giao tới ${delivery.province}`} value={delivery.days} /> : null}
      <Row label="Phí giao" value={shippingText(totals.shipping)} />
      <Line />
      <View className="flex-row items-center justify-between gap-[12px]">
        <Txt className="text-[16px] leading-[24px] font-semibold">Tổng cộng</Txt>
        <Txt className="text-[24px] leading-[33px] font-bold">{money(totals.total)}</Txt>
      </View>
    </View>
  );
}

/** Các món của đơn, chỉ để xem. `paid` là tiền thật trả cho từng món khi đơn có giảm giá. */
export function ItemList({ items, paid }: { items: OrderItem[]; paid?: number[] }) {
  return (
    <View className="gap-[16px]">
      {items.map((item, i) => {
        const product = findProduct(item.slug);
        return (
          <View key={`${item.slug}|${item.variant}`} className="flex-row gap-[12px]">
            {product ? <Thumb product={product} variant={item.variant} className="h-[84px] w-[70px]" /> : null}
            <View className="flex-1 gap-[2px]">
              <Txt className="text-[16px] leading-[24px] font-semibold">{item.name}</Txt>
              {item.variant ? <Txt className="text-[14px] leading-[20px] text-muted">{item.variant}</Txt> : null}
              <Txt className="text-[14px] leading-[20px]">Số lượng {item.qty}</Txt>
            </View>
            <View className="items-end">
              <Txt className="text-[16px] leading-[24px] font-semibold">{money(paid?.[i] ?? item.price * item.qty)}</Txt>
              {paid ? (
                <Txt aria-label={`Giá trước khi giảm ${money(item.price * item.qty)}`} className="text-[14px] leading-[20px] text-muted line-through">
                  {money(item.price * item.qty)}
                </Txt>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}
