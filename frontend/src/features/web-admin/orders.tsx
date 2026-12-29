import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { SelectField, Tabs } from '@/components/ui/choices';
import { type Column, DataTable } from '@/components/ui/data-table';
import { ErrorLine } from '@/components/ui/error-line';
import { InputField } from '@/components/ui/input-field';
import { Page, Panel } from '@/components/ui/page';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';
import { Fact, SideBySide, TextLink, TwoLines } from '@/features/purchasing/parts';
import { showPhone } from '@/features/shop/rules';
import { money } from '@/lib/format';
import { useRun } from '@/lib/use-run';

import { StepDialog } from './order-dialogs';
import { Hint, LookBadge, Notice, Timeline, Waiting } from './parts';
import { type Saved, useRead } from './provider';
import {
  canCancelOrder, canSeeOrders, canWorkOrders, findOrders, nextStep, type NextStep, ORDER_LOOK, ORDER_TABS, type OrderFilter, orderNote, stateOf, stepName, transferText, when,
} from './rules';
import { webAdmin } from './service';
import type { Item, WebOrder } from './types';

const DAYS = [
  { value: '0', label: 'Tất cả các ngày' },
  { value: '1', label: 'Hôm nay' },
  { value: '7', label: '7 ngày qua' },
  { value: '30', label: '30 ngày qua' },
];
const TITLE = 'Đơn website';
const payName = ({ payment }: WebOrder) => (payment === 'COD' ? 'Khi nhận hàng' : 'Chuyển khoản');

/** Việc kế tiếp của một đơn. Đóng gói thì làm luôn, còn lại mở hộp hỏi thêm. */
function useNextStep(saved: Saved) {
  const { busy, failure, run } = useRun();
  const [asking, setAsking] = useState<{ order: WebOrder; step: NextStep['step'] | 'cancel' } | null>(null);
  function start(order: WebOrder, step: NextStep['step'] | 'cancel') {
    if (step !== 'pack') return setAsking({ order, step });
    void run(async () => {
      await webAdmin.orderStep(order.id, 'pack', undefined);
      await saved(`${order.code} đang đóng gói`);
    }, () => {});
  }
  const dialog = asking ? <StepDialog key={asking.order.id + asking.step} {...asking} saved={saved} onClose={() => setAsking(null)} /> : null;
  return { busy, failure, start, dialog };
}

/** W-20 · Đơn khách đặt trên website, Kho tổng xử lý (FR-WEB-06, SM-01). */
export function WebOrderList() {
  const router = useRouter();
  const { user } = useSession();
  const { data, loading, error, saved } = useRead('orders');
  const { busy, failure, start, dialog } = useNextStep(saved);
  const [filter, setFilter] = useState<OrderFilter>({ text: '', status: 'ALL', days: 0 });
  if (user && !canSeeOrders(user))
    return <Waiting title={TITLE} missing="Đơn website do người ở Kho tổng xử lý. Bạn chưa được gán Kho tổng nên không xem được." />;

  const orders = data?.orders ?? [];
  const works = !!user && canWorkOrders(user);
  const inDays = findOrders(orders, { ...filter, status: 'ALL' }, new Date());
  const count = (status: OrderFilter['status']) => inDays.filter((o) => status === 'ALL' || o.status === status).length;
  const open = (o: WebOrder) => router.push(`/admin/orders/detail?id=${o.id}` as Href);
  const action = (o: WebOrder) => {
    const next = works ? nextStep(o) : null;
    return next ? (
      <TextLink label={next.label} name={`${next.label} ${o.code}`} onPress={() => (busy ? undefined : start(o, next.step))} />
    ) : (
      <TextLink label="Xem" name={`Xem ${o.code}`} onPress={() => open(o)} />
    );
  };
  const codeLink = (o: WebOrder) => <TextLink label={o.code} name={`Mở đơn ${o.code}`} onPress={() => open(o)} />;
  const badge = (o: WebOrder) => <LookBadge look={ORDER_LOOK[stateOf(o)]} />;

  const columnsFor = (compact: boolean): Column<WebOrder>[] =>
    compact
      ? [
          {
            key: 'order', title: 'Đơn', width: 190, grow: true,
            render: (o) => (
              <View className="pb-[8px]">
                {codeLink(o)}
                <Txt className="text-[16px] leading-[22px] font-semibold">{o.receiver.name}</Txt>
                <Txt className="pb-[6px] text-[14px] leading-[20px] text-muted">{[when(o.createdAt), payName(o), money(o.total)].join(' · ')}</Txt>
                {badge(o)}
              </View>
            ),
          },
          { key: 'action', title: '', width: 130, align: 'center', render: action },
        ]
      : [
          { key: 'code', title: 'Mã đơn', width: 108, render: codeLink },
          { key: 'at', title: 'Tạo lúc', width: 112, render: (o) => when(o.createdAt) },
          { key: 'who', title: 'Khách', width: 120, grow: true, render: (o) => <TwoLines notes={[showPhone(o.receiver.phone)]}>{o.receiver.name}</TwoLines> },
          { key: 'pay', title: 'Thanh toán', width: 130, render: payName },
          { key: 'total', title: 'Khách trả', width: 116, align: 'right', render: (o) => money(o.total) },
          { key: 'status', title: 'Trạng thái', width: 140, render: badge },
          { key: 'action', title: '', width: 130, align: 'center', render: action },
        ];

  return (
    <Page title={TITLE}>
      {(inner) => (
        <>
          <Tabs
            label="Trạng thái đơn"
            options={ORDER_TABS.map(({ value, label }) => ({ value, label: `${label} (${count(value)})` }))}
            value={filter.status}
            onChange={(status) => setFilter({ ...filter, status })}
          />
          <View className="flex-row flex-wrap items-end gap-[12px]">
            <View style={{ flexGrow: 1, flexBasis: inner < 700 ? '100%' : 260 }}>
              <InputField label="Tìm đơn" placeholder="Mã đơn, tên, số điện thoại hoặc mã vận đơn" autoCapitalize="none" value={filter.text} onChangeText={(text) => setFilter({ ...filter, text })} />
            </View>
            <View style={{ width: 200 }}>
              <SelectField label="Đặt trong" options={DAYS} value={String(filter.days)} onChange={(days) => setFilter({ ...filter, days: Number(days) })} />
            </View>
          </View>
          {failure ? <ErrorLine>{failure}</ErrorLine> : null}
          <DataTable
            label="Đơn website"
            columns={columnsFor(inner < 875)}
            rows={inDays.filter((o) => filter.status === 'ALL' || o.status === filter.status)}
            rowKey={(o) => o.id}
            loading={loading}
            error={error}
            empty={orders.length ? 'Không có đơn nào khớp.' : 'Chưa có đơn website nào. Khách đặt là đơn hiện ở đây ngay.'}
          />
          {works ? null : <Hint>Chủ xem được mọi đơn. Đóng gói và giao hàng do người ở Kho tổng làm.</Hint>}
          {dialog}
        </>
      )}
    </Page>
  );
}

