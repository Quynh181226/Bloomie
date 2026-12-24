import { type Ref, useId, useState } from 'react';
import { Pressable, TextInput, type TextInputInstance, type TextInputProps, View } from 'react-native';

import { colors, fonts } from '@/theme';

import { Icon } from './icon';
import type { IconName } from './icons';
import { Txt } from './txt';

type Props = Omit<TextInputProps, 'style' | 'secureTextEntry'> & {
  ref?: Ref<TextInputInstance>;
  label: string;
  icon: IconName;
  /** Ô mật khẩu: che chữ, có nút hiện hoặc ẩn. */
  password?: boolean;
  /** Che chữ nhưng không có nút hiện, dùng cho mã PIN. */
  masked?: boolean;
  /** Chữ báo lỗi dưới ô. Truyền true để chỉ đổi màu ô. */
  error?: string | boolean;
  hint?: string;
  /** Ô mờ khi tài khoản đang bị khóa. */
  dimmed?: boolean;
  height?: number;
  fontSize?: number;
};

export function TextField({
  ref,
  label,
  icon,
  password = false,
  masked = false,
  error,
  hint,
  dimmed = false,
  height = 56,
  fontSize = 16.5,
  onFocus,
  onBlur,
  ...input
}: Props) {
  const id = useId();
  const [focus, setFocus] = useState(false);
  const [shown, setShown] = useState(false);
  const accent = error ? colors.danger : dimmed ? colors.steel : colors.main;
  const border = error ? colors.danger : focus ? colors.main : dimmed ? colors.steel : colors.field;
  const note = typeof error === 'string' ? error : hint;

  return (
    <View>
      <Txt nativeID={`${id}-l`} className="mb-[6px] text-[14.5px] leading-[21px] font-semibold">
        {label}
      </Txt>
      <View
        style={{
          height,
          flexDirection: 'row',
          alignItems: 'center',
          borderRadius: 14,
          borderWidth: 1.5,
          borderColor: border,
          backgroundColor: dimmed ? colors['field-off'] : '#FFFFFF',
          overflow: 'hidden',
          boxShadow: focus ? `0 0 0 3px ${accent}33` : undefined,
        }}>
        <View
          style={{
            width: 52,
            alignSelf: 'stretch',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: accent,
          }}>
          <Icon name={icon} color="#FFFFFF" />
        </View>
        <TextInput
          ref={ref}
          aria-label={label}
          aria-invalid={!!error}
          aria-describedby={note ? `${id}-n` : undefined}
          placeholderTextColor="#6B7280"
          secureTextEntry={(password && !shown) || masked}
          autoCapitalize="none"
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
            flex: 1,
            minWidth: 0,
            alignSelf: 'stretch',
            paddingLeft: 14,
            paddingRight: password ? 0 : 14,
            paddingVertical: 0,
            fontFamily: fonts.regular,
            fontSize,
            color: dimmed ? colors.muted : colors.ink,
            // Đã có viền sáng riêng. Để 'solid' vì kiểu 'auto' vẫn bị trình duyệt vẽ dù bề dày bằng 0.
            outlineStyle: 'solid',
            outlineWidth: 0,
          }}
          {...input}
        />
        {password && !dimmed ? (
          <Pressable
            role="button"
            aria-label={shown ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            onPress={() => setShown(!shown)}
            className="w-[50px] items-center justify-center self-stretch">
            <Icon name={shown ? 'eye-off' : 'eye'} color="#6A728A" />
          </Pressable>
        ) : null}
      </View>
      {note ? (
        <Txt
          nativeID={`${id}-n`}
          role={error ? 'alert' : undefined}
          className={`mt-[5px] text-[14px] leading-[20px] ${error ? 'text-danger font-medium' : 'text-muted'}`}>
          {note}
        </Txt>
      ) : null}
    </View>
  );
}
