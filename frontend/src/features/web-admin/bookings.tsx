import { useState } from 'react';
import { View } from 'react-native';

import { CellSelect, SelectField, Tabs } from '@/components/ui/choices';
import { type Column, DataTable } from '@/components/ui/data-table';
import { RemoveButton } from '@/components/ui/edit-button';
import { ErrorLine } from '@/components/ui/error-line';
import { InputField } from '@/components/ui/input-field';
import { Page, Panel } from '@/components/ui/page';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';
import { stockPlaceId } from '@/features/products/service';
import { TextLink, TwoLines } from '@/features/purchasing/parts';
import { bookingDays, dayNames, SLOTS } from '@/features/shop/booking';
import { showPhone } from '@/features/shop/rules';
import { useRun } from '@/lib/use-run';

import { Ask, Hint, LookBadge, Text, Waiting, WebsiteTabs } from './parts';
import { type Saved, useRead } from './provider';
import { BOOKING_LOOK, isBlocked, isBoss, isPast, SERVICE_NAMES } from './rules';
import { webAdmin } from './service';
import type { Board, BoardBooking, Person } from './types';

const NOBODY = '';
const HOURS = SLOTS.map((value) => ({ value, label: value }));
const dayLabel = (date: string) => {
  const { short, day } = dayNames(date);
  return `${short} ${day}`;
};

/** W-24 · Lịch khách hẹn tư vấn ở từng cửa hàng (FR-WEB-11). */
export function BookingBoard() {
  const { user, place } = useSession();
  const stores = (user?.places ?? []).filter((p) => p.kind === 'store').map((p) => ({ value: stockPlaceId(p)!, label: p.name }));
  const here = place?.kind === 'store' ? stockPlaceId(place) : null;
  const [picked, setPicked] = useState<string | null>(null);
  const store = here ?? picked ?? stores[0]?.value;
  if (!store) return <Waiting title="Website" tabs={<WebsiteTabs active="bookings" />} missing="Khách chỉ hẹn ở cửa hàng, Kho tổng không có lịch hẹn." />;
  return <StoreBoard key={store} store={store} stores={here ? [] : stores} onStore={setPicked} canEdit={isBoss(user?.roles ?? [])} />;
}

type BoardProps = { store: string; stores: { value: string; label: string }[]; onStore: (store: string) => void; canEdit: boolean };

