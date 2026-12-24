import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { Logo } from '@/components/brand/logo';
import { Icon } from '@/components/ui/icon';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import type { User } from '@/features/auth/types';

import { homeItem, hrefOf, type MenuItem } from './menu';

/** W-00 · Không có quyền: mở thẳng một địa chỉ mà vai trò của mình không được xem. */
export function NoAccess({ user, item }: { user: User; item: MenuItem }) {
  const router = useRouter();
  const home = homeItem(user);
  const ownerOnly = item.roles.length === 1;
  return (
    <ScrollView
      className="flex-1 bg-login"
      contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 20, gap: 48 }}>
      <Logo width={170} />
      <View className="w-full max-w-[440px] gap-[16px] rounded-[12px] border border-card-line bg-surface p-[32px]">
        <Icon name="lock" size={48} strokeWidth={1} />
        <Txt role="heading" aria-level={1} className="text-[24px] leading-[33px] font-bold">
          Bạn không có quyền xem trang này
        </Txt>
        <Txt className="text-[16px] leading-[22px] text-muted">
          {ownerOnly
            ? 'Trang này chỉ dành cho Chủ cửa hàng. Cần dùng, hãy nhờ Chủ cấp quyền.'
            : 'Vai trò của bạn chưa mở được trang này. Cần dùng, hãy nhờ Chủ cấp quyền.'}
        </Txt>
        <RaisedButton label={`Về ${home.label}`} height={53} onPress={() => router.replace(hrefOf(home.slug))} />
      </View>
    </ScrollView>
  );
}
