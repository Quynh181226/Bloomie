import { type Href, Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { SelectField } from '@/components/ui/choices';
import { ErrorLine } from '@/components/ui/error-line';
import { FlatButton } from '@/components/ui/flat-button';
import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/components/ui/icons';
import { InputField } from '@/components/ui/input-field';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { money } from '@/lib/format';
import { colors } from '@/theme';

import { canReturn, returnUntil } from '../orders';
import { type BankForm, checkBank, conditionOf, isActive, isFault, leftToReturn, REASONS, paidOf, refundFor, swapOf } from '../returns';
import { availableOf, orderTime, priceOf, SHIPPING } from '../rules';
import { searchProducts } from '../search';
import { findProduct, PRODUCTS, shopService, SITE, useCustomer, useOrder, useOrderReturns, useReady, useTaken } from '../store';
import type { Order, OrderItem, Product, ReturnDraft, ReturnReason, ReturnTicket } from '../types';
import { BankCard, NO_BANK } from '../ui/bank-card';
import { ShopPage } from '../ui/page';
import { Card, Crumbs, GoText, Line, TextButton, Title, Wrap } from '../ui/parts';
import { PhotoPicker } from '../ui/photo-picker';
import { Thumb } from '../ui/product-card';
import { RadioCard } from '../ui/radio-card';
import { Sheet } from '../ui/sheet';
import { Stepper } from '../ui/stepper';
import { Row } from '../ui/summary';

type Swap = { slug: string; variant: string };
type Picks = Record<number, { qty: number; to?: Swap }>;
const dayOf = (iso: string) => orderTime(iso).split(',')[0];

/** S-35 Đổi trả. Địa chỉ /orders/return?code=DO-0131. */
export function ReturnScreen() {
  const ready = useReady();
  const { code = '' } = useLocalSearchParams<{ code?: string }>();
  const order = useOrder(code);
  if (!ready) return <ShopPage title="Đổi trả đơn hàng"><View className="h-[560px]" aria-busy /></ShopPage>;
  if (!order) return <Redirect href={(code ? `/orders?code=${encodeURIComponent(code)}` : '/orders') as Href} />;
  return <ReturnForm key={code} order={order} />;
}

function ReturnForm({ order }: { order: Order }) {
  const router = useRouter();
  const customer = useCustomer();
  const tickets = useOrderReturns(order.code);
  const [now] = useState(() => new Date());
  const [kind, setKind] = useState<ReturnTicket['kind']>('exchange');
  const [picks, setPicks] = useState<Picks>({});
  const [reason, setReason] = useState<ReturnReason | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [way, setWay] = useState<ReturnTicket['way']>('store');
  const [bank, setBank] = useState<BankForm>(NO_BANK);
  const [step, setStep] = useState<'pick' | 'money'>('pick');
  const [asked, setAsked] = useState(false);
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<ReturnTicket | null>(null);

  if (sent) return <Sent ticket={sent} />;

  const { code } = order;
  const left = leftToReturn(order, tickets);
  const orderHref = `/orders?code=${code}` as Href;
  if (!canReturn(order, now) || left.every((n) => n === 0)) {
    return (
      <ShopPage title={`Đổi trả đơn ${code}`}>
        <Wrap className="items-center pt-[40px]">
          <Card className="w-full max-w-[600px] gap-[16px]">
            <Title level={1}>Không đổi trả được nữa</Title>
            <Txt className="text-[16px] leading-[24px]">
              {canReturn(order, now) ? 'Mọi món trong đơn đều đã có phiếu đổi trả.' : 'Đơn chưa nhận hàng, hoặc đã quá hạn đổi trả.'}
            </Txt>
            <RaisedButton label={`Về đơn ${code}`} onPress={() => router.replace(orderHref)} />
          </Card>
        </Wrap>
      </ShopPage>
    );
  }

  const picked = Object.entries(picks).map(([line, pick]) => ({ line: Number(line), ...pick }));
  const paid = paidOf(order);
  const fault = !!reason && isFault(reason);
  const until = returnUntil(order)!;
  const swaps = picked.map(({ line, qty, to }) => {
    const product = to && findProduct(to.slug);
    return { line, qty, to, product, ...swapOf(order.items[line].price, product && to ? priceOf(product, to.variant) : order.items[line].price, qty) };
  });
  const diff = swaps.reduce((sum, s) => sum + s.diff, 0);
  const refund = kind === 'refund' && reason && picked.length ? refundFor(order, tickets, picked, reason) : null;
  const needsBank = kind === 'refund' ? step === 'money' : diff < 0;
  const bankErrors = needsBank ? checkBank(bank) : {};

  /** Câu báo cho chỗ còn thiếu đầu tiên, theo thứ tự trên màn. */
  const missing = !picked.length
    ? 'Chọn món cần đổi hoặc trả.'
    : kind === 'exchange' && swaps.some((s) => !s.to)
      ? 'Chọn món muốn đổi sang.'
      : !reason
        ? 'Chọn lý do.'
        : fault && !photos.length
          ? 'Hàng lỗi hoặc giao nhầm cần ít nhất một ảnh.'
          : Object.keys(bankErrors).length
            ? 'Còn thiếu tài khoản nhận tiền.'
            : '';

  const send = async () => {
    setAsked(true);
    setProblem('');
    if (missing || !reason) return;
    setBusy(true);
    const draft: ReturnDraft = { order: code, kind, reason, items: picked, photos, way, bank: needsBank ? bank : undefined };
    const result = await shopService.sendReturn(draft);
    setBusy(false);
    if ('error' in result) setProblem(result.error);
    else setSent(result.ticket);
  };
  const toMoney = () => {
    setAsked(!!missing);
    if (!missing) setStep('money');
  };
  const error = problem || (asked ? missing : '');

  const ways = (title: string, choices: [ReturnTicket['way'], IconName | null, string, string, string][]) => (
    <Card className="gap-[16px]">
      <Title level={3}>{title}</Title>
      <View role="radiogroup" aria-label={title} className="gap-[12px]">
        {choices.map(([value, icon, name, note, fee]) => (
          <RadioCard key={value} on={way === value} onPress={() => setWay(value)} className="min-h-[74px]">
            {icon ? <Icon name={icon} size={22} strokeWidth={1.8} /> : null}
            <View className="min-w-0 flex-1">
              <Txt className="text-[16px] leading-[24px] font-semibold">{name}</Txt>
              <Txt className="text-[14px] leading-[20px] text-muted">{note}</Txt>
            </View>
            {fee ? <Txt className="text-[16px] leading-[24px] font-semibold">{fee}</Txt> : null}
          </RadioCard>
        ))}
      </View>
    </Card>
  );
  const bankCard = <BankCard bank={bank} errors={asked ? bankErrors : {}} onChange={setBank} />;
  const crumbs = <Crumbs items={[customer ? ['Tài khoản', '/account'] : ['Đơn hàng', '/orders'], [code, orderHref]]} current="Đổi trả" />;
  const sendButton = <RaisedButton label={busy ? 'Đang gửi…' : 'Gửi yêu cầu'} busy={busy} onPress={send} />;

  if (step === 'money' && refund) {
    const back = () => {
      setStep('pick');
      setAsked(false);
      setProblem('');
    };
    return (
      <ShopPage title="Bạn sẽ nhận lại">
        <Wrap className="gap-[16px] pt-[16px] md:pt-[20px]">
          <View className="hidden md:flex">{crumbs}</View>
          <Pressable role="button" onPress={back} style={{ outlineColor: colors.main }} className="min-h-[24px] flex-row items-center gap-[4px] self-start md:hidden">
            <Icon name="chevron-left" size={16} color={colors.muted} />
            <Txt className="text-[14px] leading-[20px] text-muted">Chọn món</Txt>
          </Pressable>
          <View className="gap-[4px]">
            <Title level={1}>Bạn sẽ nhận lại</Title>
            <Txt className="text-[16px] leading-[24px] text-muted">Số tiền tính theo đúng những gì bạn đã trả cho đơn {code}.</Txt>
          </View>
          {error ? <ErrorLine>{error}</ErrorLine> : null}
          <View className="gap-[16px] lg:flex-row lg:items-start lg:gap-[32px]">
            <View className="gap-[16px] lg:min-w-0 lg:flex-1">
              <Card className="gap-[12px]">
                <Txt className="text-[36px] leading-[47px] font-bold">{money(refund.amount)}</Txt>
                <Row label={order.shipping ? 'Bạn đã trả tiền hàng' : 'Bạn đã trả cả đơn'} value={money(refund.paid)} />
                {refund.kept.map((value, i) => (value ? <Row key={i} label={`${order.items[i].name} bạn giữ lại`} value={`−${money(value)}`} /> : null))}
                {refund.earlier ? <Row label="Đã tính ở phiếu trước" value={`−${money(refund.earlier)}`} /> : null}
                {refund.lostPromo && refund.kept.some(Boolean) ? (
                  <>
                    <Line />
                    <View className="flex-row gap-[10px]">
                      <Icon name="alert" size={18} color={colors.amber} />
                      <Txt className="shrink text-[14px] leading-[20px] font-semibold text-amber">
                        Mã giảm cần đơn từ {money(order.min ?? 0)}. Phần bạn giữ còn {money(refund.kept.reduce((sum, n) => sum + n, 0))} nên mã hết tác dụng.
                      </Txt>
                    </View>
                    <Txt className="text-[14px] leading-[20px] text-muted">Giữ cả đơn hoặc đổi món thì mã vẫn còn.</Txt>
                  </>
                ) : null}
                {fault ? <Txt className="text-[14px] leading-[20px] text-muted">Lỗi của cửa hàng nên hoàn đúng số bạn đã trả cho món này.</Txt> : null}
                {order.shipping ? <Txt className="text-[14px] leading-[20px] text-muted">Phí giao {money(order.shipping)} không hoàn lại.</Txt> : null}
              </Card>
              {refund.amount > 0 ? (
                <>
                  {ways('Gửi hàng về', [
                    ['store', null, 'Mang tới cửa hàng', 'Miễn phí, kiểm hàng ngay tại quầy', ''],
                    ['carrier', null, 'Gửi qua đơn vị giao', fault ? 'Cửa hàng trả phí gửi' : 'Bạn trả phí gửi', ''],
                  ])}
                  {bankCard}
                </>
              ) : null}
            </View>
            <View className="gap-[16px] lg:w-[400px]">
              {refund.amount > 0 ? (
                <>
                  <Card className="gap-[8px]">
                    <Row label="Hoàn về" value={bank.account.replace(/\D/g, '').length > 3 ? `Tài khoản •••• ${bank.account.replace(/\D/g, '').slice(-4)}` : 'Chưa nhập tài khoản'} />
                    <Row label="Khi nào" value="3 ngày làm việc sau khi kiểm" />
                  </Card>
                  {sendButton}
                  <View className="hidden items-center md:flex"><TextButton label="Chọn lại món" onPress={back} /></View>
                </>
              ) : (
                <Card className="gap-[16px]">
                  <Txt className="text-[16px] leading-[24px]">Không còn khoản nào để hoàn. Bạn vẫn đổi được sang món khác.</Txt>
                  <RaisedButton label="Đổi món khác" onPress={() => { setKind('exchange'); back(); }} />
                </Card>
              )}
            </View>
          </View>
        </Wrap>
      </ShopPage>
    );
  }

  return (
    <ShopPage title={`Đổi trả đơn ${code}`}>
      <Wrap className="gap-[16px] pt-[16px] md:pt-[20px]">
        {crumbs}
        <View className="gap-[4px]">
          <Title level={1}>Đổi trả đơn {code}</Title>
          <Txt className="text-[16px] leading-[24px] text-muted">
            Còn đổi trả được đến hết {dayOf(until.toISOString())}. Hàng còn tem mác, mỹ phẩm còn niêm phong.
          </Txt>
        </View>
        {error ? <ErrorLine>{error}</ErrorLine> : null}
        <View className="gap-[16px] lg:flex-row lg:items-start lg:gap-[32px]">
          <View className="gap-[16px] lg:min-w-0 lg:flex-1">
            <Card className="gap-[16px]">
              <Title level={3}>Bạn muốn</Title>
              <View role="radiogroup" aria-label="Bạn muốn" className="gap-[12px]">
                {([
                  ['exchange', 'Đổi món khác', 'Đổi size, đổi màu hoặc lấy món khác'],
                  ['refund', 'Hoàn tiền', 'Chuyển khoản vào tài khoản ngân hàng của bạn'],
                ] as const).map(([value, name, note]) => (
                  <RadioCard key={value} on={kind === value} onPress={() => { setKind(value); setAsked(false); setProblem(''); }}>
                    <View className="shrink">
                      <Txt className="text-[16px] leading-[24px] font-semibold">{name}</Txt>
                      <Txt className="text-[14px] leading-[20px] text-muted">{note}</Txt>
                    </View>
                  </RadioCard>
                ))}
              </View>
            </Card>
            <Card className="gap-[16px]">
              <Title level={3}>{kind === 'refund' ? 'Chọn món muốn trả' : 'Chọn món cần đổi'}</Title>
              {order.items.map((item, line) => (
                <ItemRow
                  key={line}
                  item={item}
                  paid={paid[line]}
                  left={left[line]}
                  locked={left[line] ? undefined : tickets.find((t) => isActive(t) && t.items.some((i) => i.line === line))?.code}
                  pick={picks[line]}
                  swapping={kind === 'exchange'}
                  onPick={(pick) => {
                    const { [line]: _, ...rest } = picks;
                    setPicks(pick ? { ...picks, [line]: pick } : rest);
                    setProblem('');
                  }}
                />
              ))}
            </Card>
            <Card className="gap-[16px]">
              <SelectField label={kind === 'refund' ? 'Vì sao bạn muốn trả' : 'Lý do'} options={REASONS} value={reason} onChange={(value) => { setReason(value); setProblem(''); }} />
              <View className="gap-[8px]">
                <Txt className="text-[14px] leading-[20px] font-semibold">Ảnh món hàng{fault ? '' : ' (không bắt buộc)'}</Txt>
                <PhotoPicker photos={photos} onChange={setPhotos} />
              </View>
            </Card>
            {kind === 'exchange'
              ? ways('Cách đổi', [
                  ['store', 'pin', 'Mang tới cửa hàng', 'Đổi ngay tại quầy', 'Miễn phí'],
                  ['carrier', 'truck', 'Gửi qua đơn vị giao', 'Hàng lỗi hoặc giao sai: cửa hàng trả phí', fault ? 'Miễn phí' : money(SHIPPING.capitalFee)],
                ])
              : null}
            {kind === 'exchange' && diff < 0 ? bankCard : null}
          </View>

          <View className="gap-[16px] lg:w-[400px]">
            {kind === 'refund' ? (
              <>
                <Card className="gap-[8px]">
                  <Row label="Bạn trả" value={picked.map((p) => order.items[p.line].name).join(', ') || 'Chưa chọn'} />
                  <Row label="Đã nhận" value={dayOf(order.times.completed!)} />
                  <Row label="Đổi trả đến hết" value={dayOf(until.toISOString())} />
                </Card>
                <RaisedButton label="Xem số tiền hoàn" onPress={toMoney} />
              </>
            ) : (
              <Card className="gap-[16px]">
                <Title level={3}>Tóm tắt</Title>
                {picked.length === 0 ? <Txt className="text-[16px] leading-[24px] text-muted">Chưa chọn món nào.</Txt> : null}
                {swaps.map(({ line, product, to }) => (
                  <View key={line} className="gap-[8px]">
                    <Row label="Đổi" value={order.items[line].name} />
                    {order.items[line].variant ? <Row label="Từ" value={order.items[line].variant} /> : null}
                    <Row label="Sang" value={!product || !to ? 'Chưa chọn' : to.slug === order.items[line].slug ? to.variant : [product.name, to.variant].filter(Boolean).join(', ')} />
                    <Line />
                  </View>
                ))}
                <Row label={diff > 0 ? 'Bạn trả thêm' : diff < 0 ? 'Cửa hàng hoàn lại' : 'Chênh lệch giá'} value={money(Math.abs(diff))} />
                <Txt className="text-[14px] leading-[20px] text-muted">
                  {diff > 0 ? 'Trả phần thêm khi nhận món mới.' : diff < 0 ? 'Chuyển khoản trong 3 ngày làm việc sau khi kiểm hàng.' : 'Muốn lấy lại tiền thì chọn Hoàn tiền.'}
                </Txt>
                {sendButton}
                <GoText href="/returns">Xem quy định đổi trả</GoText>
              </Card>
            )}
          </View>
        </View>
      </Wrap>
    </ShopPage>
  );
}

type ItemRowProps = {
  item: OrderItem;
  paid: number;
  left: number;
  /** Mã phiếu đang giữ món này. */
  locked?: string;
  pick?: Picks[number];
  swapping: boolean;
  onPick: (pick: Picks[number] | null) => void;
};

function ItemRow({ item, paid, left, locked, pick, swapping, onPick }: ItemRowProps) {
  const product = findProduct(item.slug);
  const full = item.price * item.qty;
  const condition = conditionOf(product?.department, product?.kind);
  const small = 'text-[14px] leading-[20px] text-muted';
  return (
    <View className="gap-[12px]">
      <Pressable
        role="checkbox"
        aria-checked={!!pick}
        aria-label={[item.name, item.variant].filter(Boolean).join(', ')}
        disabled={!!locked}
        onPress={() => onPick(pick ? null : { qty: left })}
        style={{ outlineColor: colors.main }}
        className="flex-row items-center gap-[12px] rounded-[8px]">
        <View className={`h-[24px] w-[24px] shrink-0 items-center justify-center rounded-[6px] border ${pick ? 'border-main bg-main' : locked ? 'border-steel bg-field-off' : 'border-steel bg-surface'}`}>
          {pick ? <Icon name="check" size={16} strokeWidth={3} color="#FFFFFF" /> : null}
        </View>
        {product ? <Thumb product={product} variant={item.variant} className={`h-[66px] w-[56px] ${locked ? 'opacity-50' : ''}`} /> : null}
        <View className="min-w-0 flex-1">
          <Txt className="text-[16px] leading-[24px] font-semibold">{item.name}</Txt>
          <Txt className={small}>{item.variant ? `${item.variant} × ${item.qty}` : `Số lượng ${item.qty}`}</Txt>
          {locked ? <Txt className="text-[14px] leading-[20px] font-semibold">Đang có phiếu {locked}</Txt> : condition ? <Txt className={small}>{condition}</Txt> : null}
        </View>
        <View className="items-end">
          <Txt className="text-[16px] leading-[24px] font-semibold">{money(paid)}</Txt>
          {paid < full ? <Txt aria-label={`Giá trước khi giảm ${money(full)}`} className={`${small} line-through`}>{money(full)}</Txt> : null}
        </View>
      </Pressable>
      {pick && left > 1 ? (
        <View className="flex-row items-center gap-[12px]">
          <Txt className="text-[14px] leading-[20px] font-semibold">Số lượng</Txt>
          <Stepper small value={pick.qty} max={left} label={item.name} onChange={(qty) => onPick({ ...pick, qty })} />
        </View>
      ) : null}
      {pick && swapping && product ? <SwapField item={item} product={product} qty={pick.qty} to={pick.to} onChange={(to) => onPick({ ...pick, to })} /> : null}
    </View>
  );
}

const OTHER = '…';

/** Chọn size, màu khác của món đang có, hoặc mở danh sách để lấy món khác. */
function SwapField({ item, product, qty, to, onChange }: { item: OrderItem; product: Product; qty: number; to?: Swap; onChange: (to: Swap) => void }) {
  const taken = useTaken();
  const [open, setOpen] = useState(false);
  const target = (to && findProduct(to.slug)) || product;
  const options = Object.keys(target.stock)
    .filter((variant) => target.slug !== item.slug || variant !== item.variant)
    .map((variant) => {
      const enough = availableOf(target, variant, taken) >= qty;
      const name = target.slug === item.slug ? variant : [target.name, variant].filter(Boolean).join(', ');
      return { value: variant || target.slug, label: `${name}, ${enough ? 'còn hàng' : 'hết hàng'}`, disabled: !enough };
    });
  return (
    <>
      <SelectField
        label="Đổi sang"
        options={[...options, { value: OTHER, label: 'Chọn món khác…' }]}
        value={to ? to.variant || to.slug : null}
        onChange={(value) => (value === OTHER ? setOpen(true) : onChange({ slug: target.slug, variant: value === target.slug ? '' : value }))}
      />
      {open ? (
        <ProductSheet
          price={item.price}
          start={product}
          onClose={() => setOpen(false)}
          onPick={(next) => {
            setOpen(false);
            const free = Object.keys(next.stock).filter((v) => availableOf(next, v, taken) >= qty && (next.slug !== item.slug || v !== item.variant));
            // Chọn sẵn đúng size đang có, khách đổi lại được ở ô Đổi sang.
            const variant = free.find((v) => v.split(' / ')[1] === item.variant.split(' / ')[1]) ?? free[0];
            if (variant !== undefined) onChange({ slug: next.slug, variant });
          }}
        />
      ) : null}
    </>
  );
}

function ProductSheet({ price, start, onClose, onPick }: { price: number; start: Product; onClose: () => void; onPick: (product: Product) => void }) {
  const [query, setQuery] = useState('');
  const taken = useTaken();
  // Rẻ hơn một nửa thì không đổi được nên không hiện (docs/03-analysis/returns-and-refunds.md mục 3).
  const all = (query.trim() ? searchProducts(PRODUCTS, query) : PRODUCTS.filter((p) => p.group === start.group))
    .filter((p) => !swapOf(price, p.price).tooCheap && Object.keys(p.stock).some((v) => availableOf(p, v, taken) > 0));
  return (
    <Sheet title="Chọn món khác" onClose={onClose} actions={<FlatButton label="Đóng" onPress={onClose} />}>
      <InputField label="Tìm món" placeholder="Tên món, ví dụ chân váy" value={query} onChangeText={setQuery} />
      {all.length === 0 ? <Txt className="text-[16px] leading-[24px] text-muted">Không có món nào đổi được.</Txt> : null}
      <View>
        {all.slice(0, 20).map((product) => {
          const { diff } = swapOf(price, product.price);
          return (
            <Pressable key={product.slug} role="button" onPress={() => onPick(product)} style={{ outlineColor: colors.main }} className="flex-row items-center gap-[12px] rounded-[8px] py-[8px] pr-[8px] hover:bg-main-soft">
              <Thumb product={product} variant="" className="h-[66px] w-[56px]" />
              <View className="min-w-0 flex-1">
                <Txt className="text-[16px] leading-[24px] font-semibold">{product.name}</Txt>
                <Txt className="text-[14px] leading-[20px] text-muted">{diff > 0 ? `Trả thêm ${money(diff)}` : diff < 0 ? `Hoàn lại ${money(-diff)}` : 'Ngang giá'}</Txt>
              </View>
              <Txt className="text-[16px] leading-[24px] font-semibold">{money(product.price)}</Txt>
            </Pressable>
          );
        })}
      </View>
    </Sheet>
  );
}

/** S-35 Đã gửi yêu cầu. */
function Sent({ ticket }: { ticket: ReturnTicket }) {
  const router = useRouter();
  const held = ticket.items.flatMap(({ to, qty }) => (to ? [`${qty} ${[to.name, to.variant].filter(Boolean).join(' ')}`] : []));
  return (
    <ShopPage title="Đã gửi yêu cầu">
      <Wrap className="items-center pt-[24px] md:pt-[48px]">
        <Card className="w-full max-w-[600px] gap-[16px]">
          <View className="flex-row items-center gap-[16px]">
            <View className="h-[56px] w-[56px] shrink-0 items-center justify-center rounded-full border-2 border-success bg-surface">
              <Icon name="check" size={26} strokeWidth={2.6} color={colors.success} />
            </View>
            <View className="shrink">
              <Title level={1}>Đã gửi yêu cầu</Title>
              <Txt className="text-[16px] leading-[24px]">Mã <Txt className="font-bold">{ticket.code}</Txt> · {orderTime(ticket.createdAt)}</Txt>
            </View>
          </View>
          <Txt className="text-[16px] leading-[24px]">
            Cửa hàng trả lời trong {SITE.replyHours} giờ{held.length ? ` và đang giữ ${held.join(', ')} cho bạn` : ''}. Chờ duyệt xong rồi hãy mang hàng tới.
          </Txt>
          <View className="gap-[12px] md:flex-row md:justify-end">
            <RaisedButton kind="secondary" label="Về trang chủ" onPress={() => router.push('/')} />
            <RaisedButton label="Xem yêu cầu" onPress={() => router.replace(`/account/returns?code=${ticket.code}` as Href)} />
          </View>
        </Card>
      </Wrap>
    </ShopPage>
  );
}
