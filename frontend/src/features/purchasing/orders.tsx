import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { SelectField } from '@/components/ui/choices';
import { type Column, DataTable } from '@/components/ui/data-table';
import { EditButton } from '@/components/ui/edit-button';
import { ErrorLine } from '@/components/ui/error-line';
import { FlatButton } from '@/components/ui/flat-button';
import { InputField } from '@/components/ui/input-field';
import { Page, Panel } from '@/components/ui/page';
import { Popup } from '@/components/ui/popup';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { showDate } from '@/features/products/rules';
import { money } from '@/lib/format';
import { useRun } from '@/lib/use-run';

import {
  Fact,
  Missing,
  OrderBadge,
  orderFormHref,
  orderHref,
  PlusMark,
  PurchasingTabs,
  receiptHref,
  receiveHref,
  SideBySide,
  STATUS_NAMES,
  TextLink,
  TwoLines,
  useItemName,
} from './parts';
import { usePurchasing } from './provider';
import { findOrders, missingOf, orderedTotal, orderValue, receivedTotal } from './rules';
import { purchasingService } from './service';
import type { Order, OrderLine, OrderStatus, Receipt } from './types';

const ALL = 'all';
const STATUSES = [
  { value: ALL, label: 'Tất cả' },
  ...Object.entries(STATUS_NAMES).map(([value, label]) => ({ value, label })),
];

/** W-51 · Đơn đặt hàng nhà cung cấp (FR-PUR-02). */
export function OrderList() {
  const router = useRouter();
  const { orders, suppliers, supplierName, placeName, loading, error, canOrder, canReceive, seesPrice } = usePurchasing();
  const [text, setText] = useState('');
  const [status, setStatus] = useState<string>(ALL);
  const found = findOrders(orders, suppliers, text).filter((o) => status === ALL || o.status === (status as OrderStatus));

  const action = (o: Order) => {
    if (o.status === 'draft' && canOrder)
      return <EditButton label={`Sửa đơn ${o.code}`} onPress={() => router.push(orderFormHref(o.id))} />;
    const receive = o.status === 'sent' && canReceive;
    return (
      <TextLink
        label={receive ? 'Nhận hàng' : 'Xem'}
        name={`${receive ? 'Nhận hàng' : 'Xem'} ${o.code}`}
        onPress={() => router.push(receive ? receiveHref(o.id) : orderHref(o.id))}
      />
    );
  };
  const codeLink = (o: Order) => <TextLink label={o.code} name={`Mở đơn ${o.code}`} onPress={() => router.push(orderHref(o.id))} />;

  const columnsFor = (compact: boolean): Column<Order>[] =>
    compact
      ? [
          {
            key: 'order',
            title: 'Đơn đặt',
            width: 190,
            grow: true,
            render: (o) => (
              <View className="pb-[8px]">
                {codeLink(o)}
                <Txt className="text-[16px] leading-[22px] font-semibold">{supplierName(o.supplierId)}</Txt>
                <Txt className="pb-[6px] text-[14px] leading-[20px] text-muted">
                  {[placeName?.(o.placeId), `đặt ${orderedTotal(o)}`, o.status === 'received' && `đã nhận ${receivedTotal(o)}`, o.expectedOn && `về ${showDate(o.expectedOn)}`]
                    .filter(Boolean)
                    .join(' · ')}
                </Txt>
                <OrderBadge status={o.status} />
              </View>
            ),
          },
          { key: 'action', title: '', width: 120, align: 'center', render: action },
        ]
      : [
          { key: 'code', title: 'Mã đơn', width: 108, render: codeLink },
          {
            key: 'supplier',
            title: 'Nhà cung cấp',
            width: 142,
            grow: true,
            render: (o) => <TwoLines notes={[placeName?.(o.placeId)]}>{supplierName(o.supplierId)}</TwoLines>,
          },
          { key: 'orderedOn', title: 'Ngày đặt', width: 118, render: (o) => showDate(o.orderedOn) },
          { key: 'expectedOn', title: 'Dự kiến về', width: 118, render: (o) => (o.expectedOn ? showDate(o.expectedOn) : '–') },
          { key: 'ordered', title: 'SL đặt', width: 68, align: 'right', render: orderedTotal },
          { key: 'received', title: 'Đã nhận', width: 78, align: 'right', render: receivedTotal },
          ...(seesPrice
            ? ([{ key: 'value', title: 'Giá trị', width: 122, align: 'right', render: (o) => money(orderValue(o) ?? 0) }] satisfies Column<Order>[])
            : []),
          { key: 'status', title: 'Trạng thái', width: 122, render: (o) => <OrderBadge status={o.status} /> },
          { key: 'action', title: '', width: 114, align: 'center', render: action },
        ];

  return (
    <Page
      title="Đơn đặt hàng nhà cung cấp"
      actions={
        canOrder ? (
          <RaisedButton icon={<PlusMark />} label="Tạo đơn đặt" height={53} paddingX={16} onPress={() => router.push('/admin/purchasing/order-form')} />
        ) : null
      }>
      {(inner) => (
        <>
          <PurchasingTabs active="orders" />
          <View className="flex-row flex-wrap items-end gap-[12px]">
            <View style={{ flexGrow: 1, flexBasis: inner < 700 ? '100%' : 240 }}>
              <InputField
                label="Tìm đơn đặt"
                placeholder="Mã đơn, 3 số cuối hoặc nhà cung cấp"
                autoCapitalize="none"
                value={text}
                onChangeText={setText}
              />
            </View>
            <View style={{ width: 200 }}>
              <SelectField label="Trạng thái" options={STATUSES} value={status} onChange={setStatus} />
            </View>
          </View>
          <DataTable
            label="Đơn đặt hàng"
            columns={columnsFor(inner < 700)}
            rows={found}
            rowKey={(o) => o.id}
            loading={loading}
            error={error}
            empty={orders.length ? 'Không có đơn nào khớp. Kiểm tra lại mã đơn hoặc bỏ bộ lọc.' : 'Chưa có đơn đặt nào.'}
          />
          <Txt className="text-[14px] leading-[20px] text-muted">
            Đơn đặt không làm tăng tồn. Tồn chỉ tăng khi phiếu nhận được xác nhận.
          </Txt>
        </>
      )}
    </Page>
  );
}

