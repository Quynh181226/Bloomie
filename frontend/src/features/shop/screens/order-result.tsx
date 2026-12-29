import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { type ReactNode, useEffect } from 'react';
import { View } from 'react-native';

import { ErrorLine } from '@/components/ui/error-line';
import { Icon } from '@/components/ui/icon';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { money } from '@/lib/format';
import { useRun } from '@/lib/use-run';
import { colors } from '@/theme';

import { awaitsMoney } from '../orders';
import { deliveryRange, orderTime, showPhone } from '../rules';
import { isLive, refillCart, shopService, useOrder, useReady } from '../store';
import type { Order } from '../types';
import { ShopPage } from '../ui/page';
import { Card, Line, Notice, Title, Wrap } from '../ui/parts';
import { SampleQr } from '../ui/sample-qr';
import { ItemList, Row, TotalRows } from '../ui/summary';

function Frame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <ShopPage title={title}>
      <Wrap className="items-center py-[24px] md:py-[40px]">
        <Card className="w-full max-w-[720px] gap-[20px]">{children}</Card>
      </Wrap>
    </ShopPage>
  );
}

/** Đơn đọc từ mã sau dấu ? của địa chỉ. Chưa biết đơn thì hiện khung chờ hoặc báo không thấy. */
function useOrderPage(title: string) {
  const ready = useReady();
  const { code } = useLocalSearchParams<{ code?: string }>();
  const order = useOrder(code);
  const router = useRouter();
  if (ready && order) return { order, fallback: null };
  return {
    order: null,
    fallback: (
      <Frame title={title}>
        {ready ? (
          <>
            <Title level={1}>Không tìm thấy đơn</Title>
            <Txt className="text-[16px] leading-[24px]">Nhập mã đơn và số điện thoại đặt hàng để mở lại đơn.</Txt>
            <RaisedButton label="Tra cứu đơn" onPress={() => router.replace((code ? `/orders?code=${encodeURIComponent(code)}` : '/orders') as Href)} />
          </>
        ) : (
          <View className="h-[360px]" aria-busy />
        )}
      </Frame>
    ),
  };
}

/** Điện thoại: nút chính ở trên. Máy tính: nút chính bên phải. */
function Buttons({ main, other }: { main: ReactNode; other: ReactNode }) {
  return (
    <View className="gap-[12px] md:flex-row-reverse md:justify-start">
      {main}
      {other}
    </View>
  );
}

/** S-22 Chờ chuyển khoản. */
export function PaymentScreen() {
  const router = useRouter();
  const { order, fallback } = useOrderPage('Chuyển khoản');
  const { busy, failure, run } = useRun();
  const paid = !!order?.paidAt && order.status !== 'cancelled';
  useEffect(() => {
    if (paid) router.replace(`/checkout/success?code=${order.code}` as Href);
  }, [paid, order, router]);
  const waitingFor = isLive && order && awaitsMoney(order) ? order.code : null;
  useEffect(() => {
    if (!waitingFor) return;
    const timer = setInterval(() => shopService.confirmTransfer(waitingFor).catch(() => {}), 15_000);
    return () => clearInterval(timer);
  }, [waitingFor]);
  if (!order) return fallback;

  const reorder = () => {
    refillCart(order);
    router.replace('/cart');
  };
  if (order.soldOut) return <Refund order={order} onReorder={reorder} />;
  if (order.status === 'cancelled') {
    return (
      <Frame title="Đã hủy đơn">
        <Title level={1}>Đã hủy đơn {order.code}</Title>
        <Txt className="text-[16px] leading-[24px]">Bạn chưa trả tiền nên không có khoản nào cần hoàn.</Txt>
        <Buttons
          main={<RaisedButton label="Đặt lại" onPress={reorder} />}
          other={<RaisedButton kind="secondary" label="Mua tiếp" onPress={() => router.replace('/')} />}
        />
      </Frame>
    );
  }

  const act = (work: () => Promise<unknown>) => run(async () => void (await work()), () => {});
  return (
    <Frame title="Chuyển khoản">
      <Title level={1}>Chuyển khoản</Title>
      <Txt className="text-[16px] leading-[24px]">
        Đơn {order.code} chưa được giữ hàng cho tới khi Bloomie nhận được tiền.
      </Txt>
      <View className="items-center gap-[20px] md:flex-row md:gap-[32px]">
        <View className="items-center gap-[4px]">
          <View className="rounded-[12px] border border-card-line p-[8px]"><SampleQr size={208} /></View>
          <Txt className="text-[14px] leading-[20px] text-muted">Mã QR mẫu, không quét được</Txt>
        </View>
        <View className="w-full gap-[12px] md:flex-1">
          <Row label="Số tiền" value={money(order.total)} />
          <Row label="Ngân hàng" value="Ngân hàng Mẫu" />
          <Row label="Số tài khoản" value="0000 123 456" />
          <Row label="Chủ tài khoản" value="BLOOMIE" />
          <Row label="Nội dung" value={order.code.replace('-', '')} />
        </View>
      </View>
      <Txt role="status" className="text-[14px] leading-[20px] text-muted">
        {busy ? 'Đang kiểm tra tiền vào…' : 'Trang tự cập nhật khi cửa hàng nhận được tiền.'}
      </Txt>
      {failure ? <ErrorLine>{failure}</ErrorLine> : null}
      <Buttons
        main={<RaisedButton label="Tôi đã chuyển" busy={busy} onPress={() => act(() => shopService.confirmTransfer(order.code))} />}
        other={<RaisedButton kind="secondary" label="Hủy đơn" busy={busy} onPress={() => act(() => shopService.cancelOrder(order.code))} />}
      />
    </Frame>
  );
}

