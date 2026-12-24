import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';
import { colors } from '@/theme';

/** Nơi đang xem, đặt bên phải dưới logo. Chủ bấm để đổi, người khác chỉ thấy nơi mình làm (N5). */
export function PlacePicker({ slim = false }: { slim?: boolean }) {
  const { user, place, setPlace } = useSession();
  const [open, setOpen] = useState(false);
  const label = place ? (slim ? place.short : place.name) : slim ? 'Tất cả' : 'Tất cả nơi';
  const text = slim ? 'text-[12.5px] leading-[18px] text-muted' : 'text-[14px] leading-[20px] text-muted';

  if (!user?.roles.includes('owner')) return <Txt className={text}>{label}</Txt>;

  return (
    <View style={{ zIndex: 20 }}>
      {open ? (
        // Bấm ra ngoài thì đóng.
        <Pressable
          aria-hidden
          tabIndex={-1}
          onPress={() => setOpen(false)}
          style={{ position: 'absolute', top: -200, left: -300, width: 6000, height: 6000 }}
        />
      ) : null}
      <Pressable
        role="button"
        aria-label={`Đang xem ${place?.name ?? 'tất cả nơi'}. Bấm để đổi`}
        aria-expanded={open}
        hitSlop={{ top: 10, bottom: 12, left: 12, right: 12 }}
        onPress={() => setOpen(!open)}
        className="flex-row items-center gap-[4px] rounded-[8px] hover:bg-main-soft">
        <Txt className={text}>{label}</Txt>
        <Icon name="chevron-down" size={14} color={colors.muted} />
      </Pressable>
      {open ? (
        <View
          role="radiogroup"
          aria-label="Chọn nơi xem"
          className="absolute top-[28px] w-[176px] rounded-[12px] border border-card-line bg-surface p-[6px]"
          style={{ left: 0, boxShadow: '0 12px 28px #373F4429' }}>
          {[null, ...user.places].map((p) => {
            const on = p?.id === place?.id;
            return (
              <Pressable
                key={p?.id ?? 'all'}
                role="radio"
                aria-label={p?.name ?? 'Tất cả nơi'}
                aria-checked={on}
                onPress={() => {
                  setPlace(p);
                  setOpen(false);
                }}
                className="h-[44px] flex-row items-center justify-between rounded-[8px] px-[12px] hover:bg-main-soft">
                <Txt className={`text-[16px] leading-[22px] ${on ? 'font-semibold text-main-edge' : ''}`}>
                  {p?.name ?? 'Tất cả nơi'}
                </Txt>
                {on ? <Icon name="check" size={18} color={colors['main-edge']} /> : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}
