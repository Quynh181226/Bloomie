import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { type Column, DataTable } from '@/components/ui/data-table';
import { ErrorLine } from '@/components/ui/error-line';
import { FlatButton } from '@/components/ui/flat-button';
import { MoneyField } from '@/components/ui/input-field';
import { Page, Panel } from '@/components/ui/page';
import { Popup } from '@/components/ui/popup';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { showDate } from '@/features/products/rules';
import { money } from '@/lib/format';
import { useRun } from '@/lib/use-run';

import { Fact, Missing, orderHref, PlusMark, PurchasingTabs, ReceiptBadge, receiptHref, SideBySide, TextLink, TwoLines, useItemName } from './parts';
import { usePurchasing } from './provider';
import { missingOf, orderedTotal, receivedTotal } from './rules';
import { purchasingService } from './service';
import { REASON_NAMES, type Receipt, type ReceiptLine } from './types';

/** W-52 · Danh sách phiếu nhận hàng. */
export function ReceiptList() {
  const router = useRouter();
  const { receipts, orders, supplierName, placeName, loading, error, canReceive } = usePurchasing();
  const orderCode = (r: Receipt) => (r.orderId ? (orders.find((o) => o.id === r.orderId)?.code ?? '') : 'Không có đơn');
  const action = (r: Receipt) => {
    const draft = r.status === 'draft';
    if (draft && !canReceive) return null;
    return <TextLink label={draft ? 'Đếm tiếp' : 'Xem'} name={`${draft ? 'Đếm tiếp' : 'Xem'} ${r.code}`} onPress={() => router.push(receiptHref(r))} />;
  };

  const columnsFor = (compact: boolean): Column<Receipt>[] =>
    compact
      ? [
          {
            key: 'receipt',
            title: 'Phiếu',
            width: 200,
            grow: true,
            render: (r) => (
              <View className="pb-[8px]">
                <TwoLines notes={[supplierName(r.supplierId), [placeName?.(r.placeId), orderCode(r), showDate(r.day)].filter(Boolean).join(' · '), r.receiver]}>
                  {r.code}
                </TwoLines>
                <ReceiptBadge status={r.status} />
              </View>
            ),
          },
          { key: 'action', title: '', width: 98, align: 'center', render: action },
        ]
      : [
          { key: 'code', title: 'Phiếu', width: 112, render: (r) => r.code },
          { key: 'order', title: 'Theo đơn', width: 130, render: orderCode },
          { key: 'supplier', title: 'Nhà cung cấp', width: 190, grow: true, render: (r) => <TwoLines notes={[placeName?.(r.placeId)]}>{supplierName(r.supplierId)}</TwoLines> },
          { key: 'day', title: 'Ngày nhận', width: 120, render: (r) => showDate(r.day) },
          { key: 'receiver', title: 'Người nhận', width: 160, render: (r) => r.receiver || '–' },
          { key: 'status', title: 'Trạng thái', width: 160, render: (r) => <ReceiptBadge status={r.status} /> },
          { key: 'action', title: '', width: 98, align: 'center', render: action },
        ];

  return (
    <Page
      title="Phiếu nhận hàng"
      actions={
        canReceive ? (
          <RaisedButton icon={<PlusMark />} label="Nhận hàng" height={53} paddingX={16} onPress={() => router.push('/admin/purchasing/receive')} />
        ) : null
      }>
      {(inner) => (
        <>
          <PurchasingTabs active="receipts" />
          <DataTable
            label="Phiếu nhận hàng"
            columns={columnsFor(inner < 700)}
            rows={receipts}
            rowKey={(r) => r.id}
            loading={loading}
            error={error}
            empty="Chưa có phiếu nhận nào."
          />
        </>
      )}
    </Page>
  );
}

const accepted = (l: ReceiptLine) => l.delivered - l.rejected;

