import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { SelectField, Tabs } from '@/components/ui/choices';
import { type Column, DataTable } from '@/components/ui/data-table';
import { ErrorLine } from '@/components/ui/error-line';
import { FlatButton } from '@/components/ui/flat-button';
import { InputField } from '@/components/ui/input-field';
import { Page, Panel } from '@/components/ui/page';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';
import { Fact, SideBySide, TextLink, TwoLines } from '@/features/purchasing/parts';
import { showPhone } from '@/features/shop/rules';
import { Photos } from '@/features/shop/ui/photo-picker';
import { money } from '@/lib/format';
import { useRun } from '@/lib/use-run';

import { Hint, LookBadge, Notice, Timeline, Waiting } from './parts';
import { type Saved, useRead } from './provider';
import { TicketDialog, type TicketDialogName } from './return-dialogs';
import { daysAfter, DESTINATIONS, isBoss, matches, REASON_NAMES, TICKET_LOOK, ticketNoteOf, ticketStep, transferText, when } from './rules';
import { webAdmin } from './service';
import type { Ticket, TicketItem, TicketStatus } from './types';

const TITLE = 'Bán hàng';
const ALL = 'ALL';
const STATUSES = [{ value: ALL, label: 'Tất cả' }, ...Object.entries(TICKET_LOOK).map(([value, { label }]) => ({ value, label }))];
/** Bốn việc cần người làm, đếm ở đầu trang. */
const TODO: TicketStatus[] = ['PENDING', 'AWAITING_GOODS', 'INSPECTING', 'AWAITING_REFUND'];
const kindName = ({ kind }: Ticket) => (kind === 'REFUND' ? 'Trả hàng' : 'Đổi hàng');
const waitingMoney = (tickets: Ticket[]) => tickets.filter((t) => t.status === 'AWAITING_REFUND' && !t.bankWrong);
const amountText = ({ amount }: Ticket) => (amount > 0 ? money(amount) : amount < 0 ? `Khách trả thêm ${money(-amount)}` : 'Không');

function SalesTabs({ active, waiting }: { active: 'returns' | 'refunds'; waiting: number }) {
  const router = useRouter();
  return (
    <Tabs
      label="Bán hàng"
      options={[{ value: 'returns', label: 'Đổi trả' }, { value: 'refunds', label: `Chờ hoàn tiền (${waiting})` }]}
      value={active}
      onChange={(tab) => router.replace((tab === 'returns' ? '/admin/sales' : '/admin/sales/refunds') as Href)}
    />
  );
}

