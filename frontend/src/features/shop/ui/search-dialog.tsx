import { type Href, useRouter } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';

import { FlatButton } from '@/components/ui/flat-button';
import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/components/ui/icons';
import { Txt } from '@/components/ui/txt';
import { money } from '@/lib/format';

import { brandHref, productHref, searchHref } from '../hrefs';
import { suggest } from '../search';
import { BRANDS, FEATURED, findProducts, PRODUCTS } from '../store';
import { Go, Line } from './parts';
import { Thumb } from './product-card';
import { SearchBox } from './search-box';

const Label = ({ children }: { children: string }) => <Txt className="text-[14px] leading-[20px] font-semibold text-muted">{children}</Txt>;

/** S-03 Gợi ý khi gõ. Máy tính là hộp ở giữa phía trên, điện thoại phủ ngang đầu màn. */
export function SearchDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [text, setText] = useState('');
  const typed = text.trim();
  const { terms, brands, products } = suggest(PRODUCTS, BRANDS.map(([name]) => name), typed);
  const rows: { label: string; icon: IconName; href: Href }[] = [
    ...terms.map((term) => ({ label: term, icon: 'search' as const, href: searchHref(term) })),
    ...brands.map((brand) => ({ label: `Thương hiệu ${brand}`, icon: 'hanger' as const, href: brandHref(brand) })),
  ];
  const shown = typed ? products : findProducts(FEATURED.popular).slice(0, 3);
  const submit = () => {
    if (!typed) return;
    onClose();
    router.push(searchHref(typed));
  };
  return (
    <Modal transparent visible animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 items-center md:p-[44px]" style={{ backgroundColor: '#373F4480' }}>
        <Pressable aria-hidden tabIndex={-1} onPress={onClose} className="absolute inset-0 cursor-default" />
        <View role="dialog" aria-modal aria-label="Tìm kiếm" className="max-h-full w-full bg-surface p-[16px] md:max-w-[760px] md:rounded-[16px] md:p-[20px]">
          <SearchBox
            autoFocus
            value={text}
            onChange={setText}
            onSubmit={submit}
            clearLabel={text ? 'Xóa chữ đang gõ' : 'Đóng tìm kiếm'}
            onClear={() => (text ? setText('') : onClose())}
          />
          <ScrollView className="shrink grow-0" contentContainerClassName="gap-[12px] pt-[16px]" keyboardShouldPersistTaps="handled">
            {rows.length ? (
              <>
                <Label>Gợi ý</Label>
                <View>
                  {rows.map(({ label, icon, href }) => (
                    <Go key={label} href={href} onPress={onClose} className="min-h-[40px] flex-row items-center gap-[12px] rounded-[8px] hover:bg-main-soft">
                      <Icon name={icon} size={18} strokeWidth={1.8} />
                      <Txt className="shrink text-[16px] leading-[24px]">{label}</Txt>
                    </Go>
                  ))}
                </View>
                <Line />
              </>
            ) : null}
            {typed && !shown.length ? (
              <Txt role="status" className="py-[8px] text-[16px] leading-[24px]">Chưa có sản phẩm nào khớp “{typed}”.</Txt>
            ) : (
              <>
                <Label>{typed ? 'Sản phẩm' : 'Đang được mua nhiều'}</Label>
                <View className="gap-[4px]">
                  {shown.map((product) => (
                    <Go key={product.slug} href={productHref(product.slug)} onPress={onClose} className="flex-row items-center gap-[12px] rounded-[8px] py-[6px] hover:bg-main-soft">
                      <Thumb product={product} variant="" className="h-[56px] w-[48px]" />
                      <View className="flex-1">
                        <Txt className="text-[16px] leading-[24px] font-semibold">{product.name}</Txt>
                        <Txt className="text-[14px] leading-[20px] text-muted">{product.brand}</Txt>
                      </View>
                      <Txt className="text-[16px] leading-[24px] font-semibold">{money(product.price)}</Txt>
                    </Go>
                  ))}
                </View>
              </>
            )}
            {typed && shown.length ? <FlatButton label="Xem tất cả kết quả" onPress={submit} /> : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
