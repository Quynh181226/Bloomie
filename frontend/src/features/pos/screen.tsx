import { useRouter } from 'expo-router';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Pressable, type TextInputInstance, View } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { Icon } from '@/components/ui/icon';
import { RaisedButton } from '@/components/ui/raised-button';
import { Toast } from '@/components/ui/toast';
import { clock, useNow } from '@/features/auth/use-now';
import { kioskService } from '@/features/kiosk/service';
import type { KioskPerson, Terminal } from '@/features/kiosk/types';
import { money } from '@/lib/format';
import { colors } from '@/theme';

import { CartPanel } from './cart-panel';
import { Goods } from './goods';
import { DropPanel, ScaleToScreen, SquareButton, T, useScale } from './parts';
import {
  AdvisorPopup, AgainPopup, AskPopup, BlockedPopup, DiscountPopup, InfoPopup, ManagerPopup, Note, ShortcutPopup, VariantPopup,
} from './popups';
import { addItem, addProblem, heldCount, isApproved, MAX_HELD, needsApproval, type ProductCard, shortcutOf, type Shortcut } from './rules';
import { setSeller } from './seller';
import type { Cart, CashShift, Colleague, HeldOrder, SaleItem } from './types';
import { useCounter } from './use-counter';

type Open =
  | { name: 'variant'; card: ProductCard }
  | { name: 'discount'; itemId: string | null }
  | { name: 'manager'; cart: Cart }
  | { name: 'drop'; order: HeldOrder }
  | { name: 'unsaved'; reason: string }
  | { name: 'advisor' | 'clear' | 'held' | 'menu' | 'keys' | 'pay' };

type Props = { seller: KioskPerson; session: string; terminal: Terminal };

/** W-10 · Bán tại quầy. */
export function CounterSale(props: Props) {
  return (
    <ScaleToScreen>
      <Sale {...props} />
    </ScaleToScreen>
  );
}

