import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Modal, Pressable, ScrollView, TextInput, View } from 'react-native';

import { FlatButton } from '@/components/ui/flat-button';
import { Icon } from '@/components/ui/icon';
import { useMoneyInput } from '@/components/ui/input-field';
import { Popup } from '@/components/ui/popup';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { money } from '@/lib/format';
import { slugOf } from '@/lib/slug';
import { colors, fonts } from '@/theme';

import {
  activeFilters, clearFilters, COLOR_FAMILIES, type Facet, FACET_NAMES, type Filters, filterProducts, optionsOf, readFilters, SORTS, toggle, writeFilters,
} from '../catalog';
import type { Section } from '../sections';
import { useReady } from '../store';
import type { Product } from '../types';
import { Art } from '../ui/art';
import { ShopPage } from '../ui/page';
import { Crumbs, Pill, TextButton, Title, Wrap } from '../ui/parts';
import { ProductGrid } from '../ui/product-card';

const PAGE = 12;
/** 1000000 → "1 triệu", 450000 → "450.000đ" */
const price = (amount: number) => (amount && amount % 100_000 === 0 && amount >= 1_000_000 ? `${String(amount / 1_000_000).replace('.', ',')} triệu` : money(amount));

type Props = {
  title: string;
  note?: string;
  products: Product[];
  /** Có khi trang thuộc một ngành: hiện hàng nút chuyển nhóm. */
  section?: Section;
  group?: string;
};

