import { useRouter } from 'expo-router';
import { Pressable } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { type Column, DataTable } from '@/components/ui/data-table';
import { Page } from '@/components/ui/page';
import { Txt } from '@/components/ui/txt';
import { showDate } from '@/features/products/rules';
import { colors } from '@/theme';

import { AllGood, DaysLeft, ItemCell, StockTabs, usePlaceColumn } from './parts';
import { useStock } from './provider';
import { itemName, type LowRow, type StockRow } from './rules';

/** W-41 · Hàng sắp hết. Nút đặt hàng thêm sau, cùng màn Mua hàng. */
export function LowStock() {
  const { low, near, loading, error } = useStock();
  const placeColumn = usePlaceColumn<LowRow>();
  const columnsFor = (compact: boolean): Column<LowRow>[] => [
    {
      key: 'item',
      title: 'Hàng',
      width: compact ? 150 : 220,
      grow: true,
      render: ({ item }) => <ItemCell item={item} note={compact ? item.sku : undefined} />,
    },
    ...(compact ? [] : ([{ key: 'sku', title: 'SKU', width: 150, render: (r) => r.item.sku }] satisfies Column<LowRow>[])),
    ...placeColumn,
    { key: 'available', title: compact ? 'Còn' : 'Khả dụng', width: compact ? 56 : 100, align: 'right', render: (r) => r.available },
    ...(compact
      ? []
      : ([
          { key: 'min', title: 'Mức tối thiểu', width: 130, align: 'right', render: (r) => r.item.minStock },
        ] satisfies Column<LowRow>[])),
    {
      key: 'state',
      title: 'Tình trạng',
      width: compact ? 96 : 130,
      render: ({ available }) => (
        <Txt className={`text-[16px] leading-[22px] font-semibold ${available > 0 ? 'text-amber' : 'text-danger'}`}>
          {available > 0 ? 'Sắp hết' : 'Hết hàng'}
        </Txt>
      ),
    },
  ];
  return (
    <Page title="Cảnh báo kho">
      {(inner) => (
        <>
          <StockTabs active="low" />
          {loading || error || low.length ? (
            <>
              <DataTable
                label="Hàng sắp hết"
                columns={columnsFor(inner < 700)}
                rows={low}
                rowKey={(row) => row.key}
                loading={loading}
                error={error}
                empty=""
              />
              <Txt className="text-[14px] leading-[20px] text-muted">
                Báo khi khả dụng bằng hoặc dưới mức tối thiểu của từng SKU.
              </Txt>
            </>
          ) : (
            <Nothing other={near.length} what="hàng sắp hết" />
          )}
        </>
      )}
    </Page>
  );
}

/** W-41 · Lô cận hạn và lô đã hết hạn còn trên kệ. */
export function NearExpiry() {
  const router = useRouter();
  const { near, low, loading, error } = useStock();
  const placeColumn = usePlaceColumn<StockRow>();
  const columnsFor = (compact: boolean): Column<StockRow>[] => [
    {
      key: 'item',
      title: 'Hàng',
      width: compact ? 150 : 220,
      grow: true,
      render: (r) => <ItemCell item={r.item} note={compact ? `${r.lotNo} · ${showDate(r.expiry!)}` : undefined} />,
    },
    ...placeColumn,
    ...(compact
      ? []
      : ([
          { key: 'lot', title: 'Lô', width: 110, render: (r) => r.lotNo },
          { key: 'expiry', title: 'Hạn dùng', width: 130, render: (r) => showDate(r.expiry!) },
        ] satisfies Column<StockRow>[])),
    { key: 'onHand', title: 'Tồn', width: compact ? 50 : 90, align: 'right', render: (r) => r.onHand },
    { key: 'left', title: 'Còn lại', width: 160, render: (r) => <DaysLeft days={r.daysLeft!} /> },
    {
      key: 'open',
      title: '',
      width: compact ? 80 : 150,
      align: 'center',
      render: (r) => (
        <Pressable
          role="link"
          aria-label={`Xem lô ${r.lotNo} của ${itemName(r.item)}`}
          onPress={() => router.replace({ pathname: '/admin/inventory', params: { q: r.lotNo! } })}
          style={{ outlineColor: colors.main }}
          className="h-[44px] justify-center rounded-[8px] px-[8px]">
          <Txt className="text-[16px] leading-[22px] font-semibold text-main-ink">Xem lô</Txt>
        </Pressable>
      ),
    },
  ];
  return (
    <Page title="Cảnh báo kho">
      {(inner) => (
        <>
          <StockTabs active="near" />
          {loading || error || near.length ? (
            <>
              <DataTable
                label="Lô cận hạn"
                columns={columnsFor(inner < 700)}
                rows={near}
                rowKey={(row) => row.key}
                loading={loading}
                error={error}
                empty=""
              />
              {near.length ? (
                <Banner>Máy bán hàng tự lấy lô gần hết hạn trước. Lô đã hết hạn không bán được.</Banner>
              ) : null}
            </>
          ) : (
            <Nothing other={low.length} what="lô cận hạn" />
          )}
        </>
      )}
    </Page>
  );
}

const Nothing = ({ other, what }: { other: number; what: string }) => (
  <AllGood
    title={other ? `Không có ${what}` : 'Kho đang ổn'}
    note={other ? 'Tab bên cạnh vẫn còn món cần xem.' : 'Không có hàng sắp hết và không có lô cận hạn.'}
  />
);