/** W-20 · Một đơn website. */
export function WebOrderDetail() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { user } = useSession();
  const { data, loading, error, saved } = useRead('orders');
  const { busy, failure, start, dialog } = useNextStep(saved);
  const order = data?.orders.find((o) => o.id === id);
  if (!order) return <Waiting title={TITLE} loading={loading} error={error} missing="Không tìm thấy đơn này. Mở lại từ danh sách nhé." />;

  const works = !!user && canWorkOrders(user);
  const next = works ? nextStep(order) : null;
  const { receiver, carrier } = order;
  const left = data!.available;
  const picking = order.status === 'NEW';

  const columnsFor = (compact: boolean): Column<Item>[] => [
    {
      key: 'item', title: 'Hàng', width: compact ? 150 : 220, grow: true,
      render: (l) => <TwoLines notes={[[l.variant, l.sku].filter(Boolean).join(' · '), picking && l.variantId in left && `Khả dụng ${left[l.variantId]}`]}>{l.name}</TwoLines>,
    },
    { key: 'qty', title: 'SL', width: 50, align: 'right', render: (l) => l.qty },
    ...(compact ? [] : ([{ key: 'price', title: 'Giá', width: 110, align: 'right', render: (l) => money(l.price) }] satisfies Column<Item>[])),
    { key: 'sum', title: 'Tiền', width: 110, align: 'right', render: (l) => money(l.price * l.qty) },
  ];

  return (
    <Page
      title={`Đơn ${order.code}`}
      actions={
        <View className="flex-row flex-wrap items-center gap-[12px]">
          <LookBadge look={ORDER_LOOK[stateOf(order)]} />
          {works && canCancelOrder(order) ? <RaisedButton label="Hủy đơn" kind="danger" height={53} paddingX={20} onPress={() => start(order, 'cancel')} /> : null}
          {next ? <RaisedButton label={next.label} height={53} paddingX={20} busy={busy} onPress={() => start(order, next.step)} /> : null}
        </View>
      }>
      {(inner) => (
        <>
          {failure ? <ErrorLine>{failure}</ErrorLine> : null}
          <Notice say={orderNote(order)} />
          <SideBySide
            inner={inner}
            main={
              <>
                <DataTable label="Hàng trong đơn" columns={columnsFor(inner < 700)} rows={order.items} rowKey={(l) => l.id} empty="" />
                <Panel title="Tiền">
                  <Fact label="Tiền hàng">{money(order.subtotal)}</Fact>
                  {order.discount ? <Fact label={`Giảm giá ${order.codes.join(', ')}`}>{money(-order.discount)}</Fact> : null}
                  <Fact label="Phí giao">{order.shipping ? money(order.shipping) : 'Miễn phí'}</Fact>
                  <Fact strong label={order.payment === 'COD' ? 'Thu khi giao' : 'Khách trả'}>{money(order.total)}</Fact>
                </Panel>
                {order.payment === 'TRANSFER' ? (
                  <Panel title="Chuyển khoản">
                    <Fact label="Nội dung">{transferText(order.code)}</Fact>
                    <Fact label="Số tiền">{money(order.total)}</Fact>
                    <Fact label="Nhận tiền">{order.paidAt ? when(order.paidAt) : 'Chưa nhận'}</Fact>
                  </Panel>
                ) : null}
              </>
            }
            side={
              <>
                <Panel title="Khách và giao hàng">
                  <Fact label="Người nhận">{receiver.name}</Fact>
                  <Fact label="SĐT">{showPhone(receiver.phone)}</Fact>
                  {order.email ? <Fact label="Email">{order.email}</Fact> : null}
                  <Fact label="Địa chỉ">{[receiver.street, receiver.ward, receiver.province].join(', ')}</Fact>
                  {receiver.note ? <Fact label="Khách dặn">{receiver.note}</Fact> : null}
                  {carrier ? <Fact label="Đơn vị giao">{carrier.name}</Fact> : null}
                  {carrier ? <Fact label="Mã vận đơn">{carrier.code}</Fact> : null}
                </Panel>
                <Panel title="Tiến trình">
                  <Timeline events={order.events} nameOf={stepName} />
                </Panel>
              </>
            }
          />
          {dialog}
        </>
      )}
    </Page>
  );
}