/** W-52 · Xem phiếu đã nhập kho. */
export function ReceiptDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { receipts, orders, supplierName, placeName, canOrder, seesPrice } = usePurchasing();
  const nameOf = useItemName();
  const [pricing, setPricing] = useState(false);
  const receipt = receipts.find((r) => r.id === id && r.status === 'confirmed');
  if (!receipt) return <Missing what="phiếu nhận này" />;

  const order = orders.find((o) => o.id === receipt.orderId);
  const total = receipt.lines.reduce((sum, l) => sum + accepted(l), 0);
  const kinds = new Set(receipt.lines.filter(accepted).map((l) => l.itemId));
  const missing = order?.lines.reduce((sum, l) => sum + missingOf(l), 0) ?? 0;
  const unpriced = seesPrice && receipt.lines.some((l) => accepted(l) > 0 && !l.cost);
  const differs = seesPrice && receipt.lines.some((l) => l.priceDiffers);
  const askedOf = (itemId: string) => order?.lines.find((l) => l.itemId === itemId)?.ordered;

  const columnsFor = (compact: boolean): Column<ReceiptLine>[] => [
    {
      key: 'item',
      title: 'Hàng',
      width: compact ? 150 : 180,
      grow: true,
      render: (l) => (
        <TwoLines
          notes={
            compact
              ? [
                  l.lotNo && `lô ${l.lotNo}${l.expiry ? ` · ${showDate(l.expiry)}` : ''}`,
                  l.reason && `từ chối ${l.rejected}: ${REASON_NAMES[l.reason].toLowerCase()}`,
                  seesPrice && l.cost !== null && `giá nhập ${money(l.cost)}`,
                ]
              : []
          }>
          {nameOf(l.itemId)}
        </TwoLines>
      ),
    },
    ...(compact ? [] : ([{ key: 'ordered', title: 'SL đặt', width: 76, align: 'right', render: (l) => (order ? (askedOf(l.itemId) ?? 0) : '–') }] satisfies Column<ReceiptLine>[])),
    { key: 'delivered', title: compact ? 'Giao' : 'Thực giao', width: compact ? 60 : 90, align: 'right', render: (l) => l.delivered },
    ...(compact
      ? []
      : ([
          { key: 'rejected', title: 'Từ chối', width: 76, align: 'right', render: (l) => l.rejected },
          { key: 'reason', title: 'Lý do từ chối', width: 144, render: (l) => (l.reason ? REASON_NAMES[l.reason] : '–') },
          { key: 'lot', title: 'Lô', width: 90, render: (l) => l.lotNo ?? '–' },
          { key: 'expiry', title: 'Hạn dùng', width: 122, render: (l) => (l.expiry ? showDate(l.expiry) : '–') },
        ] satisfies Column<ReceiptLine>[])),
    ...(seesPrice && !compact
      ? ([
          {
            key: 'cost',
            title: 'Giá nhập',
            width: 110,
            align: 'right',
            render: (l) => (
              <Txt className={`text-right text-[16px] leading-[22px] ${l.priceDiffers || !l.cost ? 'font-semibold text-amber' : ''}`}>
                {l.cost ? money(l.cost) : 'Chưa có'}
              </Txt>
            ),
          },
        ] satisfies Column<ReceiptLine>[])
      : []),
    { key: 'accepted', title: compact ? 'Vào kho' : 'Nhập kho', width: compact ? 84 : 96, align: 'right', render: (l) => <Txt className="text-right text-[16px] leading-[22px] font-bold">{accepted(l)}</Txt> },
  ];

  return (
    <Page title={`Phiếu nhận ${receipt.code}`} actions={<View className="justify-center"><ReceiptBadge status="confirmed" /></View>}>
      {(inner) => (
        <>
          <Banner done>
            {`${total ? `Đã nhập ${total} ${kinds.size === 1 ? nameOf([...kinds][0]) : 'món'}` : 'Không có món nào vào kho'}. Phiếu đã khóa, sai sót xử lý bằng điều chỉnh tồn.`}
          </Banner>
          {unpriced ? <Banner warn>Có món chưa có giá nhập. Bấm Sửa giá nhập để điền theo phiếu giao.</Banner> : null}
          {differs ? <Banner warn>Có món giá nhập khác giá đặt.</Banner> : null}
          <DataTable label="Hàng đã nhận" columns={columnsFor(inner < 700)} rows={receipt.lines} rowKey={(l) => l.id} empty="" />
          <SideBySide
            inner={inner}
            main={
              <Panel title={supplierName(receipt.supplierId)}>
                {placeName ? <Fact label="Nơi nhận">{placeName(receipt.placeId)}</Fact> : null}
                <Fact label="Ngày nhận">{showDate(receipt.day)}</Fact>
                <Fact label="Người nhận">{receipt.receiver || '–'}</Fact>
                <Fact label="Người giao">{receipt.deliverer}</Fact>
                {receipt.noOrderReason ? <Fact label="Lý do không có đơn">{receipt.noOrderReason}</Fact> : null}
              </Panel>
            }
            side={
              <>
                {seesPrice ? (
                  <Panel
                    title="Giá nhập đợt này"
                    action={canOrder && total ? <TextLink label="Sửa giá nhập" onPress={() => setPricing(true)} /> : undefined}>
                    {receipt.lines.filter(accepted).map((l) => (
                      <Fact key={l.id} label={`${nameOf(l.itemId)}${l.lotNo ? `, ${l.lotNo}` : ''}`}>
                        {`${accepted(l)}\u00a0×\u00a0${money(l.cost ?? 0)}`}
                      </Fact>
                    ))}
                    <Fact strong label="Giá trị">
                      {money(receipt.lines.reduce((sum, l) => sum + accepted(l) * (l.cost ?? 0), 0))}
                    </Fact>
                  </Panel>
                ) : null}
                {order ? (
                  <Panel title={`Đơn đặt ${order.code}`} action={<TextLink label="Xem đơn" onPress={() => router.push(orderHref(order.id))} />}>
                    <Fact label="SL đặt">{orderedTotal(order)}</Fact>
                    <Fact label="Đã nhận">{receivedTotal(order)}</Fact>
                    <Fact strong label={missing ? 'Thiếu, đơn vẫn xong' : 'Thiếu'}>
                      {missing}
                    </Fact>
                  </Panel>
                ) : null}
              </>
            }
          />
          {pricing ? <PricesDialog receipt={receipt} onClose={() => setPricing(false)} /> : null}
        </>
      )}
    </Page>
  );
}

