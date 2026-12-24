import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/components/ui/icons';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';
import { colors } from '@/theme';

/** Tab dưới của app nhân viên (sitemap mục 3). Mới có tab Việc, tab khác mờ đi tới khi code xong. */
const TABS: { label: string; icon: IconName; ready?: boolean }[] = [
  { label: 'Hôm nay', icon: 'home' },
  { label: 'Lịch', icon: 'calendar' },
  { label: 'Việc', icon: 'checklist', ready: true },
  { label: 'Thu nhập', icon: 'wallet' },
  { label: 'Tôi', icon: 'user' },
];

type Props = { title: string; onBack?: () => void; footer?: ReactNode; children: ReactNode };

/** Khung một màn trên app nhân viên. Mở bằng máy tính thì giữ bề ngang như điện thoại. */
export function AppScreen({ title, onBack, footer, children }: Props) {
  const insets = useSafeAreaInsets();
  const { signOut } = useSession();
  return (
    <View className="flex-1 items-center bg-login">
      <View className="w-full max-w-[480px] flex-1">
        <View className="bg-surface" style={{ paddingTop: insets.top }}>
          <View className="h-[64px] flex-row items-center gap-[8px] border-b border-line px-[16px]">
            {onBack ? <HeaderButton icon="chevron-left" label="Quay lại" onPress={onBack} /> : null}
            <Txt role="heading" aria-level={1} className="flex-1 text-[24px] leading-[33px] font-bold">
              {title}
            </Txt>
            {/* Tạm để đây, tab Tôi (M-60) xong thì chuyển vào đó. */}
            {onBack ? null : <HeaderButton icon="logout" label="Đăng xuất" onPress={signOut} />}
          </View>
        </View>
        <View className="min-h-0 flex-1">{children}</View>
        {footer ? <View className="border-t border-line bg-surface p-[16px]">{footer}</View> : null}
        <View className="flex-row border-t border-line bg-surface" style={{ paddingBottom: insets.bottom }}>
          {TABS.map(({ label, icon, ready }) => (
            <View
              key={label}
              aria-disabled={!ready}
              aria-current={ready ? 'page' : undefined}
              className={`h-[64px] flex-1 items-center justify-center gap-[4px] ${ready ? '' : 'opacity-40'}`}>
              <Icon name={icon} size={22} color={ready ? colors.ink : colors.muted} />
              <Txt className={`text-[13px] leading-[18px] ${ready ? 'font-semibold' : 'text-muted'}`}>{label}</Txt>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

function HeaderButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={{ outlineColor: colors.main }}
      className="h-[44px] w-[44px] items-center justify-center rounded-[12px] hover:bg-main-soft">
      <Icon name={icon} size={24} />
    </Pressable>
  );
}
