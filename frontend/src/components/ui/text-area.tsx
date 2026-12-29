import { type ComponentProps, useId, useState } from 'react';
import { TextInput, type TextInputProps } from 'react-native';

import { colors, fonts } from '@/theme';

import { FieldShell } from './input-field';

type AreaProps = Omit<TextInputProps, 'style' | 'multiline'> & { label: string; /** Tên đọc cho trình đọc màn hình khi nhãn chưa đủ rõ. */ accessibleLabel?: string; error?: string; ref?: ComponentProps<typeof TextInput>['ref'] };

/** Ô nhập nhiều dòng. */
export function TextArea({ label, accessibleLabel = label, error, ...input }: AreaProps) {
  const noteId = useId();
  const [focus, setFocus] = useState(false);
  return (
    <FieldShell label={label} error={error} noteId={noteId}>
      <TextInput
        multiline
        aria-label={accessibleLabel}
        aria-invalid={!!error}
        aria-describedby={error ? noteId : undefined}
        placeholderTextColor={colors.muted}
        maxLength={1000}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        style={{
          minHeight: 96, borderRadius: 12, borderWidth: 1, borderColor: error ? colors.danger : focus ? colors.main : colors.steel, backgroundColor: colors.surface, padding: 14,
          fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, color: colors.ink, outlineStyle: 'solid', outlineWidth: 0,
          boxShadow: focus ? `0 0 0 3px ${error ? colors.danger : colors.main}33` : undefined,
        }}
        {...input}
      />
    </FieldShell>
  );
}
