import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';

import { byGroup, searchProducts } from '../search';
import { FEATURED, findProducts, PRODUCTS, useReady } from '../store';
import { ShopPage } from '../ui/page';
import { Title, Wrap } from '../ui/parts';
import { PickGrid } from '../ui/pick-grid';
import { ProductGrid } from '../ui/product-card';
import { SearchBox } from '../ui/search-box';

/** S-03 Kết quả tìm kiếm. Từ khóa nằm trong địa chỉ: /search?q=linen */
export function SearchScreen() {
  const ready = useReady();
  const { q } = useLocalSearchParams<{ q?: string }>();
  const query = ready ? (q ?? '').trim() : '';
  const found = searchProducts(PRODUCTS, query);
  return (
    <ShopPage title={query ? `Tìm “${query}”` : 'Tìm kiếm'}>
      <Wrap className="gap-[16px] pt-[24px] md:gap-[24px] md:pt-[40px]">
        <Field key={query} query={query} />
        {!ready ? (
          <View className="h-[480px]" aria-busy />
        ) : found.length ? (
          <>
            <Title level={1}>{`${found.length} kết quả cho “${query}”`}</Title>
            <PickGrid key={query} products={found} nameOf={byGroup} />
          </>
        ) : (
          <Nothing query={query} />
        )}
      </Wrap>
    </ShopPage>
  );
}

function Field({ query }: { query: string }) {
  const router = useRouter();
  const [text, setText] = useState(query);
  return (
    <View className="w-full md:max-w-[640px]">
      <SearchBox
        value={text}
        onChange={setText}
        onSubmit={() => text.trim() && router.setParams({ q: text.trim(), group: undefined })}
        clearLabel="Xóa chữ đang gõ"
        onClear={() => setText('')}
      />
    </View>
  );
}

function Nothing({ query }: { query: string }) {
  const router = useRouter();
  return (
    <>
      <Title level={1}>{query ? `Chưa có sản phẩm nào khớp “${query}”` : 'Bạn đang tìm món gì?'}</Title>
      {query ? (
        <>
          <Txt className="text-[16px] leading-[24px]">Thử từ ngắn hơn, ví dụ “đầm”, hoặc nhắn cửa hàng để được tìm giúp.</Txt>
          <View className="flex-row flex-wrap gap-[12px]">
            <RaisedButton label="Xem Thời trang" onPress={() => router.push('/fashion')} />
            <RaisedButton kind="secondary" label="Nhắn cửa hàng" onPress={() => router.push('/stores')} />
          </View>
        </>
      ) : null}
      <Title>Đang được mua nhiều</Title>
      <ProductGrid products={findProducts(FEATURED.popular)} />
    </>
  );
}
