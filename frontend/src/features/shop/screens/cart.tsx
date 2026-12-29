import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { InputField } from '@/components/ui/input-field';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { money } from '@/lib/format';

import { productHref } from '../hrefs';
import { addLine, type CheckedLine, payable, priceOf, promoFits, removeLine, setQty, totalsOf, withPromo } from '../rules';
import { changeCart, FEATURED, findProduct, findProducts, PROMOS, setPromos, shopService, useCart, useCartCount, useFreshStock, usePromos, useReady } from '../store';
import type { CartLine, Promo } from '../types';
import { Art } from '../ui/art';
import { ShopPage } from '../ui/page';
import { Card, Crumbs, Go, Line, Notice, Section, TextButton, Title, Wrap } from '../ui/parts';
import { ProductGrid, Thumb } from '../ui/product-card';
import { Stepper } from '../ui/stepper';
import { TotalRows } from '../ui/summary';

/** S-20 Giỏ hàng. */
export function CartScreen() {
  const ready = useReady();
  const lines = useCart();
  const count = useCartCount();
  const [removed, setRemoved] = useState<CartLine | null>(null);
  const router = useRouter();
  useFreshStock();
  const bag = findProduct('tui-tote-canvas');

  const remove = ({ slug, variant, qty }: CheckedLine) => {
    changeCart((all) => removeLine(all, { slug, variant }));
    setRemoved({ slug, variant, qty });
  };
  const soldOut = lines.filter((line) => line.problem === 'soldOut').length;

  return (
    <ShopPage title="Giỏ hàng">
      <Wrap className="gap-[16px] pt-[16px] md:gap-[20px] md:pt-[20px]">
        <Crumbs items={[]} current="Giỏ hàng" />
        <Title level={1}>{ready && count ? `Giỏ hàng (${count})` : 'Giỏ hàng'}</Title>
        {removed ? (
          <Notice
            tone="good"
            action={<TextButton label="Lấy lại" onPress={() => { changeCart((all) => addLine(all, removed)); setRemoved(null); }} />}>
            {`Đã xóa ${findProduct(removed.slug)?.name} khỏi giỏ.`}
          </Notice>
        ) : null}
        {soldOut ? <Notice tone="bad">{`${soldOut} món vừa hết hàng, chưa tính vào tổng.`}</Notice> : null}

        {!ready ? (
          <View className="h-[360px]" aria-busy />
        ) : lines.length === 0 ? (
          <Card className="items-center gap-[12px] py-[48px]">
            {bag ? <View className="h-[180px] w-[150px]"><Art product={bag} /></View> : null}
            <Title>Giỏ hàng đang trống</Title>
            <Txt className="text-center text-[16px] leading-[24px] text-muted">Món đã thích vẫn nằm trong Yêu thích.</Txt>
            <View className="flex-row flex-wrap justify-center gap-[12px]">
              <RaisedButton label="Xem hàng mới" onPress={() => router.push('/new')} />
              <RaisedButton kind="secondary" label="Yêu thích" onPress={() => router.push('/account/favorites')} />
            </View>
          </Card>
        ) : (
          <View className="gap-[16px] lg:flex-row lg:items-start lg:gap-[32px]">
            <Card className="gap-[20px] lg:flex-1">
              {lines.map((line, i) => (
                <View key={`${line.slug}|${line.variant}`} className="gap-[20px]">
                  {i ? <Line /> : null}
                  <CartRow line={line} onRemove={() => remove(line)} />
                </View>
              ))}
            </Card>
            <CartSummary lines={lines} />
          </View>
        )}
      </Wrap>
      <Section title="Hay được mua cùng">
        <ProductGrid products={findProducts(FEATURED.cart)} />
      </Section>
    </ShopPage>
  );
}

