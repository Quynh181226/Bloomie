import { Pressable, View } from 'react-native';

import { Txt } from '@/components/ui/txt';
import { colors } from '@/theme';

import { itemName } from './rules';
import type { StockItem } from './types';

const SHOWN = 6;

/** Danh sách món khớp với chữ đang gõ, bấm để thêm vào bảng. */
export function Found({ items, empty, onPick }: { items: StockItem[]; empty: string; onPick: (item: StockItem) => void }) {
  if (!items.length)
    return (
      <Txt role="status" className="text-[16px] leading-[22px] text-muted">
        {empty}
      </Txt>
    );
  return (
    <View role="list" aria-label="Món tìm thấy" className="overflow-hidden rounded-[12px] border border-steel bg-surface">
      {items.slice(0, SHOWN).map((item) => (
        <Pressable
          key={item.id}
          role="button"
          aria-label={`Thêm ${itemName(item)}`}
          onPress={() => onPick(item)}
          style={{ outlineColor: colors.main }}
          className="min-h-[48px] flex-row flex-wrap items-center justify-between gap-x-[12px] px-[12px] py-[8px] hover:bg-main-soft active:bg-main-soft">
          <Txt className="text-[16px] leading-[22px] font-semibold">{itemName(item)}</Txt>
          <Txt className="text-[14px] leading-[20px] text-muted">{item.sku}</Txt>
        </Pressable>
      ))}
      {items.length > SHOWN ? (
        <Txt className="px-[12px] py-[8px] text-[14px] leading-[20px] text-muted">
          Còn {items.length - SHOWN} món nữa, gõ thêm để tìm.
        </Txt>
      ) : null}
    </View>
  );
}
