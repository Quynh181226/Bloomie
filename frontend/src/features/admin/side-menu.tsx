import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Logo, Petal } from '@/components/brand/logo';
import { Icon } from '@/components/ui/icon';
import { Txt } from '@/components/ui/txt';
import { colors } from '@/theme';

import { hrefOf, type MenuItem } from './menu';
import { PlacePicker } from './place-picker';

type Props = {
  items: MenuItem[];
  active?: string;
  /** full: 220 px. slim: 84 px chỉ còn icon. drawer: menu trượt trên điện thoại. */
  mode: 'full' | 'slim' | 'drawer';
  onNavigate?: () => void;
};

export function SideMenu({ items, active, mode, onNavigate }: Props) {
  const slim = mode === 'slim';
  return (
    <View role="navigation" aria-label="Menu quản trị" style={{ flex: 1 }}>
      {slim ? (
        <View className="ml-[6px] items-center gap-[5px] pt-[20px]" style={{ zIndex: 20 }}>
          <Petal width={44} label="Bloomie" />
          <PlacePicker slim />
        </View>
      ) : (
        <View className="ml-[24px] w-[116px] items-end gap-[4px] pt-[24px]" style={{ zIndex: 20 }}>
          <Logo width={116} />
          <PlacePicker />
        </View>
      )}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingLeft: slim ? 16 : 12,
          paddingRight: mode === 'drawer' ? 12 : 0,
          // Đủ chỗ cho góc lõm phía trên mục đầu tiên.
          paddingTop: 20,
          paddingBottom: 24,
          gap: 4,
        }}>
        {items.map((item) => (
          <Row key={item.slug} item={item} active={item.slug === active} mode={mode} onNavigate={onNavigate} />
        ))}
      </ScrollView>
    </View>
  );
}

function Row({
  item,
  active,
  mode,
  onNavigate,
}: {
  item: MenuItem;
  active: boolean;
  mode: Props['mode'];
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const [hover, setHover] = useState(false);
  const joined = active && mode !== 'drawer';
  const color = active ? colors['main-edge'] : colors.muted;

  return (
    <Pressable
      role="link"
      aria-label={item.label}
      aria-current={active ? 'page' : undefined}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      onPress={() => {
        router.navigate(hrefOf(item.slug));
        onNavigate?.();
      }}
      style={{
        height: mode === 'drawer' ? 48 : 44,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingLeft: mode === 'slim' ? 14 : 12,
        borderTopLeftRadius: 22,
        borderBottomLeftRadius: 22,
        borderTopRightRadius: joined ? 0 : 22,
        borderBottomRightRadius: joined ? 0 : 22,
        marginRight: joined || mode === 'drawer' ? 0 : 8,
        backgroundColor: active
          ? mode === 'drawer'
            ? colors['main-soft']
            : colors.bg
          : hover
            ? '#F0F1F4'
            : 'transparent',
      }}>
      <Icon name={item.icon} size={20} color={color} />
      {mode === 'slim' ? null : (
        <Txt
          numberOfLines={1}
          className={
            active ? 'text-[16px] leading-[22px] font-semibold text-main-edge' : 'text-[16px] leading-[22px] text-muted'
          }>
          {item.label}
        </Txt>
      )}
      {joined ? (
        <>
          <Corner style={{ top: -20 }} d="M20 0V20H0A20 20 0 0 0 20 0Z" />
          <Corner style={{ bottom: -20 }} d="M0 0H20V20A20 20 0 0 0 0 0Z" />
        </>
      ) : null}
    </Pressable>
  );
}

/** Góc lõm nối mục đang chọn với nền trang. */
function Corner({ d, style }: { d: string; style: { top?: number; bottom?: number } }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', right: 0, width: 20, height: 20, ...style }}>
      <Svg width={20} height={20} viewBox="0 0 20 20" aria-hidden>
        <Path d={d} fill={colors.bg} />
      </Svg>
    </View>
  );
}
