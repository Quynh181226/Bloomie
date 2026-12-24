import { zodResolver } from '@hookform/resolvers/zod';
import { type Href, useRouter } from 'expo-router';
import { useState } from 'react';
import { type Control, Controller, useForm, useWatch } from 'react-hook-form';
import { Pressable, View } from 'react-native';
import { z } from 'zod';

import { SelectField } from '@/components/ui/choices';
import { ErrorLine } from '@/components/ui/error-line';
import { FlatButton } from '@/components/ui/flat-button';
import { Icon } from '@/components/ui/icon';
import { InputField } from '@/components/ui/input-field';
import { Popup } from '@/components/ui/popup';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { colors } from '@/theme';

import { productHref } from '../hrefs';
import { PROVINCES } from '../provinces';
import { type CheckedLine, deliveryDays, isPhone, removeLine, setQty, totalsOf } from '../rules';
import { changeCart, clearCart, shopService, useCart, usePromos, useReady } from '../store';
import type { CartLine, Order, Receiver } from '../types';
import { ShopPage } from '../ui/page';
import { Card, Crumbs, GoText, Line, Title, Wrap } from '../ui/parts';
import { ItemList, TotalRows } from '../ui/summary';

const schema = z.object({
  name: z.string().trim().min(1, 'Nhập họ tên người nhận.'),
  phone: z.string().refine(isPhone, 'Số điện thoại cần đủ 10 số.'),
  province: z.string(),
  ward: z.string().trim().min(1, 'Nhập phường, xã.'),
  street: z.string().trim().min(1, 'Nhập số nhà, tên đường.'),
  note: z.string().trim(),
});

const PAYMENTS = [
  { value: 'cod', icon: 'cash', title: 'Trả tiền khi nhận hàng (COD)', note: 'Kiểm hàng rồi trả tiền' },
  { value: 'transfer', icon: 'bank', title: 'Chuyển khoản ngay', note: 'Quét mã QR, nhận được tiền mới giữ hàng' },
] as const;

