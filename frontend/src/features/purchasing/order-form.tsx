import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { CellInput } from '@/components/ui/cell-input';
import { SelectField } from '@/components/ui/choices';
import { type Column, DataTable } from '@/components/ui/data-table';
import { RemoveButton } from '@/components/ui/edit-button';
import { InputField, MoneyField } from '@/components/ui/input-field';
import { Page, Panel } from '@/components/ui/page';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { showDate } from '@/features/products/rules';
import { formatDateTyping, parseDate } from '@/features/settings/rules';
import { Found } from '@/features/stock/found';
import { itemName, lowStock, onlyMatch, parseCount, searchItems, stockRows } from '@/features/stock/rules';
import type { StockItem } from '@/features/stock/types';
import { money } from '@/lib/format';
import { useRun } from '@/lib/use-run';

import { CancelOrderDialog } from './orders';
import { Missing, PriceCell } from './parts';
import { usePurchasing } from './provider';
import { checkOrder, lastPrice } from './rules';
import { purchasingService } from './service';
import type { Order, OrderDraft } from './types';

const DATE_HINT = 'dd/mm/yyyy';
type Line = OrderDraft['lines'][number];
type Row = { line: Line; item: StockItem; available: number };

const total = ({ quantity, price }: Line) => (quantity ?? 0) * (price ?? 0);

/** W-51 · Tạo đơn đặt, hoặc sửa đơn còn nháp. Màn Kho mở trang này kèm món sắp hết. */
export function OrderForm() {
  const { id, item, place, low } = useLocalSearchParams<{ id?: string; item?: string; place?: string; low?: string }>();
  const { orders, loading, error, canOrder } = usePurchasing();
  if (!canOrder) return <Redirect href="/admin/purchasing" />;
  const order = orders.find((o) => o.id === id);
  if (loading || error || (id && order?.status !== 'draft')) return <Missing what="đơn nháp này" />;
  return <Editor key={id ?? 'new'} order={order} startPlace={place} startItem={item} startLow={!!low} />;
}

type Props = { order?: Order; startPlace?: string; startItem?: string; startLow: boolean };