function Sale({ seller, session, terminal }: Props) {
  const router = useRouter();
  const s = useScale();
  const search = useRef<TextInputInstance>(null);
  const [service] = useState(() => kioskService.sell(session));
  const state = useCounter(service, seller.id);
  const { data, cart, items, busy, locked, limitPct } = state;
  const [open, setOpen] = useState<Open | null>(null);
  const [saved, setSaved] = useState(false);
  const [names, setNames] = useState<Colleague[]>([seller]);
  const advisorName = names.find((p) => p.id === cart.advisorId)?.name ?? 'Đã chọn lúc lưu đơn';
  const close = () => setOpen(null);

  const blocked = !!data && (data.shift?.status !== 'OPEN' || data.shift.cashierId !== seller.id);
  const free = !open && !blocked && !locked;

  // Cần tên của người tư vấn trong đơn chờ và của người đang giữ ca.
  useEffect(() => {
    service.advisors().then((people) => setNames([seller, ...people.filter((p) => p.id !== seller.id)]), () => {});
  }, [service, seller]);

  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), 2500);
    return () => clearTimeout(timer);
  }, [saved]);

  // Ô tìm luôn nhận chữ: máy quét gõ như bàn phím nên không được rơi vào nút khác (FR-POS-02).
  const refocus = useEffectEvent(() => {
    if (free) search.current?.focus();
  });
  useEffect(() => {
    if (!free) return;
    const timer = setTimeout(refocus, 50);
    return () => clearTimeout(timer);
  }, [free]);
  const onKeyDown = useEffectEvent((e: KeyboardEvent) => {
    const shortcut = shortcutOf(e);
    if (shortcut) {
      e.preventDefault();
      if (free && !e.repeat) act(shortcut);
    } else if (e.key === 'Escape' && (open?.name === 'held' || open?.name === 'menu')) close();
    else if (e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.altKey && !e.metaKey) refocus();
  });
  useEffect(() => {
    const key = (e: KeyboardEvent) => onKeyDown(e);
    const press = () => setTimeout(refocus, 0);
    // Bắt ở lượt đi xuống: ô nhập giữ lại phím nên lượt đi lên không tới đây.
    window.addEventListener('keydown', key, true);
    window.addEventListener('pointerup', press);
    return () => {
      window.removeEventListener('keydown', key, true);
      window.removeEventListener('pointerup', press);
    };
  }, []);

  function act(shortcut: Shortcut) {
    const any = cart.lines.length > 0;
    if (shortcut === 'search') search.current?.focus();
    else if (shortcut === 'held' || shortcut === 'advisor') setOpen({ name: shortcut });
    else if (!any) return;
    else if (shortcut === 'discount') setOpen({ name: 'discount', itemId: null });
    else if (state.over.length) return;
    else if (shortcut === 'hold') void hold();
    else pay();
  }

  function add(item: SaleItem) {
    const problem = addProblem(item, heldCount(state.open, item.id));
    if (problem) state.setNotice(problem);
    else state.change(addItem(cart, item.id));
  }

  async function hold() {
    if (busy) return;
    if (!(await state.hold())) setSaved(true);
  }

  function pay() {
    setOpen(state.needsManager ? { name: 'manager', cart } : { name: 'pay' });
  }

  function exit() {
    setSeller(null);
    router.replace('/pos');
  }

  /** Rời màn thì giỏ thành đơn chờ, không mất hàng khách đang chọn. */
  async function leave() {
    close();
    if (!cart.lines.length || blocked) return exit();
    const reason = await state.hold();
    if (reason) setOpen({ name: 'unsaved', reason });
    else exit();
  }

  function applyDiscount(next: Cart) {
    if (needsApproval(next, items, limitPct) && !isApproved(next, items)) return setOpen({ name: 'manager', cart: next });
    state.change(next);
    close();
  }

  return (
    <View className="flex-1" style={{ backgroundColor: '#E9EAEC' }}>
      <Header seller={seller} onLeave={leave} onMenu={() => setOpen({ name: 'menu' })} />
      {data ? (
        <View className="min-h-0 flex-1 flex-row" style={{ gap: s(20), padding: s(20) }}>
          <Goods counter={data.counter} searchRef={search} onItem={add} onProduct={(card) => setOpen({ name: 'variant', card })} />
          <CartPanel
            state={state}
            advisorName={advisorName}
            onHeld={() => setOpen({ name: 'held' })}
            onClear={() => setOpen({ name: 'clear' })}
            onAdvisor={() => setOpen({ name: 'advisor' })}
            onDiscount={(itemId) => setOpen({ name: 'discount', itemId })}
            onManager={() => setOpen({ name: 'manager', cart })}
            onHold={hold}
            onPay={pay}
          />
        </View>
      ) : (
        <View className="flex-1 items-center justify-center" style={{ gap: s(16) }}>
          <T size={20} className="text-muted">{state.offline ? 'Chưa tải được hàng để bán. Kiểm tra mạng rồi thử lại.' : 'Đang tải hàng…'}</T>
          {state.offline ? <RaisedButton label="Thử lại" onPress={state.load} /> : null}
        </View>
      )}

      {open?.name === 'held' && data ? (
        <HeldPanel
          orders={data.held.filter((o) => o.id !== cart.heldId)}
          total={data.held.length}
          cartBusy={cart.lines.length > 0}
          onClose={close}
          onRecall={(order) => {
            state.recall(order);
            close();
          }}
          onDrop={(order) => setOpen({ name: 'drop', order })}
        />
      ) : null}
      {open?.name === 'menu' ? (
        <DropPanel label="Người đang bán" top={74} right={110} width={330} onClose={close}>
          <MenuItem title="Phím tắt" note="Dùng bàn phím cho nhanh" onPress={() => setOpen({ name: 'keys' })} />
          <MenuItem title="Về máy quầy" note="Giỏ được lưu thành đơn chờ" onPress={leave} />
        </DropPanel>
      ) : null}

      {open?.name === 'variant' ? (
        <VariantPopup
          card={open.card}
          held={state.open}
          onClose={close}
          onAdd={(item) => {
            add(item);
            close();
          }}
        />
      ) : null}
      {open?.name === 'discount' ? (
        <DiscountPopup cart={cart} items={items} limitPct={limitPct} itemId={open.itemId} onClose={close} onApply={applyDiscount} />
      ) : null}
      {open?.name === 'manager' ? (
        <ManagerPopup
          cart={open.cart}
          items={items}
          limitPct={limitPct}
          sellerId={seller.id}
          onClose={close}
          onToken={(token) => state.approve(token, open.cart)}
          onDone={close}
        />
      ) : null}
      {open?.name === 'advisor' ? (
        <AdvisorPopup
          service={service}
          seller={seller}
          value={cart.advisorId}
          onClose={close}
          onPick={(person) => {
            setNames((known) => [...known.filter((p) => p.id !== person.id), person]);
            state.change({ ...cart, advisorId: person.id });
            close();
          }}
        />
      ) : null}
      {open?.name === 'clear' ? (
        <AskPopup
          title="Xóa giỏ này?"
          text={cart.heldId ? 'Đơn chờ này bị xóa và hàng đang giữ được bán cho khách khác.' : 'Mọi món trong giỏ bị bỏ ra.'}
          label="Xóa giỏ"
          onClose={close}
          onYes={() => {
            void state.clear();
            close();
          }}
        />
      ) : null}
      {open?.name === 'drop' ? (
        <AskPopup
          title="Xóa đơn chờ này?"
          text={`${open.order.lines.length} món, ${money(open.order.total)}. Hàng đang giữ được bán cho khách khác.`}
          label="Xóa đơn chờ"
          onClose={() => setOpen({ name: 'held' })}
          onYes={() => {
            void state.drop(open.order);
            close();
          }}
        />
      ) : null}
      {open?.name === 'unsaved' ? (
        <AskPopup title="Giỏ chưa lưu được" text={open.reason} cancel="Ở lại" label="Bỏ giỏ và về" onClose={close} onYes={exit} />
      ) : null}
      {open?.name === 'keys' ? <ShortcutPopup onClose={close} /> : null}
      {open?.name === 'pay' ? (
        <InfoPopup title="Thanh toán" text="Màn thu tiền và in hóa đơn chưa làm, thuộc phần tiếp theo (T054). Giỏ hàng vẫn còn nguyên." onClose={close} />
      ) : null}

      {blocked && !locked ? <Blocked shift={data.shift} seller={seller} terminal={terminal} names={names} onLeave={exit} /> : null}
      {locked ? <AgainPopup seller={seller} onLeave={exit} onDone={state.resume} /> : null}
      {saved ? <Toast title="Đã lưu đơn chờ" note="Hàng được giữ cho khách" /> : null}
    </View>
  );
}

