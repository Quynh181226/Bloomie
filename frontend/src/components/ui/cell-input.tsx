import { useState } from 'react';
import { TextInput, type TextInputProps } from 'react-native';

import { colors, fonts } from '@/theme';

type Props = Omit<TextInputProps, 'style'> & {
  label: string;
  bad?: boolean;
  right?: boolean;
  /** Luôn có viền, cho bảng mà ô nào cũng phải điền. */
  boxed?: boolean;
};

/** Ô sửa ngay trong bảng: nhìn như chữ thường, bấm vào mới hiện viền. */
export function CellInput({ label, bad, right, boxed, onFocus, onBlur, ...input }: Props) {
  const [focus, setFocus] = useState(false);
  const strong = bad ? colors.danger : colors.main;
  return (
    <TextInput
      aria-label={label}
      aria-invalid={bad}
      autoCorrect={false}
      placeholderTextColor={colors.muted}
      onFocus={(e) => {
        setFocus(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocus(false);
        onBlur?.(e);
      }}
      {...input}
      style={{
        height: 40,
        minWidth: 0,
        marginHorizontal: boxed ? -2 : -6,
        paddingHorizontal: 5,
        paddingVertical: 0,
        borderWidth: 1,
        borderRadius: 8,
        borderColor: focus || (boxed && bad) ? strong : boxed ? colors.steel : 'transparent',
        backgroundColor: focus || boxed ? colors.surface : 'transparent',
        fontFamily: bad ? fonts.semibold : fonts.regular,
        fontSize: 16,
        color: bad ? colors.danger : colors.ink,
        textAlign: right ? 'right' : 'left',
        outlineStyle: 'solid',
        outlineWidth: 0,
      }}
    />
  );
}
