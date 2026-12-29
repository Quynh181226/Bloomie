import type { ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Txt } from '@/components/ui/txt';
import { EMPLOYMENT_NAMES } from '@/features/staff/types';
import { colors } from '@/theme';

import { shortDay, weekHours, weekOf } from './rules';
import type { Worker, WorkShift } from './types';

const NAME_WIDTH = 188;

/** "Bán thời gian · 24 giờ" */
export const hoursNote = (p: Worker, shifts: WorkShift[]) =>
  `${EMPLOYMENT_NAMES[p.employment]} · ${String(weekHours(shifts, p.id)).replace('.', ',')} giờ`;

type Props<P extends Worker> = {
  /** Tên bảng cho trình đọc màn hình. */
  label: string;
  monday: string;
  today: string;
  width: number;
  /** Bề ngang nhỏ nhất của một ô, đủ cho chữ dài nhất. */
  minCell: number;
  people: P[];
  note: (person: P) => string;
  cell: (person: P, day: string) => ReactNode;
  /** Các dòng tổng ở cuối lưới. */
  totals?: { name: string; cell: (day: string) => ReactNode }[];
};

/** Lưới người × bảy ngày của Lịch tuần (W-72) và Giao việc (W-80). Hẹp quá thì cuộn ngang. */
export function WeekGrid<P extends Worker>({ label, monday, today, width, minCell, people, note, cell, totals = [] }: Props<P>) {
  const days = weekOf(monday);
  const cellWidth = Math.max(minCell, (width - 2 - NAME_WIDTH) / 7);
  const cells = (render: (day: string) => ReactNode) =>
    days.map((day) => (
      <View key={day} role="cell" style={{ width: cellWidth }} className="px-[4px]">
        {render(day)}
      </View>
    ));

  return (
    <View role="table" aria-label={label} className="overflow-hidden rounded-[12px] border border-field-off bg-surface">
      <ScrollView horizontal>
        <View>
          <View role="row" className="h-[44px] flex-row items-center bg-band">
            <Txt role="columnheader" style={{ width: NAME_WIDTH }} className="px-[8px] text-[14px] leading-[20px] font-semibold text-white">
              Nhân viên
            </Txt>
            {days.map((day) => (
              <Txt
                key={day}
                role="columnheader"
                style={{ width: cellWidth, textDecorationLine: day === today ? 'underline' : 'none' }}
                className="text-center text-[14px] leading-[20px] font-semibold text-white">
                {shortDay(day)} {day.slice(8)}
              </Txt>
            ))}
          </View>
          {people.map((p) => (
            <View key={p.id} role="row" className="min-h-[50px] flex-row items-center border-t border-field-off">
              <View role="rowheader" style={{ width: NAME_WIDTH }} className="px-[8px] py-[4px]">
                <Txt className="text-[16px] leading-[22px] font-semibold">{p.name}</Txt>
                <Txt className="text-[14px] leading-[18px] text-muted">{note(p)}</Txt>
              </View>
              {cells((day) => cell(p, day))}
            </View>
          ))}
          {totals.map((total) => (
            <View key={total.name} role="row" className="h-[44px] flex-row items-center border-t border-field-off bg-frame">
              <Txt role="rowheader" style={{ width: NAME_WIDTH }} className="px-[8px] text-[16px] leading-[22px] font-semibold">
                {total.name}
              </Txt>
              {cells(total.cell)}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const LOOKS = {
  filled: { line: 'transparent', box: 'bg-main-soft', text: 'font-semibold' },
  dashed: { line: colors['main-edge'], box: 'bg-surface', text: 'font-semibold' },
  danger: { line: colors.danger, box: 'bg-surface', text: 'font-semibold text-danger' },
  plain: { line: 'transparent', box: 'bg-surface', text: 'text-muted' },
};
type CellProps = { label: string; look: keyof typeof LOOKS; accessibleLabel?: string; onPress?: () => void };

/** Một ô trong lưới. Không có `onPress` thì chỉ để xem. */
export function WeekCell({ label, look, accessibleLabel, onPress }: CellProps) {
  const { line, box, text } = LOOKS[look];
  return (
    <Pressable
      role={onPress ? 'button' : undefined}
      aria-label={accessibleLabel}
      disabled={!onPress}
      onPress={onPress}
      style={{ outlineColor: colors.main, borderWidth: 1, borderStyle: look === 'dashed' ? 'dashed' : 'solid', borderColor: line }}
      className={`h-[36px] items-center justify-center rounded-[6px] ${onPress ? 'hover:border-main' : ''} ${box}`}>
      <Txt numberOfLines={1} className={`text-[14px] leading-[20px] ${text}`}>
        {label}
      </Txt>
    </Pressable>
  );
}
