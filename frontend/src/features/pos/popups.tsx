import { type ReactNode, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { Chips } from '@/components/ui/choices';
import { FlatButton } from '@/components/ui/flat-button';
import { Icon } from '@/components/ui/icon';
import { InputField, MoneyField } from '@/components/ui/input-field';
import { Popup } from '@/components/ui/popup';
import { Txt } from '@/components/ui/txt';
import { PinEntry } from '@/features/kiosk/pin-entry';
import type { KioskPerson } from '@/features/kiosk/types';
import { money } from '@/lib/format';
import { colors } from '@/theme';

import { choicesOf, discountOf, heldCount, needsApproval, optionOf, type ProductCard, SHORTCUTS, setLineDiscount, totals } from './rules';
import type { Cart, Colleague, Discount, HeldOrder, PosService, SaleItem } from './types';

/** Nút Hủy nhỏ bên trái, nút chính chiếm phần còn lại. */
function Actions({ cancel = 'Hủy', label, disabled, danger, onCancel, onPress }: { cancel?: string; label: string; disabled?: boolean; danger?: boolean; onCancel: () => void; onPress: () => void }) {
  return (
    <>
      <FlatButton tall label={cancel} onPress={onCancel} />
      <View className="grow">
        <FlatButton tall kind={danger ? 'dangerFill' : 'primary'} label={label} disabled={disabled} onPress={onPress} />
      </View>
    </>
  );
}

const Note = ({ children }: { children: ReactNode }) => <Txt className="text-[18px] leading-[26px] text-muted">{children}</Txt>;

const PARTS = [
  { part: 'size', label: 'Size' },
  { part: 'color', label: 'Màu' },
  { part: 'volume', label: 'Dung tích' },
] as const;

export function VariantPopup({ card, held, onClose, onAdd }: { card: ProductCard; held: HeldOrder | null; onClose: () => void; onAdd: (item: SaleItem) => void }) {
  const [chosen, setChosen] = useState(() => card.items.find((i) => i.available > 0) ?? card.items[0]);
  const [picked, setPicked] = useState({ size: chosen.size, color: chosen.color, volume: chosen.volume });
  const found = card.items.find((i) => PARTS.every(({ part }) => i[part] === picked[part]));
  const left = found ? found.available + heldCount(held, found.id) : 0;

  function pick(part: 'size' | 'color' | 'volume', value: string) {
    const next = { ...picked, [part]: value };
    setPicked(next);
    const item = card.items.find((i) => PARTS.every((p) => i[p.part] === next[p.part]));
    if (item) setChosen(item);
  }

  return (
    <Popup
      visible
      width={560}
      title={card.name}
      onClose={onClose}
      actions={<Actions label="Thêm vào giỏ" disabled={left < 1} onCancel={onClose} onPress={() => found && onAdd(found)} />}>
      <View className="gap-[16px]">
        <Txt className="text-[18px] leading-[26px] font-semibold text-muted">{money(chosen.price)}</Txt>
        {PARTS.map(({ part, label }) => {
          const values = choicesOf(card.items, part);
          return values.length ? (
            <Chips key={part} label={label} options={values.map((v) => ({ value: v, label: v }))} value={picked[part] ?? null} onChange={(v) => pick(part, v)} />
          ) : null;
        })}
        <Txt role="status" className={`text-[17px] leading-[25px] font-semibold ${left > 0 ? 'text-success-ink' : 'text-danger'}`}>
          {!found ? 'Không có hàng với lựa chọn này.' : left > 0 ? `${optionOf(found)} còn bán được ${left}.` : `${optionOf(found)} đã hết hàng để bán.`}
        </Txt>
      </View>
    </Popup>
  );
}

type DiscountProps = {
  cart: Cart;
  items: SaleItem[];
  limitPct: number;
  /** null là giảm cả đơn. */
  itemId: string | null;
  onClose: () => void;
  onApply: (next: Cart) => void;
};

export function DiscountPopup({ cart, items, limitPct, itemId, onClose, onApply }: DiscountProps) {
  const line = cart.lines.find((l) => l.itemId === itemId);
  const item = items.find((i) => i.id === itemId);
  const before = line ? line.discount : cart.discount;
  const [kind, setKind] = useState<Discount['kind']>(before?.kind ?? 'percent');
  const [value, setValue] = useState<number | null>(before?.value ?? null);
  const discount = value ? { kind, value } : null;
  const next = line ? setLineDiscount(cart, line.itemId, discount) : { ...cart, discount };
  const sum = totals(cart, items);
  const base = line && item ? item.price * line.quantity : sum.subtotal - sum.lineDiscounts;
  const most = kind === 'percent' ? 100 : base;
  const error = (value ?? 0) > most ? `Giảm nhiều nhất ${kind === 'percent' ? '100%' : money(base)}.` : undefined;

  return (
    <Popup
      visible
      width={520}
      title={item ? `Giảm giá ${item.product}` : 'Giảm giá đơn'}
      onClose={onClose}
      actions={<Actions label={before && !discount ? 'Bỏ giảm giá' : 'Áp dụng'} disabled={!!error || (!before && !discount)} onCancel={onClose} onPress={() => onApply(next)} />}>
      <View className="gap-[16px] p-[3px]">
        <Chips
          bare
          label="Cách giảm"
          options={[{ value: 'percent', label: 'Theo %' }, { value: 'money', label: 'Theo tiền' }]}
          value={kind}
          onChange={(k) => {
            setKind(k);
            setValue(null);
          }}
        />
        {kind === 'percent' ? (
          <InputField
            key="percent"
            autoFocus
            label="Mức giảm (%)"
            inputMode="numeric"
            error={error}
            value={value === null ? '' : String(value)}
            onChangeText={(text) => {
              const digits = text.replace(/\D/g, '').slice(0, 3);
              setValue(digits ? Number(digits) : null);
            }}
            onSubmitEditing={() => !error && discount && onApply(next)}
          />
        ) : (
          <MoneyField key="money" autoFocus label="Số tiền giảm" error={error} value={value} onChange={setValue} onSubmitEditing={() => !error && discount && onApply(next)} />
        )}
        {!error && needsApproval(next, items, limitPct) ? <Banner warn>{`Trên ${limitPct}% cần Quản lý nhập PIN duyệt.`}</Banner> : null}
        <View className="gap-[8px]">
          <View className="flex-row items-center justify-between">
            <Note>Giảm</Note>
            <Txt className="text-[18px] leading-[26px]">{`−${money(error ? 0 : discountOf(discount, base))}`}</Txt>
          </View>
          <View className="flex-row items-center justify-between">
            <Txt className="text-[18px] leading-[26px] font-semibold">Cần thanh toán</Txt>
            <Txt className="text-[25px] leading-[36px] font-bold">{money(error ? sum.total : totals(next, items).total)}</Txt>
          </View>
        </View>
      </View>
    </Popup>
  );
}

type ManagerProps = { cart: Cart; items: SaleItem[]; limitPct: number; sellerId: string; onClose: () => void; onToken: (token: string) => Promise<string | null>; onDone: () => void };

/** Quản lý nhập PIN ngay trên màn bán. Người bán không tự duyệt cho mình (FR-POS-06). */
export function ManagerPopup({ cart, items, limitPct, sellerId, onClose, onToken, onDone }: ManagerProps) {
  const [failure, setFailure] = useState<{ text: string; count: number }>({ text: '', count: 0 });
  const { discount, subtotal } = totals(cart, items);
  const percent = String(Math.round((discount * 1000) / subtotal) / 10).replace('.', ',');
  return (
    <Popup visible title="Quản lý duyệt giảm giá" closeLabel="Hủy" onClose={onClose}>
      <View className="gap-[16px]">
        <Banner warn>{`Giảm ${percent}% (${money(discount)}), vượt ngưỡng ${limitPct}%.`}</Banner>
        {failure.text ? <Banner error>{failure.text}</Banner> : null}
        <PinEntry
          key={failure.count}
          purpose="MANAGER_APPROVAL"
          hint="Quản lý nhập PIN 6 số"
          refuse={(person) => (person.id === sellerId ? 'Người đang bán không tự duyệt được, nhờ Quản lý khác nhé.' : null)}
          onDone={async (_, token) => {
            const text = await onToken(token);
            if (text) setFailure((f) => ({ text, count: f.count + 1 }));
            else onDone();
          }}
        />
      </View>
    </Popup>
  );
}

type AdvisorProps = { service: PosService; seller: KioskPerson; value: string; onClose: () => void; onPick: (person: Colleague) => void };

export function AdvisorPopup({ service, seller, value, onClose, onPick }: AdvisorProps) {
  const [people, setPeople] = useState<Colleague[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [picked, setPicked] = useState(value);
  useEffect(() => {
    let open = true;
    service.advisors().then((p) => open && setPeople(p), () => open && setFailed(true));
    return () => {
      open = false;
    };
  }, [service]);
  const list: Colleague[] = [{ id: seller.id, name: seller.name }, ...(people ?? []).filter((p) => p.id !== seller.id)];
  const chosen = list.find((p) => p.id === picked);

  return (
    <Popup
      visible
      title="Người tư vấn đơn này"
      onClose={onClose}
      actions={
        <>
          <FlatButton label="Hủy" onPress={onClose} />
          <FlatButton kind="primary" label="Chọn" disabled={!chosen} onPress={() => chosen && onPick(chosen)} />
        </>
      }>
      <View role="radiogroup" aria-label="Người tư vấn" className="gap-[16px]">
        {list.map((person) => {
          const active = person.id === picked;
          return (
            <Pressable
              key={person.id}
              role="radio"
              aria-checked={active}
              onPress={() => setPicked(person.id)}
              style={{ outlineColor: colors.main }}
              className={`min-h-[68px] flex-row items-center rounded-[12px] border px-[12px] ${active ? 'border-ink bg-main-soft' : 'border-field-off bg-surface hover:border-main'}`}>
              <View className="min-w-0 flex-1">
                <Txt className="text-[16px] leading-[22px] font-semibold">{person.name}</Txt>
                <Txt className="text-[14px] leading-[20px] text-muted">{person.id === seller.id ? 'Thu ngân đang bán' : 'Đang trong ca'}</Txt>
              </View>
              {active ? <Icon name="check" size={24} /> : null}
            </Pressable>
          );
        })}
        {failed ? (
          <Txt role="alert" className="text-[16px] leading-[22px] font-semibold text-danger">Chưa lấy được danh sách người đang trong ca. Đóng rồi mở lại để thử nhé.</Txt>
        ) : people ? null : (
          <Txt className="text-[16px] leading-[22px] text-muted">Đang tải…</Txt>
        )}
        <Txt className="text-[14px] leading-[20px] text-muted">Hoa hồng của đơn tính cho người được chọn. Thanh toán xong thì không đổi được.</Txt>
      </View>
    </Popup>
  );
}

type AskProps = { title: string; text: string; label: string; cancel?: string; onClose: () => void; onYes: () => void };

/** Hỏi lại trước khi xóa. */
export function AskPopup({ title, text, label, cancel, onClose, onYes }: AskProps) {
  return (
    <Popup visible title={title} onClose={onClose} actions={<Actions danger cancel={cancel} label={label} onCancel={onClose} onPress={onYes} />}>
      <Note>{text}</Note>
    </Popup>
  );
}

export function InfoPopup({ title, text, onClose }: { title: string; text: string; onClose: () => void }) {
  return (
    <Popup visible title={title} closeLabel="Đóng" onClose={onClose}>
      <Note>{text}</Note>
    </Popup>
  );
}

export function ShortcutPopup({ onClose }: { onClose: () => void }) {
  return (
    <Popup visible title="Phím tắt" closeLabel="Đóng" onClose={onClose}>
      <View className="gap-[8px]">
        {SHORTCUTS.map(({ key, label }) => (
          <View key={key} className="min-h-[44px] flex-row items-center gap-[16px]">
            <View className="min-w-[56px] items-center rounded-[8px] border border-steel bg-surface px-[10px] py-[4px]">
              <Txt className="text-[16px] leading-[22px] font-semibold">{key}</Txt>
            </View>
            <Txt className="text-[18px] leading-[26px]">{label}</Txt>
          </View>
        ))}
      </View>
    </Popup>
  );
}

/** Phiên PIN hết hạn: nhập lại mã, giỏ vẫn còn. */
export function AgainPopup({ seller, onLeave, onDone }: { seller: KioskPerson; onLeave: () => void; onDone: (session: string) => void }) {
  return (
    <Popup visible title="Nhập lại mã để bán tiếp" closeLabel="Bỏ giỏ và về máy quầy" onClose={onLeave}>
      <PinEntry
        hint={`${seller.name} nhập mã, giỏ hàng vẫn còn.`}
        refuse={(person) => (person.id === seller.id ? null : `Đây là giỏ của ${seller.name}.`)}
        onDone={(_, session) => onDone(session)}
      />
    </Popup>
  );
}

export function BlockedPopup({ title, children, onLeave }: { title: string; children: ReactNode; onLeave: () => void }) {
  return (
    <Popup visible width={520} title={title} badge={<Icon name="lock" size={32} color={colors.amber} />} closeLabel="Về máy quầy" onClose={onLeave}>
      <View className="gap-[12px]">{children}</View>
    </Popup>
  );
}
export { Note };
