import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { colors, fonts } from '@/theme';

type Props = { value: string; onChange: (text: string) => void; onSubmit: () => void; onClear: () => void; clearLabel: string; autoFocus?: boolean };

/** Ô gõ từ khóa, bấm Enter để tìm. */
export function SearchBox({ value, onChange, onSubmit, onClear, clearLabel, autoFocus }: Props) {
  const [focus, setFocus] = useState(false);
  return (
    <View
      className={`h-[48px] flex-row items-center gap-[10px] rounded-[12px] border-2 bg-surface pl-[16px] pr-[2px] ${focus || value ? 'border-main' : 'border-steel'}`}>
      <Icon name="search" size={20} />
      <TextInput
        aria-label="Tìm tên, nhãn hàng"
        placeholder="Tìm tên, nhãn hàng"
        placeholderTextColor={colors.muted}
        value={value}
        onChangeText={onChange}
        onSubmitEditing={onSubmit}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        autoFocus={autoFocus}
        autoCorrect={false}
        enterKeyHint="search"
        maxLength={80}
        className="h-full min-w-0 flex-1"
        style={{ fontFamily: fonts.regular, fontSize: 16, color: colors.ink, outlineStyle: 'solid', outlineWidth: 0 }}
      />
      {value || autoFocus ? (
        <Pressable role="button" aria-label={clearLabel} onPress={onClear} style={{ outlineColor: colors.main }} className="h-[44px] w-[44px] items-center justify-center rounded-[10px] hover:bg-main-soft">
          <Icon name="x" size={18} />
        </Pressable>
      ) : null}
    </View>
  );
}
