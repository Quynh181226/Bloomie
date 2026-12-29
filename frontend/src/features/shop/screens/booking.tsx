import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { View } from 'react-native';

import { ErrorLine } from '@/components/ui/error-line';
import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/components/ui/icons';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { colors } from '@/theme';

import { bookingSchema, dayNames, SERVICES, serviceOf } from '../booking';
import { HOTLINE, placeOf, STORES } from '../info';
import { showPhone } from '../rules';
import { bookingService, useCustomer, useReady } from '../store';
import type { Booking, BookingKind, Customer } from '../types';
import { Field } from '../ui/form';
import { ShopPage } from '../ui/page';
import { Card, Crumbs, Title, Wrap } from '../ui/parts';
import { RadioCard } from '../ui/radio-card';
import { SlotPicker, useSlots } from '../ui/slot-picker';
import { Row } from '../ui/summary';

/** S-41 Đặt lịch hẹn. Không cần tài khoản. Địa chỉ có ?service=styling thì chọn sẵn Phối đồ. */
export function BookingScreen() {
  const ready = useReady();
  const customer = useCustomer();
  const { service } = useLocalSearchParams<{ service?: string }>();
  // HTML tĩnh không biết hôm nay là ngày nào nên chờ trình duyệt.
  if (!ready) {
    return (
      <ShopPage title="Đặt lịch hẹn">
        <Head />
        <View className="h-[900px]" aria-busy />
      </ShopPage>
    );
  }
  return <BookingForm key={`${service}${customer?.email}`} start={serviceOf(service).kind} customer={customer} />;
}

const Head = () => (
  <Wrap className="gap-[16px] pt-[16px] md:pt-[20px]">
    <Crumbs items={[['Dịch vụ', '/services']]} current="Đặt lịch hẹn" />
    <Title level={1}>Đặt lịch hẹn</Title>
  </Wrap>
);

function BookingForm({ start, customer }: { start: BookingKind; customer: Customer | null }) {
  const [kind, setKind] = useState(start);
  const [store, setStore] = useState(STORES[0].id);
  const slots = useSlots(store);
  const { when } = slots;
  const [problem, setProblem] = useState('');
  const [done, setDone] = useState<Booking | null>(null);
  const { control, handleSubmit, formState } = useForm({
    resolver: zodResolver(bookingSchema),
    defaultValues: { name: customer?.name ?? '', phone: showPhone(customer?.phone ?? ''), note: '' },
  });
  if (done) return <Booked booking={done} signedIn={!!customer} />;

  const book = handleSubmit(async (values) => {
    if (!when) return;
    setProblem('');
    const result = await bookingService.book({ ...values, ...when, kind, store, ...(customer ? { owner: customer.email } : {}) });
    if ('error' in result) setProblem(result.error);
    else setDone(result.booking);
  });
  const day = when && dayNames(when.date);
  return (
    <ShopPage key="form" title="Đặt lịch hẹn">
      <Head />
      <Wrap className="mt-[16px] gap-[16px] lg:mt-[24px] lg:flex-row lg:items-start lg:gap-[32px]">
        <View className="gap-[16px] lg:min-w-0 lg:flex-1">
          <Card className="gap-[16px]">
            <Title level={3}>1. Dịch vụ</Title>
            <View role="radiogroup" aria-label="Dịch vụ" className="gap-[8px]">
              {SERVICES.map((s) => (
                <Choice key={s.kind} on={s.kind === kind} onPress={() => setKind(s.kind)} icon={s.icon} title={s.name} note={`${s.minutes} phút`} end="Miễn phí" />
              ))}
            </View>
          </Card>
          <Card className="gap-[16px]">
            <Title level={3}>2. Cửa hàng</Title>
            <View role="radiogroup" aria-label="Cửa hàng" className="gap-[8px]">
              {STORES.map((s) => (
                <Choice key={s.id} on={s.id === store} onPress={() => setStore(s.id)} icon="store" title={s.name} note={placeOf(s)} />
              ))}
            </View>
          </Card>
          <Card className="gap-[16px]">
            <Title level={3}>3. Ngày và giờ</Title>
            <SlotPicker {...slots} />
          </Card>
          <Card className="gap-[16px]">
            <Title level={3}>4. Thông tin</Title>
            <View className="gap-[16px] md:flex-row">
              <Field control={control} name="name" label="Họ tên" placeholder="Nhập họ tên" autoComplete="name" />
              <Field control={control} name="phone" label="Số điện thoại" placeholder="09xx xxx xxx" inputMode="tel" autoComplete="tel" />
            </View>
            <View className="md:flex-row">
              <Field control={control} name="note" label="Muốn hỏi điều gì (không bắt buộc)" placeholder="Ví dụ da hay đỏ khi đổi kem dưỡng" maxLength={300} />
            </View>
          </Card>
        </View>
        <Card className="gap-[16px] lg:w-[400px]">
          <Title level={3}>Tóm tắt</Title>
          <Row label="Dịch vụ" value={serviceOf(kind).name} />
          <Row label="Thời gian" value={when && day ? `${when.time}, ${day.short} ${day.day}` : 'Chưa chọn'} />
          <Row label="Tại" value={STORES.find((s) => s.id === store)!.name} />
          <Row label="Phí" value="Miễn phí" />
          {problem ? <ErrorLine>{problem}</ErrorLine> : null}
          <RaisedButton label={formState.isSubmitting ? 'Đang đặt…' : 'Đặt lịch'} disabled={!when} busy={formState.isSubmitting} onPress={() => book()} />
          <Txt className="text-[14px] leading-[20px] text-muted">Hủy miễn phí trước giờ hẹn 2 tiếng.</Txt>
        </Card>
      </Wrap>
    </ShopPage>
  );
}

