import { createContext, type ReactNode, use, useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { Toast } from '@/components/ui/toast';
import { useSession } from '@/features/auth/session';

import { canEditProducts, canSeeCommission } from './rules';
import { catalogService } from './service';
import type { Catalog } from './types';

type CatalogState = Catalog & {
  loading: boolean;
  error: string;
  canEdit: boolean;
  seesCommission: boolean;
  /** Tải lại sau khi lưu, kèm thông báo ở góc màn hình. */
  saved: (message: string) => Promise<void>;
};

const EMPTY: Catalog = { products: [], categories: [], brands: [] };
const TOAST_TIME = 3000;

const CatalogContext = createContext<CatalogState | null>(null);

/** Dữ liệu chung của các màn Hàng hóa, giữ cả thông báo khi chuyển từ màn này sang màn kia. */
export function CatalogProvider({ children }: { children: ReactNode }) {
  const roles = useSession().user?.roles ?? [];
  const [data, setData] = useState<Catalog | null>(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const load = useCallback(
    () =>
      catalogService.load().then(
        (next) => {
          setData(next);
          setError('');
        },
        () => setError('Chưa tải được dữ liệu. Kiểm tra mạng rồi mở lại trang.'),
      ),
    [],
  );

  useEffect(() => {
    void load();
    return () => clearTimeout(timer.current);
  }, [load]);

  async function saved(message: string) {
    await load();
    clearTimeout(timer.current);
    setToast(message);
    timer.current = setTimeout(() => setToast(''), TOAST_TIME);
  }

  return (
    <CatalogContext
      value={{
        ...(data ?? EMPTY),
        loading: !data && !error,
        error,
        canEdit: canEditProducts(roles),
        seesCommission: canSeeCommission(roles),
        saved,
      }}>
      <View className="flex-1">
        {children}
        {toast ? <Toast title={toast} /> : null}
      </View>
    </CatalogContext>
  );
}

export function useCatalog() {
  const value = use(CatalogContext);
  if (!value) throw new Error('useCatalog phải nằm trong CatalogProvider');
  return value;
}
