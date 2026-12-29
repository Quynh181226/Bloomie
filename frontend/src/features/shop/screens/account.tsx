import { type Href, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { money } from '@/lib/format';

import { loginHref } from '../account';
import { HOTLINE } from '../info';
import { orderTime } from '../rules';
import { findProduct, findProducts, refillCart, useCustomer, useFavorites, useMine, useReady } from '../store';
import type { Order, StoreBill } from '../types';
import { AccountPage, Empty } from '../ui/account-page';
import { ShopPage } from '../ui/page';
import { Card, Go, GoText, Notice, Pill, Title, Wrap } from '../ui/parts';
import { ProductGrid, Thumb } from '../ui/product-card';
import { DoneTag, StatusTag } from '../ui/status-tag';
import { ItemList, Row } from '../ui/summary';

type Entry = Order | StoreBill;
const isOrder = (entry: Entry): entry is Order => 'status' in entry;
const entryHref = ({ code }: Entry) => `/orders?code=${code}` as Href;

const TABS: { label: string; has: (entry: Entry) => boolean }[] = [
  { label: 'Tất cả', has: () => true },
  { label: 'Đang xử lý', has: (e) => isOrder(e) && ['new', 'packing', 'shipping'].includes(e.status) },
  { label: 'Đã nhận', has: (e) => !isOrder(e) || e.status === 'completed' },
  { label: 'Đã hủy', has: (e) => isOrder(e) && (e.status === 'cancelled' || e.status === 'returned') },
];

/** S-31 Đơn của tôi: đơn website và hóa đơn mua tại cửa hàng. */
export function MyOrdersScreen() {
  const { orders, bills } = useMine();
  const [tab, setTab] = useState(TABS[0].label);
  const all = [...orders, ...bills].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const shown = all.filter(TABS.find((t) => t.label === tab)!.has);
  return (
    <AccountPage title="Đơn hàng">
      {() =>
        all.length === 0 ? (
          <Empty
            title="Chưa có đơn nào"
            note="Đã đặt mà chưa đăng nhập? Mở Tra cứu đơn, nhập mã đơn và số điện thoại, đơn sẽ về đây."
            button="Xem hàng mới"
            href="/new"
          />
        ) : (
          <>
            <View className="flex-row flex-wrap gap-[8px]">
              {TABS.map(({ label, has }) => (
                <Pill key={label} label={`${label} (${all.filter(has).length})`} active={label === tab} onPress={() => setTab(label)} />
              ))}
            </View>
            {shown.length === 0 ? <Txt className="py-[24px] text-[16px] leading-[24px] text-muted">Không có đơn nào.</Txt> : null}
            {shown.map((entry) => <EntryCard key={entry.code} entry={entry} />)}
          </>
        )
      }
    </AccountPage>
  );
}

/** Tối đa hai món thì ghi tên, nhiều hơn thì ghi số món. */
function itemsText({ items }: Entry) {
  const count = items.reduce((sum, i) => sum + i.qty, 0);
  return items.length > 2 ? `${count} món` : items.map((i) => (i.qty > 1 ? `${i.name} × ${i.qty}` : i.name)).join(', ');
}

function EntryCard({ entry }: { entry: Entry }) {
  const router = useRouter();
  const order = isOrder(entry) ? entry : null;
  const received = !order || order.status === 'completed';
  return (
    <Card className="gap-[16px]">
      <View className="flex-row items-start justify-between gap-[12px]">
        <View className="shrink">
          <Txt className="text-[16px] leading-[24px] font-bold">{entry.code}</Txt>
          <Txt className="text-[14px] leading-[20px] text-muted">{order ? 'Website' : 'Mua tại cửa hàng'} · {orderTime(entry.createdAt).split(',')[0]}</Txt>
        </View>
        {order ? <StatusTag order={order} /> : <DoneTag />}
      </View>
      <View className="flex-row flex-wrap items-center gap-[12px]">
        {entry.items.slice(0, 4).map((item) => {
          const product = findProduct(item.slug);
          return product ? <Thumb key={item.slug + item.variant} product={product} variant={item.variant} className="h-[66px] w-[56px]" /> : null;
        })}
        <Txt className="shrink text-[14px] leading-[20px]">{itemsText(entry)}</Txt>
      </View>
      {order?.status === 'shipping' && order.carrier ? <TrackingCode code={order.carrier.code} /> : null}
      <View className="flex-row flex-wrap items-center justify-between gap-[12px]">
        <Txt className="text-[16px] leading-[24px] font-bold">{money(entry.total)}</Txt>
        <View className="flex-row gap-[8px]">
          {received ? (
            <RaisedButton
              label="Mua lại"
              accessibleLabel={`Mua lại ${entry.code}`}
              height={44}
              paddingX={16}
              onPress={() => {
                refillCart(entry);
                router.push('/cart');
              }}
            />
          ) : null}
          <Go href={entryHref(entry)} aria-label={`Xem đơn ${entry.code}`} className="h-[44px] items-center justify-center rounded-[12px] border border-muted bg-surface px-[16px] hover:bg-main-soft">
            <Txt className="text-[16px] leading-[22px] font-semibold">Xem đơn</Txt>
          </Go>
        </View>
      </View>
    </Card>
  );
}

function TrackingCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard?.writeText(code).then(() => setCopied(true), () => {});
  return (
    <View className="flex-row items-center justify-between gap-[12px] rounded-[12px] border border-field-off bg-frame py-[8px] pl-[16px] pr-[8px]">
      <View className="shrink flex-row flex-wrap gap-x-[10px]">
        <Txt className="text-[16px] leading-[24px] text-muted">Mã vận đơn</Txt>
        <Txt className="text-[16px] leading-[24px] font-bold">{code}</Txt>
      </View>
      <RaisedButton kind="secondary" height={44} paddingX={14} icon={<Icon name={copied ? 'check' : 'copy'} size={18} />} label={copied ? 'Đã chép' : 'Sao chép'} onPress={copy} />
    </View>
  );
}