function Choice({ on, onPress, icon, title, note, end }: { on: boolean; onPress: () => void; icon: IconName; title: string; note: string; end?: string }) {
  return (
    <RadioCard on={on} onPress={onPress}>
      <Icon name={icon} size={22} strokeWidth={1.8} />
      <View className="min-w-0 flex-1">
        <Txt className="text-[16px] leading-[24px] font-semibold">{title}</Txt>
        <Txt className="text-[14px] leading-[20px] text-muted">{note}</Txt>
      </View>
      {end ? <Txt className="text-[16px] leading-[24px] font-semibold">{end}</Txt> : null}
    </RadioCard>
  );
}

/** Khách vãng lai không có trang Lịch hẹn nên chỉ họ cách gọi để đổi hoặc hủy. */
function Booked({ booking: { kind, store, date, time }, signedIn }: { booking: Booking; signedIn: boolean }) {
  const router = useRouter();
  const shop = STORES.find((s) => s.id === store)!;
  return (
    <ShopPage key="done" title="Đã đặt lịch">
      <Wrap className="items-center pt-[24px] md:pt-[48px]">
        <Card className="w-full max-w-[600px] gap-[16px]">
          <View className="flex-row items-center gap-[16px]">
            <View className="h-[56px] w-[56px] shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: '#EAF1ED' }}>
              <Icon name="check" size={28} color={colors.success} strokeWidth={2.4} />
            </View>
            <View className="min-w-0 flex-1">
              <Title level={1}>Đã đặt lịch</Title>
              <Txt className="text-[16px] leading-[24px]">{serviceOf(kind).name}, {time} {dayNames(date).long}</Txt>
            </View>
          </View>
          <Txt className="text-[16px] leading-[24px]">
            {shop.name}, {shop.street}, Hà Nội. Tới sớm 5 phút, đọc số điện thoại tại quầy.
            {signedIn ? '' : ` Cần đổi hoặc hủy thì gọi ${HOTLINE}.`}
          </Txt>
          <View className="gap-[12px] md:flex-row md:justify-end">
            <RaisedButton kind="secondary" label="Về trang chủ" onPress={() => router.push('/')} />
            {signedIn ? <RaisedButton label="Xem lịch hẹn" onPress={() => router.push('/account/appointments')} /> : null}
          </View>
        </Card>
      </Wrap>
    </ShopPage>
  );
}
