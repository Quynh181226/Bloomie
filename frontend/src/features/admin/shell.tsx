import { usePathname } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Logo } from '@/components/brand/logo';
import { Icon } from '@/components/ui/icon';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';
import { ROLE_NAMES, type User } from '@/features/auth/types';
import { initials } from '@/lib/format';
import { UNREAD } from '@/mocks/dashboard';
import { colors } from '@/theme';

import { canOpen, MENU, menuOf } from './menu';
import { NoAccess } from './no-access';
import { SideMenu } from './side-menu';

const shortRoles = (user: User) => user.roles.map((r) => ROLE_NAMES[r]).join(', ');

/** Khung quản trị: menu nối liền nội dung, thanh trên, vùng trang. Dưới 768 px chuyển thành menu trượt. */
export function AdminShell({ user, children }: { user: User; children: ReactNode }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const slug = usePathname().split('/')[2];
  const [slimChoice, setSlimChoice] = useState<boolean | null>(null);
  const [drawer, setDrawer] = useState(false);

  const phone = width < 768;
  const slim = slimChoice ?? width < 1100;
  const items = menuOf(user);
  const current = MENU.find((m) => m.slug === slug);

  if (current && !canOpen(user, current)) return <NoAccess user={user} item={current} />;

  if (phone) {
    return (
      <View className="flex-1 bg-bg" style={{ paddingTop: insets.top, backgroundColor: '#FFFFFF' }}>
        <View className="h-[64px] flex-row items-center justify-between border-b border-line bg-surface px-[10px]">
          <IconButton name="menu" label="Mở menu" onPress={() => setDrawer(true)} />
          <Logo width={112} />
          <Bell />
        </View>
        <View className="flex-1 bg-bg">{children}</View>
        {drawer ? (
          <View className="absolute inset-0 flex-row" style={{ zIndex: 10 }}>
            <View
              className="w-[290px] rounded-r-[26px] bg-surface"
              style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
              <SideMenu items={items} active={slug} mode="drawer" onNavigate={() => setDrawer(false)} />
              <View className="flex-row items-center gap-[10px] border-t border-line px-[18px] py-[12px]">
                <Person user={user} />
              </View>
              <SignOut className="px-[18px] pb-[16px]" />
            </View>
            <Pressable
              role="button"
              aria-label="Đóng menu"
              onPress={() => setDrawer(false)}
              className="flex-1"
              style={{ marginLeft: -26, zIndex: -1, backgroundColor: '#373F4480' }}
            />
          </View>
        ) : null}
      </View>
    );
  }

  return (
    <View className="flex-1 flex-row bg-frame">
      <View style={{ width: slim ? 84 : 220, zIndex: 6 }}>
        <SideMenu items={items} active={slug} mode={slim ? 'slim' : 'full'} />
      </View>
      <View className="min-w-0 flex-1">
        <View className="h-[64px] flex-row items-center pl-[20px] pr-[24px]" style={{ zIndex: 5 }}>
          <IconButton name="menu" label={slim ? 'Mở rộng menu' : 'Thu gọn menu'} onPress={() => setSlimChoice(!slim)} />
          <View className="flex-1" />
          <Bell />
          <Account user={user} />
        </View>
        <View className="flex-1 overflow-hidden rounded-tl-[32px] bg-bg">{children}</View>
      </View>
    </View>
  );
}

function IconButton({ name, label, onPress }: { name: 'menu'; label: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      className="h-[44px] w-[44px] items-center justify-center rounded-[12px] hover:bg-main-soft">
      <Icon name={name} size={24} />
    </Pressable>
  );
}

/** Mới hiện số. Danh sách thông báo làm cùng US-SYS-04. */
function Bell() {
  return (
    <View
      role="img"
      aria-label={`${UNREAD} thông báo chưa đọc`}
      className="h-[44px] w-[44px] items-center justify-center">
      <Icon name="bell" size={25} />
      <View className="absolute right-[2px] top-[3px] h-[17px] min-w-[18px] items-center justify-center rounded-full bg-main px-[5px]">
        <Txt className="text-[11px] leading-[14px] font-bold text-white">{UNREAD}</Txt>
      </View>
    </View>
  );
}

function Person({ user }: { user: User }) {
  return (
    <>
      <View className="h-[40px] w-[40px] items-center justify-center rounded-full bg-[#E4E6EE]">
        <Txt className="text-[16px] leading-[22px] font-semibold">{initials(user.name)}</Txt>
      </View>
      <View>
        <Txt className="text-[14px] leading-[18px] font-semibold">{user.name}</Txt>
        <Txt className="text-[13px] leading-[17px] text-muted">{shortRoles(user)}</Txt>
      </View>
    </>
  );
}

function Account({ user }: { user: User }) {
  const [open, setOpen] = useState(false);
  return (
    <View className="ml-[14px]">
      {open ? (
        // Bấm ra ngoài thì đóng.
        <Pressable
          aria-hidden
          tabIndex={-1}
          onPress={() => setOpen(false)}
          style={{ position: 'absolute', top: -100, right: -100, width: 6000, height: 6000 }}
        />
      ) : null}
      <Pressable
        role="button"
        aria-label={`Tài khoản ${user.name}`}
        aria-expanded={open}
        onPress={() => setOpen(!open)}
        className="flex-row items-center gap-[10px] rounded-[12px] px-[6px] py-[4px] hover:bg-main-soft">
        <Person user={user} />
        <Icon name="chevron-down" size={16} color={colors.muted} />
      </Pressable>
      {open ? (
        <View
          className="absolute right-0 top-[52px] w-[200px] rounded-[12px] border border-card-line bg-surface p-[6px]"
          style={{ boxShadow: '0 12px 28px #373F4429' }}>
          <SignOut className="rounded-[8px] px-[12px] hover:bg-main-soft" />
        </View>
      ) : null}
    </View>
  );
}

function SignOut({ className }: { className: string }) {
  const { signOut } = useSession();
  return (
    <Pressable role="button" onPress={signOut} className={`h-[44px] flex-row items-center gap-[10px] ${className}`}>
      <Icon name="logout" size={20} color={colors['main-ink']} />
      <Txt className="text-[16px] leading-[22px] font-medium text-main-ink">Đăng xuất</Txt>
    </Pressable>
  );
}
