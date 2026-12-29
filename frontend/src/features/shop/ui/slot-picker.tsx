import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Txt } from '@/components/ui/txt';
import { colors } from '@/theme';

import { bookingDays, dayNames, slotsOf } from '../booking';
import { useTakenTimes } from '../store';
import { Notice, TextButton } from './parts';

export type When = { date: string; time: string };

/** Chọn ngày và giờ hẹn ở một cửa hàng. Đổi cửa hàng mà giờ đang chọn đã hết chỗ thì phải chọn lại. */
export function useSlots(store: string) {
  const [now] = useState(() => new Date());
  const { state, retry, taken } = useTakenTimes(store);
  const [picked, setPicked] = useState<{ date?: string; time?: string }>({});
  const days = bookingDays(now);
  const openOn = (date: string) => slotsOf(date, taken(date), now);
  const date = picked.date ?? days.find((d) => openOn(d).some((s) => s.free)) ?? days[0];
  const slots = openOn(date);
  const time = slots.find((s) => s.free && s.time === picked.time)?.time;
  return { days, date, slots, state, retry, when: time ? { date, time } : null, pick: setPicked };
}

export function SlotPicker({ days, date, slots, state, retry, when, pick }: ReturnType<typeof useSlots>) {
  if (state === 'loading') return <View className="h-[180px]" aria-busy />;
  if (state === 'failed') {
    return <Notice tone="bad" action={<TextButton label="Thử lại" onPress={retry} />}>Chưa tải được giờ hẹn.</Notice>;
  }
  const full = !slots.some((s) => s.free);
  return (
    <View className="gap-[16px]">
      <View role="radiogroup" aria-label="Ngày hẹn" className="flex-row flex-wrap gap-[8px]">
        {days.map((day) => {
          const on = day === date;
          const { short, day: text, long } = dayNames(day);
          return (
            <Pressable
              key={day}
              role="radio"
              aria-checked={on}
              aria-label={long}
              onPress={() => pick({ date: day, time: when?.time })}
              style={{ outlineColor: colors.main }}
              className={`h-[60px] w-[92px] items-center justify-center rounded-[12px] border ${on ? 'border-ink bg-main-soft' : 'border-steel bg-surface hover:border-main'}`}>
              <Txt className={`text-[14px] leading-[20px] ${on ? 'font-semibold' : ''}`}>{short}</Txt>
              <Txt className="text-[16px] leading-[24px] font-semibold">{text}</Txt>
            </Pressable>
          );
        })}
      </View>
      {full ? <Notice tone="warn">{slots.length ? `Ngày ${dayNames(date).day} đã kín lịch. Chọn ngày khác.` : 'Hôm nay đã hết giờ hẹn. Chọn ngày khác.'}</Notice> : null}
      {slots.length ? (
        <>
          <View role="radiogroup" aria-label="Giờ hẹn" className="flex-row flex-wrap gap-[8px]">
            {slots.map(({ time, free }) => {
              const on = when?.time === time;
              return (
                <Pressable
                  key={time}
                  role="radio"
                  aria-checked={on}
                  aria-label={free ? time : `${time}, đã hết chỗ`}
                  disabled={!free}
                  onPress={() => pick({ date, time })}
                  style={{ outlineColor: colors.main }}
                  className={`h-[44px] w-[80px] items-center justify-center rounded-[12px] border md:w-[92px] ${on ? 'border-ink bg-main-soft' : free ? 'border-steel bg-surface hover:border-main' : 'border-field-off bg-field-off'}`}>
                  <Txt className={`text-[16px] leading-[24px] ${on ? 'font-semibold' : free ? '' : 'text-muted line-through'}`}>{time}</Txt>
                </Pressable>
              );
            })}
          </View>
          {slots.every((s) => s.free) ? null : <Txt className="text-[14px] leading-[20px] text-muted">Giờ gạch ngang đã hết chỗ.</Txt>}
        </>
      ) : null}
    </View>
  );
}
