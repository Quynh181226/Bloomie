import { type Href, useRouter } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, View } from 'react-native';

import { FlatButton } from '@/components/ui/flat-button';
import { Icon } from '@/components/ui/icon';
import { InputField } from '@/components/ui/input-field';
import { Popup } from '@/components/ui/popup';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { money } from '@/lib/format';
import { slugOf } from '@/lib/slug';
import { SIZE_CHARTS } from '@/mocks/shop';
import { colors } from '@/theme';

import { addLine, availableOf, isPhone, isSoldOut, percentOff, showPhone, suggestSize, variantOf } from '../rules';
import { sectionOf } from '../sections';
import { addToCart, changeCart, findProducts, shopService, useTaken } from '../store';
import type { Product } from '../types';
import { Art } from '../ui/art';
import { ShopPage } from '../ui/page';
import { Crumbs, GoText, Notice, Section, TextButton, Title, Wrap } from '../ui/parts';
import { HeartButton, ProductGrid } from '../ui/product-card';
import { Stepper } from '../ui/stepper';

/** Chưa có ảnh thật nên ba ảnh sau là hình minh họa phóng to, theo Figma. */
const SHOTS = [
  { name: 'Toàn bộ sản phẩm', scale: 1, shift: 0, tint: null },
  { name: 'Nhìn gần phần trên', scale: 2, shift: 18, tint: '#FFFFFF' },
  { name: 'Nhìn gần phần dưới', scale: 2.5, shift: -18, tint: '#F5F0E6' },
  { name: 'Nhìn từ phía trước', scale: 1.28, shift: -18, tint: '#F4E4EB' },
];

function Shot({ product, color, index, className }: { product: Product; color: number; index: number; className: string }) {
  const { scale, shift, tint } = SHOTS[index];
  return (
    <View className={`items-center justify-center overflow-hidden ${className}`} style={{ backgroundColor: tint ?? product.tint }}>
      <View className="aspect-[236/283] w-[80%]">
        <View className="h-full w-full" style={{ transform: [{ translateY: `${shift}%` }, { scale }] }}>
          <Art product={product} color={color} />
        </View>
      </View>
    </View>
  );
}

function Stars({ value }: { value: number }) {
  return (
    <View role="img" aria-label={`${String(value).replace('.', ',')} trên 5 sao`} className="flex-row gap-[2px]">
      {[1, 2, 3, 4, 5].map((n) => (
        <Txt key={n} aria-hidden className={`text-[15px] leading-[20px] ${n <= Math.round(value) ? 'text-amber' : 'text-steel'}`}>
          {n <= Math.round(value) ? '★' : '☆'}
        </Txt>
      ))}
    </View>
  );
}

