import { type Href, useRouter } from 'expo-router';
import { type ComponentType, Fragment, useState } from 'react';
import { View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { money } from '@/lib/format';
import { slugOf } from '@/lib/slug';

import { SERVICES } from '../booking';
import { bookingHref, productHref } from '../hrefs';
import { SECTIONS } from '../sections';
import type { BlockKey } from '../shelf';
import { BRANDS, FEATURED, findProducts, PRODUCTS, SITE } from '../store';
import { Art } from '../ui/art';
import { ShopPage } from '../ui/page';
import { Go, Pill, Section, Title, Wrap } from '../ui/parts';
import { ProductGrid } from '../ui/product-card';

/** Bốn ô kính của tủ trưng bày, điện thoại chỉ đủ chỗ cho ba ô. */
const WINDOWS = [
  { frame: 'h-[190px] w-[112px] bg-surface xl:h-[470px] xl:w-[220px]', art: 'w-[128px] xl:w-[290px]' },
  { frame: 'h-[150px] w-[112px] bg-[#F9DEDE] xl:h-[330px] xl:w-[180px]', art: 'w-[112px] xl:w-[224px]' },
  { frame: 'h-[170px] w-[112px] bg-[#F5F0E6] xl:h-[400px] xl:w-[160px]', art: 'w-[112px] xl:w-[210px]' },
  { frame: 'hidden bg-[#E4E6EE] min-[1400px]:flex xl:h-[280px] xl:w-[180px]', art: 'xl:w-[210px]' },
];
const SECTION_TINTS = { fashion: '#F5DCE0', accessories: '#EAF1ED', beauty: '#F5F0E6' };

const NEEDS = [
  { label: 'Da dầu', skin: 'Da dầu' },
  { label: 'Da khô', skin: 'Da khô' },
  { label: 'Da hỗn hợp', skin: 'Da hỗn hợp' },
  { label: 'Da nhạy cảm', skin: 'Da nhạy cảm' },
  { label: 'Cần chống nắng', need: 'Chống nắng' },
];

/** Các khối theo thứ tự và bật tắt ở W-35. Khối bán hàng mà không có món nào thì tự ẩn. */
const BLOCKS: Record<BlockKey, ComponentType> = {
  banner: ShopWindow,
  departments: Departments,
  arrivals: () => <Row title="Hàng mới về" all="/new" slugs={FEATURED.arrivals.slice(0, 4)} />,
  sale: () => <Row title="Đang giảm giá" all="/sale" slugs={FEATURED.sale} />,
  outfit: Outfit,
  skincare: SkinCare,
  brands: Brands,
  booking: Booking,
  popular: () => <Row title="Đang được mua nhiều" slugs={FEATURED.popular} />,
};

export function HomeScreen() {
  return (
    <ShopPage>
      {SITE.home.blocks.filter(({ on }) => on).map(({ key }) => {
        const Block = BLOCKS[key];
        return <Fragment key={key}><Block /></Fragment>;
      })}
    </ShopPage>
  );
}

function Row({ title, all, slugs }: { title: string; all?: Href; slugs: string[] }) {
  if (!slugs.length) return null;
  return <Section title={title} all={all}><ProductGrid products={findProducts(slugs)} /></Section>;
}

function Brands() {
  return (
      <Section title="Mua theo thương hiệu" all="/brands">
        <View className="grid grid-cols-2 gap-[12px] md:grid-cols-3 lg:grid-cols-5">
          {BRANDS.map(([name, sells]) => (
            <Go
              key={name}
              href={`/brands/${slugOf(name)}` as Href}
              className="min-h-[88px] items-center justify-center rounded-[12px] border border-card-line bg-surface px-[8px] py-[12px] hover:border-main">
              <Txt className="text-center text-[16px] leading-[24px] font-semibold lg:text-[18px] lg:leading-[26px]">{name}</Txt>
              <Txt className="text-center text-[13px] leading-[19px] text-muted">{sells}</Txt>
            </Go>
          ))}
        </View>
      </Section>
  );
}

function ShopWindow() {
  const router = useRouter();
  const { title, button, href, picks } = SITE.home.banner;
  return (
    <View style={{ backgroundColor: '#ECEEF3' }}>
      <Wrap className="gap-[24px] pt-[32px] xl:h-[560px] xl:flex-row xl:items-center xl:justify-between xl:pt-0">
        <View className="gap-[16px] xl:w-[470px] xl:gap-[20px]">
          <Txt role="heading" aria-level={1} className="text-[30px] leading-[40px] font-bold xl:text-[48px] xl:leading-[62px]">
            {title}
          </Txt>
          <Txt className="text-[16px] leading-[24px] xl:text-[18px] xl:leading-[28px]">
            Hàng của {BRANDS.length} nhãn: quần áo, túi, giày, trang sức, trang điểm và chăm sóc da.{SITE.nationwide ? ' Giao tận nhà trên toàn quốc.' : ''}
          </Txt>
          <View className="flex-row flex-wrap gap-[12px]">
            <RaisedButton label={button} onPress={() => router.push(href as Href)} />
            {href === '/sale' ? null : <RaisedButton label="Xem khuyến mãi" kind="secondary" onPress={() => router.push('/sale')} />}
          </View>
        </View>
        <View className="flex-row items-end justify-center gap-[10px] xl:h-full xl:gap-[20px]">
          {findProducts(picks).slice(0, WINDOWS.length).map((product, i) => (
            <Go
              key={product.slug}
              href={productHref(product.slug)}
              aria-label={product.name}
              className={`items-center justify-end overflow-hidden rounded-b-[8px] rounded-t-full pb-[10px] xl:pb-[20px] ${WINDOWS[i].frame}`}>
              <View className={`aspect-[236/283] shrink-0 ${WINDOWS[i].art}`}>
                <Art product={product} />
              </View>
            </Go>
          ))}
        </View>
      </Wrap>
    </View>
  );
}

function Departments() {
  return (
    <Section title="Ba ngành hàng">
      <View className="gap-[16px] lg:flex-row lg:gap-[24px]">
        {SECTIONS.map((section) => {
          const inside = PRODUCTS.filter((p) => p.department === section.slug);
          return (
            <View
              key={section.slug}
              className="gap-[12px] rounded-[16px] p-[16px] lg:flex-1 lg:p-[24px]"
              style={{ backgroundColor: SECTION_TINTS[section.slug] }}>
              <Go href={`/${section.slug}` as Href} className="flex-row items-center justify-between hover:underline">
                <Txt role="heading" aria-level={3} className="text-[20px] leading-[28px] font-bold lg:text-[24px] lg:leading-[33px]">{section.name}</Txt>
                <Txt className="text-[14px] leading-[20px] text-muted">{inside.length} sản phẩm</Txt>
              </Go>
              <View className="flex-row items-end justify-between">
                <View className="shrink gap-[4px]">
                  {section.groups.map((group) => (
                    <Go key={group.slug} href={`/${section.slug}/${group.slug}` as Href} className="min-h-[28px] justify-center hover:underline">
                      <Txt className="text-[16px] leading-[24px]">
                        {group.name} <Txt className="text-muted">({inside.filter((p) => p.group === group.slug).length})</Txt>
                      </Txt>
                    </Go>
                  ))}
                </View>
                <View aria-hidden className="flex-row items-end">
                  {findProducts(section.picks).map((product, i) => (
                    <View key={product.slug} className={i === 0 ? 'h-[101px] w-[84px] lg:h-[122px] lg:w-[102px]' : 'h-[84px] w-[70px] lg:hidden xl:flex xl:h-[103px] xl:w-[86px]'}>
                      <Art product={product} />
                    </View>
                  ))}
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </Section>
  );
}

function Outfit() {
  const items = findProducts(FEATURED.outfit);
  if (items.length < 2) return null;
  return (
    <Wrap className="py-[24px] md:py-[40px]">
      <View className="gap-[16px] rounded-[16px] p-[16px] lg:flex-row lg:items-center lg:gap-[32px] lg:p-[32px]" style={{ backgroundColor: '#F4E4EB' }}>
        <View className="gap-[8px] lg:w-[300px]">
          <Title>Phối sẵn: đi làm ngày mát</Title>
          <Txt className="text-[16px] leading-[24px]">Mỗi món mua riêng được, chọn size ở trang từng món.</Txt>
          <Txt className="text-[16px] leading-[24px] font-bold">Cả bộ {money(items.reduce((sum, p) => sum + p.price, 0))}</Txt>
        </View>
        <View className="grid grid-cols-3 gap-[12px] lg:flex-1 lg:grid-cols-5">
          {items.map((product) => (
            <Go key={product.slug} href={productHref(product.slug)} className="gap-[4px]">
              <View className="mb-[4px] aspect-[158/190] items-center justify-center rounded-[12px] bg-surface">
                <View className="aspect-[236/283] w-[80%]"><Art product={product} /></View>
              </View>
              <Txt className="text-[14px] leading-[20px] font-semibold">{product.name}</Txt>
              <Txt className="text-[14px] leading-[20px] text-muted">{money(product.price)}</Txt>
            </Go>
          ))}
        </View>
      </View>
    </Wrap>
  );
}

function SkinCare() {
  const [need, setNeed] = useState<(typeof NEEDS)[number] | null>(null);
  const products = need
    ? PRODUCTS.filter((p) => (need.skin ? p.skin?.includes(need.skin) : p.needs?.includes(need.need!))).slice(0, 4)
    : findProducts(FEATURED.skincare);
  if (!FEATURED.skincare.length) return null;
  return (
    <Section title="Chăm da theo nhu cầu" all="/beauty/skincare">
      <View className="flex-row flex-wrap gap-[8px]">
        {NEEDS.map((item) => (
          <Pill key={item.label} label={item.label} active={item === need} onPress={() => setNeed(item === need ? null : item)} />
        ))}
      </View>
      {products.length ? <ProductGrid products={products} /> : <Txt className="text-[16px] leading-[24px] text-muted">Chưa có món nào cho nhu cầu này.</Txt>}
    </Section>
  );
}

function Booking() {
  return (
    <View className="mt-[24px]" style={{ backgroundColor: '#F5F0E6' }}>
      <Section title="Đặt lịch tại cửa hàng" all="/services">
        <View className="gap-[16px] md:flex-row">
          {SERVICES.map(({ kind, icon, name, minutes }) => (
            <Go key={name} href={bookingHref(kind)} className="flex-row items-center gap-[12px] md:flex-1 md:flex-col md:items-start md:gap-[8px]">
              <Icon name={icon} size={28} strokeWidth={1.8} />
              <View className="gap-[4px]">
                <Txt className="text-[16px] leading-[24px] font-semibold">{name}</Txt>
                <Txt className="text-[14px] leading-[20px] text-muted">Miễn phí, đặt lịch {minutes} phút</Txt>
              </View>
            </Go>
          ))}
        </View>
      </Section>
    </View>
  );
}
