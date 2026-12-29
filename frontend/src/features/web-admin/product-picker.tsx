import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { InputField } from '@/components/ui/input-field';
import { Popup } from '@/components/ui/popup';
import { Txt } from '@/components/ui/txt';
import { money } from '@/lib/format';
import { colors } from '@/theme';

import { Hint, ProductPicture } from './parts';
import { matches, shownName } from './rules';
import type { WebProduct } from './types';

const SHOWN = 8;

/** Hộp tìm và chọn một sản phẩm. */
export function ProductPicker({ title, products, empty, onPick, onClose }: { title: string; products: WebProduct[]; empty: string; onPick: (product: WebProduct) => void; onClose: () => void }) {
  const [text, setText] = useState('');
  const found = products.filter((p) => matches(text, p.name, p.webName, p.category));
  return (
    <Popup visible title={title} onClose={onClose}>
      <View className="gap-[8px]">
        <InputField label="Tìm sản phẩm" placeholder="Tên hoặc nhóm hàng" autoCapitalize="none" value={text} onChangeText={setText} />
        {found.slice(0, SHOWN).map((p) => (
          <Pressable
            key={p.id} role="button" onPress={() => onPick(p)} style={{ outlineColor: colors.main }}
            className="flex-row items-center gap-[12px] rounded-[8px] p-[6px] hover:bg-main-soft active:bg-main-soft">
            <ProductPicture product={p} />
            <View className="flex-1">
              <Txt className="text-[16px] leading-[22px] font-semibold">{shownName(p)}</Txt>
              <Txt className="text-[14px] leading-[20px] text-muted">{`${p.category} · ${money(p.price)}`}</Txt>
            </View>
          </Pressable>
        ))}
        {found.length ? null : <Hint>{products.length ? 'Không có sản phẩm nào khớp.' : empty}</Hint>}
        {found.length > SHOWN ? <Hint>{`Còn ${found.length - SHOWN} sản phẩm nữa, gõ tên để tìm.`}</Hint> : null}
      </View>
    </Popup>
  );
}
