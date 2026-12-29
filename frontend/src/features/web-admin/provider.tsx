import { createContext, type ReactNode, use, useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { Toast } from '@/components/ui/toast';
import { reasonOf } from '@/lib/api';

import { webAdmin } from './service';
import type { Reads } from './types';

const TOAST_TIME = 3000;
const ToastContext = createContext<(message: string) => void>(() => {});

/** Báo xong việc ở góc màn. Nằm ngoài từng màn để chuyển trang vẫn còn thấy. */
export function WebAdminProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const tell = useCallback((message: string) => {
    clearTimeout(timer.current);
    setToast(message);
    timer.current = setTimeout(() => setToast(''), TOAST_TIME);
  }, []);
  return (
    <ToastContext value={tell}>
      <View className="flex-1">
        {children}
        {toast ? <Toast title={toast} /> : null}
      </View>
    </ToastContext>
  );
}

/** Đọc một phần dữ liệu khi mở màn. `saved` tải lại rồi mới báo xong, để số trên màn luôn mới. */
export function useRead<K extends keyof Reads>(key: K, store = '') {
  const tell = use(ToastContext);
  const [state, setState] = useState<{ store: string; data: Reads[K] | null; error: string }>({ store, data: null, error: '' });
  const reload = useCallback(
    () =>
      webAdmin[key](store).then(
        (data) => setState({ store, data: data as Reads[K], error: '' }),
        (e) => setState((old) => ({ store, data: old.store === store ? old.data : null, error: reasonOf(e) })),
      ),
    [key, store],
  );
  useEffect(() => {
    void reload();
  }, [reload]);
  // Vừa đổi cửa hàng thì không để số của cửa hàng cũ.
  const { data, error } = state.store === store ? state : { data: null, error: '' };
  return {
    data,
    error: data ? '' : error,
    loading: !data && !error,
    async saved(message: string) {
      await reload();
      tell(message);
    },
  };
}
export type Saved = (message: string) => Promise<void>;