function StoreBoard({ store, stores, onStore, canEdit }: BoardProps) {
  const { data, loading, error, saved } = useRead('board', store);
  const people = useRead('people', store);
  const { busy, failure, run } = useRun();
  const [now] = useState(() => new Date());
  const days = bookingDays(now);
  const [day, setDay] = useState(days[0]);
  const [asking, setAsking] = useState<'block' | 'seats' | BoardBooking | null>(null);
  const { bookings, seats, blocks }: Board = data ?? { bookings: [], seats: [], blocks: [] };
  const on = (date: string) => bookings.filter((b) => b.date === date);
  const today = on(day).sort((a, b) => a.time.localeCompare(b.time));
  const free = seats.filter((s) => !isBlocked(blocks, day, s.time) && !isPast({ date: day, time: s.time }, now)).map((s) => ({ ...s, left: s.seats - today.filter((b) => b.time === s.time).length }));

  const assign = (booking: BoardBooking, id: string) =>
    void run(async () => {
      const person = people.data?.find((p) => p.id === id) ?? null;
      await webAdmin.assign(booking.id, person);
      await saved(person ? `${person.name} đón ${booking.name}` : 'Đã bỏ người phụ trách');
    }, () => {});
  const unblock = (id: string) =>
    void run(async () => {
      await webAdmin.unblock(id);
      await saved('Đã mở lại khung giờ');
    }, () => {});
  const choices = (b: BoardBooking, list: Person[]) => {
    const known = list.map(({ id, name }) => ({ value: id, label: name }));
    const gone = b.assigneeId && !list.some((p) => p.id === b.assigneeId) ? [{ value: b.assigneeId, label: b.assigneeName ?? '' }] : [];
    return [{ value: NOBODY, label: 'Chưa có ai' }, ...known, ...gone];
  };
  const who = (b: BoardBooking) =>
    canEdit && b.status === 'BOOKED' ? (
      <CellSelect label={`Người đón ${b.name}`} options={choices(b, people.data ?? [])} value={b.assigneeId ?? NOBODY} onChange={(id) => (busy ? undefined : assign(b, id))} />
    ) : (
      (b.assigneeName ?? 'Chưa có ai')
    );
  const status = (b: BoardBooking) =>
    canEdit && b.status === 'BOOKED' && isPast(b, now) ? (
      <TextLink label="Khách không tới" name={`${b.name} không tới`} onPress={() => setAsking(b)} />
    ) : (
      <LookBadge look={BOOKING_LOOK[b.status]} />
    );

  const columnsFor = (compact: boolean): Column<BoardBooking>[] =>
    compact
      ? [
          { key: 'time', title: 'Giờ', width: 62, render: (b) => b.time },
          {
            key: 'who', title: 'Khách', width: 200, grow: true,
            render: (b) => (
              <View className="gap-[4px] pb-[8px]">
                <TwoLines notes={[showPhone(b.phone), SERVICE_NAMES[b.kind], b.note]}>{b.name}</TwoLines>
                {typeof who(b) === 'string' ? <Txt className="text-[14px] leading-[20px]">{who(b)}</Txt> : who(b)}
                {status(b)}
              </View>
            ),
          },
        ]
      : [
          { key: 'time', title: 'Giờ', width: 70, render: (b) => b.time },
          { key: 'name', title: 'Khách', width: 190, grow: true, render: (b) => <TwoLines notes={[b.note]}>{b.name}</TwoLines> },
          { key: 'phone', title: 'SĐT', width: 130, render: (b) => showPhone(b.phone) },
          { key: 'kind', title: 'Dịch vụ', width: 110, render: (b) => SERVICE_NAMES[b.kind] },
          { key: 'assignee', title: 'Người phụ trách', width: 200, render: who },
          { key: 'status', title: 'Trạng thái', width: 170, render: status },
        ];

  return (
    <Page
      title="Website"
      actions={
        canEdit ? (
          <View className="flex-row flex-wrap gap-[12px]">
            <RaisedButton label="Số khách mỗi giờ" kind="secondary" height={53} paddingX={20} disabled={!data} onPress={() => setAsking('seats')} />
            <RaisedButton label="Khóa khung giờ" height={53} paddingX={20} onPress={() => setAsking('block')} />
          </View>
        ) : null
      }>
      {(inner) => (
        <>
          <WebsiteTabs active="bookings" />
          {stores.length > 1 ? (
            <View style={{ width: 240 }}>
              <SelectField label="Cửa hàng" options={stores} value={store} onChange={onStore} />
            </View>
          ) : null}
          <Tabs label="Ngày" options={days.map((value) => ({ value, label: `${dayLabel(value)} (${on(value).length})` }))} value={day} onChange={setDay} />
          {failure ? <ErrorLine>{failure}</ErrorLine> : null}
          <DataTable label="Lịch hẹn" columns={columnsFor(inner < 875)} rows={today} rowKey={(b) => b.id} loading={loading} error={error} empty="Ngày này chưa có khách hẹn." />
          {data ? <Hint>{free.length ? `Còn nhận: ${free.map((s) => `${s.time} (${Math.max(0, s.left)})`).join(', ')}.` : 'Ngày này không còn giờ nào nhận khách.'}</Hint> : null}
          {blocks.length ? (
            <Panel title="Khung giờ đang khóa">
              {blocks.map((b) => (
                <View key={b.id} className="flex-row items-center gap-[12px]">
                  <View className="flex-1">
                    <Txt className="text-[16px] leading-[22px]">{`${dayLabel(b.day)}, ${b.from === b.to ? b.from : `${b.from} đến ${b.to}`}`}</Txt>
                    <Txt className="text-[14px] leading-[20px] text-muted">{b.reason}</Txt>
                  </View>
                  {canEdit ? <RemoveButton label={`Mở lại khung giờ ${dayLabel(b.day)} ${b.from}`} onPress={() => (busy ? undefined : unblock(b.id))} /> : null}
                </View>
              ))}
            </Panel>
          ) : null}
          {asking === 'block' ? <BlockDialog store={store} days={days} day={day} bookings={bookings} saved={saved} onClose={() => setAsking(null)} /> : null}
          {asking === 'seats' ? <SeatsDialog store={store} board={data!} saved={saved} onClose={() => setAsking(null)} /> : null}
          {asking && typeof asking === 'object' ? <NoShowDialog booking={asking} saved={saved} onClose={() => setAsking(null)} /> : null}
        </>
      )}
    </Page>
  );
}

