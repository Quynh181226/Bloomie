import { View } from 'react-native';

import { Txt } from '@/components/ui/txt';
import { slugOf } from '@/lib/slug';

import { filterProducts } from '../catalog';
import { brandHref } from '../hrefs';
import { byKind } from '../search';
import { BRANDS, findProduct, PRODUCTS } from '../store';
import { Art } from '../ui/art';
import { ShopPage } from '../ui/page';
import { Crumbs, Go, Title, Wrap } from '../ui/parts';
import { PickGrid } from '../ui/pick-grid';
import { UnknownScreen } from './errors';

export const findBrand = (slug: string) => BRANDS.find(([name]) => slugOf(name) === slug);
const productsOf = (brand: string) => PRODUCTS.filter((product) => product.brand === brand);

/** S-04 Thương hiệu. */
export function BrandsScreen() {
  return (
    <ShopPage title="Thương hiệu">
      <Wrap className="gap-[16px] pt-[16px] md:gap-[24px] md:pt-[20px]">
        <Crumbs items={[]} current="Thương hiệu" />
        <Title level={1}>Thương hiệu</Title>
        <View className="grid grid-cols-1 gap-[16px] md:grid-cols-2 md:gap-[24px] lg:grid-cols-3">
          {BRANDS.map(([name, sells, cover]) => {
            const product = findProduct(cover)!;
            return (
              <Go key={name} href={brandHref(name)} className="flex-row items-center gap-[16px] rounded-[16px] border border-card-line bg-surface p-[12px] hover:border-main">
                <View className="h-[112px] w-[96px] items-center justify-center rounded-[8px]" style={{ backgroundColor: product.tint }}>
                  <View className="aspect-[236/283] w-[78%]"><Art product={product} /></View>
                </View>
                <View className="flex-1 gap-[4px]">
                  <Txt role="heading" aria-level={2} className="text-[18px] leading-[26px] font-semibold">{name}</Txt>
                  <Txt className="text-[14px] leading-[20px] text-muted">{sells}</Txt>
                  <Txt className="text-[14px] leading-[20px]">{productsOf(name).length} sản phẩm</Txt>
                </View>
              </Go>
            );
          })}
        </View>
      </Wrap>
    </ShopPage>
  );
}

/** S-05 Trang một thương hiệu. */
export function BrandScreen({ slug }: { slug: string }) {
  const brand = findBrand(slug);
  if (!brand) return <UnknownScreen />;
  const [name, sells] = brand;
  const products = filterProducts(productsOf(name), { picked: {}, sort: 'new' });
  // Ba món khác hình nhau để trang trí đầu trang.
  const shown = products.filter((product, i) => products.findIndex((p) => p.art === product.art) === i).slice(0, 3);
  return (
    <ShopPage title={name}>
      <Wrap className="gap-[16px] pt-[16px] md:gap-[24px] md:pt-[20px]">
        <Crumbs items={[['Thương hiệu', '/brands']]} current={name} />
        <View className="flex-row items-center justify-between gap-[16px] rounded-[16px] bg-[#EAF1ED] p-[16px] md:min-h-[220px] md:px-[40px] md:py-[32px]">
          <View className="shrink gap-[8px]">
            <Title level={1}>{name}</Title>
            <Txt className="text-[16px] leading-[24px]">{sells}, {products.length} sản phẩm.</Txt>
          </View>
          <View className="shrink-0 flex-row">
            {shown.map((product, i) => (
              <View key={product.slug} className={`h-[96px] w-[80px] md:h-[156px] md:w-[130px] ${i ? 'hidden md:flex' : ''}`}><Art product={product} /></View>
            ))}
          </View>
        </View>
        <PickGrid products={products} nameOf={byKind} />
      </Wrap>
    </ShopPage>
  );
}