/** W-22 · Yêu cầu đổi trả khách gửi từ website (FR-WEB-10, SM-13). */
export function ReturnList() {
  const router = useRouter();
  const { data, loading, error } = useRead('tickets');
  const [text, setText] = useState('');
  const [status, setStatus] = useState<string>(ALL);
  const tickets = data ?? [];
  const found = tickets.filter((t) => (status === ALL || t.status === status) && matches(text, t.code, t.order, t.customer, t.phone));
  const link = (t: Ticket) => <TextLink label={t.code} name={`Mở phiếu ${t.code}`} onPress={() => router.push(`/admin/sales/return?id=${t.id}` as Href)} />;
  const badge = (t: Ticket) => <LookBadge look={TICKET_LOOK[t.status]} />;
  const names = (t: Ticket) => t.items.map((l) => l.name).join(', ');

  const columnsFor = (compact: boolean): Column<Ticket>[] =>
    compact
      ? [
          {
            key: 'ticket', title: 'Phiếu', width: 240, grow: true,
            render: (t) => (
              <View className="pb-[8px]">
                {link(t)}
                <Txt className="text-[16px] leading-[22px] font-semibold">{t.customer}</Txt>
                <Txt className="pb-[6px] text-[14px] leading-[20px] text-muted">{[kindName(t), REASON_NAMES[t.reason], amountText(t)].join(' · ')}</Txt>
                {badge(t)}
              </View>
            ),
          },
        ]
      : [
          { key: 'code', title: 'Mã phiếu', width: 108, render: link },
          { key: 'at', title: 'Gửi lúc', width: 120, render: (t) => when(t.createdAt) },
          { key: 'order', title: 'Đơn', width: 100, render: (t) => t.order },
          { key: 'who', title: 'Khách', width: 150, render: (t) => <TwoLines notes={[showPhone(t.phone)]}>{t.customer}</TwoLines> },
          { key: 'what', title: 'Hàng', width: 200, grow: true, render: (t) => <TwoLines notes={[`${kindName(t)} · ${REASON_NAMES[t.reason]}`]}>{names(t)}</TwoLines> },
          { key: 'amount', title: 'Tiền hoàn', width: 120, align: 'right', render: amountText },
          { key: 'status', title: 'Trạng thái', width: 180, render: badge },
        ];

  return (
    <Page title={TITLE}>
      {(inner) => (
        <>
          <SalesTabs active="returns" waiting={waitingMoney(tickets).length} />
          <View className="flex-row flex-wrap gap-[12px]">
            {TODO.map((key) => (
              <View key={key} style={{ flexGrow: 1, flexBasis: inner < 700 ? '45%' : 0 }} className="gap-[2px] rounded-[12px] border border-field-off bg-surface p-[16px]">
                <Txt className="text-[14px] leading-[20px] text-muted">{TICKET_LOOK[key].label}</Txt>
                <Txt className="text-[24px] leading-[33px] font-bold">{tickets.filter((t) => t.status === key).length}</Txt>
              </View>
            ))}
          </View>
          <View className="flex-row flex-wrap items-end gap-[12px]">
            <View style={{ flexGrow: 1, flexBasis: inner < 700 ? '100%' : 260 }}>
              <InputField label="Tìm phiếu" placeholder="Mã phiếu, mã đơn, tên hoặc số điện thoại" autoCapitalize="none" value={text} onChangeText={setText} />
            </View>
            <View style={{ width: 220 }}>
              <SelectField label="Trạng thái" options={STATUSES} value={status} onChange={setStatus} />
            </View>
          </View>
          <DataTable
            label="Yêu cầu đổi trả" columns={columnsFor(inner < 985)} rows={found} rowKey={(t) => t.id} loading={loading} error={error}
            empty={tickets.length ? 'Không có phiếu nào khớp.' : 'Chưa có yêu cầu đổi trả nào.'}
          />
        </>
      )}
    </Page>
  );
}

