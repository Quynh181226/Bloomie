import { View } from 'react-native';

import { colors } from '@/theme';

import { Icon } from './icon';
import type { IconName } from './icons';
import { Txt } from './txt';

const LOOK: Record<string, { color: string; line?: string; icon?: IconName }> = {
  done: { color: colors['success-ink'], icon: 'check' },
  off: { color: colors.muted },
  draft: { color: colors.ink, line: colors.steel, icon: 'edit' },
  info: { color: colors.main, icon: 'info' },
  wait: { color: colors.amber, icon: 'clock' },
  bad: { color: colors.danger, icon: 'alert' },
};

/** Nhãn trạng thái: nền trắng, viền và chữ cùng màu. Xanh là xong, nâu là chờ, đỏ là cần xử lý, xám là hết dùng. */
export function Badge({ label, kind }: { label: string; kind: 'done' | 'off' | 'draft' | 'info' | 'wait' | 'bad' }) {
  const { color, line = color, icon } = LOOK[kind];
  return (
    <View
      className="h-[30px] flex-row items-center gap-[4px] self-start rounded-full bg-surface px-[12px]"
      style={{ borderWidth: 1.5, borderColor: line }}>
      {icon ? <Icon name={icon} size={16} color={color} /> : null}
      <Txt numberOfLines={1} className="text-[14px] leading-[20px] font-semibold" style={{ color }}>
        {label}
      </Txt>
    </View>
  );
}
