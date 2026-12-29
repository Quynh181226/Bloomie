import { usePathname } from 'expo-router';
import { Children, type ReactNode } from 'react';
import { View } from 'react-native';

import { Txt } from '@/components/ui/txt';

import { HELP_PAGES } from '../info';
import { ShopPage } from './page';
import { Crumbs, Go, Title, Wrap } from './parts';

/** Khung các trang hỗ trợ: menu bên trái trên máy tính, điện thoại đi từ chân trang nên không có menu. */
export function HelpPage({ title, children }: { title: string; children: ReactNode }) {
  const path = usePathname();
  const isFaq = path === '/faq';
  return (
    <ShopPage title={title}>
      <Wrap className="gap-[16px] pt-[16px] md:gap-[12px] md:pt-[20px]">
        <Crumbs items={[['Hỗ trợ', '/faq']]} current={title} back={isFaq ? ['Trang chủ', '/'] : undefined} />
        <View className="lg:flex-row lg:items-start lg:gap-[48px]">
          <View role="navigation" aria-label="Hỗ trợ" className="hidden w-[240px] shrink-0 lg:flex">
            {HELP_PAGES.map(({ href, label }) => (
              <Go
                key={href}
                href={href}
                aria-current={href === path ? 'page' : undefined}
                className={`h-[44px] justify-center rounded-[12px] px-[12px] ${href === path ? 'bg-main-soft' : 'hover:bg-main-soft'} mb-[4px]`}>
                <Txt className={`text-[16px] leading-[24px] ${href === path ? 'font-semibold' : ''}`}>{label}</Txt>
              </Go>
            ))}
          </View>
          <View className="gap-[20px] lg:min-w-0 lg:flex-1">
            <Title level={1}>{title}</Title>
            {children}
          </View>
        </View>
      </Wrap>
    </ShopPage>
  );
}

/** Một mục chữ có tiêu đề. */
export const Block = ({ title, children }: { title: string; children: ReactNode }) => (
  <View className="gap-[8px]">
    <Title level={3}>{title}</Title>
    {children}
  </View>
);
export const Para = ({ children }: { children: ReactNode }) => <Txt className="text-[16px] leading-[24px]">{children}</Txt>;

const Frame = ({ label, children }: { label: string; children: ReactNode }) => (
  <View role="table" aria-label={label} className="overflow-hidden rounded-[12px] border border-card-line bg-surface">
    {Children.map(children, (row, i) => <View className={i ? 'border-t border-card-line' : ''}>{row}</View>)}
  </View>
);

/** Bảng hai cột: tên ở trái, nội dung ở phải. */
export function FactTable({ label, rows }: { label: string; rows: [name: string, text: string][] }) {
  return (
    <Frame label={label}>
      {rows.map(([name, text]) => (
        <View key={name} role="row" className="min-h-[48px] flex-row items-center gap-[8px] px-[16px] py-[11px]">
          <Txt role="rowheader" className="w-[120px] shrink-0 text-[16px] leading-[24px] font-semibold md:w-[220px]">{name}</Txt>
          <Txt role="cell" className="min-w-0 flex-1 text-[16px] leading-[24px]">{text}</Txt>
        </View>
      ))}
    </Frame>
  );
}

type Column = { name: string; /** Tên rút gọn trên điện thoại. */ short?: string; desktopOnly?: boolean };

/** Bảng số đo. Cột đầu là size, dòng chẵn có nền trên máy tính. */
export function SizeTable({ label, columns, rows }: { label: string; columns: Column[]; rows: [name: string, cells: string[]][] }) {
  const cell = (column: Column) => `min-w-0 flex-1 items-center ${column.desktopOnly ? 'hidden md:flex' : ''}`;
  return (
    <Frame label={label}>
      <View role="row" className="min-h-[48px] flex-row items-center bg-frame px-[16px]">
        <Txt role="columnheader" className="w-[60px] shrink-0 text-[14px] leading-[20px] font-medium text-muted md:w-[120px]">Size</Txt>
        {columns.map((column) => (
          <View key={column.name} role="columnheader" aria-label={column.name} className={cell(column)}>
            <Txt className={`text-[14px] leading-[20px] font-medium text-muted ${column.short ? 'hidden md:flex' : ''}`}>{column.name}</Txt>
            {column.short ? <Txt className="text-[14px] leading-[20px] font-medium text-muted md:hidden">{column.short}</Txt> : null}
          </View>
        ))}
      </View>
      {rows.map(([name, cells], i) => (
        <View key={name} role="row" className={`min-h-[48px] flex-row items-center px-[16px] ${i % 2 ? 'md:bg-main-soft' : ''}`}>
          <Txt role="rowheader" className="w-[60px] shrink-0 text-[16px] leading-[24px] font-semibold md:w-[120px]">{name}</Txt>
          {cells.map((text, j) => (
            <View key={columns[j].name} role="cell" className={cell(columns[j])}><Txt className="text-[16px] leading-[24px]">{text}</Txt></View>
          ))}
        </View>
      ))}
    </Frame>
  );
}
