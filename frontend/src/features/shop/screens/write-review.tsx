import { type Href, Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { ErrorLine } from '@/components/ui/error-line';
import { RaisedButton } from '@/components/ui/raised-button';
import { TextArea } from '@/components/ui/text-area';
import { Txt } from '@/components/ui/txt';
import { money } from '@/lib/format';
import { useRun } from '@/lib/use-run';
import { colors } from '@/theme';

import { findProduct, shopService, useCustomer, useOrder, useReady, useToReview } from '../store';
import type { Order, OrderItem } from '../types';
import { ShopPage } from '../ui/page';
import { Card, Crumbs, Title, Wrap } from '../ui/parts';
import { PhotoPicker } from '../ui/photo-picker';
import { Thumb } from '../ui/product-card';

type Draft = { stars: number; text: string; photos: string[] };
const BLANK: Draft = { stars: 0, text: '', photos: [] };
const LEVELS = ['', 'Rất tệ', 'Chưa ưng', 'Tạm được', 'Hài lòng', 'Rất thích'];

/** S-36 Viết đánh giá. Địa chỉ /orders/review?code=DO-0131, chỉ mở được với đơn đã nhận. */
export function WriteReviewScreen() {
  const ready = useReady();
  const { code = '' } = useLocalSearchParams<{ code?: string }>();
  const order = useOrder(code);
  if (!ready) return <ShopPage title="Viết đánh giá"><View className="h-[560px]" aria-busy /></ShopPage>;
  if (!order) return <Redirect href={(code ? `/orders?code=${encodeURIComponent(code)}` : '/orders') as Href} />;
  return <ReviewForm key={code} order={order} />;
}

function ReviewForm({ order }: { order: Order }) {
  const router = useRouter();
  const customer = useCustomer();
  const lines = useToReview(order);
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});
  const [asked, setAsked] = useState(false);
  const { busy, failure, run } = useRun();
  const [sent, setSent] = useState(0);
  const orderHref = `/orders?code=${order.code}` as Href;
  const name = customer?.name ?? order.receiver.name;

  if (sent || lines.length === 0) {
    return (
      <ShopPage key="done" title={sent ? 'Đã gửi đánh giá' : 'Viết đánh giá'}>
        <Wrap className="items-center pt-[24px] md:pt-[48px]">
          <Card className="w-full max-w-[600px] gap-[16px]">
            <Title level={1}>{sent ? `Đã gửi ${sent} đánh giá` : 'Không có món nào để đánh giá'}</Title>
            <Txt className="text-[16px] leading-[24px]">
              {sent ? 'Bài đã hiện trên trang sản phẩm.' : order.status === 'completed' ? 'Bạn đã đánh giá hết các món trong đơn này.' : 'Nhận hàng xong mới viết đánh giá được.'}
            </Txt>
            <View className="gap-[12px] md:flex-row md:justify-end">
              <RaisedButton kind="secondary" label="Về đơn hàng" onPress={() => router.replace(orderHref)} />
              <RaisedButton label="Mua tiếp" onPress={() => router.push('/new')} />
            </View>
          </Card>
        </Wrap>
      </ShopPage>
    );
  }

  const ready = lines.filter((line) => drafts[line]?.stars);
  /** Đã viết chữ hoặc thêm ảnh mà quên chấm sao. */
  const noStars = (line: number) => !!drafts[line] && !drafts[line].stars && !!(drafts[line].text.trim() || drafts[line].photos.length);
  const problem = lines.some(noStars) ? 'Có món đã viết nhận xét nhưng chưa chấm sao.' : ready.length ? '' : 'Chấm sao cho ít nhất một món.';
  const send = () => {
    setAsked(true);
    if (problem) return;
    run(async () => setSent(await shopService.sendReviews(order.code, name, ready.map((line) => ({ line, ...drafts[line] })))), () => {});
  };
  return (
    <ShopPage key="form" title="Viết đánh giá">
      <Wrap className="gap-[16px] pt-[16px] md:pt-[20px]">
        <Crumbs items={customer ? [['Tài khoản', '/account'], [order.code, orderHref]] : [[order.code, orderHref]]} current="Viết đánh giá" />
        <Title level={1}>Bạn thấy hàng thế nào?</Title>
        <View className="gap-[16px] lg:max-w-[760px]">
          {asked && problem ? <ErrorLine>{problem}</ErrorLine> : null}
          {lines.map((line) => (
            <ItemCard
              key={line}
              item={order.items[line]}
              draft={drafts[line] ?? BLANK}
              error={asked && noStars(line)}
              onChange={(change) => setDrafts((all) => ({ ...all, [line]: { ...(all[line] ?? BLANK), ...change } }))}
            />
          ))}
          <Txt className="text-[14px] leading-[20px] text-muted">
            Tên hiện là {name}. Cửa hàng ẩn bài có lời lẽ xúc phạm hoặc quảng cáo, không sửa nội dung.
          </Txt>
          {failure ? <ErrorLine>{failure}</ErrorLine> : null}
          <View className="md:flex-row md:justify-end">
            <RaisedButton label={busy ? 'Đang gửi…' : 'Gửi đánh giá'} busy={busy} onPress={send} />
          </View>
        </View>
      </Wrap>
    </ShopPage>
  );
}

function ItemCard({ item, draft, error, onChange }: { item: OrderItem; draft: Draft; error: boolean; onChange: (change: Partial<Draft>) => void }) {
  const product = findProduct(item.slug);
  return (
    <Card className="gap-[16px]">
      <View className="flex-row gap-[12px]">
        {product ? <Thumb product={product} variant={item.variant} className="h-[84px] w-[70px]" /> : null}
        <View className="min-w-0 flex-1 gap-[2px]">
          <Txt className="text-[16px] leading-[24px] font-semibold">{item.name}</Txt>
          {item.variant ? <Txt className="text-[14px] leading-[20px] text-muted">{item.variant}</Txt> : null}
        </View>
        <Txt className="text-[16px] leading-[24px] font-semibold">{money(item.price)}</Txt>
      </View>
      <View className="gap-[4px]">
        <Txt className="text-[14px] leading-[20px] font-semibold">Chấm sao</Txt>
        <View className="flex-row flex-wrap items-center gap-x-[12px]">
          <View role="radiogroup" aria-label={`Chấm sao ${item.name}`} className="-ml-[4px] flex-row">
            {[1, 2, 3, 4, 5].map((n) => (
              <Pressable key={n} role="radio" aria-checked={draft.stars === n} aria-label={`${n} sao`} onPress={() => onChange({ stars: n })} style={{ outlineColor: colors.main }} className="h-[44px] w-[40px] items-center justify-center rounded-[8px]">
                <Txt aria-hidden className={`text-[30px] leading-[38px] ${n <= draft.stars ? 'text-amber' : 'text-steel'}`}>★</Txt>
              </Pressable>
            ))}
          </View>
          {draft.stars ? <Txt className="text-[14px] leading-[20px] text-muted">{LEVELS[draft.stars]}</Txt> : null}
        </View>
        {error ? <Txt role="alert" className="text-[14px] leading-[20px] font-medium text-danger">Chấm sao cho món này.</Txt> : null}
      </View>
      <TextArea
        label="Nhận xét"
        accessibleLabel={`Nhận xét ${item.name}`}
        placeholder="Viết vài dòng cho người mua sau (không bắt buộc)"
        value={draft.text}
        onChangeText={(text) => onChange({ text })}
      />
      <PhotoPicker label="Ảnh" photos={draft.photos} onChange={(photos) => onChange({ photos })} />
    </Card>
  );
}
