import { createContext, type ReactNode, use, useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { Toast } from '@/components/ui/toast';
import { useSession } from '@/features/auth/session';
import type { Place } from '@/features/auth/types';
import { canEditProducts, isoDate } from '@/features/products/rules';
import { stockPlaceId } from '@/features/products/service';

import { type LowRow, lowStock, NEAR_DAYS, nearExpiry, type StockRow, stockRows } from './rules';
import { stockService } from './service';
import type { StockData } from './types';

type StockState = {
  data: StockData;
  loading: boolean;
  error: string;
  /** Tồn của nơi đang xem, Chủ xem Tất cả nơi thì có mọi nơi. */
  rows: StockRow[];
  low: LowRow[];
  near: StockRow[];
  /** Nơi đang xem, theo mã nơi trong số liệu tồn. */
  places: { id: string; place: Place }[];
  /** Tên nơi để ghi vào bảng, null khi chỉ xem một nơi. */
  placeName: ((id: string) => string) | null;
  /** Nhập tồn đầu kỳ có giá vốn nên Nhân viên không làm được (DOC-16 dòng 11). */
  canOpen: boolean;
  today: string;
  reload: () => Promise<void>;
  saved: (message: string) => Promise<void>;
};

const EMPTY: StockData = { items: [], balances: [], nearDays: NEAR_DAYS };
const TOAST_TIME = 3000;
const StockContext = createContext<StockState | null>(null);

/** Dữ liệu chung của các màn Kho. */
export function StockProvider({ children }: { children: ReactNode }) {
  const { user, place } = useSession();
  const canOpen = canEditProducts(user?.roles ?? []);
  const [data, setData] = useState<StockData | null>(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const reload = useCallback(
    () =>
      stockService.load(canOpen).then(
        (next) => {
          setData(next);
          setError('');
        },
        () => setError('Chưa tải được tồn kho. Kiểm tra mạng rồi mở lại trang.'),
      ),
    [canOpen],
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

  const today = isoDate(new Date());
  const shown = data ?? EMPTY;
  const places = (place ? [place] : (user?.places ?? [])).map((p) => ({ id: stockPlaceId(p)!, place: p }));
  const rows = stockRows(shown, places.map((p) => p.id), today);

  return (
    <StockContext
      value={{
        data: shown,
        loading: !data && !error,
        error,
        rows,
        low: lowStock(rows),
        near: nearExpiry(rows, shown.nearDays),
        places,
        placeName: places.length > 1 ? (id) => places.find((p) => p.id === id)?.place.name ?? '' : null,
        canOpen,
        today,
        reload,
        saved,
      }}>
      <View className="flex-1">
        {children}
        {toast ? <Toast title={toast} /> : null}
      </View>
    </StockContext>
  );
}

export function useStock() {
  const value = use(StockContext);
  if (!value) throw new Error('useStock phải nằm trong StockProvider');
  return value;
}
