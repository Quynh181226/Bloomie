import { type Href, Redirect, usePathname, useRouter } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Pressable, View } from 'react-native';

import { FlatButton } from '@/components/ui/flat-button';
import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/components/ui/icons';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { colors } from '@/theme';

import { loginHref } from '../account';
import { showPhone } from '../rules';
import { signOut, useCustomer, useReady } from '../store';
import type { Customer } from '../types';
import { ShopPage } from './page';
import { Crumbs, Go, Pill, Title, Wrap } from './parts';
import { Sheet } from './sheet';

const MENU: { href: Href; label: string; icon: IconName }[] = [
  { href: '/account', label: 'Đơn hàng', icon: 'box' },
  { href: '/account/favorites', label: 'Yêu thích', icon: 'heart' },
  { href: '/account/returns', label: 'Đổi trả', icon: 'swap' },
  { href: '/account/appointments', label: 'Lịch hẹn', icon: 'calendar' },
  { href: '/account/addresses', label: 'Sổ địa chỉ', icon: 'pin' },
  { href: '/account/profile', label: 'Hồ sơ', icon: 'user' },
];

type Props = {
  title: string;
  /** Nút cạnh tiêu đề, ví dụ Thêm địa chỉ. */
  action?: ReactNode;
  /** Mục đang mở khi trang không nằm trong menu, ví dụ hóa đơn thuộc Đơn hàng. */
  here?: string;
  children: (customer: Customer) => ReactNode;
};

/** Khung các trang tài khoản. Chưa đăng nhập thì sang trang đăng nhập rồi quay lại đúng trang này. */
export function AccountPage({ title, action, here, children }: Props) {
  const ready = useReady();
  const customer = useCustomer();
  const path = usePathname();
  const [leaving, setLeaving] = useState(false);
  const active = here ?? path;
  if (!ready) return <ShopPage title={title}><View className="h-[560px]" aria-busy /></ShopPage>;
  if (!customer) return <Redirect href={loginHref(path) as Href} />;
  return (
    <ShopPage title={title}>
      <Wrap className="gap-[16px] pt-[16px] md:gap-[12px] md:pt-[20px]">
        <Crumbs items={[['Tài khoản', '/account']]} current={title} back={path === '/account' ? ['Trang chủ', '/'] : undefined} />
        <View role="navigation" aria-label="Tài khoản" className="flex-row flex-wrap gap-[8px] lg:hidden">
          {MENU.map(({ href, label }) => <Pill key={label} label={label} href={href} active={href === active} />)}
        </View>
        <View className="lg:flex-row lg:items-start lg:gap-[40px]">
          <View role="navigation" aria-label="Tài khoản" className="hidden w-[240px] shrink-0 lg:flex">
            <View className="px-[12px] pb-[12px]">
              <Txt className="text-[18px] leading-[26px] font-bold">{customer.name}</Txt>
              <Txt className="text-[14px] leading-[20px] text-muted">{customer.phone ? showPhone(customer.phone) : customer.email}</Txt>
            </View>
            {MENU.map(({ href, label, icon }) => (
              <Go
                key={label}
                href={href}
                aria-current={href === active ? 'page' : undefined}
                className={`h-[48px] flex-row items-center gap-[12px] rounded-[12px] px-[12px] ${href === active ? 'bg-main-soft' : 'hover:bg-main-soft'}`}>
                <Icon name={icon} size={20} strokeWidth={1.8} />
                <Txt className={`text-[16px] leading-[24px] ${href === active ? 'font-bold' : ''}`}>{label}</Txt>
              </Go>
            ))}
            <Pressable role="button" onPress={() => setLeaving(true)} style={{ outlineColor: colors.main }} className="h-[48px] flex-row items-center gap-[12px] rounded-[12px] px-[12px] hover:bg-main-soft">
              <Icon name="logout" size={20} strokeWidth={1.8} />
              <Txt className="text-[16px] leading-[24px]">Đăng xuất</Txt>
            </Pressable>
          </View>
          <View className="gap-[16px] lg:min-w-0 lg:flex-1">
            <View className="min-h-[48px] flex-row items-center justify-between gap-[12px]">
              <Title level={1}>{title}</Title>
              {action}
            </View>
            {children(customer)}
            <View className="lg:hidden"><RaisedButton kind="secondary" label="Đăng xuất" onPress={() => setLeaving(true)} /></View>
          </View>
        </View>
      </Wrap>
      {leaving ? <SignOutSheet onClose={() => setLeaving(false)} /> : null}
    </ShopPage>
  );
}

/** S-31 Đăng xuất. */
function SignOutSheet({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const leave = () => {
    onClose();
    // Sang trang chủ trước, nếu không trang tài khoản tự chuyển về đăng nhập.
    router.replace('/');
    setTimeout(signOut);
  };
  return (
    <Sheet
      title="Đăng xuất?"
      width={440}
      onClose={onClose}
      actions={
        <>
          <FlatButton kind="primary" label="Đăng xuất" onPress={leave} />
          <FlatButton label="Ở lại" onPress={onClose} />
        </>
      }>
      <Txt className="text-[16px] leading-[24px]">Giỏ hàng trên máy này vẫn được giữ.</Txt>
    </Sheet>
  );
}

/** Khối giữa trang khi danh sách trống. */
export function Empty({ title, note, button, href }: { title: string; note?: string; button: string; href: Href }) {
  const router = useRouter();
  return (
    <View className="items-center gap-[16px] rounded-[16px] border border-card-line bg-surface px-[16px] py-[48px]">
      <Title level={2}>{title}</Title>
      {note ? <Txt className="text-center text-[16px] leading-[24px] text-muted">{note}</Txt> : null}
      <RaisedButton label={button} onPress={() => router.push(href)} />
    </View>
  );
}
