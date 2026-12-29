import { useRouter } from 'expo-router';
import { Modal, Pressable, ScrollView, View } from 'react-native';

import { FlatButton } from '@/components/ui/flat-button';
import { Icon } from '@/components/ui/icon';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { money } from '@/lib/format';

import { payable, SHIPPING, totalsOf, priceOf } from '../rules';
import { closeCartDrawer, findProduct, useCart, useCartCount, useJustAdded } from '../store';
import { Notice, Title } from './parts';
import { Thumb } from './product-card';

/** Ngăn giỏ hàng bên phải, mở ra sau khi bấm Thêm vào giỏ. */
export function CartDrawer() {
  const router = useRouter();
  const added = useJustAdded();
  const lines = useCart();
  const count = useCartCount();
  const { subtotal } = totalsOf(payable(lines), []);
  const go = (href: '/cart' | '/checkout') => {
    closeCartDrawer();
    router.push(href);
  };
  const name = added && [findProduct(added.slug)?.name, added.variant].filter(Boolean).join(', ');
  return (
    <Modal transparent visible={!!added} animationType="fade" onRequestClose={closeCartDrawer}>
      <View className="flex-1 flex-row justify-end">
        <Pressable aria-hidden tabIndex={-1} onPress={closeCartDrawer} className="absolute inset-0 cursor-default" style={{ backgroundColor: '#373F4480' }} />
        <View role="dialog" aria-modal aria-label="Giỏ hàng" className="h-full w-[350px] max-w-[92%] gap-[16px] bg-surface p-[16px] md:w-[440px] md:p-[24px]">
          <View className="flex-row items-center justify-between">
            <Title>Giỏ hàng ({count})</Title>
            <Pressable role="button" aria-label="Đóng giỏ hàng" onPress={closeCartDrawer} className="-mr-[10px] h-[44px] w-[44px] items-center justify-center rounded-[12px] hover:bg-main-soft">
              <Icon name="x" size={22} />
            </Pressable>
          </View>
          {name ? <Notice tone="good">{`Đã thêm ${name}`}</Notice> : null}
          <ScrollView className="flex-1" contentContainerClassName="gap-[16px]">
            {lines.map((line) => (
              <View key={`${line.slug}|${line.variant}`} className="flex-row gap-[12px]">
                <Thumb product={line.product} variant={line.variant} className="h-[86px] w-[72px]" />
                <View className="flex-1">
                  <Txt className="text-[16px] leading-[24px] font-semibold">{line.product.name}</Txt>
                  {line.variant ? <Txt className="text-[14px] leading-[20px] text-muted">{line.variant}</Txt> : null}
                  <Txt className="text-[14px] leading-[20px]">Số lượng {line.qty}</Txt>
                </View>
                <Txt className="text-[16px] leading-[24px] font-semibold">{money(priceOf(line.product, line.variant) * line.qty)}</Txt>
              </View>
            ))}
          </ScrollView>
          <View className="gap-[12px] border-t border-field-off pt-[16px]">
            <View className="flex-row items-center justify-between">
              <Txt className="text-[16px] leading-[24px]">Tạm tính</Txt>
              <Txt className="text-[18px] leading-[26px] font-bold">{money(subtotal)}</Txt>
            </View>
            <Txt className="text-[14px] leading-[20px] text-muted">
              {subtotal >= SHIPPING.freeFrom
                ? 'Đơn này được miễn phí giao.'
                : `Mua thêm ${money(SHIPPING.freeFrom - subtotal)} để được miễn phí giao.`}
            </Txt>
            <RaisedButton label="Đặt hàng" onPress={() => go('/checkout')} />
            <FlatButton label="Xem giỏ hàng" onPress={() => go('/cart')} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