/** W-51 · Xem một đơn đặt. */
export function OrderDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const state = usePurchasing();
  const { orders, receipts, suppliers, placeName, canOrder, canReceive, seesPrice, saved } = state;
  const nameOf = useItemName();
  const { busy, failure, run } = useRun();
  const [cancelling, setCancelling] = useState(false);
  const order = orders.find((o) => o.id === id);
  if (!order) return <Missing what="đơn đặt này" />;

  const supplier = suppliers.find((s) => s.id === order.supplierId);
  const receipt = receipts.find((r) => r.orderId === order.id && r.status === 'confirmed');
  const again = orders.find((o) => o.reorderOf === order.id && o.status !== 'cancelled');
  const missing = order.lines.reduce((sum, l) => sum + missingOf(l), 0);
  const done = order.status === 'received';
  const value = orderValue(order);

  const columnsFor = (compact: boolean): Column<OrderLine>[] => [
    {
      key: 'item',
      title: 'Hàng',
      width: compact ? 140 : 200,
      grow: true,
      render: (l) => <TwoLines notes={[compact && l.price !== null && seesPrice && `giá đặt ${money(l.price)}`]}>{nameOf(l.itemId)}</TwoLines>,
    },
    { key: 'ordered', title: 'SL đặt', width: compact ? 62 : 90, align: 'right', render: (l) => l.ordered },
    { key: 'received', title: compact ? 'Nhận' : 'Đã nhận', width: compact ? 62 : 90, align: 'right', render: (l) => l.received },
    {
      key: 'missing',
      title: done ? 'Thiếu' : 'Còn lại',
      width: compact ? 70 : 90,
      align: 'right',
      render: (l) => (
        <Txt className={`text-right text-[16px] leading-[22px] font-bold ${missingOf(l) && order.status !== 'cancelled' ? 'text-amber' : ''}`}>
          {missingOf(l)}
        </Txt>
      ),
    },
    ...(seesPrice && !compact
      ? ([{ key: 'price', title: 'Giá đặt', width: 120, align: 'right', render: (l) => money(l.price ?? 0) }] satisfies Column<OrderLine>[])
      : []),
  ];
  const sum = (r: Receipt, part: 'delivered' | 'rejected') => r.lines.reduce((total, l) => total + l[part], 0);
  const receiptColumns: Column<Receipt>[] = [
    { key: 'code', title: 'Phiếu nhận', width: 112, grow: true, render: (r) => <TextLink label={r.code} name={`Mở phiếu ${r.code}`} onPress={() => router.push(receiptHref(r))} /> },
    { key: 'day', title: 'Ngày', width: 122, render: (r) => showDate(r.day) },
    { key: 'delivered', title: 'Thực giao', width: 90, align: 'right', render: (r) => sum(r, 'delivered') },
    { key: 'rejected', title: 'Từ chối', width: 80, align: 'right', render: (r) => sum(r, 'rejected') },
    { key: 'accepted', title: 'Nhập kho', width: 90, align: 'right', render: (r) => sum(r, 'delivered') - sum(r, 'rejected') },
  ];

  function reorder() {
    let made = '';
    void run(async () => {
      made = await purchasingService.reorder(order!.id);
      await saved('Đã tạo đơn nháp cho phần thiếu');
    }, () => router.push(orderFormHref(made)));
  }

  return (
    <Page
      title={`Đơn đặt ${order.code}`}
      actions={
        <View className="flex-row flex-wrap items-center gap-[12px]">
          <OrderBadge status={order.status} />
          {order.status === 'draft' && canOrder ? (
            <RaisedButton label="Sửa đơn" height={53} paddingX={20} onPress={() => router.push(orderFormHref(order.id))} />
          ) : null}
          {order.status === 'sent' && canOrder ? (
            <RaisedButton label="Hủy đơn đặt" kind="danger" height={53} paddingX={20} onPress={() => setCancelling(true)} />
          ) : null}
          {order.status === 'sent' && canReceive ? (
            <RaisedButton label="Nhận hàng" height={53} paddingX={20} onPress={() => router.push(receiveHref(order.id))} />
          ) : null}
          {done && missing && !again && canOrder ? (
            <RaisedButton label="Đặt lại phần thiếu" height={53} paddingX={20} busy={busy} onPress={reorder} />
          ) : null}
        </View>
      }>
      {(inner) => (
        <>
          {failure ? <Banner error>{failure}</Banner> : null}
          <SideBySide
            inner={inner}
            main={
              <>
                <DataTable label="Hàng đặt" columns={columnsFor(inner < 700)} rows={order.lines} rowKey={(l) => l.itemId} empty="" />
                {receipt ? <DataTable label="Phiếu nhận" columns={receiptColumns} rows={[receipt]} rowKey={(r) => r.id} empty="" /> : null}
                {order.status === 'draft' ? <Banner>Đơn đang soạn, chưa gửi nhà cung cấp.</Banner> : null}
                {order.status === 'sent' ? <Banner>Đang chờ nhà cung cấp giao. Tồn kho chưa đổi.</Banner> : null}
                {order.status === 'cancelled' ? <Banner warn>{`Đơn đã hủy. Lý do: ${order.cancelReason}`}</Banner> : null}
                {done && missing ? (
                  <Banner warn>
                    {again
                      ? `Giao thiếu ${missing} so với số đặt. Phần thiếu đã đặt lại ở đơn ${again.code}.`
                      : `Giao thiếu ${missing} so với số đặt. Đơn đã xong, cần thêm thì đặt đơn mới.`}
                  </Banner>
                ) : null}
                {done && !missing ? <Banner done>{`Đã nhận đủ ${orderedTotal(order)}.`}</Banner> : null}
              </>
            }
            side={
              <Panel title={supplier?.name ?? ''}>
                {supplier?.contact ? <Fact label="Liên hệ">{supplier.contact}</Fact> : null}
                {supplier?.phone ? <Fact label="SĐT">{supplier.phone}</Fact> : null}
                {placeName ? <Fact label="Nơi nhận">{placeName(order.placeId)}</Fact> : null}
                <Fact label="Ngày đặt">{showDate(order.orderedOn)}</Fact>
                <Fact label="Dự kiến về">{order.expectedOn ? showDate(order.expectedOn) : 'Chưa hẹn'}</Fact>
                {order.note ? <Fact label="Ghi chú">{order.note}</Fact> : null}
                {seesPrice && value !== null ? (
                  <Fact strong label="Giá trị">
                    {money(value)}
                  </Fact>
                ) : null}
              </Panel>
            }
          />
          {cancelling ? <CancelOrderDialog order={order} onClose={() => setCancelling(false)} /> : null}
        </>
      )}
    </Page>
  );
}

