import { useSyncExternalStore } from 'react';
import { View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Txt } from '@/components/ui/txt';
import { colors } from '@/theme';

function subscribe(update: () => void) {
  window.addEventListener('online', update);
  window.addEventListener('offline', update);
  return () => {
    window.removeEventListener('online', update);
    window.removeEventListener('offline', update);
  };
}

/** Trạng thái mạng do trình duyệt báo. */
export function NetworkBadge() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  const color = online ? colors['success-ink'] : colors.danger;
  return (
    <View
      role="status"
      className="flex-row items-center gap-[4px] rounded-full bg-surface px-[12px] py-[4px]"
      style={{ borderWidth: 1.5, borderColor: color }}>
      <Icon name={online ? 'check' : 'x'} size={16} color={color} />
      <Txt className="text-[14px] leading-[20px] font-semibold" style={{ color }}>
        {online ? 'Đang có mạng' : 'Mất mạng'}
      </Txt>
    </View>
  );
}
