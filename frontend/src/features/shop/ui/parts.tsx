import { type Href, Link } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, type PressableProps, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/components/ui/icons';
import { Txt } from '@/components/ui/txt';
import { colors } from '@/theme';

/** Khối nội dung rộng tối đa 1248, đứng giữa trang. */
export function Wrap({ className = '', children }: { className?: string; children: ReactNode }) {
  return <View className={`mx-auto w-full max-w-[1312px] px-[16px] md:px-[32px] ${className}`}>{children}</View>;
}

type GoProps = Omit<PressableProps, 'style' | 'children'> & { href: Href; className?: string; children: ReactNode };

/** Liên kết thật (thẻ a) bọc cả một khối, mở được tab mới. */
export function Go({ href, className, children, ...props }: GoProps) {
  return (
    <Link href={href} asChild>
      <Pressable className={className} {...props}>
        {children}
      </Pressable>
    </Link>
  );
}

export function GoText({ href, children, className = 'text-[16px] leading-[24px] font-semibold text-main-edge' }: { href: Href; children: string; className?: string }) {
  return (
    <Go href={href} className="min-h-[24px] justify-center self-start hover:underline">
      <Txt className={className}>{children}</Txt>
    </Go>
  );
}

/** Nút chỉ có chữ, ví dụ Xóa, Bỏ, Sửa. */
export function TextButton({ label, accessibleLabel = label, onPress, disabled }: { label: string; accessibleLabel?: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      role="button"
      aria-label={accessibleLabel}
      disabled={disabled}
      onPress={onPress}
      style={{ outlineColor: colors.main }}
      className="min-h-[40px] shrink-0 justify-center rounded-[8px] px-[4px] hover:underline disabled:opacity-50">
      <Txt className="text-[16px] leading-[24px] font-semibold text-main-edge">{label}</Txt>
    </Pressable>
  );
}

export function Title({ children, level = 2 }: { children: ReactNode; level?: 1 | 2 | 3 }) {
  const size = {
    1: 'text-[24px] leading-[32px] md:text-[32px] md:leading-[42px]',
    2: 'text-[20px] leading-[28px] md:text-[24px] md:leading-[33px]',
    3: 'text-[18px] leading-[26px]',
  }[level];
  return (
    <Txt role="heading" aria-level={level} className={`shrink font-bold ${size}`}>
      {children}
    </Txt>
  );
}

/** Một mục của trang: tiêu đề, liên kết Xem tất cả và nội dung. */
export function Section({ title, all, children }: { title: string; all?: Href; children: ReactNode }) {
  return (
    <Wrap className="gap-[16px] py-[24px] md:gap-[24px] md:py-[40px]">
      <View className="flex-row items-center justify-between gap-[16px]">
        <Title>{title}</Title>
        {all ? <View><GoText href={all}>Xem tất cả</GoText></View> : null}
      </View>
      {children}
    </Wrap>
  );
}

/** Đường dẫn đầu trang. Điện thoại chỉ hiện mục cha. */
type Crumb = [label: string, href: Href];
/** `back` là chỗ quay về trên điện thoại khi khác trang cha. */
export function Crumbs({ items, current, back }: { items: Crumb[]; current: string; back?: Crumb }) {
  const all: Crumb[] = [['Trang chủ', '/'], ...items];
  const [parent, parentHref] = back ?? all[all.length - 1];
  return (
    <View role="navigation" aria-label="Đường dẫn">
      <View className="hidden min-h-[20px] flex-row flex-wrap items-center gap-[8px] md:flex">
        {all.map(([label, href]) => (
          <View key={label} className="flex-row items-center gap-[8px]">
            <GoText href={href} className="text-[14px] leading-[20px] text-muted">{label}</GoText>
            <Icon name="chevron-right" size={14} color={colors.steel} />
          </View>
        ))}
        <Txt className="text-[14px] leading-[20px] font-semibold">{current}</Txt>
      </View>
      <Go href={parentHref} className="min-h-[24px] flex-row items-center gap-[4px] self-start md:hidden">
        <Icon name="chevron-left" size={16} color={colors.muted} />
        <Txt className="text-[14px] leading-[20px] text-muted">{parent}</Txt>
      </Go>
    </View>
  );
}

/** Nút lựa chọn bo tròn, đang chọn thì viền đậm và nền xám xanh. */
export function Pill({ label, active = false, onPress, href, icon, small }: { label: string; active?: boolean; onPress?: () => void; href?: Href; icon?: IconName; small?: boolean }) {
  const className = `${small ? 'h-[36px] px-[14px]' : 'h-[40px] px-[16px]'} shrink-0 flex-row items-center gap-[8px] rounded-full border ${active ? 'border-ink bg-main-soft' : 'border-steel bg-surface hover:border-main'}`;
  const inside = (
    <>
      <Txt numberOfLines={1} className={`text-[14px] leading-[20px] ${active ? 'font-semibold' : 'font-medium'}`}>{label}</Txt>
      {icon ? <Icon name={icon} size={16} /> : null}
    </>
  );
  return href ? (
    <Go href={href} className={className} aria-current={active ? 'page' : undefined}>{inside}</Go>
  ) : (
    <Pressable role="button" aria-pressed={active} onPress={onPress} className={className} style={{ outlineColor: colors.main }}>
      {inside}
    </Pressable>
  );
}

type NoticeProps = { tone: 'good' | 'bad' | 'warn' | 'info'; children: string; action?: ReactNode };

/** Dòng báo trong trang: nền trắng, viền màu (D-060). */
export function Notice({ tone, children, action }: NoticeProps) {
  const color = { good: colors.success, bad: colors.danger, warn: colors.amber, info: colors.main }[tone];
  return (
    <View
      role={tone === 'bad' ? 'alert' : 'status'}
      style={{ borderColor: color }}
      className="flex-row items-center gap-[12px] rounded-[12px] border bg-surface px-[16px] py-[10px]">
      <Icon name={tone === 'good' ? 'check' : tone === 'info' ? 'info' : 'alert'} size={20} color={color} />
      <Txt className="shrink grow basis-0 text-[16px] leading-[24px]">{children}</Txt>
      {action}
    </View>
  );
}

/** Khung trắng viền mảnh dùng ở giỏ hàng và đặt hàng. */
export function Card({ className = '', children }: { className?: string; children: ReactNode }) {
  return <View className={`rounded-[16px] border border-card-line bg-surface p-[16px] md:p-[24px] ${className}`}>{children}</View>;
}
export const Line = () => <View className="h-px bg-field-off" />;