/** S-02 Danh mục. Dùng chung cho ngành, nhóm, Hàng mới và Khuyến mãi. */
export function ListScreen({ title, note, products, section, group }: Props) {
  const router = useRouter();
  const params = useLocalSearchParams();
  const ready = useReady();
  const filters = readFilters(ready ? params : {});
  const [all, setAll] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [sorting, setSorting] = useState(false);

  const change = (next: Filters) => {
    setAll(false);
    router.setParams(writeFilters(next));
  };
  const inKind = filterProducts(products, { ...clearFilters(filters) });
  const found = filterProducts(products, filters);
  const active = activeFilters(filters, inKind, price);
  const shown = all ? found : found.slice(0, PAGE);
  const current = section?.groups.find((g) => g.slug === group);
  const sortLabel = SORTS.find((s) => s.value === filters.sort)!.label;

  return (
    <ShopPage title={title}>
      <Wrap className="gap-[16px] pt-[16px] md:gap-[24px] md:pt-[20px]">
        <Crumbs items={current && section ? [[section.name, `/${section.slug}` as Href]] : []} current={title} />
        <View className="gap-[4px]">
          <Title level={1}>{title}</Title>
          {note ? <Txt className="text-[16px] leading-[24px] text-muted">{note}</Txt> : null}
        </View>

        {section ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-[16px] shrink-0 grow-0 md:mx-0" contentContainerClassName="gap-[8px] px-[16px] md:flex-wrap md:px-0">
            {current ? (
              <>
                <Pill label={current.all} active={!filters.kind} onPress={() => change({ ...filters, kind: undefined })} />
                {current.kinds.map((kind) => (
                  <Pill
                    key={kind}
                    label={`${kind} (${products.filter((p) => p.kind === kind).length})`}
                    active={filters.kind === slugOf(kind)}
                    onPress={() => change({ ...filters, kind: slugOf(kind) })}
                  />
                ))}
              </>
            ) : (
              <>
                <Pill label="Tất cả" active href={`/${section.slug}` as Href} />
                {section.groups.map((g) => (
                  <Pill key={g.slug} label={`${g.name} (${products.filter((p) => p.group === g.slug).length})`} href={`/${section.slug}/${g.slug}` as Href} />
                ))}
              </>
            )}
          </ScrollView>
        ) : null}

        <View className="lg:flex-row lg:gap-[40px]">
          <View role="complementary" aria-label="Bộ lọc" className="hidden w-[278px] shrink-0 lg:flex">
            <FilterPanel products={inKind} filters={filters} onChange={change} />
          </View>

          <View className="gap-[16px] lg:flex-1 lg:gap-[20px]">
            <View className="flex-row items-center gap-[12px]">
              <View className="lg:hidden">
                <Pill label={active.length ? `Lọc (${active.length})` : 'Lọc'} onPress={() => setSheet(true)} />
              </View>
              <Txt role="status" className="flex-1 text-[14px] leading-[20px] text-muted lg:text-[16px] lg:leading-[24px]">
                {found.length} sản phẩm
              </Txt>
              <Txt aria-hidden className="hidden text-[14px] leading-[20px] text-muted lg:flex">Sắp xếp</Txt>
              <Pressable
                role="button"
                aria-label={`Sắp xếp: ${sortLabel}`}
                aria-expanded={sorting}
                onPress={() => setSorting(true)}
                style={{ outlineColor: colors.main }}
                className="h-[40px] flex-row items-center justify-between gap-[8px] rounded-[12px] border-steel hover:border-main lg:w-[190px] lg:border lg:bg-surface lg:px-[12px]">
                <Txt className="text-[14px] leading-[20px] font-medium">{sortLabel}</Txt>
                <Icon name="chevron-down" size={16} />
              </Pressable>
            </View>

            {active.length ? (
              <View className="flex-row flex-wrap items-center gap-[8px]">
                {active.map((item) => (
                  <Pill key={item.key} small label={item.label} icon="x" onPress={() => change(item.without)} />
                ))}
                <TextButton label="Bỏ lọc" onPress={() => change(clearFilters(filters))} />
              </View>
            ) : null}

            {found.length ? (
              <ProductGrid products={shown} columns={3} />
            ) : (
              <NoResult title={(current?.name ?? section?.name ?? 'sản phẩm').toLowerCase()} product={products[0]} active={active} onChange={change} />
            )}
            {found.length > shown.length ? (
              <View className="mt-[8px] items-center">
                <RaisedButton kind="secondary" label={`Xem thêm ${found.length - shown.length} sản phẩm`} onPress={() => setAll(true)} />
              </View>
            ) : null}
          </View>
        </View>
      </Wrap>

      <Popup title="Sắp xếp" visible={sorting} onClose={() => setSorting(false)} width={400} closeLabel="Đóng">
        {SORTS.map((option) => (
          <Pressable
            key={option.value}
            role="radio"
            aria-checked={option.value === filters.sort}
            onPress={() => {
              setSorting(false);
              change({ ...filters, sort: option.value });
            }}
            className="min-h-[48px] flex-row items-center rounded-[8px] px-[12px] hover:bg-main-soft">
            <Txt className={`flex-1 text-[16px] leading-[24px] ${option.value === filters.sort ? 'font-semibold' : ''}`}>{option.label}</Txt>
            {option.value === filters.sort ? <Icon name="check" /> : null}
          </Pressable>
        ))}
      </Popup>

      <Modal transparent visible={sheet} animationType="fade" onRequestClose={() => setSheet(false)}>
        <View className="flex-1 justify-end" style={{ backgroundColor: '#373F4480' }}>
          <View role="dialog" aria-modal aria-label="Lọc sản phẩm" className="max-h-[88%] rounded-t-[20px] bg-surface">
            <View className="flex-row items-center justify-between px-[16px] pt-[12px]">
              <Title level={2}>Lọc sản phẩm</Title>
              <Pressable role="button" aria-label="Đóng" onPress={() => setSheet(false)} className="-mr-[10px] h-[44px] w-[44px] items-center justify-center">
                <Icon name="x" size={22} />
              </Pressable>
            </View>
            <ScrollView className="shrink" contentContainerClassName="px-[16px] pb-[16px]">
              <FilterPanel products={inKind} filters={filters} onChange={change} />
            </ScrollView>
            <View className="flex-row gap-[12px] border-t border-field-off p-[16px]">
              <FlatButton label="Bỏ lọc" onPress={() => change(clearFilters(filters))} />
              <View className="flex-1">
                <FlatButton kind="primary" label={`Xem ${found.length} sản phẩm`} onPress={() => setSheet(false)} />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </ShopPage>
  );
}

const NUMBERS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];

function NoResult({ title, product, active, onChange }: { title: string; product?: Product; active: ReturnType<typeof activeFilters>; onChange: (next: Filters) => void }) {
  // Bỏ điều kiện gần cuối cùng thường mở lại nhiều hàng nhất; ưu tiên màu như trên Figma.
  const drop = active.find((item) => item.key.startsWith('color')) ?? active.at(-1);
  const filterHint = `Thử bỏ bớt ${drop?.key.startsWith('color') ? 'màu' : 'điều kiện'} hoặc tăng mức giá.`;
  return (
    <View className="items-center gap-[12px] py-[48px]">
      <View className="h-[144px] w-[120px] opacity-50"><Art product={product} /></View>
      <Txt className="text-center text-[18px] leading-[26px] font-semibold">
        {active.length ? `Không có ${title} nào khớp ${NUMBERS[active.length] ?? active.length} điều kiện này` : `Chưa có ${title} nào`}
      </Txt>
      {drop ? <Txt className="text-center text-[16px] leading-[24px] text-muted">{filterHint}</Txt> : null}
      {drop ? <RaisedButton kind="secondary" label={`Bỏ ${drop.key.startsWith('color') ? 'màu ' : ''}${drop.label}`} onPress={() => onChange(drop.without)} /> : null}
    </View>
  );
}

type PanelProps = { products: Product[]; filters: Filters; onChange: (next: Filters) => void };