/** W-22 · Một phiếu đổi trả. */
export function ReturnDetail() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { user } = useSession();
  const { data, loading, error, saved } = useRead('tickets');
  const { busy, failure, run } = useRun();
  const [asking, setAsking] = useState<TicketDialogName | null>(null);
  const ticket = data?.find((t) => t.id === id);
  if (!ticket) return <Waiting title="Đổi trả" loading={loading} error={error} missing="Không tìm thấy phiếu này. Mở lại từ danh sách nhé." />;

  const boss = isBoss(user?.roles ?? []);
  const say = ticketNoteOf(ticket);
  const days = daysAfter(ticket);
  const exchange = ticket.kind === 'EXCHANGE';
  /** Trả món này thì phần giữ lại không đủ điều kiện dùng mã, nên phải trừ lại phần đã giảm. */
  const promoBack = exchange ? 0 : ticket.items.reduce((sum, l) => sum + l.paid - l.refund, 0);
  // Hàng lỗi, giao nhầm thì cửa hàng chịu phí gửi về.
  const fault = ticket.reason === 'DEFECT' || ticket.reason === 'WRONG_ITEM';
  const shipping = !fault ? 'Phí giao không hoàn khi khách đổi ý.' : ticket.way === 'CARRIER' ? 'Cửa hàng trả phí gửi về.' : '';
  const moneyNote = [promoBack > 0 && 'Các món khách giữ lại không đủ mức của mã.', shipping].filter(Boolean).join(' ');
  const approve = () =>
    void run(async () => {
      await webAdmin.ticketStep(ticket.id, 'approve', undefined);
      await saved(`Đã duyệt ${ticket.code}`);
    }, () => {});

  const columnsFor = (compact: boolean): Column<TicketItem>[] => [
    {
      key: 'item', title: 'Hàng', width: compact ? 160 : 220, grow: true,
      render: (l) => (
        <TwoLines notes={[[l.variant, l.sku].filter(Boolean).join(' · '), l.to && `Đổi sang ${[l.to.name, l.to.variant].filter(Boolean).join(', ')}`, l.destination && `Cất vào: ${DESTINATIONS.find((d) => d.value === l.destination)!.label}`]}>
          {l.name}
        </TwoLines>
      ),
    },
    { key: 'qty', title: 'SL', width: 50, align: 'right', render: (l) => l.qty },
    ...(compact ? [] : ([{ key: 'paid', title: 'Khách đã trả', width: 120, align: 'right', render: (l) => money(l.paid) }] satisfies Column<TicketItem>[])),
    ...(exchange ? [] : ([{ key: 'refund', title: 'Hoàn', width: 110, align: 'right', render: (l) => money(l.refund) }] satisfies Column<TicketItem>[])),
  ];

  return (
    <Page
      title={`${exchange ? 'Phiếu đổi' : 'Phiếu trả'} ${ticket.code}`}
      actions={
        <View className="flex-row flex-wrap items-center gap-[12px]">
          <LookBadge look={TICKET_LOOK[ticket.status]} />
          {ticket.status === 'PENDING' ? (
            <>
              <RaisedButton label="Hỏi thêm khách" kind="secondary" height={53} paddingX={20} onPress={() => setAsking('ask')} />
              {boss ? <RaisedButton label="Từ chối" kind="danger" height={53} paddingX={20} onPress={() => setAsking('reject')} /> : null}
              {boss ? <RaisedButton label={ticket.way === 'STORE' ? 'Duyệt, hẹn mang hàng tới' : 'Duyệt, hẹn gửi hàng'} height={53} paddingX={20} busy={busy} onPress={approve} /> : null}
            </>
          ) : null}
          {ticket.status === 'AWAITING_GOODS' ? <RaisedButton label="Đã nhận hàng về" height={53} paddingX={20} onPress={() => setAsking('receive')} /> : null}
          {ticket.status === 'INSPECTING' ? <RaisedButton label="Kiểm hàng" height={53} paddingX={20} onPress={() => setAsking('inspect')} /> : null}
        </View>
      }>
      {(inner) => (
        <>
          {failure ? <ErrorLine>{failure}</ErrorLine> : null}
          {say ? <Notice say={say} /> : null}
          {ticket.status === 'PENDING' && !boss ? <Hint>Quản lý hoặc Chủ duyệt phiếu này. Bạn hỏi thêm khách được.</Hint> : null}
          <SideBySide
            inner={inner}
            main={
              <>
                <DataTable label="Hàng khách gửi lại" columns={columnsFor(inner < 700)} rows={ticket.items} rowKey={(l) => l.id} empty="" />
                <Panel title="Khách nói">
                  <Fact label="Lý do">{REASON_NAMES[ticket.reason]}</Fact>
                  <Fact label="Trả hàng bằng">{ticket.way === 'STORE' ? 'Mang tới cửa hàng' : 'Gửi qua đơn vị giao'}</Fact>
                  <Fact label="Gửi phiếu">{days === null ? when(ticket.createdAt) : days ? `${days} ngày sau khi nhận hàng` : 'Trong ngày nhận hàng'}</Fact>
                  {ticket.photos.length ? (
                    <View className="flex-row flex-wrap gap-[12px]">
                      <Photos photos={ticket.photos.map(webAdmin.photoUrl)} label="Ảnh khách gửi" />
                    </View>
                  ) : (
                    <Hint>Khách không gửi ảnh.</Hint>
                  )}
                </Panel>
                {ticket.status === 'AWAITING_REFUND' && boss ? <Transfer key={ticket.id} ticket={ticket} saved={saved} /> : null}
              </>
            }
            side={
              <>
                <Panel title={exchange ? 'Tiền chênh' : 'Tiền hoàn'}>
                  {exchange ? null : ticket.items.map((l) => <Fact key={l.id} label={l.name}>{money(l.paid)}</Fact>)}
                  {promoBack > 0 ? <Fact label="Mã giảm giá không còn đủ điều kiện">{`-${money(promoBack)}`}</Fact> : null}
                  <Fact strong label={ticket.amount < 0 ? 'Khách trả thêm' : 'Hoàn cho khách'}>{money(Math.abs(ticket.amount))}</Fact>
                  {moneyNote ? <Hint>{moneyNote}</Hint> : null}
                </Panel>
                <Panel title="Khách">
                  <Fact label="Tên">{ticket.customer}</Fact>
                  <Fact label="SĐT">{showPhone(ticket.phone)}</Fact>
                  <Fact label="Đơn">{ticket.order}</Fact>
                  {ticket.bank ? <Fact label="Tài khoản">{`${ticket.bank.name} · ${ticket.bank.account}`}</Fact> : null}
                </Panel>
                <Panel title="Tiến trình">
                  <Timeline events={ticket.events} nameOf={ticketStep} />
                </Panel>
              </>
            }
          />
          {asking ? <TicketDialog name={asking} ticket={ticket} saved={saved} onClose={() => setAsking(null)} /> : null}
        </>
      )}
    </Page>
  );
}

