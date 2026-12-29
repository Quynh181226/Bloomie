import { useState } from 'react';
import { View } from 'react-native';

import { Txt } from '@/components/ui/txt';
import { money } from '@/lib/format';

import { percentOff } from '../rules';
import { byDepartment } from '../search';
import { PRODUCTS, PROMOS } from '../store';
import { ShopPage } from '../ui/page';
import { Crumbs, TextButton, Title, Wrap } from '../ui/parts';
import { PickGrid } from '../ui/pick-grid';

/** S-06 Khuyến mãi. */
export function SaleScreen() {
  const products = PRODUCTS.filter((product) => product.was);
  return (
    <ShopPage title="Khuyến mãi">
      <Wrap className="gap-[16px] pt-[16px] md:gap-[24px] md:pt-[20px]">
        <Crumbs items={[]} current="Khuyến mãi" />
        <View className="gap-[16px] rounded-[16px] bg-[#F9DEDE] p-[16px] md:p-[32px] lg:flex-row lg:items-center lg:justify-between">
          <View className="shrink gap-[8px]">
            <Title level={1}>{products.length ? `Giảm đến ${Math.max(...products.map(percentOff))}%` : 'Khuyến mãi'}</Title>
            <Txt className="text-[16px] leading-[24px]">{products.length ? 'Giá trên từng sản phẩm là giá đã giảm.' : 'Hiện chưa có món nào đang giảm giá.'}</Txt>
          </View>
          <PromoCard />
        </View>
        <PickGrid products={products} nameOf={byDepartment} />
        <Txt className="text-[14px] leading-[20px] text-muted">
          Mỗi đơn dùng một mã giảm tiền và một mã freeship. Hàng giảm giá vẫn được đổi trả như hàng thường.
        </Txt>
      </Wrap>
    </ShopPage>
  );
}

function PromoCard() {
  const [copied, setCopied] = useState<boolean | null>(null);
  const promo = PROMOS.find((p) => p.kind === 'money') ?? PROMOS[0];
  if (!promo) return null;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(promo.code);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  return (
    <View className="shrink-0 flex-row items-center justify-between gap-[16px] rounded-[12px] bg-surface px-[20px] py-[12px]">
      <View className="shrink">
        <Txt className="text-[16px] leading-[24px] font-bold">{promo.code}</Txt>
        <Txt role="status" className="text-[14px] leading-[20px]">
          {copied === false ? 'Không chép được, bạn gõ mã này ở giỏ hàng.' : `${promo.label[0].toUpperCase()}${promo.label.slice(1)}${promo.min ? ` cho đơn từ ${money(promo.min)}` : ''}`}
        </Txt>
      </View>
      <TextButton label={copied ? 'Đã chép' : 'Chép mã'} accessibleLabel={copied ? `Đã chép mã ${promo.code}` : `Chép mã ${promo.code}`} onPress={copy} />
    </View>
  );
}
