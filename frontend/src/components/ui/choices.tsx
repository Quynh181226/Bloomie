import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { colors } from '@/theme';

import { Icon } from './icon';
import { FieldShell } from './input-field';
import { Popup } from './popup';
import { Txt } from './txt';

type Choice<T extends string> = { value: T; label: string; disabled?: boolean };
type Props<T extends string> = {
  label: string;
  options: readonly Choice<T>[];
  value: T | null;
  onChange: (value: T) => void;
};

/** Thanh tab chữ gạch chân (D-060). */
export function Tabs<T extends string>({ label, options, value, onChange }: Props<T>) {
  return (
    <View role="tablist" aria-label={label} className="flex-row flex-wrap gap-[4px]">
      {options.map((option) => {
        const active = value === option.value;
        return (
          <Pressable
            key={option.value}
            role="tab"
            aria-selected={active}
            disabled={option.disabled}
            onPress={() => onChange(option.value)}
            className={`h-[44px] justify-center rounded-[8px] px-[14px] ${option.disabled ? 'opacity-50' : 'hover:bg-main-soft'}`}>
            <Txt
              className={`text-[15px] leading-[22px] ${active ? 'font-semibold text-main-edge' : 'font-medium text-muted'}`}>
              {option.label}
            </Txt>
            {active ? (
              <View className="absolute bottom-0 left-[10px] right-[10px] h-[4px] rounded-t-[3px] bg-main" />
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

/** Hộp danh sách của ô chọn. */
function ChoicePopup<T extends string>({ label, options, value, onChange, open, close }: Props<T> & { open: boolean; close: () => void }) {
  return (
    <Popup title={label} visible={open} onClose={close}>
      {options.length === 0 ? <Txt className="text-[16px] leading-[22px]">Chưa có lựa chọn</Txt> : null}
      {options.map((item) => (
        <Pressable
          key={item.value}
          role="button"
          aria-selected={item.value === value}
          disabled={item.disabled}
          className="min-h-[48px] flex-row items-center rounded-[8px] px-[12px] hover:bg-main-soft active:bg-main-soft disabled:opacity-50"
          onPress={() => {
            close();
            onChange(item.value);
          }}>
          <Txt className={`flex-1 text-[16px] leading-[22px] ${item.value === value ? 'font-semibold' : ''}`}>
            {item.label}
          </Txt>
          {item.value === value ? <Icon name="check" /> : null}
        </Pressable>
      ))}
    </Popup>
  );
}

/** Ô chọn nằm trong bảng, cùng cỡ với CellInput. */
export function CellSelect<T extends string>({ label, options, value, onChange, bad }: Props<T> & { bad?: boolean }) {
  const [open, setOpen] = useState(false);
  const current = options.find((item) => item.value === value);
  return (
    <>
      <Pressable
        role="button"
        aria-expanded={open}
        aria-label={`${label}, ${current?.label ?? 'chưa chọn'}`}
        onPress={() => setOpen(true)}
        style={{ outlineColor: colors.main }}
        className={`mx-[-2px] h-[40px] flex-row items-center gap-[4px] rounded-[8px] border bg-surface px-[5px] hover:border-main ${bad ? 'border-danger' : 'border-steel'}`}>
        <Txt numberOfLines={1} className={`flex-1 text-[16px] leading-[22px] ${current ? '' : bad ? 'text-danger' : 'text-muted'}`}>
          {current?.label ?? 'Chọn'}
        </Txt>
        <Icon name="chevron-down" size={16} color={colors.muted} strokeWidth={2.4} />
      </Pressable>
      <ChoicePopup label={label} options={options} value={value} onChange={onChange} open={open} close={() => setOpen(false)} />
    </>
  );
}

/** Ô chọn, bấm thì mở hộp danh sách. */
export function SelectField<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled,
  error,
  hint,
}: Props<T> & { disabled?: boolean; error?: string; hint?: string }) {
  const [open, setOpen] = useState(false);
  const current = options.find((item) => item.value === value);
  return (
    <FieldShell label={label} error={error} hint={hint}>
      <Pressable
        role="button"
        aria-expanded={open}
        aria-label={`${label}, ${current?.label ?? 'chưa chọn'}`}
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={{ outlineColor: colors.main }}
        className={`h-[48px] flex-row items-center gap-[8px] rounded-[12px] border px-[12px] ${error ? 'border-danger' : 'border-steel'} ${disabled ? 'bg-frame' : 'bg-surface hover:border-main'}`}>
        <Txt numberOfLines={1} className={`flex-1 text-[16px] leading-[22px] ${current ? '' : 'text-muted'}`}>
          {current?.label ?? 'Chọn'}
        </Txt>
        {disabled ? null : <Icon name="chevron-down" size={20} color={colors.muted} strokeWidth={2.4} />}
      </Pressable>
      <ChoicePopup label={label} options={options} value={value} onChange={onChange} open={open} close={() => setOpen(false)} />
    </FieldShell>
  );
}

/** Vài lựa chọn hiện sẵn, chọn một. Đang chọn thì viền đậm và nền xám xanh. `bare`: nhãn chỉ để trình đọc màn đọc. */
export function Chips<T extends string>({ label, bare, options, value, onChange, error }: Props<T> & { bare?: boolean; error?: string }) {
  return (
    <View role="radiogroup" aria-label={label} className="gap-[8px]">
      {bare ? null : (
        <Txt aria-hidden className="text-[16px] leading-[22px] font-semibold">
          {label}
        </Txt>
      )}
      <View className="flex-row flex-wrap gap-[8px]">
        {options.map((option) => {
          const active = value === option.value;
          return (
            <Pressable
              key={option.value}
              role="radio"
              aria-checked={active}
              disabled={option.disabled}
              onPress={() => onChange(option.value)}
              style={{ outlineColor: colors.main }}
              className={`h-[44px] justify-center rounded-full border px-[18px] disabled:opacity-50 ${active ? 'border-ink bg-main-soft' : 'border-steel bg-surface hover:border-main'}`}>
              <Txt className={`text-[16px] leading-[22px] ${active ? 'font-semibold' : ''}`}>{option.label}</Txt>
            </Pressable>
          );
        })}
      </View>
      {error ? (
        <Txt role="alert" className="text-[13px] leading-[18px] font-medium text-danger">
          {error}
        </Txt>
      ) : null}
    </View>
  );
}
