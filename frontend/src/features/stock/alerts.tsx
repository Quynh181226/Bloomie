import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { type Column, DataTable } from '@/components/ui/data-table';
import { Page } from '@/components/ui/page';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';
import { showDate } from '@/features/products/rules';
import { colors } from '@/theme';

import { AllGood, DaysLeft, ItemCell, StockTabs, usePlaceColumn } from './parts';
import { useStock } from './provider';
import { itemName, type LowRow, type StockRow } from './rules';

/** W-41 · Hàng sắp hết. Quản lý đặt hàng được ngay từ đây. */
export function LowStock() {
  const router = useRouter();
  const canOrder = useSession().user?.roles.includes('manager');
  const { low, near, loading, error } = useStock();
  const placeColumn = usePlaceColumn<LowRow>();
  const columnsFor = (compact: boolean): Column<LowRow>[] => [
    {
      key: 'item',
      title: 'Hàng',
      width: compact ? 150 : 220,
      grow: true,
      render: ({ item, placeId }) => (
        <ItemCell item={item} note={compact ? item.sku : undefined} placeId={compact ? placeId : undefined} />
      ),
    },
    ...(compact ? [] : ([{ key: 'sku', title: 'SKU', width: 150, render: (r) => r.item.sku }] satisfies Column<LowRow>[])),
    ...placeColumn(compact),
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
    ...(canOrder
      ? ([
          {
            key: 'order',
            title: '',
            width: compact ? 86 : 110,
            align: 'center',
            render: ({ item, placeId }) => (
              <Pressable
                role="link"
                aria-label={`Đặt hàng ${itemName(item)}`}
                onPress={() => router.push(`/admin/purchasing/order-form?item=${item.id}&place=${placeId}`)}
                style={{ outlineColor: colors.main }}
                className="h-[44px] justify-center rounded-[8px] px-[4px]">
                <Txt className="text-[16px] leading-[22px] font-semibold text-main-ink">Đặt hàng</Txt>
              </Pressable>
            ),
          },
        ] satisfies Column<LowRow>[])
      : []),
  ];
  return (
    <Page
      title="Cảnh báo kho"
      actions={
        canOrder && low.length ? (
          <RaisedButton
            label="Tạo đơn đặt từ danh sách"
            height={53}
            paddingX={20}
            onPress={() => router.push(`/admin/purchasing/order-form?low=1&place=${low[0].placeId}`)}
          />
        ) : null
      }>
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
      render: (r) =>
        compact ? (
          <View className="pb-[8px]">
            <ItemCell item={r.item} note={`${r.lotNo} · ${showDate(r.expiry!)}`} placeId={r.placeId} />
            <DaysLeft days={r.daysLeft!} />
          </View>
        ) : (
          <ItemCell item={r.item} />
        ),
    },
    ...placeColumn(compact),
    ...(compact
      ? []
      : ([
          { key: 'lot', title: 'Lô', width: 110, render: (r) => r.lotNo },
          { key: 'expiry', title: 'Hạn dùng', width: 130, render: (r) => showDate(r.expiry!) },
        ] satisfies Column<StockRow>[])),
    { key: 'onHand', title: 'Tồn', width: compact ? 50 : 90, align: 'right', render: (r) => r.onHand },
    ...(compact
      ? []
      : ([
          { key: 'left', title: 'Còn lại', width: 160, render: (r) => <DaysLeft days={r.daysLeft!} /> },
        ] satisfies Column<StockRow>[])),
    {
      key: 'open',
      title: '',
      width: compact ? 92 : 150,
      align: 'center',
      render: (r) => (
        <Pressable
          role="link"
          aria-label={`Xem lô ${r.lotNo} của ${itemName(r.item)}`}
          onPress={() => router.replace(`/admin/inventory?q=${encodeURIComponent(r.lotNo!)}`)}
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
