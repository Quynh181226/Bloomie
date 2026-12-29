import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { ErrorLine } from '@/components/ui/error-line';
import { FlatButton } from '@/components/ui/flat-button';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';

import { canChange, dayNames, serviceOf, whenText } from '../booking';
import { HOTLINE, storeOf } from '../info';
import { bookingService, useMyBookings } from '../store';
import type { Booking } from '../types';
import { AccountPage, Empty } from '../ui/account-page';
import { Card, Notice, TextButton } from '../ui/parts';
import { Sheet } from '../ui/sheet';
import { SlotPicker, useSlots } from '../ui/slot-picker';
import { BookedTag } from '../ui/status-tag';

type Open = { booking: Booking; to: 'move' | 'cancel' };

/** S-41 Lịch hẹn của tôi. Chỉ hiện lịch sắp tới, lịch đã hủy hoặc đã qua thì bỏ. */
export function AppointmentsScreen() {
  const router = useRouter();
  const [open, setOpen] = useState<Open | null>(null);
  const [message, setMessage] = useState('');
  const show = (next: Open) => {
    setMessage('');
    setOpen(next);
  };
  const finish = (text: string) => {
    setOpen(null);
    setMessage(text);
  };
  return (
    <AccountPage title="Lịch hẹn" action={<RaisedButton kind="secondary" height={44} paddingX={16} label="Đặt lịch mới" onPress={() => router.push('/services/booking')} />}>
      {() => (
        <>
          {message ? <Notice tone="good">{message}</Notice> : null}
          <BookingList onOpen={show} />
          {open?.to === 'cancel' ? <CancelSheet booking={open.booking} onClose={() => setOpen(null)} onDone={finish} /> : null}
          {open?.to === 'move' ? <MoveSheet booking={open.booking} onClose={() => setOpen(null)} onDone={finish} /> : null}
        </>
      )}
    </AccountPage>
  );
}

function BookingList({ onOpen }: { onOpen: (open: Open) => void }) {
  const bookings = useMyBookings();
  const [now] = useState(() => new Date());
  if (!bookings.length) return <Empty title="Chưa có lịch hẹn nào" button="Xem dịch vụ" href="/services" />;
  return bookings.map((booking) => {
    const service = serviceOf(booking.kind);
    const store = storeOf(booking.store);
    return (
      <Card key={booking.id} className="gap-[12px]">
        <View className="flex-row items-center justify-between gap-[12px]">
          <Txt className="text-[16px] leading-[24px] font-semibold">{service.name}</Txt>
          <BookedTag />
        </View>
        <Txt className="text-[16px] leading-[24px]">{booking.time} {dayNames(booking.date).long}, {service.minutes} phút</Txt>
        <Txt className="text-[16px] leading-[24px] text-muted">{store.name}, {store.street}, Hà Nội</Txt>
        {canChange(booking, now) ? (
          <View className="-my-[8px] -ml-[4px] flex-row gap-[12px]">
            <TextButton label="Đổi giờ" accessibleLabel={`Đổi giờ lịch ${whenText(booking)}`} onPress={() => onOpen({ booking, to: 'move' })} />
            <TextButton label="Hủy lịch" accessibleLabel={`Hủy lịch ${whenText(booking)}`} onPress={() => onOpen({ booking, to: 'cancel' })} />
          </View>
        ) : (
          <Txt className="text-[14px] leading-[20px] text-muted">Sắp tới giờ hẹn. Cần đổi hoặc hủy thì gọi {HOTLINE}.</Txt>
        )}
      </Card>
    );
  });
}

type SheetProps = { booking: Booking; onClose: () => void; onDone: (message: string) => void };

/** Gọi server rồi đóng hộp, không được thì báo ngay trong hộp. */
function useSend(onDone: SheetProps['onDone']) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const send = async (work: ReturnType<typeof bookingService.cancel>, message: string) => {
    setError('');
    setBusy(true);
    const result = await work;
    setBusy(false);
    if ('error' in result) setError(result.error);
    else onDone(message);
  };
  return { busy, error, send };
}

function CancelSheet({ booking, onClose, onDone }: SheetProps) {
  const { busy, error, send } = useSend(onDone);
  return (
    <Sheet
      title={`Hủy lịch ${whenText(booking)}?`}
      width={460}
      onClose={onClose}
      actions={
        <>
          <FlatButton kind="dangerFill" label={busy ? 'Đang hủy…' : 'Hủy lịch'} disabled={busy} onPress={() => send(bookingService.cancel(booking.id), `Đã hủy lịch ${whenText(booking)}.`)} />
          <FlatButton label="Giữ lịch" disabled={busy} onPress={onClose} />
        </>
      }>
      <Txt className="text-[16px] leading-[24px]">Khung giờ này sẽ mở lại cho khách khác.</Txt>
      {error ? <ErrorLine>{error}</ErrorLine> : null}
    </Sheet>
  );
}

function MoveSheet({ booking, onClose, onDone }: SheetProps) {
  const slots = useSlots(booking.store);
  const { when } = slots;
  const { busy, error, send } = useSend(onDone);
  const store = storeOf(booking.store);
  return (
    <Sheet
      title="Đổi giờ hẹn"
      width={650}
      onClose={onClose}
      actions={
        <>
          <FlatButton
            kind="primary"
            label={busy ? 'Đang đổi…' : 'Đổi giờ'}
            disabled={busy || !when}
            onPress={() => when && send(bookingService.move(booking.id, when.date, when.time), `Đã đổi sang ${whenText(when)}.`)}
          />
          <FlatButton label="Đóng" disabled={busy} onPress={onClose} />
        </>
      }>
      <Txt className="text-[16px] leading-[24px]">
        {serviceOf(booking.kind).name} tại {store.name}, đang hẹn {whenText(booking)}.
      </Txt>
      <SlotPicker {...slots} />
      {error ? <ErrorLine>{error}</ErrorLine> : null}
    </Sheet>
  );
}