const ORDER: Record<string, (Facet | 'price')[]> = {
  fashion: ['size', 'color', 'price', 'brand', 'material'],
  accessories: ['color', 'price', 'size', 'brand'],
  beauty: ['skin', 'need', 'price', 'brand'],
  mixed: ['price', 'brand', 'color'],
};

function FilterPanel({ products, filters, onChange }: PanelProps) {
  const departments = new Set(products.map((p) => p.department));
  const order = ORDER[departments.size === 1 ? [...departments][0] : 'mixed'];
  return (
    <View>
      {order.map((facet) => {
        if (facet === 'price') return <Block key={facet} title="Giá"><PriceRange filters={filters} onChange={onChange} /></Block>;
        const options = optionsOf(products, facet);
        if (!options.length) return null;
        const picked = filters.picked[facet] ?? [];
        return (
          <Block key={facet} title={FACET_NAMES[facet]}>
            <View className={facet === 'size' || facet === 'color' ? 'flex-row flex-wrap gap-[8px]' : 'gap-[4px]'}>
              {options.map(({ value, label, count }) => {
                const on = picked.includes(value);
                const press = () => onChange(toggle(filters, facet, value));
                if (facet === 'size') return <Pill key={value} small label={label} active={on} onPress={press} />;
                if (facet === 'color')
                  return <Swatch key={value} label={label} hex={COLOR_FAMILIES.find((c) => c.value === value)!.hex} on={on} onPress={press} />;
                return <CheckRow key={value} label={label} count={count} on={on} onPress={press} />;
              })}
            </View>
          </Block>
        );
      })}
    </View>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View role="group" aria-label={title} className="gap-[12px] border-b border-field-off py-[16px]">
      <Txt className="text-[16px] leading-[24px] font-semibold">{title}</Txt>
      {children}
    </View>
  );
}

function Swatch({ label, hex, on, onPress }: { label: string; hex: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      role="checkbox"
      aria-checked={on}
      aria-label={label}
      onPress={onPress}
      className={`h-[36px] w-[36px] items-center justify-center rounded-full ${on ? 'border-2 border-ink' : 'border border-steel hover:border-main'}`}
      style={{ backgroundColor: hex, outlineColor: colors.main }}>
      {on ? <Icon name="check" size={18} strokeWidth={2.6} color={hex === '#373F44' || hex === '#B5525C' ? '#FFFFFF' : colors.ink} /> : null}
    </Pressable>
  );
}

function CheckRow({ label, count, on, onPress }: { label: string; count: number; on: boolean; onPress: () => void }) {
  return (
    <Pressable role="checkbox" aria-checked={on} onPress={onPress} style={{ outlineColor: colors.main }} className="min-h-[36px] flex-row items-center gap-[12px] rounded-[8px]">
      <View className={`h-[22px] w-[22px] items-center justify-center rounded-[6px] border ${on ? 'border-main bg-main' : 'border-steel bg-surface'}`}>
        {on ? <Icon name="check" size={16} strokeWidth={3} color="#FFFFFF" /> : null}
      </View>
      <Txt className="flex-1 text-[16px] leading-[24px]">{label}</Txt>
      <Txt className="text-[14px] leading-[20px] text-muted">{count}</Txt>
    </Pressable>
  );
}

function PriceRange({ filters, onChange }: Pick<PanelProps, 'filters' | 'onChange'>) {
  return (
    <View className="flex-row gap-[8px]">
      <PriceBox key={`from${filters.from}`} label="Từ" value={filters.from} onChange={(from) => onChange({ ...filters, from })} />
      <PriceBox key={`to${filters.to}`} label="Đến" value={filters.to} onChange={(to) => onChange({ ...filters, to })} />
    </View>
  );
}

/** Gõ xong rồi rời ô hoặc bấm Enter mới lọc. */
function PriceBox({ label, value, onChange }: { label: string; value?: number; onChange: (value?: number) => void }) {
  const [draft, setDraft] = useState<number | null>(value ?? null);
  const input = useMoneyInput(draft, setDraft);
  const commit = () => {
    if (draft !== (value ?? null)) onChange(draft ?? undefined);
  };
  return (
    <TextInput
      {...input}
      aria-label={`Giá ${label.toLowerCase()}`}
      placeholder={label === 'Từ' ? 'Từ 0đ' : 'Đến'}
      placeholderTextColor={colors.muted}
      onBlur={() => {
        input.onBlur();
        commit();
      }}
      onSubmitEditing={commit}
      className="h-[44px] min-w-0 flex-1 rounded-[12px] border border-steel bg-surface px-[12px] focus:border-main"
      style={{ fontFamily: fonts.regular, fontSize: 14, color: colors.ink, outlineColor: colors.main }}
    />
  );
}
