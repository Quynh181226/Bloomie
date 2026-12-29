import { type Href, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { SelectField, Tabs } from '@/components/ui/choices';
import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/components/ui/icons';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';
import type { Place } from '@/features/auth/types';
import { colors } from '@/theme';

import { useTasks } from './provider';
import { stateOf, STATES } from './rules';
import type { CounterTask } from './types';

const OPTIONS = [
  { value: '/admin/tasks', label: 'Hôm nay' },
  { value: '/admin/tasks/week', label: 'Theo tuần' },
  { value: '/admin/tasks/all', label: 'Tất cả việc' },
  { value: '/admin/tasks/templates', label: 'Việc mẫu' },
] as const satisfies { value: Href; label: string }[];

/** Ô chọn nơi khi Chủ đang xem Tất cả nơi. */
export function PlacePicker({ label, place, choose }: { label: string; place: Place; choose: ((place: Place) => void) | null }) {
  const places = useSession().user?.places ?? [];
  if (!choose) return null;
  return (
    <View className="max-w-[320px]">
      <SelectField
        label={label}
        options={places.map((p) => ({ value: p.id, label: p.name }))}
        value={place.id}
        onChange={(id) => choose(places.find((p) => p.id === id)!)}
      />
    </View>
  );
}

/** Bốn tab, và ô chọn nơi. */
export function TasksHeader({ active, side }: { active: (typeof OPTIONS)[number]['value']; side?: ReactNode }) {
  const router = useRouter();
  const { place, choose } = useTasks();
  return (
    <View className="gap-[16px]">
      <PlacePicker label="Xem việc ở" place={place} choose={choose} />
      <View className="flex-row flex-wrap items-center justify-between gap-[8px]">
        <Tabs label="Công việc" options={OPTIONS} value={active} onChange={(tab) => router.replace(tab)} />
        {side}
      </View>
    </View>
  );
}

export const StateBadge = ({ task }: { task: Pick<CounterTask, 'dueAt' | 'doneAt'> & { shiftEndsAt?: string | null } }) => {
  const { label, look } = STATES[stateOf(task, useTasks().now)];
  return <Badge kind={look} label={label} />;
};

/** Nút chính của trang, có dấu cộng trong vòng tròn. */
export function AddButton({ label, disabled, onPress }: { label: string; disabled?: boolean; onPress: () => void }) {
  return (
    <RaisedButton
      label={label}
      height={53}
      paddingX={20}
      disabled={disabled}
      icon={
        <View className="h-[28px] w-[28px] items-center justify-center rounded-full" style={{ backgroundColor: '#FFFFFF33' }}>
          <Icon name="plus" size={20} color="#FFFFFF" strokeWidth={3} />
        </View>
      }
      onPress={onPress}
    />
  );
}

/** Nút chỉ có chữ. */
export function TextButton({ label, icon, disabled, onPress }: { label: string; icon?: IconName; disabled?: boolean; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      disabled={disabled}
      onPress={onPress}
      style={{ outlineColor: colors.main }}
      className="h-[44px] flex-row items-center gap-[8px] rounded-[8px] px-[14px] hover:bg-main-soft active:bg-main-soft disabled:opacity-50">
      {icon ? <Icon name={icon} size={20} /> : null}
      <Txt className="text-[16px] leading-[22px] font-semibold">{label}</Txt>
    </Pressable>
  );
}

/** Màn chưa có gì để hiện. */
export function Empty({ icon, title, note, action }: { icon: IconName; title: string; note: string; action?: ReactNode }) {
  return (
    <View className="flex-grow items-center justify-center gap-[12px] py-[48px]">
      <Icon name={icon} size={48} strokeWidth={1} color={icon === 'check' ? colors.success : colors.ink} />
      <Txt role="heading" aria-level={2} className="text-center text-[24px] leading-[33px] font-bold">
        {title}
      </Txt>
      <Txt className="max-w-[520px] text-center text-[16px] leading-[22px] text-muted">{note}</Txt>
      {action}
    </View>
  );
}
