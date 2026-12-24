import { Redirect, Slot, useGlobalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, View } from 'react-native';

import { RaisedButton } from '@/components/ui/raised-button';
import { useTerminal } from '@/features/kiosk/terminal';

import { Toast } from '@/components/ui/toast';
import { homeOf, isLead } from '@/features/admin/menu';
import { AuthScene } from '@/features/auth/scene';
import { useSession } from '@/features/auth/session';

/** Mái hiên và cánh hoa đứng yên, chỉ phần ô nhập đổi khi chuyển màn. */
export default function AuthLayout() {
  const router = useRouter();
  const { user, entering } = useSession();
  const terminal = useTerminal();
  const { from } = useGlobalSearchParams<{ from?: string }>();
  // Địa chỉ đổi trước khi màn này đóng, nên chỉ đọc `from` lúc chưa đăng nhập.
  const [opened, setOpened] = useState(from);
  if (!user && opened !== from) setOpened(from);
  const toKiosk = opened === 'pos';
  // Vừa đăng nhập để đăng ký máy thì quay lại làm tiếp.
  if (user && !terminal && toKiosk && isLead(user)) return <Redirect href="/pos" />;
  if (user && terminal && user.roles.every((role) => role === 'staff') && user.places.some((place) => place.kind === 'store')) {
    return <Redirect href="/pos" />;
  }
  if (user) return <Redirect href={opened === 'app' || Platform.OS !== 'web' ? '/app/tasks' : homeOf(user)} />;
  return (
    <>
      <AuthScene>
        <Slot />
      </AuthScene>
      {terminal && !entering && (
        <View className="absolute left-4 top-4">
          <RaisedButton kind="secondary" label="← Về máy quầy" onPress={() => router.replace('/pos')} />
        </View>
      )}
      {entering ? <Toast title="Đăng nhập thành công" note="Đang mở trang của bạn" /> : null}
    </>
  );
}
