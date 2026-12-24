import type { ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { colors } from '@/theme';

import { Txt } from './txt';

export type Column<T> = {
  key: string;
  title: string;
  /** Bề ngang. Cột có grow thì đây là mức nhỏ nhất. */
  width: number;
  grow?: boolean;
  align?: 'right' | 'center';
  /** Trả về chữ thì bảng tự định dạng, cần khác thì trả về component. */
  render: (row: T) => ReactNode;
};

type Props<T> = {
  /** Tên bảng cho trình đọc màn hình. */
  label: string;
  rows: readonly T[];
  rowKey: (row: T) => string;
  columns: readonly Column<T>[];
  loading?: boolean;
  error?: string;
  empty: string;
  onSelect?: (row: T) => void;
  /** Tên của dòng khi bấm được, ví dụ "Sửa nhóm Áo". */
  selectLabel?: (row: T) => string;
};

const LINE = colors['field-off'];
const TEXT_ALIGN = { right: 'text-right', center: 'text-center' };

/** Bảng trang quản trị (D-060): đầu bảng xám xanh, có kẻ cột, dòng xen kẽ. Hẹp quá thì cuộn ngang. */
export function DataTable<T>({
  label,
  rows,
  rowKey,
  columns,
  loading,
  error,
  empty,
  onSelect,
  selectLabel,
}: Props<T>) {
  if (loading || error || !rows.length) {
    return (
      <Txt
        role={error ? 'alert' : 'status'}
        className={`text-[16px] leading-[22px] ${error ? 'text-danger' : 'text-muted'}`}>
        {loading ? 'Đang tải…' : error || empty}
      </Txt>
    );
  }

  function cells(row?: T) {
    return columns.map((column, i) => {
      const value = row === undefined ? column.title : column.render(row);
      const isText = typeof value === 'string' || typeof value === 'number';
      const look = row === undefined ? 'text-[14px] leading-[20px] font-semibold text-white' : 'text-[16px] leading-[22px]';
      return (
        <View
          key={column.key}
          role={row === undefined ? 'columnheader' : 'cell'}
          style={{
            width: column.width,
            flexGrow: column.grow ? 1 : 0,
            alignItems: column.align === 'center' && row !== undefined ? 'center' : 'stretch',
            borderRightWidth: i < columns.length - 1 ? 1 : 0,
            borderRightColor: LINE,
          }}
          className="min-h-[49px] shrink-0 justify-center px-[8px]">
          {isText ? <Txt className={`${look} ${column.align ? TEXT_ALIGN[column.align] : ''}`}>{value}</Txt> : value}
        </View>
      );
    });
  }

  return (
    <View role="table" aria-label={label} className="overflow-hidden rounded-[12px] border border-field-off bg-surface">
      <ScrollView horizontal contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-grow">
          <View role="row" className="flex-row bg-band px-[8px]">
            {cells()}
          </View>
          {rows.map((row, i) => {
            const look = `flex-row px-[8px] ${i % 2 ? 'bg-surface' : 'bg-frame'}`;
            const line = { borderTopWidth: 1, borderTopColor: LINE };
            return onSelect ? (
              <Pressable
                key={rowKey(row)}
                role="button"
                aria-label={selectLabel?.(row)}
                onPress={() => onSelect(row)}
                style={line}
                className={`${look} hover:bg-main-soft active:bg-main-soft`}>
                {cells(row)}
              </Pressable>
            ) : (
              <View key={rowKey(row)} role="row" style={line} className={look}>
                {cells(row)}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