/** S-21 Đặt hàng. Không cần tài khoản. */
export function CheckoutScreen() {
  const router = useRouter();
  const ready = useReady();
  const lines = useCart();
  const promos = usePromos();
  const [payment, setPayment] = useState<Order['payment']>('cod');
  const [soldOut, setSoldOut] = useState<CheckedLine | null>(null);
  const [problem, setProblem] = useState('');
  const [placing, setPlacing] = useState(false);
  const form = useForm<Receiver>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', phone: '', province: 'Hà Nội', ward: '', street: '', note: '' },
  });
  const province = useWatch({ control: form.control, name: 'province' });
  const missing = Object.keys(form.formState.errors).length;
  const codes = promos.map((p) => p.code);
  const items = lines.map(({ slug, variant, qty, product }) => ({ slug, variant, qty, name: product.name, price: product.price }));
  const totals = totalsOf(items, promos, province);

  /** `change` là chỗ khách vừa sửa ở hộp báo hết hàng, vì giỏ chưa kịp cập nhật trên màn. */
  const place = (change?: (all: CartLine[]) => CartLine[]) =>
    form.handleSubmit(async (receiver) => {
      setProblem('');
      setPlacing(true);
      const all = items.map(({ slug, variant, qty }) => ({ slug, variant, qty }));
      const result = await shopService.placeOrder({ lines: change ? change(all) : all, codes, payment, receiver });
      setPlacing(false);
      if ('promoError' in result) return setProblem(result.promoError);
      if ('soldOut' in result) return setSoldOut(lines.find((l) => l.slug === result.soldOut.slug && l.variant === result.soldOut.variant)!);
      // Chuyển trang trước rồi mới dọn giỏ, nếu không màn này kịp hiện "giỏ trống".
      router.replace(`${payment === 'cod' ? '/checkout/success' : '/checkout/payment'}?code=${result.order.code}` as Href);
      setTimeout(clearCart);
    })();

  /** Sửa món vừa hết rồi đặt tiếp luôn. */
  const fixAndPlace = (change: (all: CartLine[]) => CartLine[]) => {
    changeCart(change);
    setSoldOut(null);
    if (change(items).length) place(change);
  };

  if (!ready || lines.length === 0) {
    return (
      <ShopPage title="Đặt hàng">
        <Wrap className="gap-[16px] pt-[20px]">
          <Crumbs items={[['Giỏ hàng', '/cart']]} current="Đặt hàng" />
          <Title level={1}>Đặt hàng</Title>
          {ready ? (
            <Card className="items-center gap-[16px] py-[48px]">
              <Txt className="text-[16px] leading-[24px]">Giỏ hàng đang trống nên chưa đặt được.</Txt>
              <RaisedButton label="Xem hàng mới" onPress={() => router.push('/new')} />
            </Card>
          ) : (
            <View className="h-[480px]" aria-busy />
          )}
        </Wrap>
      </ShopPage>
    );
  }

  const count = items.reduce((sum, item) => sum + item.qty, 0);
  return (
    <ShopPage title="Đặt hàng">
      <Wrap className="gap-[16px] pt-[16px] md:gap-[20px] md:pt-[20px]">
        <Crumbs items={[['Giỏ hàng', '/cart']]} current="Đặt hàng" />
        <Title level={1}>Đặt hàng</Title>
        {missing ? <ErrorLine>{`Còn ${missing} ô cần điền trước khi đặt.`}</ErrorLine> : null}
        <View className="gap-[16px] lg:flex-row lg:items-start lg:gap-[32px]">
          <View className="gap-[16px] lg:flex-1">
            <View className="flex-row flex-wrap items-center gap-x-[8px]">
              <Txt className="text-[16px] leading-[24px]">Đã có tài khoản?</Txt>
              <GoText href="/login">Đăng nhập</GoText>
              <Txt className="text-[14px] leading-[20px] text-muted">Không bắt buộc, chỉ cần số điện thoại.</Txt>
            </View>
            <Card className="gap-[16px]">
              <Title level={3}>1. Người nhận</Title>
              <View className="gap-[16px] md:flex-row">
                <Field control={form.control} name="name" label="Họ tên" placeholder="Nguyễn Thị A" autoComplete="name" />
                <Field control={form.control} name="phone" label="Số điện thoại" placeholder="09xx xxx xxx" inputMode="tel" autoComplete="tel" />
              </View>
              <View className="gap-[16px] md:flex-row">
                <View className="md:flex-1">
                  <Controller
                    control={form.control}
                    name="province"
                    render={({ field }) => (
                      <SelectField label="Tỉnh, thành phố" options={PROVINCES.map((name) => ({ value: name, label: name }))} value={field.value} onChange={field.onChange} />
                    )}
                  />
                </View>
                <Field control={form.control} name="ward" label="Phường, xã" placeholder="Thanh Xuân" autoComplete="address-line2" />
              </View>
              <Field control={form.control} name="street" label="Số nhà, đường" placeholder="Số nhà, tên đường" autoComplete="street-address" />
              <Field control={form.control} name="note" label="Ghi chú (không bắt buộc)" placeholder="Gọi trước khi giao" />
            </Card>
            <Card className="gap-[16px]">
              <Title level={3}>2. Thanh toán</Title>
              <View role="radiogroup" aria-label="Cách thanh toán" className="gap-[12px]">
                {PAYMENTS.map(({ value, icon, title, note }) => {
                  const on = value === payment;
                  return (
                    <Pressable
                      key={value}
                      role="radio"
                      aria-checked={on}
                      onPress={() => setPayment(value)}
                      style={{ outlineColor: colors.main, borderWidth: on ? 2 : 1, margin: on ? 0 : 1 }}
                      className={`min-h-[74px] flex-row items-center gap-[12px] rounded-[14px] px-[16px] py-[12px] ${on ? 'border-main bg-frame' : 'border-steel bg-surface hover:border-main'}`}>
                      <View className={`h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border ${on ? 'border-main bg-main' : 'border-steel bg-surface'}`}>
                        {on ? <View className="h-[8px] w-[8px] rounded-full bg-surface" /> : null}
                      </View>
                      <Icon name={icon} size={22} strokeWidth={1.8} />
                      <View className="shrink">
                        <Txt className="text-[16px] leading-[24px] font-semibold">{title}</Txt>
                        <Txt className="text-[14px] leading-[20px] text-muted">{note}</Txt>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </Card>
          </View>

          <Card className="gap-[16px] lg:w-[400px]">
            <View className="flex-row items-center justify-between">
              <Title level={3}>Đơn hàng ({count} món)</Title>
              <View><GoText href="/cart">Sửa</GoText></View>
            </View>
            <ItemList items={items} />
            <Line />
            <TotalRows totals={totals} codes={codes} delivery={{ province, days: `${deliveryDays(province).join(' – ')} ngày` }} />
            {problem ? <ErrorLine>{problem}</ErrorLine> : null}
            <RaisedButton label={placing ? 'Đang đặt…' : 'Đặt hàng'} busy={placing} onPress={() => place()} />
            <Txt className="text-[14px] leading-[20px] text-muted">Bấm Đặt hàng là bạn đồng ý với điều khoản mua hàng.</Txt>
            <GoText href="/terms">Xem điều khoản</GoText>
          </Card>
        </View>
      </Wrap>
      {soldOut ? <SoldOutDialog line={soldOut} last={lines.length === 1} onClose={() => setSoldOut(null)} onFix={fixAndPlace} /> : null}
    </ShopPage>
  );
}

type FieldProps = Omit<React.ComponentProps<typeof InputField>, 'value' | 'onChangeText' | 'error'> & { control: Control<Receiver>; name: keyof Receiver };

function Field({ control, name, ...input }: FieldProps) {
  return (
    <View className="md:flex-1">
      <Controller
        control={control}
        name={name}
        render={({ field, fieldState }) => (
          <InputField {...input} ref={field.ref} value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={fieldState.error?.message} />
        )}
      />
    </View>
  );
}

type SoldOutProps = { line: CheckedLine; last: boolean; onClose: () => void; onFix: (change: (all: CartLine[]) => CartLine[]) => void };

/** Hết hàng đúng lúc bấm đặt: chưa tạo đơn, khách chọn sửa hoặc bỏ món đó. */
function SoldOutDialog({ line, last, onClose, onFix }: SoldOutProps) {
  const router = useRouter();
  const { product, variant, left } = line;
  const what = variant || product.name;
  return (
    <Popup
      visible
      title={left ? `${product.name} chỉ còn ${left}` : `${product.name} vừa hết hàng`}
      width={560}
      onClose={onClose}
      actions={
        <>
          <FlatButton
            label={product.colors.length > 1 ? 'Chọn màu khác' : 'Xem lại món này'}
            onPress={() => {
              onClose();
              router.push(productHref(product.slug));
            }}
          />
          {left ? (
            <FlatButton kind="primary" label={`Lấy ${left}, đặt tiếp`} onPress={() => onFix((all) => setQty(all, line, left))} />
          ) : (
            <FlatButton kind="primary" label={last ? 'Bỏ món này' : 'Bỏ món này, đặt tiếp'} onPress={() => onFix((all) => removeLine(all, line))} />
          )}
        </>
      }>
      <Txt className="text-[16px] leading-[24px]">
        {what} vừa được khách khác mua. Đơn chưa được tạo và bạn chưa bị trừ tiền.
      </Txt>
    </Popup>
  );
}
