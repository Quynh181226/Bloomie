import { TextArea } from '@/components/ui/text-area';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { ErrorLine } from '@/components/ui/error-line';
import { RaisedButton } from '@/components/ui/raised-button';
import { useRun } from '@/lib/use-run';

import { messageSchema } from '../booking';
import { EMAIL, HOTLINE, OPEN_HOURS, STORES } from '../info';
import { showPhone } from '../rules';
import { shopService, useCustomer, useReady } from '../store';
import type { Customer } from '../types';
import { Field } from '../ui/form';
import { FactTable, HelpPage } from '../ui/help-page';
import { Card, Notice, Title } from '../ui/parts';

/** Bản đồ minh họa lấy từ Figma S-47, thay bằng bản đồ thật khi có địa chỉ thật. */
const MAP = `<svg viewBox="0 0 440 300" preserveAspectRatio="xMidYMid slice" fill="none"><path fill="#EEF1F6" d="M-300 0h1040v300H-300z"/>
<path d="M-300 100H740M-300 208.3H740M95 0v300M236.7 0v300M353.3 0v300M-60 0v300M500 0v300" stroke="white" stroke-width="16.7"/>
<path d="M-300 397 186.7 166.7 740-61" stroke="white" stroke-width="23.3"/><rect x="113.3" y="13.3" width="105" height="70" rx="5" fill="#EAF1ED"/>
<path d="M366.7 225h125v75H345l21.7-75z" fill="#E4E6EE"/>
<path d="M236.7 178.3s30-31.6 30-53.3a30 30 0 0 0-60 0c0 21.7 30 53.3 30 53.3z" fill="#8C1C2E"/><circle cx="236.7" cy="125" r="10.8" fill="white"/></svg>`;

/** S-47 Cửa hàng và liên hệ. */
export function StoresScreen() {
  const customer = useCustomer();
  return (
    <HelpPage title="Cửa hàng và liên hệ">
      <View className="gap-[16px] lg:flex-row lg:items-start lg:gap-[32px]">
        <View className="gap-[16px] lg:min-w-0 lg:flex-1">
          <View aria-hidden className="h-[240px] overflow-hidden rounded-[12px] md:h-[300px]"><SvgXml width="100%" height="100%" xml={MAP} /></View>
          <FactTable
            label="Thông tin liên hệ"
            rows={[
              ['Địa chỉ', [...STORES.map((s) => `${s.name}: ${s.street}`), 'Đều ở Hà Nội'].join('\n')],
              ['Giờ mở cửa', `${OPEN_HOURS}, thứ Hai đến Chủ nhật`],
              ['Điện thoại', HOTLINE],
              ['Zalo, Facebook', 'Bloomie'],
              ['Email', EMAIL],
            ]}
          />
        </View>
        <Card className="gap-[16px] lg:w-[400px]">
          <Title level={3}>Nhắn cho cửa hàng</Title>
          <MessageForm key={`${useReady()}${customer?.email}`} customer={customer} />
        </Card>
      </View>
    </HelpPage>
  );
}

function MessageForm({ customer }: { customer: Customer | null }) {
  const router = useRouter();
  const [sentTo, setSentTo] = useState('');
  const { failure, run } = useRun();
  const { control, handleSubmit, formState } = useForm({
    resolver: zodResolver(messageSchema),
    defaultValues: { name: customer?.name ?? '', phone: showPhone(customer?.phone ?? ''), text: '' },
  });
  if (sentTo) {
    return (
      <>
        <Notice tone="good">{`Đã gửi. Cửa hàng trả lời qua ${sentTo} trong giờ mở cửa.`}</Notice>
        <RaisedButton kind="secondary" label="Về trang chủ" onPress={() => router.push('/')} />
      </>
    );
  }
  const send = handleSubmit((values) => run(() => shopService.sendMessage(values), () => setSentTo(showPhone(values.phone))));
  return (
    <>
      {/* Mỗi ô một dòng, vì Field tự chia ngang khi đứng thẳng trong khung. */}
      <View className="md:flex-row"><Field control={control} name="name" label="Họ tên" placeholder="Nhập họ tên" autoComplete="name" /></View>
      <View className="md:flex-row"><Field control={control} name="phone" label="Số điện thoại" placeholder="09xx xxx xxx" inputMode="tel" autoComplete="tel" /></View>
      <Controller
        control={control}
        name="text"
        render={({ field, fieldState }) => (
          <TextArea ref={field.ref} label="Nội dung" placeholder="Ví dụ món nào khi nào có lại" value={field.value} onChangeText={field.onChange} error={fieldState.error?.message} />
        )}
      />
      {failure ? <ErrorLine>{failure}</ErrorLine> : null}
      <RaisedButton label={formState.isSubmitting ? 'Đang gửi…' : 'Gửi'} busy={formState.isSubmitting} onPress={() => send()} />
    </>
  );
}