/** S-10 và S-11 Trang sản phẩm. */
export function ProductScreen({ product }: { product: Product }) {
  const section = sectionOf(product.department);
  const group = section.groups.find((g) => g.slug === product.group)!;
  const [color, setColor] = useState(product.startColor);
  const [shot, setShot] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [notified, setNotified] = useState('');

  return (
    <ShopPage title={product.name}>
      <Wrap className="gap-[16px] pt-[16px] md:pt-[20px]">
        <Crumbs
          items={[[section.name, `/${section.slug}` as Href], [group.name, `/${section.slug}/${group.slug}` as Href]]}
          current={product.name}
        />
        {notified ? <Notice tone="good">{notified}</Notice> : null}
        <View className="gap-[24px] lg:flex-row lg:gap-[56px]">
          <View className="gap-[12px] lg:min-w-0 lg:flex-1 lg:flex-row lg:items-start lg:gap-[16px]">
            <Pressable
              role="button"
              aria-label="Xem ảnh lớn"
              onPress={() => setZoom(true)}
              style={{ outlineColor: colors.main }}
              className="aspect-[358/400] w-full overflow-hidden rounded-[12px] lg:order-2 lg:aspect-[560/640] lg:w-0 lg:flex-1">
              <Shot product={product} color={color} index={shot} className="h-full w-full" />
              <View className="absolute bottom-[14px] right-[14px] rounded-full bg-surface px-[12px] py-[6px]">
                <Txt className="text-[14px] leading-[20px] font-medium">{shot + 1} / {SHOTS.length}</Txt>
              </View>
            </Pressable>
            <View className="flex-row gap-[12px] lg:order-1 lg:flex-col">
              {SHOTS.map((item, i) => (
                <Pressable
                  key={item.name}
                  role="button"
                  aria-label={`Ảnh ${i + 1}: ${item.name}`}
                  aria-pressed={i === shot}
                  onPress={() => setShot(i)}
                  style={{ outlineColor: colors.main }}
                  className={`h-[76px] w-[64px] overflow-hidden rounded-[8px] lg:h-[104px] lg:w-[88px] ${i === shot ? 'border-2 border-ink' : 'border border-card-line hover:border-main'}`}>
                  <Shot product={product} color={color} index={i} className="h-full w-full" />
                </Pressable>
              ))}
            </View>
          </View>
          <View className="lg:w-[46%] lg:max-w-[528px]">
            <Buy product={product} color={color} onColor={setColor} onNotified={setNotified} />
          </View>
        </View>
      </Wrap>

      <Wrap className="gap-[32px] py-[32px] lg:flex-row lg:gap-[64px]">
        <View className="gap-[16px] lg:flex-1">
          <Title>Mô tả</Title>
          <Txt className="text-[16px] leading-[24px]">{product.description}</Txt>
          <View className="rounded-[12px] border border-card-line bg-surface">
            {product.specs.map(([label, value], i) => (
              <View key={label} className={`min-h-[48px] flex-row items-center gap-[12px] px-[16px] py-[12px] ${i ? 'border-t border-card-line' : ''}`}>
                <Txt className="w-[118px] shrink-0 text-[16px] leading-[24px] text-muted md:w-[170px]">{label}</Txt>
                <Txt className="shrink text-[16px] leading-[24px]">{value}</Txt>
              </View>
            ))}
          </View>
        </View>
        <Reviews product={product} />
      </Wrap>

      <Section title={product.department === 'beauty' ? 'Dùng cùng' : 'Phối cùng'}>
        <ProductGrid products={findProducts(product.pairsWith)} />
      </Section>

      <ZoomDialog product={product} color={color} shot={shot} visible={zoom} onShot={setShot} onClose={() => setZoom(false)} />
    </ShopPage>
  );
}

type BuyProps = { product: Product; color: number; onColor: (index: number) => void; onNotified: (message: string) => void };

