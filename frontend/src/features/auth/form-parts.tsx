import type { ReactNode } from 'react';
import { type Control, Controller, type FieldPath, type FieldValues } from 'react-hook-form';
import { Pressable, View } from 'react-native';

import { RaisedButton } from '@/components/ui/raised-button';
import { TextField } from '@/components/ui/text-field';
import { Txt } from '@/components/ui/txt';

import { useAuthLayout } from './scene';

export function AuthForm({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  const { form } = useAuthLayout();
  return (
    <View style={{ gap: form.gap }}>
      <View>
        <Txt
          role="heading"
          aria-level={1}
          className="font-bold tracking-[-0.4px]"
          style={{ fontSize: form.title, lineHeight: Math.round(form.title * 1.25) }}>
          {title}
        </Txt>
        {subtitle && form.subtitle ? (
          <Txt
            className="mt-[2px] text-muted"
            style={{ fontSize: form.subtitle, lineHeight: Math.round(form.subtitle * 1.45) }}>
            {subtitle}
          </Txt>
        ) : null}
      </View>
      {children}
    </View>
  );
}

type FieldProps<T extends FieldValues> = Omit<
  React.ComponentProps<typeof TextField>,
  'value' | 'onChangeText' | 'height' | 'fontSize' | 'ref'
> & {
  control: Control<T>;
  name: FieldPath<T>;
  /** Chạy mỗi khi người dùng gõ, ví dụ để tắt dòng báo lỗi cũ. */
  onEdit?: () => void;
};

export function AuthField<T extends FieldValues>({ control, name, onEdit, error, ...field }: FieldProps<T>) {
  const { form } = useAuthLayout();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: f, fieldState }) => (
        <TextField
          {...field}
          ref={f.ref}
          value={f.value}
          onBlur={f.onBlur}
          onChangeText={(text) => {
            f.onChange(text);
            onEdit?.();
          }}
          error={fieldState.error?.message ?? error}
          height={form.field}
          fontSize={form.fieldFont}
        />
      )}
    />
  );
}

type ActionsProps = {
  link?: { label: string; onPress: () => void };
  button: { label: string; onPress: () => void; disabled?: boolean; busy?: boolean };
};

export function AuthActions({ link, button }: ActionsProps) {
  const { form } = useAuthLayout();
  return (
    <View className={`mt-[2px] flex-row items-center gap-[12px] ${link ? 'justify-between' : 'justify-end'}`}>
      {link ? (
        <Pressable role="link" onPress={link.onPress} className="shrink py-[10px]">
          <Txt className="text-[16px] leading-[22px] font-semibold text-main-ink underline">{link.label}</Txt>
        </Pressable>
      ) : null}
      <RaisedButton
        striped
        label={button.label}
        onPress={button.onPress}
        disabled={button.disabled}
        busy={button.busy}
        height={form.button}
        fontSize={form.buttonFont}
        minWidth={form.buttonMin}
        paddingX={form.buttonPad}
        radius={18}
        edge={6}
      />
    </View>
  );
}
