import { type ComponentProps, type ReactNode, useId, useState } from 'react';
import { TextInput, type TextInputProps, View } from 'react-native';

import { money } from '@/lib/format';
import { colors, fonts } from '@/theme';

import { Txt } from './txt';

type ShellProps = { label: string; error?: string; hint?: string; noteId?: string; children: ReactNode };

/** Nhãn ở trên, dòng lỗi hoặc ghi chú ở dưới. Dùng chung cho ô nhập và ô chọn trang quản trị. */
export function FieldShell({ label, error, hint, noteId, children }: ShellProps) {
  const note = error ?? hint;
  return (
    <View className="gap-[4px]">
      <Txt aria-hidden className="text-[14px] leading-[20px] font-semibold">
        {label}
      </Txt>
      {children}
      {note ? (
        <Txt
          nativeID={noteId}
          role={error ? 'alert' : undefined}
          className={`text-[13px] leading-[18px] ${error ? 'text-danger font-medium' : 'text-muted'}`}>
          {note}
        </Txt>
      ) : null}
    </View>
  );
}

type Props = Omit<TextInputProps, 'style'> & { label: string; error?: string; hint?: string; ref?: ComponentProps<typeof TextInput>['ref'] };

/** Ô nhập của trang quản trị, cao 48. Màn đăng nhập dùng TextField có ô biểu tượng. */
export function InputField({ label, error, hint, readOnly, onFocus, onBlur, ...input }: Props) {
  const noteId = useId();
  const [focus, setFocus] = useState(false);
  return (
    <FieldShell label={label} error={error} hint={hint} noteId={noteId}>
      <TextInput
        aria-label={label}
        aria-invalid={!!error}
        aria-describedby={error || hint ? noteId : undefined}
        readOnly={readOnly}
        placeholderTextColor={colors.muted}
        autoCorrect={false}
        onFocus={(e) => {
          setFocus(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocus(false);
          onBlur?.(e);
        }}
        style={{
          height: 48,
          minWidth: 0,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: error ? colors.danger : focus ? colors.main : colors.steel,
          backgroundColor: readOnly ? colors.frame : colors.surface,
          paddingHorizontal: 12,
          paddingVertical: 0,
          fontFamily: fonts.regular,
          fontSize: 16,
          color: colors.ink,
          // Đã có viền sáng riêng, xem TextField.
          outlineStyle: 'solid',
          outlineWidth: 0,
          boxShadow: focus ? `0 0 0 3px ${error ? colors.danger : colors.main}33` : undefined,
        }}
        {...input}
      />
    </FieldShell>
  );
}

type MoneyProps = Omit<Props, 'value' | 'onChange' | 'onChangeText'> & {
  value: number | null;
  onChange: (value: number | null) => void;
};

/** Ô số tiền: tự chấm hàng nghìn, rời ô thì hiện chữ đ. */
export function MoneyField({ value, onChange, ...props }: MoneyProps) {
  return <InputField {...props} {...useMoneyInput(value, onChange)} />;
}

/** Phần gõ số tiền, dùng lại được cho ô nhập nằm trong bảng. */
export function useMoneyInput(value: number | null, onChange: (value: number | null) => void) {
  const [typing, setTyping] = useState(false);
  const shown = value === null ? '' : money(value);
  return {
    // Đang gõ thì bỏ chữ đ, nếu không phím xóa chỉ xóa được chữ đ.
    value: typing ? shown.replace('đ', '') : shown,
    onChangeText: (text: string) => {
      const digits = text.replace(/\D/g, '').slice(0, 11);
      onChange(digits ? Number(digits) : null);
    },
    onFocus: () => setTyping(true),
    onBlur: () => setTyping(false),
    inputMode: 'numeric' as const,
  };
}