/** Khung chuyển tiền: đọc thông tin để chuyển, xong thì ghi mã giao dịch. */
function Transfer({ ticket, saved }: { ticket: Ticket; saved: Saved }) {
  const { busy, failure, run } = useRun();
  const [reference, setReference] = useState('');
  const [tried, setTried] = useState(false);
  if (ticket.bankWrong || !ticket.bank) return null;
  const { bank } = ticket;
  function pay() {
    setTried(true);
    if (!reference.trim()) return;
    void run(async () => {
      await webAdmin.ticketStep(ticket.id, 'refund', { reference: reference.trim() });
      await saved(`Đã hoàn ${money(ticket.amount)} cho ${ticket.customer}`);
    }, () => {});
  }
  const wrong = () =>
    void run(async () => {
      await webAdmin.ticketStep(ticket.id, 'bank-wrong', undefined);
      await saved('Đã nhờ khách nhập lại tài khoản');
    }, () => {});
  return (
    <Panel title={`Chuyển cho ${ticket.customer}`}>
      <Fact label="Ngân hàng">{bank.name}</Fact>
      <Fact label="Số tài khoản">{bank.account}</Fact>
      <Fact label="Chủ tài khoản">{bank.owner}</Fact>
      <Fact label="Nội dung">{`HOAN ${transferText(ticket.code)}`}</Fact>
      <Fact strong label="Số tiền">{money(ticket.amount)}</Fact>
      <InputField label="Mã giao dịch" maxLength={40} value={reference} onChangeText={setReference} error={tried && !reference.trim() ? 'Chuyển xong thì nhập mã giao dịch của ngân hàng' : undefined} />
      {failure ? <ErrorLine>{failure}</ErrorLine> : null}
      <View className="flex-row flex-wrap justify-end gap-[12px]">
        <FlatButton label="Tài khoản sai, hỏi lại khách" disabled={busy} onPress={wrong} />
        <FlatButton kind="primary" label={`Đã chuyển ${money(ticket.amount)}`} disabled={busy} onPress={pay} />
      </View>
    </Panel>
  );
}

/** W-22 · Các phiếu đã kiểm xong, đang chờ chuyển tiền (FR-RET, D-085). */
export function RefundQueue() {
  const { user } = useSession();
  const { data, loading, error, saved } = useRead('tickets');
  const [picked, setPicked] = useState<string | null>(null);
  const waiting = waitingMoney(data ?? []);
  const boss = isBoss(user?.roles ?? []);
  const current = waiting.find((t) => t.id === picked) ?? waiting[0];
  const asked = (data ?? []).filter((t) => t.status === 'AWAITING_REFUND' && t.bankWrong);
  const columns: Column<Ticket>[] = [
    { key: 'code', title: 'Phiếu', width: 150, grow: true, render: (t) => <TwoLines notes={[t.customer]}>{t.code}</TwoLines> },
    { key: 'amount', title: 'Số tiền', width: 120, align: 'right', render: (t) => money(t.amount) },
  ];
  return (
    <Page title={TITLE}>
      {(inner) => (
        <>
          <SalesTabs active="refunds" waiting={waiting.length} />
          <SideBySide
            inner={inner}
            main={
              <>
                <DataTable
                  label="Phiếu chờ hoàn tiền" columns={columns} rows={waiting} rowKey={(t) => t.id} loading={loading} error={error} empty="Không còn phiếu nào chờ hoàn tiền."
                  onSelect={(t) => setPicked(t.id)} selectLabel={(t) => `Hoàn tiền phiếu ${t.code}`}
                />
                {boss && current ? <Transfer key={current.id} ticket={current} saved={saved} /> : null}
                {asked.length ? <Hint>{`Đang chờ khách nhập lại tài khoản: ${asked.map((t) => t.code).join(', ')}.`}</Hint> : null}
              </>
            }
            side={
              <Panel title="Tổng phải chuyển">
                <Fact label="Số phiếu">{waiting.length}</Fact>
                <Fact strong label="Số tiền">{money(waiting.reduce((sum, t) => sum + t.amount, 0))}</Fact>
                {boss ? null : <Hint>Chủ hoặc Quản lý chuyển tiền cho khách.</Hint>}
              </Panel>
            }
          />
        </>
      )}
    </Page>
  );
}