/** Quản lý sửa giá theo phiếu giao sau khi Nhân viên đã nhận (D-091). Số lượng không đổi. */
function PricesDialog({ receipt, onClose }: { receipt: Receipt; onClose: () => void }) {
  const { saved } = usePurchasing();
  const nameOf = useItemName();
  const { busy, failure, run } = useRun();
  const lines = receipt.lines.filter(accepted);
  const [costs, setCosts] = useState(() => new Map(lines.map((l) => [l.id, l.cost])));
  const [tried, setTried] = useState(false);

  function submit() {
    setTried(true);
    if (lines.some((l) => costs.get(l.id) === null)) return;
    const changed = lines.filter((l) => costs.get(l.id) !== l.cost).map((l) => ({ lineId: l.id, cost: costs.get(l.id)! }));
    if (!changed.length) return onClose();
    void run(async () => {
      await purchasingService.correctPrices(receipt.id, changed);
      await saved('Đã sửa giá nhập');
    }, onClose);
  }

  return (
    <Popup
      visible
      title="Sửa giá nhập"
      onClose={onClose}
      actions={
        <>
          <FlatButton label="Hủy" onPress={onClose} />
          <FlatButton kind="primary" label="Lưu giá" disabled={busy} onPress={submit} />
        </>
      }>
      <View className="gap-[16px]">
        <Txt className="text-[16px] leading-[22px]">Ghi theo giá trên phiếu giao. Số lượng và tồn kho giữ nguyên.</Txt>
        {lines.map((l) => (
          <MoneyField
            key={l.id}
            label={`${nameOf(l.itemId)}${l.lotNo ? `, lô ${l.lotNo}` : ''}`}
            value={costs.get(l.id) ?? null}
            onChange={(cost) => setCosts(new Map(costs).set(l.id, cost))}
            error={tried && costs.get(l.id) === null ? 'Hãy nhập giá' : undefined}
          />
        ))}
        {failure ? <ErrorLine>{failure}</ErrorLine> : null}
      </View>
    </Popup>
  );
}
