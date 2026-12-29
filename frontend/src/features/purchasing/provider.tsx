import { createContext, type ReactNode, use, useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { Toast } from '@/components/ui/toast';
import { useSession } from '@/features/auth/session';
import type { Place, User } from '@/features/auth/types';
import { isoDate } from '@/features/products/rules';
import { stockPlaceId } from '@/features/products/service';
import { NEAR_DAYS } from '@/features/stock/rules';
import { stockService } from '@/features/stock/service';
import type { StockData, StockItem } from '@/features/stock/types';

import { purchasingService } from './service';
import type { Order, Purchasing, Receipt } from './types';

type PurchasingState = Purchasing & {
  loading: boolean;
  error: string;
  stock: StockData;
  itemOf: Map<string, StockItem>;
  supplierName: (id: string) => string;
  /** Nơi đang xem, theo mã nơi trong đơn và phiếu. */
  places: { id: string; place: Place }[];
  /** Tên nơi để ghi vào bảng, null khi chỉ xem một nơi. */
  placeName: ((id: string) => string) | null;
  // Quyền theo DOC-16. Server vẫn kiểm mỗi lần gọi (Q1).
  /** Dòng 12 → 14: nhà cung cấp và đơn đặt do Quản lý làm, Chủ chỉ xem. */
  canOrder: boolean;
  /** Dòng 15 → 17: Quản lý và Nhân viên nhận hàng. */
  canReceive: boolean;
  /** Dòng 11: Nhân viên không thấy giá nhập (D-091). */
  seesPrice: boolean;
  today: string;
  reload: () => Promise<void>;
  saved: (message: string) => Promise<void>;
};

const NONE: Purchasing = { suppliers: [], orders: [], receipts: [] };
const NO_STOCK: StockData = { items: [], balances: [], nearDays: NEAR_DAYS };
const TOAST_TIME = 3000;
const PurchasingContext = createContext<PurchasingState | null>(null);

const placesOf = (user: User | null, place: Place | null) =>
  (place ? [place] : (user?.places ?? [])).map((p) => ({ id: stockPlaceId(p)!, place: p }));
const canSeePrice = (user: User | null) => !!user && (user.roles.includes('owner') || user.roles.includes('manager'));

/** Dữ liệu chung của các màn Mua hàng. */
export function PurchasingProvider({ children }: { children: ReactNode }) {
  const { user, place } = useSession();
  const [data, setData] = useState<{ purchasing: Purchasing; stock: StockData } | null>(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const reload = useCallback(
    () =>
      Promise.all([
        purchasingService.load(placesOf(user, place).map((p) => p.id)),
        stockService.load(canSeePrice(user)),
      ]).then(
        ([purchasing, stock]) => {
          setData({ purchasing, stock });
          setError('');
        },
        () => setError('Chưa tải được dữ liệu mua hàng. Kiểm tra mạng rồi mở lại trang.'),
      ),
    [user, place],
  );
  useEffect(() => {
    void reload();
    return () => clearTimeout(timer.current);
  }, [reload]);

  async function saved(message: string) {
    await reload();
    clearTimeout(timer.current);
    setToast(message);
    timer.current = setTimeout(() => setToast(''), TOAST_TIME);
  }

  const roles = user?.roles ?? [];
  const places = placesOf(user, place);
  const { purchasing, stock } = data ?? { purchasing: NONE, stock: NO_STOCK };
  const here = (doc: Order | Receipt) => places.some((p) => p.id === doc.placeId);
  const nameOf = new Map(purchasing.suppliers.map((s) => [s.id, s.name]));

  return (
    <PurchasingContext
      value={{
        suppliers: purchasing.suppliers,
        orders: purchasing.orders.filter(here),
        receipts: purchasing.receipts.filter(here),
        loading: !data && !error,
        error,
        stock,
        itemOf: new Map(stock.items.map((item) => [item.id, item])),
        supplierName: (id) => nameOf.get(id) ?? '',
        places,
        placeName: places.length > 1 ? (id) => places.find((p) => p.id === id)?.place.name ?? '' : null,
        canOrder: roles.includes('manager'),
        canReceive: roles.includes('manager') || roles.includes('staff'),
        seesPrice: canSeePrice(user),
        today: isoDate(new Date()),
        reload,
        saved,
      }}>
      <View className="flex-1">
        {children}
        {toast ? <Toast title={toast} /> : null}
      </View>
    </PurchasingContext>
  );
}

export function usePurchasing() {
  const value = use(PurchasingContext);
  if (!value) throw new Error('usePurchasing phải nằm trong PurchasingProvider');
  return value;
}