function Buy({ product, color, onColor, onNotified }: BuyProps) {
  const router = useRouter();
  const taken = useTaken();
  const [option, setOption] = useState<string | undefined>();
  const [qty, setQty] = useState(1);
  const [asked, setAsked] = useState(false);
  const [chart, setChart] = useState(false);
  const [notify, setNotify] = useState(false);

  const { options, colors: swatches } = product;
  const colorName = swatches[color]?.name;
  const leftOf = (value?: string) => availableOf(product, variantOf(colorName, value), taken);
  const variant = variantOf(colorName, option);
  const chosen = !options || !!option;
  const left = chosen ? leftOf(option) : 0;
  const isSize = options?.label.startsWith('Size');
  const word = isSize ? 'size' : 'dung tích';
  const allGone = isSoldOut(product, taken);
  // Màu đang chọn hết sạch, hoặc đúng lựa chọn này hết.
  const gone = options ? (option ? left === 0 : options.values.every((v) => leftOf(v) === 0)) : left === 0;
  const soldOutSizes = options?.values.filter((v) => leftOf(v) === 0) ?? [];
  const off = percentOff(product);

  const buy = (then: () => void) => {
    if (!chosen) setAsked(true);
    else then();
  };
  const line = { slug: product.slug, variant, qty: Math.min(qty, Math.max(1, left)) };

  return (
    <View className="gap-[16px]">
      <View className="gap-[4px]">
        <GoText href={`/brands/${slugOf(product.brand)}` as Href}>{product.brand}</GoText>
        <Title level={1}>{product.name}</Title>
        {product.rating ? (
          <View className="flex-row items-center gap-[8px]">
            <Stars value={product.rating} />
            <Txt className="text-[14px] leading-[20px]">
              {String(product.rating).replace('.', ',')} · {product.reviewCount} đánh giá
            </Txt>
          </View>
        ) : null}
      </View>
      <View className="flex-row flex-wrap items-baseline gap-x-[12px]">
        <Txt className="text-[24px] leading-[32px] font-bold md:text-[32px] md:leading-[42px]">{money(product.price)}</Txt>
        {product.was ? (
          <>
            <Txt aria-label={`Giá cũ ${money(product.was)}`} className="text-[16px] leading-[24px] text-muted line-through">{money(product.was)}</Txt>
            <Txt className="text-[16px] leading-[24px] font-semibold text-danger">-{off}%</Txt>
          </>
        ) : null}
      </View>

      {allGone ? <Notice tone="warn">{soldOutText(product)}</Notice> : null}

      {swatches.length ? (
        <View role="radiogroup" aria-label={product.colorLabel} className="gap-[8px]">
          <Txt className="text-[16px] leading-[24px]"><Txt className="font-semibold">{product.colorLabel}:</Txt> {colorName}</Txt>
          <View className="flex-row flex-wrap gap-[8px]">
            {swatches.map((item, i) => (
              <Pressable
                key={item.name}
                role="radio"
                aria-checked={i === color}
                aria-label={item.name}
                onPress={() => {
                  onColor(i);
                  setQty(1);
                }}
                style={{ outlineColor: colors.main }}
                className={`h-[44px] w-[44px] items-center justify-center rounded-full bg-surface ${i === color ? 'border-2 border-ink' : 'border border-field-off hover:border-main'}`}>
                <View className="h-[32px] w-[32px] rounded-full border border-steel" style={{ backgroundColor: item.hex }} />
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      {options ? (
        <View role="radiogroup" aria-label={options.label} className="gap-[8px]">
          <View className="flex-row items-center justify-between">
            <Txt className="text-[16px] leading-[24px]"><Txt className="font-semibold">{options.label}:</Txt> {option ?? 'chưa chọn'}</Txt>
            {SIZE_CHARTS[product.group] ? <TextButton label="Bảng size" onPress={() => setChart(true)} /> : null}
          </View>
          <View className="flex-row flex-wrap gap-[8px]">
            {options.values.map((value) => {
              const out = leftOf(value) === 0;
              const on = value === option;
              return (
                <Pressable
                  key={value}
                  role="radio"
                  aria-checked={on}
                  aria-label={out ? `${value}, tạm hết` : value}
                  onPress={() => {
                    setOption(value);
                    setQty(1);
                  }}
                  style={{ outlineColor: colors.main }}
                  className={`h-[48px] min-w-[56px] items-center justify-center rounded-[12px] px-[14px] ${
                    asked && !option ? 'border-2 border-danger' : on ? 'border border-ink' : 'border border-steel hover:border-main'
                  } ${out ? 'bg-field-off' : on ? 'bg-main-soft' : 'bg-surface'}`}>
                  <Txt className={`text-[16px] leading-[24px] ${on ? 'font-semibold' : ''} ${out ? 'text-muted' : ''}`}>{value}</Txt>
                </Pressable>
              );
            })}
          </View>
          {asked && !option ? (
            <Txt role="alert" className="text-[14px] leading-[20px] font-medium text-danger">Chọn {word} trước khi thêm vào giỏ.</Txt>
          ) : soldOutSizes.length && !allGone ? (
            <Txt className="text-[14px] leading-[20px] text-muted">{isSize ? 'Size ' : ''}{soldOutSizes.join(', ')} tạm hết.</Txt>
          ) : null}
        </View>
      ) : null}

      {chosen && left > 0 ? (
        <Txt className="text-[14px] leading-[20px] text-success-ink">{left <= 3 ? `Chỉ còn ${left} cái` : 'Còn hàng'}</Txt>
      ) : null}

      {gone ? (
        <View className="flex-row gap-[12px]">
          <View className="flex-1"><RaisedButton label="Báo khi có hàng" onPress={() => setNotify(true)} /></View>
          <HeartButton product={product} framed />
        </View>
      ) : (
        <View className="gap-[12px]">
          <View className="flex-row gap-[12px]">
            <Stepper value={Math.min(qty, Math.max(1, left))} max={chosen ? left : 1} onChange={setQty} label={product.name} />
            <View className="flex-1"><RaisedButton paddingX={8} label="Thêm vào giỏ" onPress={() => buy(() => addToCart(line))} /></View>
            <HeartButton product={product} framed />
          </View>
          <RaisedButton
            kind="secondary"
            label="Mua ngay"
            onPress={() =>
              buy(() => {
                changeCart((lines) => addLine(lines, line));
                router.push('/checkout');
              })
            }
          />
        </View>
      )}

      {product.expiry ? (
        <View className="flex-row justify-between gap-[12px] rounded-[12px] border border-card-line bg-surface px-[16px] py-[12px]">
          <Txt className="text-[16px] leading-[24px]">Hạn dùng lô đang bán</Txt>
          <Txt className="text-[16px] leading-[24px] font-semibold">{product.expiry}</Txt>
        </View>
      ) : null}
      <View className="gap-[10px] rounded-[12px] border border-card-line bg-surface p-[16px]">
        <View className="flex-row items-center gap-[12px]">
          <Icon name="truck" size={20} strokeWidth={1.8} />
          <Txt className="shrink text-[16px] leading-[24px]">Giao ở Hà Nội 1 – 2 ngày, tỉnh khác 3 – 5 ngày</Txt>
        </View>
        <View className="flex-row items-center gap-[12px]">
          <Icon name="swap" size={20} strokeWidth={1.8} />
          <Txt className="shrink text-[16px] leading-[24px]">
            {product.department === 'beauty' ? 'Mỹ phẩm chỉ đổi khi chưa mở nắp' : 'Đổi size, màu trong 7 ngày, còn tem mác'}
          </Txt>
        </View>
      </View>

      {chart ? <SizeChart product={product} onClose={() => setChart(false)} onPick={(size) => { setOption(size); setChart(false); }} /> : null}
      {notify ? (
        <NotifyDialog
          product={product}
          colorName={colorName}
          start={option ?? soldOutSizes[0]}
          values={soldOutSizes}
          onClose={() => setNotify(false)}
          onDone={(message) => {
            setNotify(false);
            onNotified(message);
          }}
        />
      ) : null}
    </View>
  );
}

const COUNT = ['', 'Một', 'Cả hai', 'Cả ba', 'Cả bốn', 'Cả năm'];
const soldOutText = ({ options }: Product) =>
  options?.label === 'Size' && options.values.length > 1 ? `${COUNT[options.values.length]} size đang hết hàng.` : 'Món này đang hết hàng.';

function Reviews({ product }: { product: Product }) {
  const [all, setAll] = useState(false);
  const { rating, reviewCount, reviews } = product;
  if (!rating) {
    return (
      <View className="gap-[16px] lg:flex-1">
        <Title>Đánh giá</Title>
        <Txt className="text-[16px] leading-[24px] text-muted">Chưa có đánh giá nào.</Txt>
      </View>
    );
  }
  const list = (
    <View>
      {reviews.map((review) => (
        <View key={review.name} className="gap-[4px] border-b border-field-off py-[16px]">
          <View className="flex-row justify-between gap-[12px]">
            <Txt className="text-[16px] leading-[24px] font-semibold">{review.name}</Txt>
            <Txt className="text-[14px] leading-[20px] text-muted">{review.date}</Txt>
          </View>
          <View className="flex-row items-center gap-[8px]">
            <Stars value={review.stars} />
            <Txt className="text-[14px] leading-[20px] text-muted">{review.variant || 'Đã mua'}</Txt>
          </View>
          <Txt className="text-[16px] leading-[24px]">{review.text}</Txt>
        </View>
      ))}
    </View>
  );
  return (
    <View className="lg:flex-1">
      <View className="flex-row items-center justify-between">
        <Title>Đánh giá {String(rating).replace('.', ',')} ({reviewCount})</Title>
        <TextButton label="Xem tất cả" onPress={() => setAll(true)} />
      </View>
      {list}
      <Popup title={`Đánh giá ${String(rating).replace('.', ',')} (${reviewCount})`} visible={all} onClose={() => setAll(false)} closeLabel="Đóng" width={640}>
        {list}
        <Txt className="pt-[16px] text-[14px] leading-[20px] text-muted">Dữ liệu mẫu có {reviews.length} đánh giá.</Txt>
      </Popup>
    </View>
  );
}

function SizeChart({ product, onClose, onPick }: { product: Product; onClose: () => void; onPick: (size: string) => void }) {
  const chart = SIZE_CHARTS[product.group];
  const sizes = product.options!.values;
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [help, setHelp] = useState(false);
  const suggested = suggestSize(parseInt(height, 10), parseInt(weight, 10), sizes);
  return (
    <Popup
      visible
      title={chart.title}
      width={640}
      onClose={onClose}
      actions={
        <>
          <FlatButton label={help ? 'Xem bảng' : 'Cách đo'} onPress={() => setHelp(!help)} />
          {suggested ? <FlatButton kind="primary" label={`Chọn size ${suggested}`} onPress={() => onPick(suggested)} /> : <FlatButton label="Đóng" onPress={onClose} />}
        </>
      }>
      {help ? (
        <View className="gap-[8px]">
          {['Ngực: đo vòng quanh chỗ nở nhất.', 'Eo: đo vòng quanh chỗ nhỏ nhất.', 'Mông: đo vòng quanh chỗ nở nhất.', 'Để thước vừa chạm người, không siết chặt.'].map((text) => (
            <Txt key={text} className="text-[16px] leading-[24px]">{text}</Txt>
          ))}
        </View>
      ) : (
        <View className="gap-[16px]">
          <View role="table" aria-label={`${chart.title}, đơn vị cm`} className="rounded-[12px] border border-card-line">
            <View role="row" className="flex-row px-[12px] py-[10px]">
              {[{ name: 'Size' }, ...chart.columns].map((column) => (
                <Txt key={column.name} role="columnheader" className={`flex-1 text-[14px] leading-[20px] font-semibold ${'desktopOnly' in column && column.desktopOnly ? 'hidden md:flex' : ''}`}>
                  {column.name}
                </Txt>
              ))}
            </View>
            {sizes.map((size) => (
              <View key={size} role="row" className={`flex-row border-t border-card-line px-[12px] py-[10px] ${size === suggested ? 'bg-main-soft' : ''}`}>
                <Txt role="cell" className="flex-1 text-[16px] leading-[24px] font-semibold">{size}</Txt>
                {chart.rows[size].map((value, i) => (
                  <Txt key={i} role="cell" className={`flex-1 text-[16px] leading-[24px] ${chart.columns[i].desktopOnly ? 'hidden md:flex' : ''}`}>{value}</Txt>
                ))}
              </View>
            ))}
          </View>
          <Txt className="text-[14px] leading-[20px] text-muted">Số đo cơ thể tính bằng cm.</Txt>
          <View className="flex-row gap-[12px]">
            <View className="flex-1"><InputField label="Chiều cao (cm)" placeholder="160" inputMode="numeric" maxLength={3} value={height} onChangeText={setHeight} /></View>
            <View className="flex-1"><InputField label="Cân nặng (kg)" placeholder="50" inputMode="numeric" maxLength={3} value={weight} onChangeText={setWeight} /></View>
          </View>
          {suggested ? <Txt role="status" className="text-[16px] leading-[24px] font-semibold">Gợi ý cho bạn: size {suggested}</Txt> : null}
        </View>
      )}
    </Popup>
  );
}

type NotifyProps = { product: Product; colorName?: string; start?: string; values: string[]; onClose: () => void; onDone: (message: string) => void };

function NotifyDialog({ product, colorName, start, values, onClose, onDone }: NotifyProps) {
  const [option, setOption] = useState(start);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const label = product.options?.label ?? '';
  const save = async () => {
    if (!isPhone(phone)) return setError('Số điện thoại cần đủ 10 số.');
    setBusy(true);
    await shopService.notifyWhenBack({ slug: product.slug, variant: variantOf(colorName, option), phone });
    onDone(`Đã ghi nhận. Cửa hàng sẽ nhắn ${showPhone(phone)} khi có ${option ? `${label === 'Dung tích' ? 'loại' : 'size'} ${option}` : 'hàng'}.`);
  };
  return (
    <Popup
      visible
      title="Báo khi có hàng"
      width={560}
      onClose={onClose}
      actions={
        <>
          <FlatButton label="Hủy" onPress={onClose} />
          <FlatButton kind="primary" label="Báo cho tôi" disabled={busy} onPress={save} />
        </>
      }>
      <View className="gap-[16px]">
        <Txt className="text-[16px] leading-[24px]">{[product.name, colorName && `màu ${colorName}`].filter(Boolean).join(', ')}</Txt>
        {values.length ? (
          <View role="radiogroup" aria-label={`${label} cần báo`} className="gap-[8px]">
            <Txt className="text-[14px] leading-[20px] font-semibold">{label} cần báo</Txt>
            <View className="flex-row flex-wrap gap-[8px]">
              {values.map((value) => (
                <Pressable
                  key={value}
                  role="radio"
                  aria-checked={value === option}
                  onPress={() => setOption(value)}
                  style={{ outlineColor: colors.main }}
                  className={`h-[48px] min-w-[56px] items-center justify-center rounded-[12px] border px-[14px] ${value === option ? 'border-ink bg-main-soft' : 'border-steel bg-surface'}`}>
                  <Txt className={`text-[16px] leading-[24px] ${value === option ? 'font-semibold' : ''}`}>{value}</Txt>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}
        <InputField
          label="Số điện thoại"
          placeholder="09xx xxx xxx"
          inputMode="tel"
          autoComplete="tel"
          value={phone}
          error={error}
          onChangeText={(text) => {
            setPhone(text);
            setError('');
          }}
          onSubmitEditing={save}
        />
        <Txt className="text-[14px] leading-[20px] text-muted">Cửa hàng nhắn một lần khi có hàng, không gửi quảng cáo.</Txt>
      </View>
    </Popup>
  );
}

type ZoomProps = { product: Product; color: number; shot: number; visible: boolean; onShot: (index: number) => void; onClose: () => void };

function ZoomDialog({ product, color, shot, visible, onShot, onClose }: ZoomProps) {
  const move = (step: number) => onShot((shot + step + SHOTS.length) % SHOTS.length);
  const arrow = (name: 'chevron-left' | 'chevron-right', label: string, step: number) => (
    <Pressable
      role="button"
      aria-label={label}
      onPress={() => move(step)}
      style={{ outlineColor: colors.main }}
      className="h-[48px] w-[50px] items-center justify-center rounded-[14px] border border-steel bg-surface hover:border-main">
      <Icon name={name} size={22} />
    </Pressable>
  );
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 items-center justify-center p-[16px]" style={{ backgroundColor: '#373F4480' }}>
        <Pressable aria-hidden tabIndex={-1} onPress={onClose} className="absolute inset-0 cursor-default" />
        <View role="dialog" aria-modal aria-label={`Ảnh ${product.name}`} className="w-full max-w-[720px] gap-[16px] rounded-[16px] bg-surface p-[16px] md:p-[24px]">
          <View className="flex-row items-center justify-between gap-[12px]">
            <Title>{product.name}</Title>
            <Pressable role="button" aria-label="Đóng ảnh" onPress={onClose} className="-mr-[10px] h-[44px] w-[44px] items-center justify-center rounded-[12px] hover:bg-main-soft">
              <Icon name="x" size={22} />
            </Pressable>
          </View>
          <Shot product={product} color={color} index={shot} className="h-[60vh] w-full rounded-[12px]" />
          <View className="flex-row items-center justify-between gap-[12px]">
            {arrow('chevron-left', 'Ảnh trước', -1)}
            <Txt role="status" className="shrink text-center text-[16px] leading-[24px]">{shot + 1} / {SHOTS.length} · {SHOTS[shot].name}</Txt>
            {arrow('chevron-right', 'Ảnh sau', 1)}
          </View>
        </View>
      </View>
    </Modal>
  );
}
