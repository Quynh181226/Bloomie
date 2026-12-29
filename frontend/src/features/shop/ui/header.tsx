import { type Href, usePathname } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';

import { Logo } from '@/components/brand/logo';
import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/components/ui/icons';
import { Txt } from '@/components/ui/txt';
import { money } from '@/lib/format';
import { colors } from '@/theme';

import { kindHref, productHref } from '../hrefs';
import { SHIPPING } from '../rules';
import { SECTIONS, type Section } from '../sections';
import { findProducts, PRODUCTS, useCartCount } from '../store';
import type { Department } from '../types';
import { Art } from './art';
import { Go, GoText, Pill, Wrap } from './parts';
import { SearchDialog } from './search-dialog';

const countIn = (department: Department, group?: string) =>
  PRODUCTS.filter((p) => p.department === department && (!group || p.group === group)).length;

const NAV: { label: string; href?: Href; section?: Department }[] = [
  { label: 'Hàng mới', href: '/new' },
  { label: 'Thời trang', section: 'fashion' },
  { label: 'Phụ kiện', section: 'accessories' },
  { label: 'Mỹ phẩm', section: 'beauty' },
  { label: 'Thương hiệu', href: '/brands' },
  { label: 'Khuyến mãi', href: '/sale' },
  { label: 'Dịch vụ', href: '/services' },
];

export function TopBar() {
  return (
    <View className="bg-main">
      <Wrap className="h-[36px] flex-row items-center justify-center md:justify-between">
        <Txt className="text-[14px] leading-[20px] text-white">Miễn phí giao cho đơn từ {money(SHIPPING.freeFrom)}</Txt>
        <View className="hidden flex-row gap-[24px] md:flex">
          <GoText href="/orders" className="text-[14px] leading-[20px] text-white">Tra cứu đơn</GoText>
          <GoText href="/stores" className="text-[14px] leading-[20px] text-white">Cửa hàng và liên hệ</GoText>
        </View>
      </Wrap>
    </View>
  );
}

function IconLink({ name, label, href, badge = 0, className = '' }: { name: IconName; label: string; href: Href; badge?: number; className?: string }) {
  return (
    <Go
      href={href}
      aria-label={badge ? `${label}, ${badge} món` : label}
      className={`h-[44px] w-[44px] items-center justify-center rounded-[12px] hover:bg-main-soft ${className}`}>
      <Icon name={name} size={22} strokeWidth={1.8} />
      {badge ? (
        <View className="absolute right-0 top-0 h-[20px] min-w-[20px] items-center justify-center rounded-full bg-danger px-[5px]">
          <Txt className="text-[12px] leading-[16px] font-bold text-white">{badge > 99 ? '99+' : badge}</Txt>
        </View>
      ) : null}
    </Go>
  );
}

export function Header() {
  const path = usePathname();
  const count = useCartCount();
  const [open, setOpen] = useState<Department | null>(null);
  const [mobile, setMobile] = useState(false);
  const [searching, setSearching] = useState(false);
  const [seenPath, setSeenPath] = useState(path);
  // Sang trang khác thì menu tự đóng.
  if (seenPath !== path) {
    setSeenPath(path);
    setOpen(null);
    setMobile(false);
  }
  const section = SECTIONS.find((s) => s.slug === open);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <View role="banner" className="z-10 border-b border-field-off bg-surface">
      <Wrap className="h-[60px] flex-row items-center gap-[4px] xl:h-[76px] xl:gap-[8px]">
        <Pressable
          role="button"
          aria-label="Mở menu"
          onPress={() => setMobile(true)}
          className="-ml-[10px] h-[44px] w-[44px] items-center justify-center rounded-[12px] hover:bg-main-soft xl:hidden">
          <Icon name="menu" size={22} />
        </Pressable>
        <Go href="/" aria-label="Bloomie, trang chủ">
          <Logo width={131} />
        </Go>
        <View role="navigation" aria-label="Menu chính" className="hidden flex-1 flex-row justify-center xl:flex">
          {NAV.map(({ label, href, section: slug }) => {
            const here = path === href || (slug && path.startsWith(`/${slug}`));
            const look = `h-[44px] justify-center rounded-[12px] px-[12px] hover:bg-main-soft ${slug && open === slug ? 'bg-main-soft' : ''}`;
            const text = <Txt className={`text-[16px] leading-[24px] ${here ? 'font-bold text-main-edge' : 'font-medium'}`}>{label}</Txt>;
            return href ? (
              <Go key={label} href={href} className={look}>{text}</Go>
            ) : (
              <Pressable key={label} role="button" aria-expanded={open === slug} onPress={() => setOpen(open === slug ? null : slug!)} className={look}>
                {text}
              </Pressable>
            );
          })}
        </View>
        <Pressable
          role="button"
          aria-label="Tìm kiếm"
          onPress={() => setSearching(true)}
          style={{ outlineColor: colors.main }}
          className="hidden h-[44px] w-[206px] flex-row items-center gap-[10px] rounded-[12px] border border-steel bg-surface px-[12px] hover:border-main xl:flex">
          <Icon name="search" size={20} color={colors.muted} />
          <Txt className="text-[14px] leading-[20px] text-muted">Tìm tên, nhãn hàng</Txt>
        </Pressable>
        <View className="flex-1 flex-row justify-end xl:flex-none">
          <Pressable
            role="button"
            aria-label="Tìm kiếm"
            onPress={() => setSearching(true)}
            style={{ outlineColor: colors.main }}
            className="h-[44px] w-[44px] items-center justify-center rounded-[12px] hover:bg-main-soft xl:hidden">
            <Icon name="search" size={22} strokeWidth={1.8} />
          </Pressable>
          <IconLink name="user" label="Tài khoản" href="/account" className="hidden xl:flex" />
          <IconLink name="heart" label="Yêu thích" href="/account/favorites" className="hidden xl:flex" />
          <IconLink name="cart" label="Giỏ hàng" href="/cart" badge={count} />
        </View>
      </Wrap>
      {section ? <MegaMenu section={section} onClose={() => setOpen(null)} /> : null}
      <MobileMenu visible={mobile} onClose={() => setMobile(false)} />
      {searching ? <SearchDialog onClose={() => setSearching(false)} /> : null}
    </View>
  );
}

