import { type RefObject, useState } from 'react';
import { Pressable, ScrollView, TextInput, type TextInputInstance, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { INDUSTRY_NAMES } from '@/features/products/types';
import { money } from '@/lib/format';
import { colors, fonts } from '@/theme';

import { T, useScale } from './parts';
import { SalePicture } from './picture';
import { groupProducts, onlyItem, type ProductCard, searchSale } from './rules';
import type { Counter, SaleItem } from './types';

type Tab = 'popular' | 'all' | SaleItem['industry'];
const TABS: { value: Tab; label: string }[] = [
  { value: 'popular', label: 'Hay bán' },
  { value: 'all', label: 'Tất cả' },
  { value: 'fashion', label: INDUSTRY_NAMES.fashion },
  { value: 'accessory', label: INDUSTRY_NAMES.accessory },
  { value: 'cosmetic', label: INDUSTRY_NAMES.cosmetic },
];

type Props = {
  counter: Counter;
  searchRef: RefObject<TextInputInstance | null>;
  onItem: (item: SaleItem) => void;
  /** Hàng có nhiều biến thể thì hỏi chọn cái nào. */
  onProduct: (card: ProductCard) => void;
};

/** Nửa trái W-10: ô quét hoặc tìm, tab nhóm hàng và thẻ hàng. */
export function Goods({ counter, searchRef, onItem, onProduct }: Props) {
  const s = useScale();
  const [text, setText] = useState('');
  const [note, setNote] = useState('');
  const [picked, setPicked] = useState<Tab | null>(null);
  // Cửa hàng mới chưa bán gì thì chưa có hàng hay bán.
  const tab = picked ?? (counter.popular.length ? 'popular' : 'all');
  const searching = text.trim() !== '';
  const cards = searching ? groupProducts(searchSale(counter.items, text)) : cardsOf(counter, tab);

  function submit(typed: string) {
    if (!typed.trim()) return;
    const item = onlyItem(counter.items, typed);
    if (item) {
      onItem(item);
      setText('');
    } else if (!searchSale(counter.items, typed).length) {
      // Xóa ô để lần quét sau không bị nối vào mã cũ.
      setNote(`Không có SKU ${typed.trim()}`);
      setText('');
    }
  }

  return (
    <View className="min-w-0 flex-1" style={{ gap: s(18) }}>
      <View className="flex-row items-center border-main bg-surface" style={{ height: s(59), gap: s(13), paddingHorizontal: s(18), borderRadius: s(15), borderWidth: 1.9 }}>
        <Icon name="search" size={s(26)} color={colors.muted} strokeWidth={1.7} />
        <TextInput
          ref={searchRef}
          autoFocus
          value={text}
          onChangeText={(next) => {
            setText(next);
            setNote('');
          }}
          onSubmitEditing={(e) => submit(e.nativeEvent.text)}
          // Bản web chỉ hiểu blurOnSubmit. Mất con trỏ sau Enter thì mã quét liền sau bị rơi.
          blurOnSubmit={false}
          autoCorrect={false}
          autoCapitalize="none"
          aria-label="Quét mã vạch hoặc gõ tên, SKU"
          placeholder="Quét mã vạch hoặc gõ tên, SKU"
          placeholderTextColor={colors.muted}
          style={{
            flex: 1, minWidth: 0, alignSelf: 'stretch', padding: 0, fontFamily: fonts.regular, fontSize: s(19), color: colors.ink,
            // Khung ngoài luôn có viền đậm vì ô này lúc nào cũng nhận chữ.
            outlineStyle: 'solid', outlineWidth: 0,
          }}
        />
        {searching ? (
          <Pressable role="button" aria-label="Xóa chữ đang tìm" hitSlop={12} onPress={() => setText('')}>
            <Icon name="x" size={s(22)} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>

      <View className="flex-row items-center justify-between" style={{ gap: s(16) }}>
        <View role="tablist" aria-label="Nhóm hàng" className="flex-row" style={{ gap: s(8) }}>
          {TABS.map(({ value, label }) => {
            const active = !searching && value === tab;
            return (
              <Pressable
                key={value}
                role="tab"
                aria-selected={active}
                onPress={() => {
                  setPicked(value);
                  setText('');
                }}
                style={{ paddingHorizontal: s(15), paddingTop: s(8), paddingBottom: s(13), outlineColor: colors.main }}
                className="rounded-[8px] hover:bg-main-soft">
                <T size={19} className={active ? 'font-semibold text-main-edge' : 'font-medium text-muted'}>{label}</T>
                {active ? <View className="absolute bottom-0 rounded-t-[4px] bg-main" style={{ left: s(10), right: s(10), height: s(4.5) }} /> : null}
              </Pressable>
            );
          })}
        </View>
        <View className="min-w-0 shrink">
          {note ? <T size={18} role="alert" lines={1} className="font-semibold text-danger">{note}</T> : null}
        </View>
      </View>

      <ScrollView className="flex-1" keyboardShouldPersistTaps="always">
        <View className="flex-row flex-wrap" style={{ margin: -s(9) }}>
          {cards.map((card) => (
            <View key={card.id} className="w-1/3" style={{ padding: s(9) }}>
              <Card card={card} onPress={() => (card.items.length === 1 ? onItem(card.items[0]) : onProduct(card))} />
            </View>
          ))}
        </View>
        {cards.length ? null : <T size={18} className="text-muted">{searching ? 'Không thấy hàng nào khớp.' : 'Nhóm này chưa có hàng.'}</T>}
      </ScrollView>
    </View>
  );
}

function cardsOf({ items, popular }: Counter, tab: Tab) {
  if (tab === 'all') return groupProducts(items);
  if (tab !== 'popular') return groupProducts(items.filter((i) => i.industry === tab));
  const cards = new Map(groupProducts(items).map((c) => [c.id, c]));
  return popular.flatMap((id) => cards.get(id) ?? []);
}

function Card({ card, onPress }: { card: ProductCard; onPress: () => void }) {
  const s = useScale();
  const left = card.available > 0 ? `Còn ${card.available}` : 'Hết hàng';
  return (
    <Pressable
      role="button"
      aria-label={`${card.name}, ${card.options}, ${money(card.price)}, ${left}`}
      onPress={onPress}
      className="border border-field-off bg-surface hover:border-main active:bg-frame"
      style={{ gap: s(5), padding: s(15), borderRadius: s(18), outlineColor: colors.main }}>
      <SalePicture card={card} />
      <T size={19} lines={1} className="font-semibold">{card.name}</T>
      <T size={17} lines={1} className="text-muted">{card.options || ' '}</T>
      <View className="flex-row items-start justify-between">
        <T size={19} className="font-bold">{`${card.mixedPrice ? 'Từ ' : ''}${money(card.price)}`}</T>
        <T size={17} className={`font-semibold ${card.available > 0 ? 'text-success-ink' : 'text-muted'}`}>{left}</T>
      </View>
    </Pressable>
  );
}
