import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { SelectField } from '@/components/ui/choices';
import { type Column, DataTable } from '@/components/ui/data-table';
import { ErrorLine } from '@/components/ui/error-line';
import { Icon } from '@/components/ui/icon';
import { InputField } from '@/components/ui/input-field';
import { Page, Panel } from '@/components/ui/page';
import { RaisedButton } from '@/components/ui/raised-button';
import { SwitchRow } from '@/components/ui/switch-row';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';
import { SideBySide, TwoLines } from '@/features/purchasing/parts';
import { SERVICES } from '@/features/shop/booking';
import { SECTIONS } from '@/features/shop/sections';
import { type BlockKey, BLOCKS, type Home } from '@/features/shop/shelf';
import { useRun } from '@/lib/use-run';
import { colors } from '@/theme';

import { Hint, ProductPicture, Waiting, WebsiteTabs } from './parts';
import { ProductPicker } from './product-picker';
import { type Saved, useRead } from './provider';
import { isBoss, moved, shownName } from './rules';
import { webAdmin } from './service';
import type { WebProduct } from './types';

const PAGES = [
  { value: '/new', label: 'Hàng mới' },
  { value: '/sale', label: 'Đang giảm giá' },
  ...SECTIONS.map((s) => ({ value: `/${s.slug}`, label: s.name })),
  { value: '/brands', label: 'Thương hiệu' },
  { value: '/services', label: 'Đặt lịch tư vấn' },
];
const PICKS = 4;
type Row = Home['blocks'][0] & { index: number };

/** W-35 · Thứ tự các khối và banner của trang chủ (FR-WEB-14). */
export function WebHome() {
  const { user } = useSession();
  const boss = isBoss(user?.roles ?? []);
  return boss ? <LoadHome /> : <Waiting title="Website" tabs={<WebsiteTabs active="home" />} missing="Chủ hoặc Quản lý mới sửa trang chủ." />;
}

function LoadHome() {
  const home = useRead('home');
  const products = useRead('products');
  if (!home.data || !products.data)
    return <Waiting title="Website" tabs={<WebsiteTabs active="home" />} loading={home.loading || products.loading} error={home.error || products.error} />;
  return <HomeForm first={home.data} products={products.data.filter((p) => p.online && p.slug)} saved={home.saved} />;
}

