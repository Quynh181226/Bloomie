import { type Href, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { CellInput } from '@/components/ui/cell-input';
import { Tabs } from '@/components/ui/choices';
import { Icon } from '@/components/ui/icon';
import { useMoneyInput } from '@/components/ui/input-field';
import { Page } from '@/components/ui/page';
import { Txt } from '@/components/ui/txt';
import { itemName } from '@/features/stock/rules';
import { colors } from '@/theme';

import { usePurchasing } from './provider';
import type { OrderStatus, Receipt } from './types';

const HREF = {
  orders: '/admin/purchasing',
  receipts: '/admin/purchasing/receipts',
  suppliers: '/admin/purchasing/suppliers',
} as const;

export const orderHref = (id: string) => `/admin/purchasing/order?id=${id}` as Href;
export const orderFormHref = (id: string) => `/admin/purchasing/order-form?id=${id}` as Href;
export const receiveHref = (orderId: string) => `/admin/purchasing/receive?order=${orderId}` as Href;
/** Phiếu nháp thì mở ra đếm tiếp, phiếu đã nhập kho thì chỉ xem. */
export const receiptHref = ({ id, status }: Pick<Receipt, 'id' | 'status'>) =>
  `/admin/purchasing/${status === 'draft' ? 'receive?receipt' : 'receipt?id'}=${id}` as Href;

export function PurchasingTabs({ active }: { active: keyof typeof HREF }) {
  const router = useRouter();
  return (
    <Tabs
      label="Mua hàng"
      options={[
        { value: 'orders', label: 'Đơn đặt hàng' },
        { value: 'receipts', label: 'Phiếu nhận hàng' },
        { value: 'suppliers', label: 'Nhà cung cấp' },
      ]}
      value={active}
      onChange={(tab) => router.replace(HREF[tab])}
    />
  );
}

export const STATUS_NAMES: Record<OrderStatus, string> = { draft: 'Nháp', sent: 'Đã gửi', received: 'Đã nhận', cancelled: 'Đã hủy' };
const STATUS_KINDS = { draft: 'draft', sent: 'info', received: 'done', cancelled: 'off' } as const;

export const OrderBadge = ({ status }: { status: OrderStatus }) => <Badge kind={STATUS_KINDS[status]} label={STATUS_NAMES[status]} />;

export const ReceiptBadge = ({ status }: Pick<Receipt, 'status'>) =>
  status === 'draft' ? <Badge kind="draft" label="Nháp" /> : <Badge kind="done" label="Đã nhập kho" />;

/** Chữ bấm được trong bảng. */
export function TextLink({ label, name = label, onPress }: { label: string; name?: string; onPress: () => void }) {
  return (
    <Pressable
      role="link"
      aria-label={name}
      onPress={onPress}
      style={{ outlineColor: colors.main }}
      className="min-h-[44px] justify-center self-start rounded-[8px] pr-[8px]">
      <Txt className="text-[16px] leading-[22px] font-semibold text-main-ink">{label}</Txt>
    </Pressable>
  );
}

/** Nút tròn có dấu cộng đứng trước chữ của nút chính. */
export const PlusMark = () => (
  <View className="h-[28px] w-[28px] items-center justify-center rounded-full bg-white/20">
    <Icon name="plus" size={18} color="#FFFFFF" strokeWidth={3} />
  </View>
);

/** Chữ chính và dòng nhỏ bên dưới trong một ô của bảng. */
export function TwoLines({ children, notes }: { children: string; notes: (string | null | undefined | false)[] }) {
  return (
    <View className="py-[8px]">
      <Txt className="text-[16px] leading-[22px] font-semibold">{children}</Txt>
      {notes.filter(Boolean).map((note) => (
        <Txt key={String(note)} className="text-[14px] leading-[20px] text-muted">
          {note}
        </Txt>
      ))}
    </View>
  );
}

/** Tên món theo mã. Hàng đã xóa khỏi danh sách thì vẫn có tên vì hàng chỉ ẩn chứ không xóa. */
export function useItemName() {
  const { itemOf } = usePurchasing();
  return (id: string) => {
    const item = itemOf.get(id);
    return item ? itemName(item) : 'Hàng không rõ';
  };
}

export function Fact({ label, strong, children }: { label: string; strong?: boolean; children: ReactNode }) {
  return (
    <View className="flex-row justify-between gap-[12px]">
      <Txt className="text-[16px] leading-[22px] text-muted">{label}</Txt>
      <Txt className={`shrink text-right text-[16px] leading-[22px] ${strong ? 'font-bold' : ''}`}>{children}</Txt>
    </View>
  );
}

/** Hai cột ở màn rộng, xếp dọc ở màn hẹp. */
export function SideBySide({ inner, main, side }: { inner: number; main: ReactNode; side: ReactNode }) {
  const wide = inner >= 900;
  return (
    <View className="gap-[16px]" style={wide ? { flexDirection: 'row', alignItems: 'flex-start' } : undefined}>
      <View className="gap-[16px]" style={wide ? { flex: 1, minWidth: 0 } : undefined}>
        {main}
      </View>
      <View className="gap-[16px]" style={wide ? { width: 310 } : undefined}>
        {side}
      </View>
    </View>
  );
}

/** Đang tải, lỗi mạng, hoặc mã trên thanh địa chỉ không có. */
export function Missing({ what }: { what: string }) {
  const { loading, error } = usePurchasing();
  return (
    <Page title="Mua hàng">
      {() => (
        <Txt role={error ? 'alert' : 'status'} className={`text-[16px] leading-[22px] ${error ? 'text-danger' : 'text-muted'}`}>
          {loading ? 'Đang tải…' : error || `Không tìm thấy ${what}. Mở lại từ danh sách nhé.`}
        </Txt>
      )}
    </Page>
  );
}

type PriceProps = { label: string; bad?: boolean; value: number | null; onChange: (value: number | null) => void };

/** Ô giá nằm trong bảng. */
export const PriceCell = ({ label, bad, value, onChange }: PriceProps) => (
  <CellInput boxed right label={label} bad={bad} {...useMoneyInput(value, onChange)} />
);
