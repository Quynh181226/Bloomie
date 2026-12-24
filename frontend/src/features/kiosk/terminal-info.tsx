import { View } from 'react-native';

import { Txt } from '@/components/ui/txt';
import { clock, useNow } from '@/features/auth/use-now';

import { useTerminal } from './terminal';

/** Tên máy và giờ ở thanh trên. Máy chưa đăng ký thì chưa có tên. */
export function TerminalInfo() {
  const now = useNow(true);
  const terminal = useTerminal();
  return (
    <View className="flex-row items-center gap-[24px]">
      {terminal ? (
        <Txt className="text-[18px] leading-[25px] text-muted">
          {terminal.place.name} · {terminal.name}
        </Txt>
      ) : null}
      <Txt className="text-[24px] leading-[33px] font-bold">{clock(new Date(now))}</Txt>
    </View>
  );
}