/** Hủy đơn chưa nhận hàng (FR-PUR-03). */
export function CancelOrderDialog({ order, onClose }: { order: Order; onClose: () => void }) {
  const router = useRouter();
  const { receipts, saved } = usePurchasing();
  const { busy, failure, run } = useRun();
  const [reason, setReason] = useState('');
  const [tried, setTried] = useState(false);
  const counting = receipts.some((r) => r.orderId === order.id);

  function submit() {
    setTried(true);
    if (!reason.trim()) return;
    void run(async () => {
      await purchasingService.cancelOrder(order.id, reason.trim());
      await saved(`Đã hủy đơn ${order.code}`);
    }, () => {
      onClose();
      router.replace('/admin/purchasing');
    });
  }

  return (
    <Popup
      visible
      title={`Hủy đơn ${order.code}?`}
      onClose={onClose}
      actions={
        <>
          <FlatButton label="Quay lại" onPress={onClose} />
          <FlatButton kind="dangerFill" label="Hủy đơn đặt" disabled={busy} onPress={submit} />
        </>
      }>
      <View className="gap-[16px]">
        <Txt className="text-[16px] leading-[22px]">
          {[
            order.status === 'sent' ? 'Bạn nhớ báo cho nhà cung cấp biết. ' : '',
            'Đơn đã hủy thì không mở lại được.',
            counting ? ' Phiếu nhận đang lưu nháp của đơn cũng bỏ.' : '',
          ].join('')}
        </Txt>
        <InputField
          label="Lý do hủy (bắt buộc)"
          maxLength={300}
          value={reason}
          onChangeText={setReason}
          error={tried && !reason.trim() ? 'Hãy ghi lý do hủy' : undefined}
        />
        {failure ? <ErrorLine>{failure}</ErrorLine> : null}
      </View>
    </Popup>
  );
}
