import { type Href, Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { View } from 'react-native';

import { ErrorLine } from '@/components/ui/error-line';
import { FlatButton } from '@/components/ui/flat-button';
import { Icon } from '@/components/ui/icon';
import { InputField } from '@/components/ui/input-field';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { useRun } from '@/lib/use-run';

import { loginHref } from '../account';
import { HOTLINE } from '../info';
import { awaitsMoney, CANCEL_REASONS, canCancel, canReturn, cleanCode, noteOf, paymentText, type Step, stepsOf } from '../orders';
import { leftToReturn, paidOf, ticketName } from '../returns';
import { isPhone, orderTime, showPhone } from '../rules';
import { refillCart, rememberOrder, shopService, useCustomer, useMine, useOrder, useOrderReturns, useReady, useToReview } from '../store';
import type { Order } from '../types';
import { ShopPage } from '../ui/page';
import { Card, Crumbs, GoText, Line, Notice, Title, Wrap } from '../ui/parts';
import { RadioCard } from '../ui/radio-card';
import { Sheet } from '../ui/sheet';
import { StatusTag, TicketTag } from '../ui/status-tag';
import { ItemList, TotalRows } from '../ui/summary';
import { BillScreen } from './account';

const orderHref = (code: string) => `/orders?code=${encodeURIComponent(code)}` as Href;

/**
 * Địa chỉ /orders?code=DO-0149. Đơn chưa mở trong thẻ này thì phải nhập đúng số điện thoại mới xem được.
 * Hóa đơn cửa hàng HD-... nằm trong tài khoản nên phải đăng nhập.
 */
export function OrdersScreen() {
  const ready = useReady();
  const { code } = useLocalSearchParams<{ code?: string }>();
  const order = useOrder(code);
  const customer = useCustomer();
  const bill = useMine().bills.find((b) => b.code === code);
  if (!ready) {
    return <ShopPage title="Tra cứu đơn"><View className="h-[480px]" aria-busy /></ShopPage>;
  }
  if (bill) return <BillScreen key={code} bill={bill} />;
  if (code?.startsWith('HD-') && !customer) return <Redirect href={loginHref(orderHref(code) as string) as Href} />;
  return order ? <OrderDetail key={order.code} order={order} /> : <Lookup key={code} start={code} />;
}

/** S-24 Tra cứu đơn. */
function Lookup({ start = '' }: { start?: string }) {
  const router = useRouter();
  const [code, setCode] = useState(start);
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<{ code?: string; phone?: string }>({});
  const [missed, setMissed] = useState(false);
  const { busy, failure, run } = useRun();
  const search = () => {
    const next = {
      code: code.trim() ? undefined : 'Nhập mã đơn, ví dụ DO-0149.',
      phone: isPhone(phone) ? undefined : 'Số điện thoại cần đủ 10 số.',
    };
    setErrors(next);
    setMissed(false);
    if (next.code || next.phone || busy) return;
    run(async () => {
      const order = await shopService.findOrder(cleanCode(code), phone);
      setMissed(!order);
      if (!order) return;
      rememberOrder(order);
      if (order.code !== start) router.push(orderHref(order.code));
    }, () => {});
  };
  return (
    <ShopPage title="Tra cứu đơn">
      <Wrap className="items-center pt-[24px] md:pt-[48px]">
        <Card className="w-full max-w-[520px] gap-[16px]">
          <Title level={1}>Tra cứu đơn</Title>
          {missed ? (
            <Notice tone="bad">Không có đơn nào khớp mã và số điện thoại này.</Notice>
          ) : (
            <Txt className="text-[16px] leading-[24px]">Không cần tài khoản. Mã đơn hiện ngay khi đặt xong.</Txt>
          )}
          <InputField
            label="Mã đơn"
            placeholder="DO-0149"
            autoCapitalize="characters"
            maxLength={20}
            value={code}
            error={errors.code}
            onChangeText={(text) => {
              setCode(text);
              setErrors({ ...errors, code: undefined });
            }}
            onBlur={() => setCode(code && cleanCode(code))}
            onSubmitEditing={search}
          />
          <InputField
            label="Số điện thoại đặt hàng"
            placeholder="09xx xxx xxx"
            inputMode="tel"
            autoComplete="tel"
            maxLength={20}
            value={phone}
            error={errors.phone}
            onChangeText={(text) => {
              setPhone(text);
              setErrors({ ...errors, phone: undefined });
            }}
            onSubmitEditing={search}
          />
          {failure ? <ErrorLine>{failure}</ErrorLine> : null}
          {missed ? <Txt className="text-[14px] leading-[20px] text-muted">Kiểm tra lại mã, hoặc gọi {HOTLINE}.</Txt> : null}
          <RaisedButton label={busy ? 'Đang tìm…' : missed ? 'Tra cứu lại' : 'Tra cứu'} busy={busy} onPress={search} />
        </Card>
      </Wrap>
    </ShopPage>
  );
}

/** S-25 Theo dõi đơn. */
function OrderDetail({ order }: { order: Order }) {
  const router = useRouter();
  const [now] = useState(() => new Date());
  const [cancelling, setCancelling] = useState(false);
  const [tooLate, setTooLate] = useState(false);
  const { code, status, receiver, carrier } = order;
  const customer = useCustomer();
  const tickets = useOrderReturns(code);
  const toReview = useToReview(order).length > 0;
  const returnable = canReturn(order, now) && leftToReturn(order, tickets).some((n) => n > 0);
  const note = noteOf(order, now);
  const steps = stepsOf(order);
  const last = steps.findLastIndex((step) => step.state !== 'todo');
  const reorder = () => {
    refillCart(order);
    router.push('/cart');
  };
  const cancel = async (reason: string) => {
    const result = await shopService.cancelOrder(code, reason);
    setTooLate(result?.status !== 'cancelled');
  };
  const open = (page: 'return' | 'review') => router.push(`/orders/${page}?code=${code}` as Href);

  let buttons: ReactNode = null;
  if (canCancel(order)) {
    buttons = (
      <>
        <RaisedButton kind="secondary" label="Hủy đơn" onPress={() => setCancelling(true)} />
        {awaitsMoney(order) ? <RaisedButton label="Chuyển khoản" onPress={() => router.push(`/checkout/payment?code=${code}` as Href)} /> : null}
      </>
    );
  } else if (status === 'completed') {
    buttons = (
      <>
        {returnable ? null : <RaisedButton kind="secondary" label="Mua lại" onPress={reorder} />}
        {toReview ? <RaisedButton label="Viết đánh giá" onPress={() => open('review')} /> : null}
      </>
    );
  } else if (status !== 'shipping') {
    buttons = <RaisedButton label="Đặt lại" onPress={reorder} />;
  }

  return (
    <ShopPage title={`Đơn ${code}`}>
      <Wrap className="gap-[16px] pt-[16px] md:pt-[20px]">
        <Crumbs items={customer ? [['Tài khoản', '/account']] : [['Đơn hàng', '/orders']]} current={code} />
        <View className="gap-[16px] md:flex-row md:items-center md:justify-between">
          <View className="gap-[4px]">
            <View className="flex-row flex-wrap items-center gap-x-[12px] gap-y-[4px]">
              <Title level={1}>Đơn {code}</Title>
              <StatusTag order={order} />
            </View>
            <Txt className="text-[16px] leading-[24px] text-muted">Đặt trên website, {orderTime(order.createdAt)}</Txt>
          </View>
          {buttons ? <View className="flex-row flex-wrap gap-[12px]">{buttons}</View> : null}
        </View>
        {tooLate ? <Notice tone="bad">Đơn vừa được giao đi nên không hủy được nữa.</Notice> : null}
        <Notice tone={note.tone}>{note.text}</Notice>

        <View className="gap-[16px] lg:flex-row lg:items-start lg:gap-[32px]">
          <View className="gap-[16px] lg:flex-1">
            <Card>
              <View role="list" className="gap-[16px]">
                {steps.map((step, i) => <StepRow key={step.label} step={step} strong={i === last} />)}
              </View>
            </Card>
            <Card className="gap-[16px]">
              <Title level={3}>Hàng trong đơn</Title>
              <ItemList items={order.items} paid={status === 'completed' && order.discount ? paidOf(order) : undefined} />
            </Card>
          </View>
          <View className="gap-[16px] lg:w-[400px]">
            {tickets.length ? (
              <Card className="gap-[12px]">
                <Title level={3}>Phiếu đổi trả</Title>
                {tickets.map((ticket) => (
                  <View key={ticket.code} className="flex-row flex-wrap items-center justify-between gap-[8px]">
                    <View className="shrink"><GoText href={`/account/returns?code=${ticket.code}` as Href}>{ticketName(ticket)}</GoText></View>
                    <TicketTag ticket={ticket} />
                  </View>
                ))}
              </Card>
            ) : null}
            {returnable ? (
              <Card className="gap-[12px]">
                <Title level={3}>Có gì chưa ưng?</Title>
                <Txt className="text-[14px] leading-[20px] text-muted">Hàng còn tem mác, mỹ phẩm còn niêm phong thì đổi hoặc trả được.</Txt>
                <RaisedButton label="Đổi trả đơn này" onPress={() => open('return')} />
                <RaisedButton kind="secondary" label="Mua lại" onPress={reorder} />
              </Card>
            ) : null}
            <Card className="gap-[12px]">
              <Title level={3}>Giao đến</Title>
              <View>
                <Txt className="text-[16px] leading-[24px] font-semibold">{receiver.name} · {showPhone(receiver.phone)}</Txt>
                <Txt className="text-[16px] leading-[24px]">{[receiver.street, receiver.ward, receiver.province].join(', ')}</Txt>
                {receiver.note ? <Txt className="text-[14px] leading-[20px] text-muted">Ghi chú: {receiver.note}</Txt> : null}
              </View>
              {carrier ? (
                <>
                  <Line />
                  <Fact label="Mã vận đơn" value={carrier.code} />
                  <Fact label="Đơn vị giao" value={carrier.name} />
                </>
              ) : null}
            </Card>
            <Card className="gap-[12px]">
              <Title level={3}>Thanh toán</Title>
              <TotalRows totals={order} codes={order.codes} />
              <Txt className="text-[14px] leading-[20px] text-muted">{paymentText(order)}</Txt>
            </Card>
            <RaisedButton kind="secondary" icon={<Icon name="phone" size={18} strokeWidth={1.8} />} label="Liên hệ cửa hàng" onPress={() => router.push('/stores')} />
          </View>
        </View>
      </Wrap>
      {cancelling ? <CancelDialog code={code} onClose={() => setCancelling(false)} onCancel={cancel} /> : null}
    </ShopPage>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between gap-[12px]">
      <Txt className="text-[16px] leading-[24px] text-muted">{label}</Txt>
      <Txt className="shrink text-right text-[16px] leading-[24px] font-semibold">{value}</Txt>
    </View>
  );
}

const STEP_LOOK = { done: 'border-success bg-success', failed: 'border-danger bg-danger', todo: 'border-steel bg-surface' };
const STEP_SAYS = { done: 'đã xong', failed: 'dừng ở đây', todo: 'chưa tới' };

function StepRow({ step: { label, time, state }, strong }: { step: Step; strong: boolean }) {
  return (
    <View role="listitem" aria-label={`${label}, ${STEP_SAYS[state]}${time ? `, ${time}` : ''}`} className="flex-row items-center gap-[14px]">
      <View className={`h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full border-2 ${STEP_LOOK[state]}`}>
        {state === 'todo' ? null : <Icon name={state === 'done' ? 'check' : 'x'} size={16} strokeWidth={2.6} color="#FFFFFF" />}
      </View>
      <Txt className={`flex-1 text-[16px] leading-[24px] ${strong ? 'font-bold' : ''} ${state === 'todo' ? 'text-muted' : ''}`}>{label}</Txt>
      <Txt className="text-[14px] leading-[20px] text-muted">{time ?? '–'}</Txt>
    </View>
  );
}

/** Hỏi lý do rồi mới hủy. */
function CancelDialog({ code, onClose, onCancel }: { code: string; onClose: () => void; onCancel: (reason: string) => Promise<void> }) {
  const [reason, setReason] = useState(CANCEL_REASONS[0]);
  const { busy, failure, run } = useRun();
  return (
    <Sheet
      title={`Hủy đơn ${code}?`}
      onClose={onClose}
      actions={
        <>
          <FlatButton
            kind="dangerFill"
            label={busy ? 'Đang hủy…' : 'Hủy đơn'}
            disabled={busy}
            onPress={() => run(() => onCancel(reason), onClose)}
          />
          <FlatButton label="Giữ đơn" disabled={busy} onPress={onClose} />
        </>
      }>
      <Txt className="text-[16px] leading-[24px]">Chọn lý do để cửa hàng phục vụ tốt hơn.</Txt>
      {failure ? <ErrorLine>{failure}</ErrorLine> : null}
      <View role="radiogroup" aria-label="Lý do hủy" className="gap-[8px]">
        {CANCEL_REASONS.map((text) => (
          <RadioCard key={text} on={text === reason} onPress={() => setReason(text)} className="min-h-[54px]">
            <Txt className="shrink text-[16px] leading-[24px] font-semibold">{text}</Txt>
          </RadioCard>
        ))}
      </View>
    </Sheet>
  );
}