function Editor({ order, startPlace, startItem, startLow }: Props) {
  const router = useRouter();
  const { suppliers, orders, stock, itemOf, places, today, saved } = usePurchasing();
  const { busy, failure, run } = useRun();
  const rows = stockRows(stock, places.map((p) => p.id), today);

  /** Món sắp hết ở nơi nhận. Đã chọn nhà cung cấp thì chỉ lấy hàng cùng ngành với họ. */
  function lowAt(placeId: string | null, supplierId: string | null) {
    const industry = suppliers.find((s) => s.id === supplierId)?.industry;
    return lowStock(rows)
      .filter((r) => r.placeId === placeId && (!industry || r.item.industry === industry))
      .map((r) => r.item.id);
  }
  const lineOf = (itemId: string): Line => ({ itemId, quantity: null, price: lastPrice(orders, itemId) });

  const [draft, setDraft] = useState<OrderDraft>(() => {
    if (order)
      return {
        supplierId: order.supplierId,
        placeId: order.placeId,
        orderedOn: showDate(order.orderedOn),
        expectedOn: order.expectedOn ? showDate(order.expectedOn) : '',
        note: order.note,
        lines: order.lines.map((l) => ({ itemId: l.itemId, quantity: l.ordered, price: l.price })),
      };
    const placeId = startPlace ?? (places.length === 1 ? places[0].id : null);
    const ids = startLow ? lowAt(placeId, null) : startItem && itemOf.has(startItem) ? [startItem] : [];
    return { supplierId: null, placeId, orderedOn: showDate(today), expectedOn: '', note: '', lines: ids.map(lineOf) };
  });
  const [text, setText] = useState('');
  const [note, setNote] = useState('');
  // Chỉ báo thiếu sau lần bấm lưu đầu tiên.
  const [tried, setTried] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const errors = tried ? checkOrder(draft) : {};
  const change = (part: Partial<OrderDraft>) => setDraft((now) => ({ ...now, ...part }));
  const changeLine = (itemId: string, part: Partial<Line>) =>
    setDraft((now) => ({ ...now, lines: now.lines.map((l) => (l.itemId === itemId ? { ...l, ...part } : l)) }));
  const inTable = (itemId: string) => draft.lines.some((l) => l.itemId === itemId);

  const matched = searchItems(stock.items.filter((i) => !i.hidden), text);
  const found = matched.filter((i) => !inTable(i.id));
  const table: Row[] = draft.lines.map((line) => ({
    line,
    item: itemOf.get(line.itemId)!,
    available: rows.reduce((sum, r) => sum + (r.item.id === line.itemId && r.placeId === draft.placeId ? r.available : 0), 0),
  }));

  function add(ids: string[]) {
    change({ lines: [...draft.lines, ...ids.filter((id) => !inTable(id)).map(lineOf)] });
    setNote('');
  }

  function takeLow() {
    const ids = lowAt(draft.placeId, draft.supplierId).filter((id) => !inTable(id));
    add(ids);
    setNote(ids.length ? '' : draft.supplierId ? 'Không còn món sắp hết nào cùng ngành với nhà cung cấp này.' : 'Không còn món sắp hết nào ở đây.');
  }

  function save(sent: boolean) {
    setTried(true);
    if (Object.keys(checkOrder(draft)).length) return;
    void run(async () => {
      await purchasingService.saveOrder(
        {
          placeId: draft.placeId!,
          supplierId: draft.supplierId!,
          orderedOn: parseDate(draft.orderedOn)!,
          expectedOn: parseDate(draft.expectedOn),
          note: draft.note.trim(),
          sent,
          lines: draft.lines.map((l) => ({ itemId: l.itemId, quantity: l.quantity!, price: l.price! })),
        },
        order?.id,
      );
      await saved(sent ? 'Đã đánh dấu đơn đã gửi' : 'Đã lưu đơn nháp');
    }, () => router.replace('/admin/purchasing'));
  }

  const badCount = (l: Line) => tried && !l.quantity;
  const badPrice = (l: Line) => tried && l.price === null;
  const remove = ({ line, item }: Row) => (
    <RemoveButton label={`Bỏ ${itemName(item)}`} onPress={() => change({ lines: draft.lines.filter((l) => l !== line) })} />
  );
  const columns: Column<Row>[] = [
    {
      key: 'item',
      title: 'Hàng',
      width: 200,
      grow: true,
      render: ({ item }) => <Txt className="py-[8px] text-[16px] leading-[22px] font-semibold">{itemName(item)}</Txt>,
    },
    { key: 'sku', title: 'SKU', width: 130, render: ({ item }) => item.sku },
    { key: 'available', title: 'Tồn hiện tại', width: 104, align: 'right', render: (r) => r.available },
    {
      key: 'quantity',
      title: 'SL đặt',
      width: 96,
      align: 'right',
      render: ({ line, item }) => (
        <CellInput
          boxed
          right
          label={`Số lượng đặt ${itemName(item)}`}
          inputMode="numeric"
          bad={badCount(line)}
          value={String(line.quantity ?? '')}
          onChangeText={(typed) => changeLine(line.itemId, { quantity: parseCount(typed) })}
        />
      ),
    },
    {
      key: 'price',
      title: 'Giá đặt',
      width: 126,
      align: 'right',
      render: ({ line, item }) => (
        <PriceCell label={`Giá đặt ${itemName(item)}`} bad={badPrice(line)} value={line.price} onChange={(price) => changeLine(line.itemId, { price })} />
      ),
    },
    { key: 'total', title: 'Thành tiền', width: 136, align: 'right', render: ({ line }) => money(total(line)) },
    { key: 'remove', title: '', width: 66, align: 'center', render: remove },
  ];

  const options = suppliers.filter((s) => s.active || s.id === draft.supplierId).map((s) => ({ value: s.id, label: s.name }));
  const problem = failure || errors.lines;

  return (
    <Page
      title={order ? `Sửa đơn đặt ${order.code}` : 'Tạo đơn đặt hàng'}
      actions={
        <View className="flex-row flex-wrap gap-[12px]">
          {order ? (
            <RaisedButton label="Hủy đơn" kind="danger" height={53} paddingX={20} disabled={busy} onPress={() => setCancelling(true)} />
          ) : null}
          <RaisedButton label="Lưu nháp" kind="secondary" height={53} paddingX={20} busy={busy} onPress={() => save(false)} />
          <RaisedButton label="Đánh dấu đã gửi" height={53} paddingX={20} busy={busy} onPress={() => save(true)} />
        </View>
      }>
      {(inner) => {
        const narrow = inner < 700;
        const cell = { flexGrow: 1, flexShrink: 1, flexBasis: narrow ? '45%' : 160, minWidth: 0 } as const;
        const wideCell = { ...cell, flexBasis: narrow ? '100%' : 220 } as const;
        return (
          <>
            {problem ? <Banner error>{problem}</Banner> : null}
            <Panel title="Thông tin đơn">
              <View className="flex-row flex-wrap gap-[12px]">
                <View style={wideCell}>
                  <SelectField
                    label="Nhà cung cấp"
                    options={options}
                    value={draft.supplierId}
                    onChange={(supplierId) => change({ supplierId })}
                    error={errors.supplierId}
                    hint={options.length ? undefined : 'Thêm ở tab Nhà cung cấp trước'}
                  />
                </View>
                <View style={wideCell}>
                  <SelectField
                    label="Nơi nhận"
                    options={places.map((p) => ({ value: p.id, label: p.place.name }))}
                    value={draft.placeId}
                    onChange={(placeId) => change({ placeId })}
                    disabled={places.length === 1}
                    error={errors.placeId}
                  />
                </View>
                <View style={cell}>
                  <InputField
                    label="Ngày đặt"
                    placeholder={DATE_HINT}
                    inputMode="numeric"
                    value={draft.orderedOn}
                    onChangeText={(typed) => change({ orderedOn: formatDateTyping(typed) })}
                    error={errors.orderedOn}
                  />
                </View>
                <View style={cell}>
                  <InputField
                    label="Dự kiến về"
                    placeholder={DATE_HINT}
                    inputMode="numeric"
                    value={draft.expectedOn}
                    onChangeText={(typed) => change({ expectedOn: formatDateTyping(typed) })}
                    error={errors.expectedOn}
                  />
                </View>
              </View>
              <InputField label="Ghi chú cho nhà cung cấp" maxLength={300} value={draft.note} onChangeText={(typed) => change({ note: typed })} />
            </Panel>
            <Panel title="Hàng đặt">
              <View className="flex-row flex-wrap items-end gap-[12px]">
                <View style={{ flexGrow: 1, flexBasis: narrow ? '100%' : 260 }}>
                  <InputField
                    label="Thêm hàng"
                    placeholder="Tên, SKU hoặc mã vạch"
                    autoCapitalize="none"
                    value={text}
                    onChangeText={setText}
                    onSubmitEditing={() => {
                      const only = onlyMatch(found, text);
                      if (!only) return;
                      add([only.id]);
                      setText('');
                    }}
                    submitBehavior="submit"
                  />
                </View>
                <RaisedButton label="Lấy từ hàng sắp hết" kind="secondary" height={53} paddingX={20} disabled={!draft.placeId} onPress={takeLow} />
              </View>
              {text.trim() ? (
                <Found
                  items={found}
                  empty={matched.length ? 'Món này đã có trong đơn.' : 'Không có món nào khớp. Hàng mới thì thêm ở màn Hàng hóa trước.'}
                  onPick={(picked) => {
                    add([picked.id]);
                    // Còn size, màu khác khớp chữ đang gõ thì giữ lại để bấm tiếp.
                    if (found.length === 1) setText('');
                  }}
                />
              ) : null}
              {note ? (
                <Txt role="status" className="text-[16px] leading-[22px] text-muted">
                  {note}
                </Txt>
              ) : null}
              {narrow && table.length ? (
                table.map((row) => (
                  <Panel key={row.line.itemId} title={itemName(row.item)} action={remove(row)}>
                    <Txt className="text-[14px] leading-[20px] text-muted">
                      {row.item.sku} · đang còn {row.available}
                    </Txt>
                    <View className="flex-row gap-[12px]">
                      <View className="min-w-0 flex-1">
                        <InputField
                          label="SL đặt"
                          inputMode="numeric"
                          value={String(row.line.quantity ?? '')}
                          error={badCount(row.line) ? 'Hãy nhập số' : undefined}
                          onChangeText={(typed) => changeLine(row.line.itemId, { quantity: parseCount(typed) })}
                        />
                      </View>
                      <View className="min-w-0 flex-1">
                        <MoneyField
                          label="Giá đặt"
                          value={row.line.price}
                          error={badPrice(row.line) ? 'Hãy nhập giá' : undefined}
                          onChange={(price) => changeLine(row.line.itemId, { price })}
                        />
                      </View>
                    </View>
                  </Panel>
                ))
              ) : (
                <DataTable label="Hàng đặt" columns={columns} rows={table} rowKey={(r) => r.line.itemId} empty="Chưa có món nào. Tìm món ở ô Thêm hàng." />
              )}
              <View className="flex-row items-center justify-between gap-[8px]">
                <Txt className="text-[16px] leading-[22px] text-muted">Tổng</Txt>
                <Txt className="text-[24px] leading-[33px] font-bold">{money(draft.lines.reduce((sum, l) => sum + total(l), 0))}</Txt>
              </View>
            </Panel>
            <Banner>Gửi đơn cho nhà cung cấp qua Zalo hoặc điện thoại, rồi bấm “Đánh dấu đã gửi”. Gửi rồi thì không sửa đơn được nữa.</Banner>
            {cancelling && order ? <CancelOrderDialog order={order} onClose={() => setCancelling(false)} /> : null}
          </>
        );
      }}
    </Page>
  );
}