function HomeForm({ first, products, saved }: { first: Home; products: WebProduct[]; saved: Saved }) {
  const { busy, failure, run } = useRun();
  const [blocks, setBlocks] = useState(first.blocks);
  const [banner, setBanner] = useState(first.banner);
  const [picking, setPicking] = useState<number | null>(null);
  const [tried, setTried] = useState(false);
  const picks = banner.picks.map((slug) => products.find((p) => p.slug === slug)).filter((p): p is WebProduct => !!p);
  const noTitle = !banner.title.trim();
  const noButton = !banner.button.trim();

  const about: Record<BlockKey, string> = {
    banner: `${picks.length} món nổi bật`,
    departments: SECTIONS.map((s) => s.name).join(', '),
    arrivals: `${products.filter((p) => p.isNew).length} món gắn nhãn Mới`,
    sale: `${products.filter((p) => p.was).length} món đang giảm`,
    outfit: 'Một bộ phối sẵn, bấm mua cả bộ',
    skincare: 'Gợi ý theo loại da',
    brands: 'Các thương hiệu đang bán',
    booking: SERVICES.map((s) => s.name).join(', '),
    popular: 'Tự lấy theo 30 ngày bán',
  };
  function save() {
    setTried(true);
    if (noTitle || noButton) return;
    void run(async () => {
      await webAdmin.saveHome({ blocks, banner: { ...banner, title: banner.title.trim(), button: banner.button.trim(), picks: picks.map((p) => p.slug!) } });
      await saved('Đã lưu trang chủ, khách thấy ngay');
    }, () => setTried(false));
  }
  const move = (from: number, to: number) => setBlocks(moved(blocks, from, to));
  const setPicks = (next: WebProduct[]) => setBanner({ ...banner, picks: next.map((p) => p.slug!) });

  const columns: Column<Row>[] = [
    {
      key: 'order', title: 'Thứ tự', width: 104,
      render: ({ index, key }) => (
        <View className="flex-row">
          <Arrow up label={`Đưa ${BLOCKS[key]} lên`} disabled={!index} onPress={() => move(index, index - 1)} />
          <Arrow label={`Đưa ${BLOCKS[key]} xuống`} disabled={index === blocks.length - 1} onPress={() => move(index, index + 1)} />
        </View>
      ),
    },
    { key: 'block', title: 'Khối và nội dung', width: 160, grow: true, render: ({ key }) => <TwoLines notes={[about[key]]}>{BLOCKS[key]}</TwoLines> },
    {
      key: 'on', title: 'Hiện', width: 68, align: 'center',
      render: ({ key, on }) => <SwitchRow bare label={`Hiện ${BLOCKS[key]}`} value={on} onChange={(next) => setBlocks(blocks.map((b) => (b.key === key ? { key, on: next } : b)))} />,
    },
  ];

  return (
    <Page title="Website" actions={<RaisedButton label="Lưu trang chủ" height={53} paddingX={20} busy={busy} onPress={save} />}>
      {(inner) => (
        <>
          <WebsiteTabs active="home" />
          {failure ? <ErrorLine>{failure}</ErrorLine> : null}
          <SideBySide
            inner={inner}
            main={
              <>
                <DataTable label="Các khối trang chủ" columns={columns} rows={blocks.map((b, index) => ({ ...b, index }))} rowKey={(b) => b.key} empty="" />
                <Hint>Khối nằm trên thì khách thấy trước. Sửa xong nhớ bấm Lưu trang chủ.</Hint>
              </>
            }
            side={
              <Panel title="Banner đầu trang">
                <InputField label="Tiêu đề" maxLength={80} value={banner.title} onChangeText={(title) => setBanner({ ...banner, title })} error={tried && noTitle ? 'Nhập tiêu đề' : undefined} />
                <InputField label="Chữ trên nút" maxLength={30} value={banner.button} onChangeText={(button) => setBanner({ ...banner, button })} error={tried && noButton ? 'Nhập chữ trên nút' : undefined} />
                <SelectField label="Bấm nút thì mở trang" options={PAGES} value={banner.href} onChange={(href) => setBanner({ ...banner, href })} />
                <Txt className="text-[16px] leading-[22px] font-semibold">Món trong banner</Txt>
                {picks.map((p, i) => (
                  <Pressable
                    key={p.id} role="button" aria-label={`Đổi món ${i + 1}, ${shownName(p)}`} onPress={() => setPicking(i)} style={{ outlineColor: colors.main }}
                    className="flex-row items-center gap-[12px] rounded-[8px] hover:bg-main-soft">
                    <ProductPicture product={p} />
                    <Txt className="flex-1 text-[16px] leading-[22px]">{shownName(p)}</Txt>
                    <Txt className="pr-[8px] text-[16px] leading-[22px] font-semibold text-main-ink">Đổi</Txt>
                  </Pressable>
                ))}
                {picks.length < PICKS ? <RaisedButton label="Thêm món" kind="secondary" height={48} onPress={() => setPicking(picks.length)} /> : null}
              </Panel>
            }
          />
          {picking === null ? null : (
            <ProductPicker
              title="Chọn món cho banner" products={products.filter((p) => !picks.includes(p))} empty="Chưa có món nào trên website."
              onPick={(p) => {
                setPicks(picks.toSpliced(picking, 1, p));
                setPicking(null);
              }}
              onClose={() => setPicking(null)}
            />
          )}
        </>
      )}
    </Page>
  );
}

const Arrow = ({ up, label, disabled, onPress }: { up?: boolean; label: string; disabled: boolean; onPress: () => void }) => (
  <Pressable
    role="button" aria-label={label} disabled={disabled} onPress={onPress} style={{ outlineColor: colors.main }}
    className="h-[44px] w-[44px] items-center justify-center rounded-[8px] hover:bg-main-soft active:bg-main-soft disabled:opacity-30">
    <View style={up ? { transform: [{ rotate: '180deg' }] } : undefined}>
      <Icon name="chevron-down" size={20} strokeWidth={2.4} />
    </View>
  </Pressable>
);