function Header({ seller, onLeave, onMenu }: { seller: KioskPerson; onLeave: () => void; onMenu: () => void }) {
  const s = useScale();
  const now = useNow(true);
  return (
    <View className="flex-row items-center justify-between border-b border-field-off bg-frame" style={{ height: s(82), paddingHorizontal: s(26) }}>
      <View className="flex-row items-center" style={{ gap: s(20) }}>
        <RaisedButton
          kind="secondary"
          label="Về máy quầy"
          icon={<Icon name="arrow-left" size={s(26)} strokeWidth={1.7} />}
          height={s(54)}
          radius={s(15)}
          edge={3}
          fontSize={s(19)}
          onPress={onLeave}
        />
        <T size={24.4} role="heading" className="font-bold">Bán tại quầy</T>
      </View>
      <View className="flex-row items-center" style={{ gap: s(23) }}>
        <Pressable
          role="button"
          aria-label={`${seller.name}, mở menu`}
          onPress={onMenu}
          className="flex-row items-center border border-field bg-surface hover:bg-frame"
          style={{ height: s(54), gap: s(10), paddingHorizontal: s(18), borderRadius: s(15), boxShadow: `0 3px 0 ${colors['key-edge']}`, outlineColor: colors.main }}>
          <Icon name="user" size={s(23)} strokeWidth={1.7} />
          <T size={19} className="font-semibold">{seller.name}</T>
          <Icon name="chevron-down" size={s(20)} />
        </Pressable>
        <T size={25.7} className="font-bold">{clock(new Date(now))}</T>
      </View>
    </View>
  );
}

function MenuItem({ title, note, onPress }: { title: string; note: string; onPress: () => void }) {
  const s = useScale();
  return (
    <Pressable role="button" onPress={onPress} className="hover:bg-main-soft active:bg-main-soft" style={{ paddingHorizontal: s(20), paddingVertical: s(14), outlineColor: colors.main }}>
      <T size={19} className="font-semibold">{title}</T>
      <T size={16} className="text-muted">{note}</T>
    </Pressable>
  );
}