type DialogProps = { saved: Saved; onClose: () => void };

function BlockDialog({ store, days, day: first, bookings, saved, onClose }: DialogProps & { store: string; days: string[]; day: string; bookings: BoardBooking[] }) {
  const { busy, failure, run } = useRun();
  const [day, setDay] = useState(first);
  const [from, setFrom] = useState(SLOTS[0]);
  const [to, setTo] = useState(SLOTS.at(-1)!);
  const [reason, setReason] = useState('');
  const [tried, setTried] = useState(false);
  const inside = bookings.filter((b) => b.date === day && b.status === 'BOOKED' && from <= b.time && b.time <= to);
  function submit() {
    setTried(true);
    if (!reason.trim() || to < from) return;
    void run(async () => {
      await webAdmin.block(store, { day, from, to, reason: reason.trim() });
      await saved('Đã khóa, khách không đặt được giờ này nữa');
    }, onClose);
  }
  return (
    <Ask title="Khóa khung giờ" yes="Khóa" busy={busy} failure={failure} onYes={submit} onClose={onClose}>
      <SelectField label="Ngày" options={days.map((value) => ({ value, label: dayLabel(value) }))} value={day} onChange={setDay} />
      <View className="flex-row gap-[12px]">
        <View className="flex-1">
          <SelectField label="Từ giờ hẹn" options={HOURS} value={from} onChange={setFrom} />
        </View>
        <View className="flex-1">
          <SelectField label="Đến hết giờ hẹn" options={HOURS} value={to} onChange={setTo} error={to < from ? 'Phải sau giờ bắt đầu' : undefined} />
        </View>
      </View>
      <InputField label="Lý do" placeholder="Ví dụ: họp cửa hàng" maxLength={200} value={reason} onChangeText={setReason} error={tried && !reason.trim() ? 'Ghi lý do khóa' : undefined} />
      {inside.length ? <Text>{`Đã có khách hẹn trong khung này: ${inside.map((b) => `${b.name} ${b.time}`).join(', ')}. Khóa không hủy lịch của họ, bạn gọi báo nhé.`}</Text> : null}
    </Ask>
  );
}

/** Số khách đón được mỗi giờ, tùy cửa hàng và lúc đó có mấy người. */
function SeatsDialog({ store, board, saved, onClose }: DialogProps & { store: string; board: Board }) {
  const { busy, failure, run } = useRun();
  const [seats, setSeats] = useState(() => board.seats.map((s) => ({ time: s.time, seats: String(s.seats) })));
  const bad = seats.some((s) => s.seats === '' || Number(s.seats) > 20);
  function submit() {
    if (bad) return;
    void run(async () => {
      await webAdmin.setSeats(store, seats.map((s) => ({ time: s.time, seats: Number(s.seats) })));
      await saved('Đã lưu số khách mỗi giờ');
    }, onClose);
  }
  return (
    <Ask title="Số khách mỗi giờ" yes="Lưu" busy={busy} failure={failure} onYes={submit} onClose={onClose}>
      <Text>Giờ nào đông người tư vấn thì nhận nhiều khách hơn. Ghi 0 là không nhận giờ đó.</Text>
      <View className="flex-row flex-wrap gap-[12px]">
        {seats.map((s, i) => (
          <View key={s.time} style={{ width: 96 }}>
            <InputField
              label={s.time} inputMode="numeric" accessibilityLabel={`Số khách lúc ${s.time}`} value={s.seats}
              onChangeText={(text) => setSeats(seats.map((one, j) => (i === j ? { ...one, seats: text.replace(/\D/g, '').slice(0, 2) } : one)))}
              error={s.seats === '' || Number(s.seats) > 20 ? 'Từ 0 đến 20' : undefined}
            />
          </View>
        ))}
      </View>
    </Ask>
  );
}

function NoShowDialog({ booking, saved, onClose }: DialogProps & { booking: BoardBooking }) {
  const { busy, failure, run } = useRun();
  const submit = () =>
    void run(async () => {
      await webAdmin.noShow(booking.id);
      await saved(`Đã ghi ${booking.name} không tới`);
    }, onClose);
  return (
    <Ask title={`${booking.name} không tới?`} yes="Khách không tới" busy={busy} failure={failure} onYes={submit} onClose={onClose}>
      <Text>{`Lịch hẹn ${booking.time} ngày ${dayNames(booking.date).day}. Ghi rồi thì không sửa lại được.`}</Text>
    </Ask>
  );
}
