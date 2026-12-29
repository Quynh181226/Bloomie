import { useState } from 'react';
import { View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Chips, SelectField } from '@/components/ui/choices';
import { FlatButton } from '@/components/ui/flat-button';
import { InputField } from '@/components/ui/input-field';
import { Page } from '@/components/ui/page';
import { TextArea } from '@/components/ui/text-area';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';
import { Photos } from '@/features/shop/ui/photo-picker';
import { useRun } from '@/lib/use-run';

import { Ask, Text, Waiting, WebsiteTabs } from './parts';
import { type Saved, useRead } from './provider';
import { hasPhone, isBoss, matches, showDay, unanswered } from './rules';
import { webAdmin } from './service';
import type { WebReview } from './types';

const STARS = [{ value: '0', label: 'Tất cả' }, ...[5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${n} sao` }))];
const PAGE = 20;
type Show = 'waiting' | 'all' | 'hidden';

/** W-23 · Đánh giá của khách: trả lời, ẩn (FR-WEB-09, BR-42). */
export function ReviewList() {
  const { user } = useSession();
  const boss = isBoss(user?.roles ?? []);
  return boss ? <Reviews /> : <Waiting title="Website" tabs={<WebsiteTabs active="reviews" />} missing="Chủ hoặc Quản lý mới xem và trả lời đánh giá." />;
}

function Reviews() {
  const { data, loading, error, saved } = useRead('reviews');
  const [text, setText] = useState('');
  const [stars, setStars] = useState('0');
  const [show, setShow] = useState<Show>('waiting');
  const [count, setCount] = useState(PAGE);
  const [asking, setAsking] = useState<{ review: WebReview; hide: boolean } | null>(null);
  const reviews = data ?? [];
  const found = reviews.filter(
    (r) => (show === 'all' || (show === 'waiting' ? unanswered(r) : !!r.hiddenReason)) && (stars === '0' || r.stars === Number(stars)) && matches(text, r.product, r.author, r.text, r.orderCode),
  );
  const filter = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setCount(PAGE);
  };
  return (
    <Page title="Website">
      {(inner) => (
        <>
          <WebsiteTabs active="reviews" />
          <View className="flex-row flex-wrap items-end gap-[12px]">
            <View style={{ flexGrow: 1, flexBasis: inner < 700 ? '100%' : 260 }}>
              <InputField label="Tìm đánh giá" placeholder="Tên món, tên khách hoặc chữ trong đánh giá" autoCapitalize="none" value={text} onChangeText={filter(setText)} />
            </View>
            <View style={{ width: 150 }}>
              <SelectField label="Số sao" options={STARS} value={stars} onChange={filter(setStars)} />
            </View>
          </View>
          <Chips
            bare label="Hiện đánh giá" value={show} onChange={filter<Show>(setShow)}
            options={[
              { value: 'waiting', label: `Chưa trả lời (${reviews.filter(unanswered).length})` }, { value: 'all', label: `Tất cả (${reviews.length})` },
              { value: 'hidden', label: `Đang ẩn (${reviews.filter((r) => r.hiddenReason).length})` },
            ]}
          />
          {loading || error || !found.length ? (
            <Txt role={error ? 'alert' : 'status'} className={`text-[16px] leading-[22px] ${error ? 'text-danger' : 'text-muted'}`}>
              {loading ? 'Đang tải…' : error || (reviews.length ? 'Không có đánh giá nào khớp.' : 'Chưa có đánh giá nào.')}
            </Txt>
          ) : null}
          {found.slice(0, count).map((r) => (
            <ReviewCard key={r.id} review={r} saved={saved} onReply={() => setAsking({ review: r, hide: false })} onHide={() => setAsking({ review: r, hide: true })} />
          ))}
          {found.length > count ? (
            <View className="self-center">
              <FlatButton label={`Xem thêm ${Math.min(PAGE, found.length - count)} đánh giá`} onPress={() => setCount(count + PAGE)} />
            </View>
          ) : null}
          {asking ? <WriteDialog key={asking.review.id + asking.hide} {...asking} saved={saved} onClose={() => setAsking(null)} /> : null}
        </>
      )}
    </Page>
  );
}

function ReviewCard({ review: r, saved, onReply, onHide }: { review: WebReview; saved: Saved; onReply: () => void; onHide: () => void }) {
  const { busy, failure, run } = useRun();
  const show = () =>
    void run(async () => {
      await webAdmin.showReview(r.id);
      await saved('Đánh giá hiện lại trên website');
    }, () => {});
  return (
    <View className="gap-[10px] rounded-[12px] border border-field-off bg-surface p-[16px]">
      <View className="flex-row flex-wrap items-center gap-x-[12px] gap-y-[6px]">
        <Txt className="text-[16px] leading-[22px] font-semibold">{r.product}</Txt>
        <Txt aria-label={`${r.stars} trên 5 sao`} className="text-[16px] leading-[22px] font-semibold text-amber">{'★'.repeat(r.stars) + '☆'.repeat(5 - r.stars)}</Txt>
        {hasPhone(r.text) ? <Badge kind="bad" label="Có số điện thoại" /> : null}
        {r.hiddenReason ? <Badge kind="off" label="Đang ẩn" /> : null}
      </View>
      <Txt className="text-[14px] leading-[20px] text-muted">{[r.author, r.variant, showDay(r.createdAt), r.orderCode && `đơn ${r.orderCode}`].filter(Boolean).join(' · ')}</Txt>
      {r.text ? <Text>{r.text}</Text> : null}
      {r.photos.length ? (
        <View className="flex-row flex-wrap gap-[12px]">
          <Photos photos={r.photos.map(webAdmin.photoUrl)} label={`Ảnh của ${r.author}`} />
        </View>
      ) : null}
      {r.reply ? (
        <View className="gap-[2px] border-l-[3px] border-main pl-[12px]">
          <Txt className="text-[14px] leading-[20px] font-semibold">Bloomie trả lời</Txt>
          <Text>{r.reply}</Text>
        </View>
      ) : null}
      {r.hiddenReason ? <Txt className="text-[14px] leading-[20px] text-muted">{`Lý do ẩn: ${r.hiddenReason}`}</Txt> : null}
      {failure ? <Txt role="alert" className="text-[14px] leading-[20px] text-danger">{failure}</Txt> : null}
      <View className="flex-row flex-wrap justify-end gap-[12px]">
        {r.hiddenReason ? <FlatButton label="Hiện lại" disabled={busy} onPress={show} /> : <FlatButton label="Ẩn" kind="danger" onPress={onHide} />}
        {r.hiddenReason ? null : <FlatButton label={r.reply ? 'Sửa trả lời' : 'Trả lời'} kind="primary" onPress={onReply} />}
      </View>
    </View>
  );
}

function WriteDialog({ review, hide, saved, onClose }: { review: WebReview; hide: boolean; saved: Saved; onClose: () => void }) {
  const { busy, failure, run } = useRun();
  const [text, setText] = useState(hide ? (hasPhone(review.text) ? 'Có số điện thoại của khách' : '') : (review.reply ?? ''));
  const [tried, setTried] = useState(false);
  const typed = text.trim();
  function submit() {
    setTried(true);
    if (!typed) return;
    void run(async () => {
      await (hide ? webAdmin.hideReview(review.id, typed) : webAdmin.reply(review.id, typed));
      await saved(hide ? 'Đã ẩn đánh giá' : 'Đã trả lời, khách thấy ngay trên website');
    }, onClose);
  }
  return (
    <Ask title={hide ? 'Ẩn đánh giá này?' : `Trả lời ${review.author}`} yes={hide ? 'Ẩn' : 'Trả lời'} danger={hide} busy={busy} failure={failure} onYes={submit} onClose={onClose}>
      <Text>{hide ? 'Khách khác không thấy đánh giá này nữa và số sao tính lại. Không ẩn chỉ vì khách chê.' : 'Câu trả lời hiện công khai dưới đánh giá.'}</Text>
      <TextArea label={hide ? 'Lý do ẩn' : 'Câu trả lời'} maxLength={300} value={text} onChangeText={setText} error={tried && !typed ? (hide ? 'Ghi lý do ẩn' : 'Nhập câu trả lời') : undefined} />
    </Ask>
  );
}
