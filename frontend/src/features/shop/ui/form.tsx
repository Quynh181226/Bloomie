import { type Control, Controller, type FieldPath, type FieldValues } from 'react-hook-form';
import { View } from 'react-native';

import { SelectField } from '@/components/ui/choices';
import { InputField } from '@/components/ui/input-field';

type Base<T extends FieldValues> = { control: Control<T>; name: FieldPath<T>; label: string };

/** Ô nhập nối với biểu mẫu. Đặt trong hàng ngang thì tự chia đều. */
export function Field<T extends FieldValues>({ control, name, ...input }: Base<T> & Omit<React.ComponentProps<typeof InputField>, 'value' | 'onChangeText' | 'error'>) {
  return (
    <View className="md:min-w-0 md:flex-1">
      <Controller
        control={control}
        name={name}
        render={({ field, fieldState }) => (
          <InputField {...input} ref={field.ref} value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={fieldState.error?.message} />
        )}
      />
    </View>
  );
}

export function Select<T extends FieldValues>({ control, name, label, options }: Base<T> & { options: string[] }) {
  return (
    <View className="md:min-w-0 md:flex-1">
      <Controller
        control={control}
        name={name}
        render={({ field }) => <SelectField label={label} options={options.map((value) => ({ value, label: value }))} value={field.value || null} onChange={field.onChange} />}
      />
    </View>
  );
}
