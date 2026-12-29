import { type Href, Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { ErrorLine } from '@/components/ui/error-line';
import { FlatButton } from '@/components/ui/flat-button';
import { Icon } from '@/components/ui/icon';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { money } from '@/lib/format';
import { useRun } from '@/lib/use-run';

import { type BankForm, canCancelTicket, checkBank, reasonName, type TicketStep, ticketName, ticketNote, ticketSteps } from '../returns';
import { STORES } from '../info';
import { orderTime } from '../rules';
import { findProduct, shopService, useCustomer, useMine, useOrder, useReady, useTicket } from '../store';
import type { ReturnItem, ReturnTicket } from '../types';
import { AccountPage, Empty } from '../ui/account-page';
import { BankCard, NO_BANK } from '../ui/bank-card';
import { ShopPage } from '../ui/page';
import { Card, Crumbs, GoText, Notice, Title, Wrap } from '../ui/parts';
import { PhotoPicker, Photos } from '../ui/photo-picker';
import { Thumb } from '../ui/product-card';
import { Sheet } from '../ui/sheet';
import { TicketTag } from '../ui/status-tag';
import { Row } from '../ui/summary';

const ticketHref = (code: string) => `/account/returns?code=${code}` as Href;

/** S-35 Đổi trả. Có mã thì mở một phiếu, khách không có tài khoản vẫn xem được phiếu của đơn vừa tra cứu. */
export function ReturnsScreen() {
  const ready = useReady();
  const { code } = useLocalSearchParams<{ code?: string }>();
  const ticket = useTicket(code);
  const order = useOrder(ticket?.order);
  const { returns } = useMine();
  if (ready && code) return ticket && order ? <TicketScreen key={code} ticket={ticket} /> : <Redirect href="/orders" />;
  return (
    <AccountPage title="Đổi trả">
      {() =>
        returns.length ? (
          returns.map((t) => <TicketCard key={t.code} ticket={t} />)
        ) : (
          <Empty title="Chưa có yêu cầu đổi trả nào" note="Vào đơn đã nhận còn hạn rồi bấm Đổi trả." button="Xem đơn hàng" href="/account" />
        )
      }
    </AccountPage>
  );
}

function ItemLine({ item, note }: { item: ReturnItem; note?: string }) {
  const product = findProduct(item.slug);
  const swap = item.to ? `, đổi sang ${item.to.slug === item.slug ? '' : `${item.to.name} `}${item.to.variant}` : '';
  return (
    <View className="flex-row gap-[12px]">
      {product ? <Thumb product={product} variant={item.variant} className="h-[84px] w-[70px]" /> : null}
      <View className="min-w-0 flex-1 gap-[2px]">
        <Txt className="text-[16px] leading-[24px] font-semibold">{item.name}</Txt>
        <Txt className="text-[14px] leading-[20px] text-muted">{item.variant ? `${item.variant} × ${item.qty}` : `Số lượng ${item.qty}`}{swap}{note ? ` · ${note}` : ''}</Txt>
      </View>
      <Txt className="text-[16px] leading-[24px] font-semibold">{money(item.price * item.qty)}</Txt>
    </View>
  );
}

function TicketCard({ ticket }: { ticket: ReturnTicket }) {
  const { code, order, createdAt, items, status, way } = ticket;
  const note = ticketNote(ticket);
  return (
    <Card className="gap-[16px]">
      <View className="flex-row items-start justify-between gap-[12px]">
        <View className="shrink">
          <Txt className="text-[16px] leading-[24px] font-bold">{code}</Txt>
          <Txt className="text-[14px] leading-[20px] text-muted">Đơn {order} · gửi {orderTime(createdAt).split(',')[0]}</Txt>
        </View>
        <TicketTag ticket={ticket} />
      </View>
      {items.map((item) => <ItemLine key={item.line} item={item} />)}
      {status === 'pending' ? <Txt className="text-[16px] leading-[24px]">{note.text}</Txt> : <Notice tone={note.tone}>{note.text}</Notice>}
      <View className="flex-row flex-wrap gap-x-[24px] gap-y-[8px]">
        <GoText href={ticketHref(code)}>{status === 'info' ? 'Gửi thêm ảnh' : 'Xem phiếu'}</GoText>
        {status === 'waiting' && way === 'store' ? <GoText href="/stores">Địa chỉ và giờ mở cửa</GoText> : null}
        {status === 'rejected' ? <GoText href="/stores">Hỏi lại cửa hàng</GoText> : null}
      </View>
    </Card>
  );
}

/** Theo dõi một phiếu: các mốc bên trái, tiền và việc cần làm bên phải. */
function TicketScreen({ ticket }: { ticket: ReturnTicket }) {
  const router = useRouter();
  const customer = useCustomer();
  const [asking, setAsking] = useState(false);
  const [tooLate, setTooLate] = useState(false);
  const { code, order, kind, status, items, bank, amount, reason, photos, transaction, way } = ticket;
  const done = status === 'done';
  const note = ticketNote(ticket);
  const steps = ticketSteps(ticket);
  const cancel = async () => {
    const result = await shopService.cancelReturn(code);
    setTooLate(result?.status !== 'cancelled');
  };
  const heading = kind === 'exchange' ? 'Đổi món' : `${done ? 'Đã hoàn' : 'Hoàn'} ${money(amount)}`;
  const summary = (
    <Card className="gap-[16px]">
      <View className="flex-row flex-wrap items-center justify-between gap-[12px]">
        <Title level={3}>{heading}</Title>
        <TicketTag ticket={ticket} />
      </View>
      {items.map((item) => <ItemLine key={item.line} item={item} note={reasonName(reason).toLowerCase()} />)}
      {kind === 'exchange' && amount ? <Row label={amount > 0 ? 'Cửa hàng hoàn lại' : 'Bạn trả thêm'} value={money(Math.abs(amount))} /> : null}
      {bank ? <Row label="Về tài khoản" value={`•••• ${bank.last4}`} /> : null}
      {done && ticket.times.done ? <Row label="Lúc" value={orderTime(ticket.times.done).replace(',', '')} /> : null}
      {transaction ? <Row label="Mã giao dịch" value={transaction} /> : null}
      {photos.length ? <View className="flex-row flex-wrap gap-[12px]"><Photos photos={photos} label="Ảnh bạn gửi" /></View> : null}
    </Card>
  );
  return (
    <ShopPage title={ticketName(ticket)}>
      <Wrap className="gap-[16px] pt-[16px] md:pt-[20px]">
        <Crumbs items={customer ? [['Tài khoản', '/account'], ['Đổi trả', '/account/returns']] : [['Đơn hàng', '/orders'], [order, `/orders?code=${order}` as Href]]} current={code} />
        <View className="gap-[4px]">
          <Title level={1}>{ticketName(ticket)}</Title>
          <Txt className="text-[16px] leading-[24px] text-muted">Đơn {order}, gửi yêu cầu {orderTime(ticket.createdAt).replace(',', ' lúc')}.</Txt>
        </View>
        {tooLate ? <Notice tone="bad">Cửa hàng vừa nhận được hàng nên không hủy được nữa.</Notice> : null}
        {status === 'rejected' || status === 'info' || ticket.bankWrong ? <Notice tone={note.tone}>{note.text}</Notice> : null}
        <View className="gap-[16px] lg:flex-row lg:items-start lg:gap-[32px]">
          {/* Điện thoại xem số tiền trước rồi tới các mốc, máy tính thì số tiền nằm cột phải. */}
          <View className="lg:hidden">{summary}</View>
          <View className="gap-[16px] lg:min-w-0 lg:flex-1">
            <Card>
              <View role="list">{steps.map((step, i) => <StepRow key={step.label} step={step} last={i === steps.length - 1} />)}</View>
            </Card>
            {status === 'info' ? <MorePhotos code={code} /> : null}
            {status === 'paying' && ticket.bankWrong ? <NewBank code={code} /> : null}
          </View>
          <View className="gap-[16px] lg:w-[400px]">
            <View className="hidden lg:flex">{summary}</View>
            {status === 'waiting' && way === 'store' ? (
              <Card className="gap-[8px]">
                <Title level={3}>{STORES.length} cửa hàng ở Hà Nội</Title>
                <Txt className="text-[14px] leading-[20px] text-muted">Mở cửa 07:00 đến 22:30 cả tuần. Nhớ mang đủ tem mác.</Txt>
                <GoText href="/stores">Xem địa chỉ</GoText>
              </Card>
            ) : null}
            {done && kind === 'refund' ? (
              <Card className="gap-[8px]">
                <Title level={3}>Chưa thấy tiền?</Title>
                <Txt className="text-[14px] leading-[20px] text-muted">Ngân hàng có thể chậm vài giờ. Quá 1 ngày thì gửi cửa hàng mã giao dịch ở phiếu này.</Txt>
              </Card>
            ) : null}
            {canCancelTicket(ticket) ? (
              <RaisedButton kind="secondary" label="Hủy yêu cầu" onPress={() => setAsking(true)} />
            ) : done || status === 'rejected' ? (
              <RaisedButton kind="secondary" label="Hỏi cửa hàng" onPress={() => router.push('/stores')} />
            ) : null}
          </View>
        </View>
      </Wrap>
      {asking ? <CancelSheet ticket={ticket} onClose={() => setAsking(false)} onCancel={cancel} /> : null}
    </ShopPage>
  );
}

const DOT = { done: 'border-main bg-main', now: 'border-main bg-surface', todo: 'border-steel bg-surface', failed: 'border-danger bg-danger' };
const SAYS = { done: 'đã xong', now: 'đang ở bước này', todo: 'chưa tới', failed: 'dừng ở đây' };

function StepRow({ step: { label, note, state }, last }: { step: TicketStep; last: boolean }) {
  return (
    <View role="listitem" aria-label={`${label}, ${SAYS[state]}${note ? `, ${note}` : ''}`} className="flex-row gap-[14px]">
      <View className="items-center">
        <View className={`h-[26px] w-[26px] items-center justify-center rounded-full border-2 ${DOT[state]}`}>
          {state === 'done' || state === 'failed' ? <Icon name={state === 'done' ? 'check' : 'x'} size={14} strokeWidth={2.8} color="#FFFFFF" /> : null}
          {state === 'now' ? <View className="h-[10px] w-[10px] rounded-full bg-main" /> : null}
        </View>
        {last ? null : <View className={`min-h-[14px] w-[2px] flex-1 ${state === 'done' ? 'bg-main' : 'bg-steel'}`} />}
      </View>
      <View className={`min-w-0 flex-1 ${last ? '' : 'pb-[18px]'}`}>
        <Txt className={`text-[16px] leading-[24px] ${state === 'todo' ? 'text-muted' : 'font-semibold'}`}>{label}</Txt>
        {note ? <Txt className="text-[14px] leading-[20px] text-muted">{note}</Txt> : null}
      </View>
    </View>
  );
}

/** Cửa hàng hỏi thêm ảnh thì phiếu dừng ở Chờ bổ sung, gửi xong quay về Chờ duyệt. */
function MorePhotos({ code }: { code: string }) {
  const [photos, setPhotos] = useState<string[]>([]);
  const { busy, failure, run } = useRun();
  const [asked, setAsked] = useState(false);
  const send = () => {
    setAsked(true);
    if (photos.length) run(async () => void (await shopService.addReturnPhotos(code, photos)), () => {});
  };
  return (
    <Card className="gap-[16px]">
      <Title level={3}>Gửi thêm ảnh</Title>
      <PhotoPicker photos={photos} onChange={setPhotos} />
      {asked && !photos.length ? <Txt role="alert" className="text-[14px] leading-[20px] font-medium text-danger">Chọn ít nhất một ảnh.</Txt> : null}
      {failure ? <ErrorLine>{failure}</ErrorLine> : null}
      <RaisedButton label={busy ? 'Đang gửi…' : 'Gửi ảnh'} busy={busy} onPress={send} />
    </Card>
  );
}

/** Cửa hàng chuyển tiền không được thì khách nhập lại tài khoản. */
function NewBank({ code }: { code: string }) {
  const [bank, setBank] = useState<BankForm>(NO_BANK);
  const { busy, failure, run } = useRun();
  const [asked, setAsked] = useState(false);
  const errors = checkBank(bank);
  const send = () => {
    setAsked(true);
    if (!Object.keys(errors).length) run(async () => void (await shopService.changeBank(code, bank)), () => {});
  };
  return (
    <BankCard bank={bank} errors={asked ? errors : {}} onChange={setBank}>
      {failure ? <ErrorLine>{failure}</ErrorLine> : null}
      <RaisedButton label={busy ? 'Đang gửi…' : 'Gửi tài khoản mới'} busy={busy} onPress={send} />
    </BankCard>
  );
}

function CancelSheet({ ticket, onClose, onCancel }: { ticket: ReturnTicket; onClose: () => void; onCancel: () => Promise<void> }) {
  const { busy, failure, run } = useRun();
  return (
    <Sheet
      title={`Hủy ${ticket.code}?`}
      width={440}
      onClose={onClose}
      actions={
        <>
          <FlatButton kind="dangerFill" label={busy ? 'Đang hủy…' : 'Hủy yêu cầu'} disabled={busy} onPress={() => run(onCancel, onClose)} />
          <FlatButton label="Giữ yêu cầu" disabled={busy} onPress={onClose} />
        </>
      }>
      <Txt className="text-[16px] leading-[24px]">Bạn giữ lại hàng. Còn hạn đổi trả thì vẫn gửi yêu cầu mới được.</Txt>
      {failure ? <ErrorLine>{failure}</ErrorLine> : null}
    </Sheet>
  );
}