function Refund({ order, onReorder }: { order: Order; onReorder: () => void }) {
  const router = useRouter();
  return (
    <Frame title="Hoàn tiền">
      <Title level={1}>Món vừa hết hàng, hoàn đủ tiền</Title>
      <Txt className="text-[16px] leading-[24px]">
        Bloomie đã nhận {money(order.total)} của đơn {order.code}, nhưng {order.soldOut} vừa hết nên đơn đã hủy.
      </Txt>
      <Notice tone="good">{`Hoàn đủ ${money(order.total)} về tài khoản của bạn trong 1 – 3 ngày làm việc.`}</Notice>
      <Buttons
        main={<RaisedButton label="Đặt lại" onPress={onReorder} />}
        other={<RaisedButton kind="secondary" label="Liên hệ cửa hàng" onPress={() => router.push('/stores')} />}
      />
    </Frame>
  );
}

/** S-23 Đặt hàng xong. */
export function SuccessScreen() {
  const router = useRouter();
  const { order, fallback } = useOrderPage('Đã đặt hàng');
  // Mở nhầm trang này khi đơn chưa trả hoặc đã hủy thì về đúng trang của đơn.
  const settled = !!order && order.status !== 'cancelled' && !awaitsMoney(order);
  useEffect(() => {
    if (order && !settled) router.replace(`/checkout/payment?code=${order.code}` as Href);
  }, [order, settled, router]);
  if (!order || !settled) return fallback;

  const { receiver } = order;
  const range = `Dự kiến giao ${deliveryRange(order.createdAt, receiver.province)}.`;
  return (
    <Frame title="Đã đặt hàng">
      <View className="items-center gap-[8px]">
        <View className="h-[64px] w-[64px] items-center justify-center rounded-full" style={{ backgroundColor: '#EAF1ED' }}>
          <Icon name="check" size={32} color={colors.success} strokeWidth={2.4} />
        </View>
        <Title level={1}>Đã đặt hàng</Title>
        <Txt className="text-center text-[16px] leading-[24px] text-muted">Mã đơn {order.code} · {orderTime(order.createdAt)}</Txt>
      </View>
      <Notice tone="good">
        {order.payment === 'cod'
          ? `Trả ${money(order.total)} khi nhận hàng. ${range}`
          : `Cửa hàng đã nhận ${money(order.total)}. ${range}`}
      </Notice>
      <ItemList items={order.items} />
      <Line />
      <TotalRows totals={order} codes={order.codes} />
      <Line />
      <View className="gap-[4px]">
        <Txt className="text-[16px] leading-[24px] font-semibold">Giao đến</Txt>
        <Txt className="text-[16px] leading-[24px]">{receiver.name} · {showPhone(receiver.phone)}</Txt>
        <Txt className="text-[16px] leading-[24px]">{[receiver.street, receiver.ward, receiver.province].join(', ')}</Txt>
        {receiver.note ? <Txt className="text-[14px] leading-[20px] text-muted">Ghi chú: {receiver.note}</Txt> : null}
      </View>
      <Buttons
        main={<RaisedButton label="Theo dõi đơn" onPress={() => router.push(`/orders?code=${order.code}` as Href)} />}
        other={<RaisedButton kind="secondary" label="Mua tiếp" onPress={() => router.push('/')} />}
      />
    </Frame>
  );
}
