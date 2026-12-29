import { type Href, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Banner } from '@/components/ui/banner';
import { Tabs } from '@/components/ui/choices';
import { ErrorLine } from '@/components/ui/error-line';
import { FlatButton } from '@/components/ui/flat-button';
import { Page } from '@/components/ui/page';
import { Popup } from '@/components/ui/popup';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';
import { Art } from '@/features/shop/ui/art';

import { isBoss, type Look, type Say, when } from './rules';
import { webAdmin } from './service';
import type { Event, WebProduct } from './types';

const HREF = {
  products: '/admin/website',
  reviews: '/admin/website/reviews',
  bookings: '/admin/website/bookings',
  promos: '/admin/website/promos',
  home: '/admin/website/home',
  settings: '/admin/website/settings',
} as const;

/** Các phần của mục Website. Nhân viên không có Đánh giá và Trang chủ (DOC-16 dòng 65, 69). */
export function WebsiteTabs({ active }: { active: keyof typeof HREF }) {
  const router = useRouter();
  const boss = isBoss(useSession().user?.roles ?? []);
  const tabs: { value: keyof typeof HREF; label: string; boss?: boolean }[] = [
    { value: 'products', label: 'Hàng đang bán' },
    { value: 'reviews', label: 'Đánh giá', boss: true },
    { value: 'bookings', label: 'Lịch hẹn' },
    { value: 'promos', label: 'Mã giảm giá' },
    { value: 'home', label: 'Trang chủ', boss: true },
    { value: 'settings', label: 'Cài đặt', boss: true },
  ];
  return <Tabs label="Website" options={tabs.filter((t) => boss || !t.boss)} value={active} onChange={(tab) => router.replace(HREF[tab] as Href)} />;
}

export const LookBadge = ({ look }: { look: { label: string; kind: Look } }) => <Badge label={look.label} kind={look.kind} />;

export const Notice = ({ say }: { say: Say }) => (
  <Banner warn={say.look === 'warn'} done={say.look === 'done'}>
    {say.text}
  </Banner>
);

/** Dòng chữ nhỏ giải thích trong trang. */
export const Hint = ({ children }: { children: string }) => <Txt className="text-[14px] leading-[20px] text-muted">{children}</Txt>;

/** Chờ tải, lỗi mạng, không có quyền, hoặc mã trên thanh địa chỉ không có. */
export function Waiting({ title, loading, error, missing, tabs }: { title: string; loading?: boolean; error?: string; missing?: string; tabs?: ReactNode }) {
  return (
    <Page title={title}>
      {() => (
        <>
          {tabs}
          <Txt role={error ? 'alert' : 'status'} className={`text-[16px] leading-[22px] ${error ? 'text-danger' : 'text-muted'}`}>
            {loading ? 'Đang tải…' : error || missing}
          </Txt>
        </>
      )}
    </Page>
  );
}

type AskProps = {
  title: string;
  /** Chữ trên nút làm và nút quay lại. */
  yes: string;
  no?: string;
  danger?: boolean;
  busy: boolean;
  failure: string;
  width?: number;
  onYes: () => void;
  onClose: () => void;
  children: ReactNode;
};

/** Hộp hỏi trước khi làm: nút quay lại, nút làm, câu báo lỗi của server. */
export function Ask({ title, yes, no = 'Hủy', danger, busy, failure, width, onYes, onClose, children }: AskProps) {
  return (
    <Popup
      visible
      title={title}
      onClose={onClose}
      width={width}
      actions={
        <>
          <FlatButton label={no} onPress={onClose} />
          <FlatButton kind={danger ? 'dangerFill' : 'primary'} label={yes} disabled={busy} onPress={onYes} />
        </>
      }>
      <View className="gap-[16px]">
        {children}
        {failure ? <ErrorLine>{failure}</ErrorLine> : null}
      </View>
    </Popup>
  );
}

export const Text = ({ children }: { children: string }) => <Txt className="text-[16px] leading-[22px]">{children}</Txt>;

/** Tiến trình của đơn hoặc phiếu, mốc mới nằm dưới. */
export function Timeline({ events, nameOf }: { events: Event[]; nameOf: (status: string) => string }) {
  return (
    <View role="list" className="gap-[12px]">
      {events.map(({ status, at, note }, i) => (
        <View role="listitem" key={i} className="flex-row gap-[10px]">
          <View className="mt-[7px] h-[8px] w-[8px] rounded-full bg-main" />
          <View className="flex-1">
            <Txt className="text-[16px] leading-[22px]">{nameOf(status)}</Txt>
            <Txt className="text-[14px] leading-[20px] text-muted">{[when(at), note].filter(Boolean).join(' · ')}</Txt>
          </View>
        </View>
      ))}
    </View>
  );
}

/** Ảnh nhỏ của món, chưa có ảnh thì vẽ hình minh họa. */
export function ProductPicture({ product, width = 44 }: { product: Pick<WebProduct, 'photos' | 'details'>; width?: number }) {
  return (
    <View style={{ width, height: (width * 283) / 236, backgroundColor: product.details.tint }} className="overflow-hidden rounded-[8px] bg-frame">
      <Art product={{ photos: product.photos.map(webAdmin.photoUrl), art: product.details.art ?? '', colors: [], startColor: 0 }} />
    </View>
  );
}