/** S-31 Hóa đơn mua tại cửa hàng. Chỉ xem, đổi trả làm tại quầy. */
export function BillScreen({ bill }: { bill: StoreBill }) {
  const [now] = useState(() => new Date());
  const until = new Date(bill.createdAt);
  until.setDate(until.getDate() + 7);
  until.setHours(23, 59, 59, 999);
  const day = orderTime(until.toISOString()).split(',')[0];
  return (
    <AccountPage title={`Hóa đơn ${bill.code}`} action={<DoneTag />} here="/account">
      {() => (
        <>
          <Txt className="text-[16px] leading-[24px] text-muted">Mua tại cửa hàng, {orderTime(bill.createdAt)}</Txt>
          <Notice tone="info">
            {until < now ? `Đã quá 7 ngày nên không đổi được nữa. Hàng lỗi, gọi ${HOTLINE}.` : `Đổi tại cửa hàng được đến hết ${day}. Mang hàng tới và đọc mã ${bill.code} tại quầy.`}
          </Notice>
          <Card className="gap-[16px]">
            <ItemList items={bill.items} />
            <View className="h-px bg-field-off" />
            <Row label="Tổng cộng" value={money(bill.total)} />
            <Row label="Thanh toán" value={bill.paidBy} />
          </Card>
        </>
      )}
    </AccountPage>
  );
}

/** S-34 Yêu thích. Chưa đăng nhập vẫn xem được danh sách của máy này. */
export function FavoritesScreen() {
  const ready = useReady();
  const customer = useCustomer();
  const products = findProducts(useFavorites());
  const title = products.length ? `Yêu thích (${products.length})` : 'Yêu thích';
  const list = products.length ? (
    <ProductGrid products={products} columns={3} />
  ) : (
    <Empty title="Chưa có món nào" note="Bấm hình trái tim trên sản phẩm để lưu lại." button="Xem hàng mới" href="/new" />
  );
  if (!ready || customer) return <AccountPage title={title}>{() => list}</AccountPage>;
  return (
    <ShopPage title={title}>
      <Wrap className="gap-[16px] pt-[24px]">
        <Title level={1}>{title}</Title>
        <Notice tone="info" action={<View><GoText href={loginHref('/account/favorites') as Href}>Đăng nhập</GoText></View>}>
          Danh sách này chỉ có trên máy này. Đăng nhập để xem ở mọi nơi.
        </Notice>
        {list}
      </Wrap>
    </ShopPage>
  );
}