function CartRow({ line, onRemove }: { line: CheckedLine; onRemove: () => void }) {
  const router = useRouter();
  const { product, variant, qty, left, problem } = line;
  const { colors, options } = product;
  const size = options?.values.find((value) => variant === value || variant.endsWith(` / ${value}`));
  return (
    <View className="flex-row gap-[12px]">
      <Go href={productHref(product.slug)} aria-label={product.name}>
        <Thumb product={product} variant={variant} className={`h-[107px] w-[90px] md:h-[124px] md:w-[104px] ${problem === 'soldOut' ? 'opacity-50' : ''}`} />
      </Go>
      <View className="flex-1 gap-[6px]">
        <View className="gap-x-[12px] md:flex-row md:justify-between">
          <Go href={productHref(product.slug)} className="shrink hover:underline">
            <Txt className="text-[16px] leading-[24px] font-semibold">{product.name}</Txt>
          </Go>
          <Txt className={`text-[16px] leading-[24px] font-semibold ${problem === 'soldOut' ? 'text-muted line-through' : ''}`}>{money(priceOf(product, variant) * qty)}</Txt>
        </View>
        {variant ? <Txt className="text-[14px] leading-[20px] text-muted">{variant}</Txt> : null}
        {problem === 'soldOut' ? (
          <>
            <Txt className="text-[14px] leading-[20px] font-medium text-danger">{variant || 'Món này'} vừa hết hàng</Txt>
            <View className="flex-row flex-wrap items-center gap-x-[16px]">
              {colors.length > 1 || options ? (
                <TextButton label={options ? 'Chọn loại khác' : 'Chọn màu khác'} onPress={() => router.push(productHref(product.slug))} />
              ) : null}
              <TextButton label="Xóa" accessibleLabel={`Xóa ${product.name}`} onPress={onRemove} />
            </View>
          </>
        ) : (
          <>
            <View className="flex-row items-center gap-[12px]">
              <Stepper
                small
                value={qty}
                max={left}
                error={problem === 'tooMany'}
                label={product.name}
                onChange={(next) => changeCart((all) => setQty(all, line, next))}
              />
              <TextButton label="Xóa" accessibleLabel={`Xóa ${product.name}`} onPress={onRemove} />
            </View>
            {problem === 'tooMany' ? (
              <View className="flex-row flex-wrap items-center gap-x-[12px]">
                <Txt role="alert" className="text-[14px] leading-[20px] font-medium text-danger">
                  {size ? `${options!.label.startsWith('Size') ? 'Size ' : ''}${size}` : 'Món này'} chỉ còn {left} cái.
                </Txt>
                <TextButton label={`Sửa còn ${left}`} onPress={() => changeCart((all) => setQty(all, line, left))} />
              </View>
            ) : null}
          </>
        )}
      </View>
    </View>
  );
}

function CartSummary({ lines }: { lines: CheckedLine[] }) {
  const router = useRouter();
  const promos = usePromos();
  const blocked = lines.some((line) => line.problem);
  const totals = totalsOf(payable(lines), promos);
  return (
    <Card className="gap-[16px] lg:w-[400px]">
      <Title level={3}>Tóm tắt đơn</Title>
      <PromoBox subtotal={totals.subtotal} />
      <TotalRows totals={totals} codes={promos.map((p) => p.code)} />
      <RaisedButton label="Đặt hàng" disabled={blocked} onPress={() => router.push('/checkout')} />
      {blocked ? <Txt className="text-[14px] leading-[20px] font-medium text-danger">Sửa món đang báo đỏ để đặt hàng.</Txt> : null}
      <RaisedButton kind="secondary" label="Mua tiếp" onPress={() => router.push('/')} />
    </Card>
  );
}

const minOf = (promo: Promo) => (promo.min ? `đơn từ ${money(promo.min)}` : '');

/** Mỗi đơn dùng một mã giảm tiền và một mã freeship (BR-46). */
function PromoBox({ subtotal }: { subtotal: number }) {
  const used = usePromos();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const apply = async (text: string) => {
    if (busy || !text.trim()) return;
    setBusy(true);
    const result = await shopService.checkPromo(text);
    setBusy(false);
    if ('error' in result) return setError(result.error);
    const { promo } = result;
    if (!promoFits(promo, subtotal)) return setError(`Mã ${promo.code} chỉ dùng cho ${minOf(promo)}.`);
    setError('');
    setCode('');
    setPromos(withPromo(used, promo));
  };
  const offers = PROMOS.filter((promo) => !used.some((p) => p.kind === promo.kind));
  return (
    <View className="gap-[12px]">
      {used.map((promo) => (
        <Notice
          key={promo.code}
          tone={promoFits(promo, subtotal) ? 'good' : 'warn'}
          action={<TextButton label="Bỏ" accessibleLabel={`Bỏ mã ${promo.code}`} onPress={() => setPromos(used.filter((p) => p !== promo))} />}>
          {promoFits(promo, subtotal) ? `Đã dùng mã ${promo.code}, ${promo.label}` : `Mã ${promo.code} chưa được tính, cần ${minOf(promo)}`}
        </Notice>
      ))}
      {offers.length ? (
        <>
          <View className="flex-row items-start gap-[8px]">
            <View className="flex-1">
              <InputField
                label="Mã giảm giá"
                value={code}
                autoCapitalize="characters"
                error={error}
                onChangeText={(text) => {
                  setCode(text);
                  setError('');
                }}
                onSubmitEditing={() => apply(code)}
              />
            </View>
            <View className="pt-[24px]"><RaisedButton kind="secondary" label="Áp dụng" busy={busy} paddingX={16} onPress={() => apply(code)} /></View>
          </View>
          {offers.map((promo) => (
            <View key={promo.code} className="flex-row items-center justify-between gap-[12px] rounded-[12px] border border-card-line px-[12px]">
              <Txt className="shrink text-[14px] leading-[20px]">{[`${promo.code}: ${promo.label}`, minOf(promo)].filter(Boolean).join(' cho ')}</Txt>
              <TextButton label="Dùng mã này" accessibleLabel={`Dùng mã ${promo.code}`} disabled={busy} onPress={() => apply(promo.code)} />
            </View>
          ))}
          <Txt className="text-[14px] leading-[20px] text-muted">Mỗi đơn dùng một mã giảm tiền và một mã freeship.</Txt>
        </>
      ) : null}
    </View>
  );
}
