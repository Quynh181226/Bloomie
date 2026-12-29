import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { CheckBox } from '@/components/ui/check-box';
import { SelectField } from '@/components/ui/choices';
import { type Column, DataTable } from '@/components/ui/data-table';
import { InputField } from '@/components/ui/input-field';
import { Page } from '@/components/ui/page';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { showDate } from '@/features/products/rules';
import { type Industry, INDUSTRY_NAMES } from '@/features/products/types';

import { DaysLeft, ItemCell, StockTabs, usePlaceColumn } from './parts';
import { useStock } from './provider';
import { filterRows, isNear, type StockRow } from './rules';

const ALL = { value: 'all', label: 'Tất cả' };
const INDUSTRIES = Object.entries(INDUSTRY_NAMES).map(([value, label]) => ({ value, label }));

/** W-40 · Tồn kho theo biến thể và lô. */
export function StockList() {
  const router = useRouter();
  // Tab Cận hạn mở trang này kèm số lô cần xem.
  const { q = '' } = useLocalSearchParams<{ q?: string }>();
  const { data, rows, loading, error, canOpen, placeName } = useStock();
  const placeColumn = usePlaceColumn<StockRow>();
  const [text, setText] = useState(q);
  const [industry, setIndustry] = useState<Industry | null>(null);
  const [nearOnly, setNearOnly] = useState(false);
  const { nearDays } = data;
  const found = filterRows(rows, { text, industry, nearOnly, nearDays });

  const lot = (row: StockRow) =>
    row.lotNo ? (
      <View className="flex-row flex-wrap items-center gap-[8px] py-[6px]">
        <Txt className="text-[16px] leading-[22px]">
          {row.lotNo} · {showDate(row.expiry!)}
        </Txt>
        {isNear(row, nearDays) ? <DaysLeft days={row.daysLeft!} /> : null}
      </View>
    ) : (
      <Txt className="text-[16px] leading-[22px] text-muted">
        {row.item.industry === 'cosmetic' ? 'Chưa có lô' : 'Không theo lô'}
      </Txt>
    );

  const available = (row: StockRow) => (
    <Txt className={`text-right text-[16px] leading-[22px] font-semibold ${row.available ? '' : 'text-danger'}`}>
      {row.available || 'Hết'}
    </Txt>
  );

  const columnsFor = (compact: boolean): Column<StockRow>[] =>
    compact
      ? [
          {
            key: 'item',
            title: 'Hàng',
            width: 200,
            grow: true,
            render: (row) => (
              <View className="pb-[6px]">
                <ItemCell item={row.item} note={row.item.sku} placeId={row.placeId} />
                {row.lotNo ? lot(row) : null}
              </View>
            ),
          },
          { key: 'available', title: 'Khả dụng', width: 84, align: 'right', render: available },
          { key: 'onHand', title: 'Tồn thực', width: 84, align: 'right', render: (r) => r.onHand },
          { key: 'reserved', title: 'Giữ đơn', width: 84, align: 'right', render: (r) => r.reserved },
          { key: 'tester', title: 'Tester', width: 76, align: 'right', render: (r) => r.tester },
        ]
      : [
          {
            key: 'item',
            title: 'SKU',
            width: 200,
            grow: true,
            render: (row) => <ItemCell item={row.item} note={row.item.sku} />,
          },
          ...placeColumn(compact),
          { key: 'lot', title: 'Lô và hạn dùng', width: placeName ? 296 : 340, render: lot },
          { key: 'onHand', title: 'Tồn thực', width: 90, align: 'right', render: (r) => r.onHand },
          { key: 'reserved', title: 'Giữ đơn', width: 90, align: 'right', render: (r) => r.reserved },
          { key: 'tester', title: 'Tester', width: 80, align: 'right', render: (r) => r.tester },
          { key: 'available', title: 'Khả dụng', width: 100, align: 'right', render: available },
        ];

  return (
    <Page
      title="Tồn kho theo biến thể và lô"
      actions={
        canOpen ? (
          <RaisedButton
            label="Nhập tồn đầu kỳ"
            kind="secondary"
            height={53}
            paddingX={20}
            onPress={() => router.push('/admin/inventory/opening')}
          />
        ) : null
      }>
      {(inner) => (
        <>
          <StockTabs active="all" />
          <View className="flex-row flex-wrap items-end gap-[12px]">
            <View style={{ flexGrow: 1, flexBasis: inner < 700 ? '100%' : 240 }}>
              <InputField
                label="Tìm SKU"
                placeholder="Tên, SKU hoặc số lô"
                value={text}
                onChangeText={setText}
                autoCapitalize="none"
              />
            </View>
            <View style={{ width: inner < 700 ? 150 : 180 }}>
              <SelectField
                label="Ngành"
                options={[ALL, ...INDUSTRIES]}
                value={industry ?? ALL.value}
                onChange={(value) => setIndustry(value === ALL.value ? null : (value as Industry))}
              />
            </View>
            <CheckBox label="Chỉ hàng cận hạn" value={nearOnly} onChange={setNearOnly} />
          </View>
          <DataTable
            label="Tồn kho"
            columns={columnsFor(inner < 700)}
            rows={found}
            rowKey={(row) => row.key}
            loading={loading}
            error={error}
            empty={rows.length ? 'Không có món nào khớp. Kiểm tra lại tên hoặc bỏ bộ lọc.' : 'Chưa có hàng hóa nào.'}
          />
          <Txt className="text-[14px] leading-[20px] text-muted">
            {`Khả dụng = Tồn thực − Giữ đơn − Tester. Hàng còn dưới ${nearDays} ngày là cận hạn.`}
          </Txt>
        </>
      )}
    </Page>
  );
}
