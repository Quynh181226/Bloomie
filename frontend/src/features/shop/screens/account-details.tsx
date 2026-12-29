import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';

import { CheckBox } from '@/components/ui/check-box';
import { ErrorLine } from '@/components/ui/error-line';
import { FlatButton } from '@/components/ui/flat-button';
import { Icon } from '@/components/ui/icon';
import { InputField } from '@/components/ui/input-field';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { useRun } from '@/lib/use-run';
import { colors } from '@/theme';

import { addressSchema, blocksDelete, fullAddress, profileSchema, removeAddress, saveAddress } from '../account';
import { PROVINCES } from '../provinces';
import { cleanPhone, showPhone } from '../rules';
import { customerService, PRODUCTS, useMine } from '../store';
import type { Address, Customer } from '../types';
import { AccountPage } from '../ui/account-page';
import { Field, Select } from '../ui/form';
import { Card, Notice, TextButton } from '../ui/parts';
import { Sheet } from '../ui/sheet';

const BLANK = { name: '', phone: '', province: 'Hà Nội', ward: '', street: '', isDefault: false };

/** S-33 Sổ địa chỉ. */
export function AddressesScreen() {
  const [editing, setEditing] = useState<Partial<Address> | null>(null);
  const [removing, setRemoving] = useState<Address | null>(null);
  const [saved, setSaved] = useState('');
  const { busy, failure, run } = useRun();
  return (
    <AccountPage
      title="Sổ địa chỉ"
      action={<RaisedButton kind="secondary" label="Thêm địa chỉ" onPress={() => { setSaved(''); setEditing({}); }} />}>
      {(customer) => {
        const { email, addresses } = customer;
        const save = async (next: Address[], text: string) => {
          setSaved('');
          await run(() => customerService.save(email, { addresses: next }), () => {
            setSaved(text);
            setEditing(null);
            setRemoving(null);
          });
        };
        return (
          <>
            {saved ? <Notice tone="good">{saved}</Notice> : null}
            {failure && !editing && !removing ? <ErrorLine>{failure}</ErrorLine> : null}
            {addresses.length === 0 ? <Txt className="py-[24px] text-[16px] leading-[24px] text-muted">Chưa có địa chỉ nào. Thêm một địa chỉ để lần sau khỏi gõ lại.</Txt> : null}
            {addresses.map((address) => (
              <Card key={address.id} className="gap-[8px]">
                <View className="min-h-[28px] flex-row flex-wrap items-center gap-[12px]">
                  <Txt className="text-[16px] leading-[24px] font-bold">{address.name}</Txt>
                  {address.isDefault ? (
                    <View className="h-[28px] flex-row items-center gap-[6px] rounded-full border-main bg-surface px-[12px]" style={{ borderWidth: 1.5 }}>
                      <Icon name="pin" size={14} color={colors.main} />
                      <Txt className="text-[13px] leading-[19px] font-semibold text-main">Mặc định</Txt>
                    </View>
                  ) : null}
                </View>
                <Txt className="text-[16px] leading-[24px]">{showPhone(address.phone)}</Txt>
                <Txt className="text-[16px] leading-[24px]">{fullAddress(address)}</Txt>
                <View className="-ml-[4px] flex-row flex-wrap gap-x-[12px]">
                  <TextButton label="Sửa" accessibleLabel={`Sửa địa chỉ ${address.name}`} onPress={() => { setSaved(''); setEditing(address); }} />
                  {address.isDefault ? null : (
                    <>
                      <TextButton label="Đặt mặc định" accessibleLabel={`Đặt ${address.name} làm mặc định`} onPress={() => save(saveAddress(addresses, { ...address, isDefault: true }), 'Đã đổi địa chỉ mặc định.')} />
                      <TextButton label="Xóa" accessibleLabel={`Xóa địa chỉ ${address.name}`} onPress={() => setRemoving(address)} />
                    </>
                  )}
                </View>
              </Card>
            ))}
            {editing ? (
              <AddressSheet
                start={editing.id ? (editing as Address) : { ...BLANK, name: addresses.length ? '' : customer.name, phone: addresses.length ? '' : customer.phone }}
                onlyOne={addresses.length === 0 || !!editing.isDefault}
                failure={failure}
                onClose={() => setEditing(null)}
                onSave={(values) =>
                  save(saveAddress(addresses, { ...values, phone: cleanPhone(values.phone), id: editing.id ?? `a${Date.now()}` }), editing.id ? 'Đã sửa địa chỉ.' : 'Đã lưu địa chỉ mới.')
                }
              />
            ) : null}
            {removing ? (
              <Sheet
                title="Xóa địa chỉ này?"
                width={440}
                onClose={() => setRemoving(null)}
                actions={
                  <>
                    <FlatButton kind="dangerFill" label={busy ? 'Đang xóa…' : 'Xóa địa chỉ'} disabled={busy} onPress={() => save(removeAddress(addresses, removing.id), 'Đã xóa địa chỉ.')} />
                    <FlatButton label="Giữ lại" disabled={busy} onPress={() => setRemoving(null)} />
                  </>
                }>
                <Txt className="text-[16px] leading-[24px]">{removing.name}, {fullAddress(removing)}.</Txt>
                {failure ? <ErrorLine>{failure}</ErrorLine> : null}
              </Sheet>
            ) : null}
          </>
        );
      }}
    </AccountPage>
  );
}

type AddressForm = Omit<Address, 'id'>;
type SheetProps = { start: AddressForm; /** Địa chỉ duy nhất hoặc đang là mặc định thì không bỏ mặc định được. */ onlyOne: boolean; failure: string; onClose: () => void; onSave: (values: AddressForm) => Promise<void> };

