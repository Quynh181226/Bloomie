import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { RaisedButton } from '@/components/ui/raised-button';

import { groupsOf } from '../search';
import { useReady } from '../store';
import type { Product } from '../types';
import { Pill } from './parts';
import { ProductGrid } from './product-card';

const PAGE = 12;

/** Hàng nút chuyển nhóm và lưới sản phẩm. Nhóm đang chọn nằm trong địa chỉ, ví dụ ?group=ao. */
export function PickGrid({ products, nameOf }: { products: Product[]; nameOf: (product: Product) => string }) {
  const router = useRouter();
  const params = useLocalSearchParams<{ group?: string }>();
  const ready = useReady();
  const [all, setAll] = useState(false);
  const groups = groupsOf(products, nameOf);
  const current = ready ? groups.find((group) => group.value === params.group) : undefined;
  const found = current ? products.filter((product) => nameOf(product) === current.label) : products;
  const shown = all ? found : found.slice(0, PAGE);
  const pick = (group?: string) => {
    setAll(false);
    router.setParams({ group });
  };
  return (
    <View className="gap-[16px] md:gap-[24px]">
      {groups.length > 1 ? (
        <View className="flex-row flex-wrap gap-[8px]">
          <Pill label={`Tất cả (${products.length})`} active={!current} onPress={() => pick(undefined)} />
          {groups.map(({ value, label, count }) => (
            <Pill key={value} label={`${label} (${count})`} active={value === current?.value} onPress={() => pick(value)} />
          ))}
        </View>
      ) : null}
      <ProductGrid products={shown} />
      {found.length > shown.length ? (
        <View className="items-center">
          <RaisedButton kind="secondary" label={`Xem thêm ${found.length - shown.length} sản phẩm`} onPress={() => setAll(true)} />
        </View>
      ) : null}
    </View>
  );
}
