import { useEffect } from 'react';
import { Pressable, View } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { Icon } from '@/components/ui/icon';
import { Txt } from '@/components/ui/txt';
import { Empty } from '@/features/tasks/parts';
import { colors } from '@/theme';

import { useNotifications } from './provider';
import { iconOf, timeLabel } from './rules';

/** Danh sách của M-70, trang quản trị mở trong hộp. Thông báo chưa đọc có viền đậm. */
export function NotificationList({ onOpen }: { onOpen?: () => void }) {
  const { inbox, now, failed, reload, open } = useNotifications();
  useEffect(() => {
    void reload();
  }, [reload]);

  return (
    <View className="gap-[12px]">
      {failed ? <Banner error>Chưa tải được thông báo. Kiểm tra mạng, app sẽ tự thử lại.</Banner> : null}
      {!inbox && !failed ? (
        <Txt role="status" className="text-[16px] leading-[22px] text-muted">
          Đang tải…
        </Txt>
      ) : null}
      {inbox && !inbox.notifications.length ? (
        <Empty icon="bell" title="Chưa có thông báo" note="Lịch, ca vừa đổi và việc mới sẽ hiện ở đây." />
      ) : null}
      {inbox?.notifications.map((n) => (
        <Pressable
          key={n.id}
          role="link"
          onPress={() => {
            onOpen?.();
            open(n);
          }}
          style={{ outlineColor: colors.main, borderWidth: 1.5 }}
          className={`flex-row gap-[12px] rounded-[12px] bg-surface p-[12px] hover:border-main ${n.readAt ? 'border-card-line' : 'border-ink'}`}>
          <Icon name={iconOf(n.type)} size={24} color={n.readAt ? colors.muted : colors.main} />
          <View className="min-w-0 flex-1 gap-[4px]">
            <Txt className="text-[16px] leading-[22px] font-semibold">{n.title}</Txt>
            <Txt className="text-[14px] leading-[20px] text-muted">{timeLabel(n, now)}</Txt>
          </View>
        </Pressable>
      ))}
    </View>
  );
}
