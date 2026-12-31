import { Pressable, ScrollView, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { RaisedButton } from '@/components/ui/raised-button';
import { money } from '@/lib/format';
import { colors } from '@/theme';

import { LinkText, SquareButton, T, useScale } from './parts';
import { discountOf, lineAmount, lotsOf, monthOf, optionOf, setQuantity, totals } from './rules';
import type { CartLine } from './types';
import type { CounterState } from './use-counter';

type Props = {
  state: CounterState;
  advisorName: string;
  onHeld: () => void;
  onClear: () => void;
  onAdvisor: () => void;
  onDiscount: (itemId: string | null) => void;
  onManager: () => void;
  onHold: () => void;
  onPay: () => void;
};

/** Nửa phải W-10: giỏ hàng, tiền và hai nút cuối. */
export function CartPanel({ state, advisorName, onHeld, onClear, onAdvisor, onDiscount, onManager, onHold, onPay }: Props) {
  const s = useScale();
  const { cart, items, over, busy, data, notice, needsManager, limitPct } = state;
  const sum = totals(cart, items);
  const empty = !cart.lines.length;
  const heldCount = (data?.held ?? []).filter((o) => o.id !== cart.heldId).length;
  const first = over[0] && items.find((i) => i.id === over[0].itemId);
  const warning = notice || (first ? `Giảm ${first.product} về ${over[0].left} mới thanh toán được.` : '');

  return (
    <View className="border border-field-off bg-frame" style={{ width: s(530), gap: s(14), padding: s(20), borderRadius: s(20) }}>
      <View className="flex-row items-center" style={{ gap: s(18) }}>
        <View className="min-w-0 flex-1">
          <T size={23} role="heading" className="font-bold">{empty ? 'Giỏ hàng' : `Giỏ hàng · ${cart.lines.length} món`}</T>
        </View>
        <Pressable
          role="button"
          aria-label={`${heldCount} đơn chờ`}
          onPress={onHeld}
          hitSlop={8}
          className="flex-row items-center rounded-[8px]"
          style={{ gap: s(8), outlineColor: colors.main }}>
          <View className="items-center justify-center rounded-full bg-main" style={{ width: s(28), height: s(28) }}>
            <T size={17} className="font-bold text-white">{heldCount}</T>
          </View>
          <T size={19} className="font-semibold text-main-edge">đơn chờ</T>
          <Icon name="chevron-down" size={s(20)} color={colors['main-edge']} />
        </Pressable>
        {empty ? null : <LinkText label="Xóa giỏ" size={19} className="font-semibold text-danger" onPress={onClear} />}
      </View>

      <Pressable
        role="button"
        aria-label={`Người tư vấn, ${advisorName}`}
        onPress={onAdvisor}
        className="flex-row items-center justify-between border border-field bg-surface hover:border-main"
        style={{ height: s(57), paddingHorizontal: s(18), borderRadius: s(15), outlineColor: colors.main }}>
        <T size={19} className="text-muted">Người tư vấn</T>
        <T size={19} className="font-medium">{advisorName}</T>
      </Pressable>

      {empty ? (
        <View className="flex-1 items-center justify-center" style={{ gap: s(6) }}>
          <T size={22} className="font-semibold">Giỏ đang trống</T>
          <T size={18} className="text-center text-muted">Quét mã vạch hoặc chạm vào hàng để thêm.</T>
        </View>
      ) : (
        <ScrollView className="flex-1" contentContainerStyle={{ gap: s(14) }} keyboardShouldPersistTaps="always">
          {cart.lines.map((line) => (
            <Line key={line.itemId} line={line} state={state} onDiscount={() => onDiscount(line.itemId)} />
          ))}
        </ScrollView>
      )}

      {warning ? <T size={17} role="alert" className="font-semibold text-danger">{warning}</T> : null}
      <View style={{ gap: s(8) }}>
        <Row label="Tạm tính" value={money(sum.subtotal)} />
        {sum.lineDiscounts ? <Row label="Giảm theo món" value={`−${money(sum.lineDiscounts)}`} /> : null}
        {empty ? null : cart.discount ? (
          <Pressable role="button" aria-label="Sửa giảm giá đơn" onPress={() => onDiscount(null)} className="rounded-[6px] hover:underline" style={{ outlineColor: colors.main }}>
            <Row
              label={cart.discount.kind === 'percent' ? `Giảm giá ${cart.discount.value}%` : 'Giảm giá đơn'}
              value={`−${money(sum.orderDiscount)}`}
            />
          </Pressable>
        ) : (
          <View className="flex-row">
            <LinkText label="Giảm giá đơn" size={18} onPress={() => onDiscount(null)} />
          </View>
        )}
        {needsManager ? (
          <View className="flex-row">
            <LinkText label={`Giảm trên ${limitPct}%, bấm để Quản lý nhập PIN`} size={17} className="font-semibold text-amber" onPress={onManager} />
          </View>
        ) : sum.discount * 100 > sum.subtotal * limitPct ? (
          <T size={17} className="font-semibold text-success-ink">Quản lý đã duyệt giảm giá</T>
        ) : null}
      </View>
      <View className="flex-row items-center justify-between">
        <T size={22} className="font-bold">Cần thanh toán</T>
        <T size={28} className="font-bold">{money(sum.total)}</T>
      </View>

      <View className="flex-row" style={{ gap: s(13) }}>
        <RaisedButton
          kind="secondary"
          label="Lưu đơn chờ"
          height={s(80)}
          radius={s(22)}
          fontSize={s(19)}
          minWidth={s(180)}
          paddingX={s(18)}
          disabled={empty || busy || !!over.length}
          onPress={onHold}
        />
        <PayButton total={sum.total} disabled={empty || !!over.length} onPress={onPay} />
      </View>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between">
      <T size={18} className="text-muted">{label}</T>
      <T size={18}>{value}</T>
    </View>
  );
}

/** Nút cao 80, chữ ở trên, số tiền ở dưới (design-system.md). */
function PayButton({ total, disabled, onPress }: { total: number; disabled: boolean; onPress: () => void }) {
  const s = useScale();
  return (
    <Pressable
      role="button"
      aria-label={`Thanh toán ${money(total)}`}
      disabled={disabled}
      onPress={onPress}
      className={`min-w-0 flex-1 items-center justify-center ${disabled ? 'bg-field-off' : 'bg-main hover:opacity-95 active:translate-y-[3px]'}`}
      style={{
        height: s(75), borderRadius: s(22), outlineColor: colors.main,
        boxShadow: disabled ? undefined : `0 5px 0 ${colors['main-edge']}`,
      }}>
      <T size={disabled ? 21 : 15} className={`font-semibold ${disabled ? 'text-muted' : 'text-white'}`}>Thanh toán</T>
      {disabled ? null : <T size={21} className="font-bold text-white">{money(total)}</T>}
    </Pressable>
  );
}

function Line({ line, state, onDiscount }: { line: CartLine; state: CounterState; onDiscount: () => void }) {
  const s = useScale();
  const { cart, items, over, open, change } = state;
  const item = items.find((i) => i.id === line.itemId);
  if (!item) return null;
  const left = over.find((o) => o.itemId === line.itemId)?.left;
  const amount = lineAmount(line, items);
  const off = discountOf(line.discount, amount);
  const option = optionOf(item);
  const set = (quantity: number) => change(setQuantity(cart, item.id, quantity));

  return (
    <View
      aria-label={[item.product, option].filter(Boolean).join(' · ')}
      className={`border bg-surface ${left === undefined ? 'border-field-off' : 'border-danger'}`}
      style={{ gap: s(9), padding: s(15), borderRadius: s(15) }}>
      <View className="flex-row items-start justify-between" style={{ gap: s(12) }}>
        <View className="min-w-0 flex-1"><T size={19} className="font-semibold">{item.product}</T></View>
        <T size={19} className="font-bold">{money(amount)}</T>
      </View>
      <View className="flex-row flex-wrap items-center" style={{ columnGap: s(10), rowGap: s(6) }}>
        {option || left !== undefined ? (
          <T size={17} className={left === undefined ? 'text-muted' : 'text-danger'}>
            {[option, left === undefined ? '' : `còn bán được ${left}`].filter(Boolean).join(' · ')}
          </T>
        ) : null}
        {lotsOf(item, line.quantity, open).map((lot, _, all) => (
          <View key={lot.lotNo} className="rounded-full bg-flat" style={{ paddingHorizontal: s(13), paddingVertical: s(4) }}>
            <T size={15} className="font-semibold text-muted">
              {`${all.length > 1 ? `${lot.quantity} × ` : ''}Lô ${lot.lotNo} · hạn ${monthOf(lot.expiry)}`}
            </T>
          </View>
        ))}
      </View>
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center" style={{ gap: s(13) }}>
          <SquareButton icon="minus" label={`Bớt ${item.product}`} disabled={line.quantity <= 1} onPress={() => set(line.quantity - 1)} />
          <View className="items-center" style={{ minWidth: s(14) }}><T size={19} className="font-semibold">{line.quantity}</T></View>
          <SquareButton icon="plus" label={`Thêm ${item.product}`} onPress={() => set(line.quantity + 1)} />
        </View>
        <View className="flex-row items-center" style={{ gap: s(18) }}>
          <LinkText label={off ? `Giảm ${money(off)}` : 'Giảm giá'} size={18} onPress={onDiscount} />
          <SquareButton danger icon="trash" label={`Xóa ${item.product}`} onPress={() => set(0)} />
        </View>
      </View>
    </View>
  );
}