function AddressSheet({ start, onlyOne, failure, onClose, onSave }: SheetProps) {
  const { name, province, ward, street, isDefault } = start;
  const { control, handleSubmit, formState } = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    defaultValues: { name, phone: showPhone(start.phone), province, ward, street, isDefault },
  });
  const busy = formState.isSubmitting;
  return (
    <Sheet
      title="Địa chỉ giao hàng"
      width={640}
      onClose={onClose}
      actions={
        <>
          <FlatButton kind="primary" label={busy ? 'Đang lưu…' : 'Lưu địa chỉ'} disabled={busy} onPress={() => handleSubmit(onSave)()} />
          <FlatButton label="Hủy" disabled={busy} onPress={onClose} />
        </>
      }>
      <View className="gap-[16px] md:flex-row">
        <Field control={control} name="name" label="Họ tên" placeholder="Người nhận hàng" autoComplete="name" />
        <Field control={control} name="phone" label="Số điện thoại" placeholder="09xx xxx xxx" inputMode="tel" autoComplete="tel" />
      </View>
      <View className="gap-[16px] md:flex-row">
        <Select control={control} name="province" label="Tỉnh, thành phố" options={PROVINCES} />
        <Field control={control} name="ward" label="Phường, xã" placeholder="Thanh Xuân" />
      </View>
      <Field control={control} name="street" label="Số nhà, đường" placeholder="Số nhà, tên đường" autoComplete="street-address" />
      {onlyOne ? null : <Controller control={control} name="isDefault" render={({ field }) => <CheckBox label="Đặt làm địa chỉ mặc định" value={field.value} onChange={field.onChange} />} />}
      {failure ? <ErrorLine>{failure}</ErrorLine> : null}
    </Sheet>
  );
}

const valuesOf = (group: string) => [...new Set(PRODUCTS.filter((p) => p.group === group).flatMap((p) => p.options?.values ?? []))].sort();
const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const skins = () => [...new Set(PRODUCTS.flatMap((p) => p.skin ?? []))].sort((a, b) => a.localeCompare(b, 'vi'));

/** S-37 Hồ sơ. */
export function ProfileScreen() {
  return <AccountPage title="Hồ sơ">{(customer) => <Profile key={customer.email} customer={customer} />}</AccountPage>;
}

function Profile({ customer }: { customer: Customer }) {
  const [saved, setSaved] = useState(false);
  const { failure, run } = useRun();
  const [deleting, setDeleting] = useState(false);
  const { name, size, shoe, skin, news } = customer;
  const { control, handleSubmit, formState } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name, phone: showPhone(customer.phone), size, shoe, skin, news },
  });
  const submit = handleSubmit((values) => {
    setSaved(false);
    return run(() => customerService.save(customer.email, { ...values, phone: cleanPhone(values.phone) }), () => setSaved(true));
  });
  return (
    <>
      {saved ? <Notice tone="good">Đã lưu hồ sơ.</Notice> : null}
      {failure ? <ErrorLine>{failure}</ErrorLine> : null}
      <Card className="gap-[16px]">
        <View className="gap-[16px] md:flex-row">
          <Field control={control} name="name" label="Họ tên" placeholder="Nhập họ tên" autoComplete="name" />
          <Field control={control} name="phone" label="Số điện thoại" placeholder="09xx xxx xxx" inputMode="tel" autoComplete="tel" />
        </View>
        <InputField label="Email đăng nhập" value={customer.email} readOnly />
        <View className="gap-[16px] md:flex-row">
          <Select control={control} name="size" label="Size áo hay mặc" options={SIZES} />
          <Select control={control} name="shoe" label="Size giày" options={valuesOf('shoes')} />
          <Select control={control} name="skin" label="Loại da" options={skins()} />
        </View>
        <Txt className="text-[14px] leading-[20px] text-muted">Size và loại da giúp cửa hàng gợi ý đúng món.</Txt>
        <Controller control={control} name="news" render={({ field }) => <CheckBox label="Nhận tin khuyến mãi qua email" value={field.value} onChange={field.onChange} />} />
        <View className="md:flex-row md:justify-end">
          <RaisedButton label={formState.isSubmitting ? 'Đang lưu…' : 'Lưu hồ sơ'} busy={formState.isSubmitting} onPress={() => submit()} />
        </View>
      </Card>
      <View className="-ml-[4px] self-start"><TextButton label="Xóa tài khoản" onPress={() => setDeleting(true)} /></View>
      {deleting ? <DeleteSheet email={customer.email} onClose={() => setDeleting(false)} /> : null}
    </>
  );
}

function DeleteSheet({ email, onClose }: { email: string; onClose: () => void }) {
  const router = useRouter();
  const { orders, returns } = useMine();
  const { busy, failure, run } = useRun();
  const blocked = blocksDelete(orders, returns);
  return (
    <Sheet
      title="Xóa tài khoản?"
      onClose={onClose}
      actions={
        <>
          <FlatButton
            kind="dangerFill"
            label={busy ? 'Đang xóa…' : 'Xóa tài khoản'}
            disabled={busy || !!blocked}
            onPress={() => run(() => customerService.remove(email), () => router.replace('/'))}
          />
          <FlatButton label="Đóng" disabled={busy} onPress={onClose} />
        </>
      }>
      <Txt className="text-[16px] leading-[24px]">
        Hồ sơ, địa chỉ và danh sách yêu thích sẽ bị xóa. Hóa đơn đã mua vẫn được cửa hàng lưu theo quy định kế toán.
      </Txt>
      {blocked ? <Notice tone="warn">{blocked}</Notice> : null}
      {failure ? <ErrorLine>{failure}</ErrorLine> : null}
    </Sheet>
  );
}