function MegaMenu({ section, onClose }: { section: Section; onClose: () => void }) {
  return (
    <View className="absolute left-0 right-0 top-full hidden h-[100vh] xl:flex">
      <Pressable aria-hidden tabIndex={-1} onPress={onClose} className="absolute inset-0 cursor-default" style={{ backgroundColor: '#373F4480' }} />
      <View className="border-t border-field-off bg-surface">
        <Wrap className="flex-row items-start gap-[48px] pb-[32px] pt-[28px]">
          {section.groups.map((group) => (
            <View key={group.slug} className="gap-[10px]">
              <GoText href={`/${section.slug}/${group.slug}` as Href} className="text-[16px] leading-[24px] font-bold">
                {`${group.name} (${countIn(section.slug, group.slug)})`}
              </GoText>
              {group.kinds.map((kind) => (
                <GoText key={kind} href={kindHref(section.slug, group.slug, kind)} className="text-[16px] leading-[24px]">
                  {kind}
                </GoText>
              ))}
            </View>
          ))}
          <View className="gap-[10px]">
            <GoText href={`/${section.slug}` as Href} className="text-[16px] leading-[24px] font-bold">
              {`Tất cả ${section.name.toLowerCase()} (${countIn(section.slug)})`}
            </GoText>
            <GoText href="/new" className="text-[16px] leading-[24px]">Hàng mới về</GoText>
            <GoText href="/sale" className="text-[16px] leading-[24px]">Đang giảm giá</GoText>
            {section.slug === 'beauty' ? (
              <GoText href="/services/booking" className="text-[16px] leading-[24px]">Tư vấn da miễn phí</GoText>
            ) : (
              <GoText href="/size-guide" className="text-[16px] leading-[24px]">Hướng dẫn chọn size</GoText>
            )}
          </View>
          <View className="flex-1 flex-row justify-end gap-[16px]">
            {findProducts(section.picks).map((product) => (
              <Go key={product.slug} href={productHref(product.slug)} className="w-[140px] gap-[8px]">
                <View className="h-[170px] items-center justify-center rounded-[12px]" style={{ backgroundColor: product.tint }}>
                  <View className="h-[132px] w-[110px]"><Art product={product} /></View>
                </View>
                <Txt className="text-[14px] leading-[20px] font-semibold">{product.name}</Txt>
              </Go>
            ))}
          </View>
        </Wrap>
      </View>
    </View>
  );
}

function MenuRow({ label, note, href, onPress }: { label: string; note?: string; href: Href; onPress: () => void }) {
  return (
    <Go href={href} onPress={onPress} className="min-h-[48px] flex-row items-center gap-[12px] border-b border-field-off py-[10px]">
      <View className="flex-1">
        <Txt className="text-[16px] leading-[24px] font-semibold">{label}</Txt>
        {note ? <Txt className="text-[14px] leading-[20px] text-muted">{note}</Txt> : null}
      </View>
      <Icon name="chevron-right" size={20} color={colors.muted} />
    </Go>
  );
}

function MobileMenu({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [current, setCurrent] = useState<Department>('fashion');
  const section = SECTIONS.find((s) => s.slug === current)!;
  return (
    <Modal visible={visible} onRequestClose={onClose} animationType="fade">
      <View role="dialog" aria-modal aria-label="Danh mục" className="flex-1 bg-surface">
        <View className="h-[60px] flex-row items-center justify-between border-b border-field-off px-[16px]">
          <Txt role="heading" aria-level={2} className="text-[20px] leading-[28px] font-bold">Danh mục</Txt>
          <Pressable role="button" aria-label="Đóng menu" onPress={onClose} className="-mr-[10px] h-[44px] w-[44px] items-center justify-center">
            <Icon name="x" size={22} />
          </Pressable>
        </View>
        <ScrollView contentContainerClassName="px-[16px] py-[16px]">
          <View className="mb-[8px] flex-row flex-wrap gap-[8px]">
            {SECTIONS.map((s) => (
              <Pill key={s.slug} label={s.name} active={s.slug === current} onPress={() => setCurrent(s.slug)} />
            ))}
          </View>
          <MenuRow label={`Tất cả ${section.name.toLowerCase()} (${countIn(section.slug)})`} href={`/${section.slug}` as Href} onPress={onClose} />
          {section.groups.map((group) => (
            <MenuRow
              key={group.slug}
              label={`${group.name} (${countIn(section.slug, group.slug)})`}
              note={group.kinds.join(' · ')}
              href={`/${section.slug}/${group.slug}` as Href}
              onPress={onClose}
            />
          ))}
          <View className="mt-[16px]">
            <MenuRow label="Hàng mới" href="/new" onPress={onClose} />
            <MenuRow label="Khuyến mãi" href="/sale" onPress={onClose} />
            <MenuRow label="Thương hiệu" href="/brands" onPress={onClose} />
            <MenuRow label="Dịch vụ" href="/services" onPress={onClose} />
            <MenuRow label="Tra cứu đơn" href="/orders" onPress={onClose} />
            <MenuRow label="Tài khoản" href="/account" onPress={onClose} />
            <MenuRow label="Yêu thích" href="/account/favorites" onPress={onClose} />
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