type HeldProps = { orders: HeldOrder[]; total: number; cartBusy: boolean; onClose: () => void; onRecall: (order: HeldOrder) => void; onDrop: (order: HeldOrder) => void };

function HeldPanel({ orders, total, cartBusy, onClose, onRecall, onDrop }: HeldProps) {
  const s = useScale();
  return (
    <DropPanel label="Đơn chờ" top={161} right={25} width={558} onClose={onClose}>
      <View className="flex-row items-center border-b border-field-off" style={{ gap: s(14), paddingHorizontal: s(20), height: s(57) }}>
        <T size={19} role="heading" className="font-bold">Đơn chờ</T>
        <View className="flex-1"><T size={15.5} className="text-muted">{`${total}/${MAX_HELD} đơn trên máy này`}</T></View>
        <Pressable role="button" aria-label="Đóng" hitSlop={12} onPress={onClose}>
          <Icon name="x" size={s(24)} />
        </Pressable>
      </View>
      {orders.map((order) => (
        <View key={order.id} className="flex-row items-center" style={{ gap: s(14), paddingHorizontal: s(20), paddingVertical: s(13) }}>
          <View className="min-w-0 flex-1">
            <T size={17} className="font-semibold">Khách lẻ</T>
            <T size={15} className="text-muted">{`Lưu lúc ${clock(new Date(order.savedAt))} · ${order.lines.length} món`}</T>
          </View>
          <T size={17} className="font-semibold">{money(order.total)}</T>
          <RaisedButton
            kind="secondary"
            label="Lấy lại"
            accessibleLabel={`Lấy lại đơn lưu lúc ${clock(new Date(order.savedAt))}`}
            height={s(50)}
            radius={s(15)}
            edge={3}
            fontSize={s(19)}
            disabled={cartBusy}
            onPress={() => onRecall(order)}
          />
          <SquareButton danger icon="trash" label={`Xóa đơn lưu lúc ${clock(new Date(order.savedAt))}`} onPress={() => onDrop(order)} />
        </View>
      ))}
      {orders.length ? null : (
        <View style={{ padding: s(20) }}><T size={17} className="text-muted">{total ? 'Đơn chờ duy nhất đang mở trong giỏ.' : 'Chưa có đơn chờ nào.'}</T></View>
      )}
      <View className="bg-frame" style={{ paddingHorizontal: s(20), paddingVertical: s(12) }}>
        <T size={15.5} className="text-muted">
          {cartBusy && orders.length
            ? 'Lưu hoặc xóa giỏ đang bán trước, rồi lấy lại đơn chờ.'
            : `Giữ tối đa ${MAX_HELD} đơn. Hàng trong đơn chờ được giữ cho khách.`}
        </T>
      </View>
    </DropPanel>
  );
}

function Blocked({ shift, seller, terminal, names, onLeave }: { shift: CashShift | null; seller: KioskPerson; terminal: Terminal; names: Colleague[]; onLeave: () => void }) {
  if (!shift) {
    return (
      <BlockedPopup title="Chưa mở ca thu ngân" onLeave={onLeave}>
        <Note>{`${terminal.name} chưa có ca thu ngân. Hãy đếm tiền đầu ca rồi mở ca để bán hàng.`}</Note>
        <Note>Màn mở ca (W-11) chưa làm, thuộc phần tiếp theo (T055).</Note>
      </BlockedPopup>
    );
  }
  if (shift.cashierId === seller.id) {
    return (
      <BlockedPopup title="Quầy đang đếm két" onLeave={onLeave}>
        <Note>Ca thu ngân đang đóng nên chưa bán được. Đơn chờ vẫn giữ hàng cho khách.</Note>
      </BlockedPopup>
    );
  }
  const owner = names.find((p) => p.id === shift.cashierId)?.name ?? 'Người khác';
  return (
    <BlockedPopup title="Quầy đang có ca của người khác" onLeave={onLeave}>
      <Banner warn>{`${owner} chưa đóng ca. Mỗi quầy chỉ có một ca thu ngân mở.`}</Banner>
      <Note>{`Bạn: ${seller.name}. Hãy nhờ ${owner} đếm tiền và đóng ca, sau đó bạn mở ca mới.`}</Note>
    </BlockedPopup>
  );
}
