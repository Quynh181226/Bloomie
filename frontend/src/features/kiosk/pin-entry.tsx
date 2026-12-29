import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Txt } from '@/components/ui/txt';
import { colors } from '@/theme';

import { PIN_LENGTH, pressKey, type PinKey } from './pin';
import { kioskService } from './service';
import type { KioskPerson, PinPurpose } from './types';

const ROWS: PinKey[][] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['back', '0', 'clear'],
];
const NAMES: Partial<Record<PinKey, string>> = { back: 'Xóa một số', clear: 'Xóa hết' };

type Props = {
  hint: string;
  /** Có tiêu đề là bản to, chiếm nửa màn chấm công (W-03). */
  title?: string;
  purpose?: PinPurpose;
  /** Việc của riêng một người: PIN đúng nhưng là người khác thì trả về câu báo lỗi. */
  refuse?: (person: KioskPerson) => string | null;
  onDone: (person: KioskPerson, session: string) => void;
};

/** Ô mã PIN và bàn phím số. Đủ 6 số thì tự kiểm tra, nhập được cả bằng bàn phím máy tính. */
export function PinEntry({ hint, title, purpose = 'SELL', refuse, onDone }: Props) {
  const [pin, setPin] = useState('');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const current = useRef({ pin: '', busy: false, open: true });

  useEffect(() => {
    const state = current.current;
    state.open = true;
    return () => {
      state.open = false;
    };
  }, []);

  async function press(key: PinKey) {
    const state = current.current;
    if (state.busy) return;
    // Mã sai vẫn hiện trên màn để đọc báo lỗi, bấm phím tiếp theo là nhập lại từ đầu.
    const next = pressKey(state.pin.length === PIN_LENGTH ? '' : state.pin, key);
    state.pin = next;
    setPin(next);
    setError(null);
    if (next.length < PIN_LENGTH) return;

    state.busy = true;
    setChecking(true);
    const result = await kioskService.enterPin(next, purpose).catch(() => null);
    state.busy = false;
    if (!state.open) return;
    setChecking(false);
    if (!result?.ok) return setError(result?.message ?? 'Chưa kiểm tra được mã. Thử lại.');
    const refused = refuse?.(result.person);
    if (refused) setError(refused);
    else onDone(result.person, result.session);
  }

  const onKeyDown = useEffectEvent((e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[0-9]$/.test(e.key)) press(e.key as PinKey);
    else if (e.key === 'Backspace') press('back');
  });
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const listen = (e: KeyboardEvent) => onKeyDown(e);
    window.addEventListener('keydown', listen);
    return () => window.removeEventListener('keydown', listen);
  }, []);

  const large = !!title;
  const message = (
    <View className={`flex-row items-center gap-[8px] ${large ? 'min-h-[33px] justify-center' : 'min-h-[25px] self-stretch'}`}>
      {error ? <Icon name="x" size={large ? 22 : 20} color={colors.danger} /> : null}
      <Txt
        role={error ? 'alert' : undefined}
        className={`shrink ${large ? 'text-[20px] leading-[28px]' : 'text-[18px] leading-[25px]'} ${error ? 'font-semibold text-danger' : 'text-muted'}`}>
        {error ?? (checking ? 'Đang kiểm tra mã…' : hint)}
      </Txt>
    </View>
  );

  return (
    <View className={`items-center gap-[16px] ${large ? 'w-full' : ''}`}>
      {large ? (
        <Txt role="heading" aria-level={1} className="text-[27px] leading-[38px] font-bold">
          {title}
        </Txt>
      ) : (
        message
      )}
      <View role="img" aria-label={`Đã nhập ${pin.length} trên ${PIN_LENGTH} số`} className="flex-row gap-[16px]">
        {Array.from({ length: PIN_LENGTH }, (_, i) => (
          <View
            key={i}
            className={`items-center border-b-2 ${large ? 'h-[56px] w-[51px] pt-[18px]' : 'h-[32px] w-[40px] pt-[6px]'} ${
              error ? 'border-danger' : !large ? 'border-steel' : i === pin.length ? 'border-main' : 'border-ink'
            }`}>
            {i < pin.length ? (
              <View className={`${large ? 'h-[18px] w-[18px]' : 'h-[14px] w-[14px]'} rounded-full ${error ? 'bg-danger' : 'bg-ink'}`} />
            ) : null}
          </View>
        ))}
      </View>
      {large ? message : null}
      <View className={`w-full gap-[12px] pb-[3px] ${large ? 'max-w-[510px]' : 'max-w-[288px]'}`}>
        {ROWS.map((row) => (
          <View key={row[0]} className="flex-row gap-[12px]">
            {row.map((key) => (
              <Pressable
                key={key}
                role="button"
                aria-label={NAMES[key] ?? key}
                aria-disabled={checking}
                onPress={() => press(key)}
                className={`${large ? 'h-[74px] rounded-[18px]' : 'h-[64px] rounded-[12px]'} flex-1 items-center justify-center border border-steel bg-surface hover:bg-frame active:translate-y-[2px] active:bg-main-soft`}
                style={{ boxShadow: `0 3px 0 ${colors['key-edge']}`, outlineColor: colors.main }}>
                {key === 'back' ? (
                  <Icon name="backspace" size={large ? 32 : 24} />
                ) : key === 'clear' ? (
                  <Txt className={`${large ? 'text-[22px] leading-[30px]' : 'text-[16px]'} font-semibold text-danger`}>Xóa hết</Txt>
                ) : (
                  <Txt className={`${large ? 'text-[31px] leading-[40px]' : 'text-[24px] leading-[33px]'} font-bold`}>{key}</Txt>
                )}
              </Pressable>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}
