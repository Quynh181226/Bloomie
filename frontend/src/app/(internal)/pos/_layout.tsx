import { Redirect, Slot, usePathname, useRouter } from 'expo-router';
import { Platform, View } from 'react-native';

import { Logo } from '@/components/brand/logo';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { TerminalInfo } from '@/features/kiosk/terminal-info';

const TITLES: Record<string, string> = { '/pos/tasks': 'Việc của ca', '/pos/attendance': 'Chấm công' };

export default function KioskLayout() {
  const path = usePathname();
  const router = useRouter();
  if (Platform.OS !== 'web') return <Redirect href="/admin" />;
  // Màn bán hàng có thanh đầu riêng (W-10).
  if (path === '/pos/sell') return <Slot />;
  return (
    <View className="flex-1 bg-login">
      <View className="h-20 flex-row items-center justify-between border-b border-field-off bg-surface px-[32px]">
        {path === '/pos' ? (
          <Logo width={130} />
        ) : (
          <View className="flex-row items-center gap-[24px]">
            <RaisedButton kind="secondary" label="← Về máy quầy" onPress={() => router.replace('/pos')} />
            {TITLES[path] ? <Txt className="text-[24px] leading-[33px] font-bold">{TITLES[path]}</Txt> : null}
          </View>
        )}
        <TerminalInfo />
      </View>
      <Slot />
    </View>
  );
}

