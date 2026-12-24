import { createContext, type ReactNode, use, useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { Toast } from '@/components/ui/toast';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';
import { ApiError } from '@/lib/api';

import { settingsService } from './service';
import type { General, ReturnPolicy, SettingsData } from './types';

/** Phần đang sửa mà chưa lưu. Giữ ở đây để đổi tab không bị mất. */
type Drafts = { general?: General; returns?: ReturnPolicy };

type SettingsState = {
  data: SettingsData | null;
  error: string;
  drafts: Drafts;
  setDrafts: (change: Drafts) => void;
  /** Tải lại sau khi lưu, kèm thông báo ở góc màn hình. */
  saved: (message: string) => Promise<void>;
};

const TOAST_TIME = 3000;
const SettingsContext = createContext<SettingsState | null>(null);

/** Dữ liệu chung của bốn tab Cài đặt. Khung quản trị đã chặn người không phải Chủ. */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SettingsData | null>(null);
  const [error, setError] = useState('');
  const [drafts, setAllDrafts] = useState<Drafts>({});
  const [toast, setToast] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const load = useCallback(
    () =>
      settingsService.load().then(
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
    <SettingsContext
      value={{ data, error, drafts, setDrafts: (change) => setAllDrafts((old) => ({ ...old, ...change })), saved }}>
      <View className="flex-1">
        {children}
        {toast ? <Toast title={toast} /> : null}
      </View>
    </SettingsContext>
  );
}

export function useSettings() {
  const value = use(SettingsContext);
  if (!value) throw new Error('useSettings phải nằm trong SettingsProvider');
  return value;
}

/** Mọi nơi, và những nơi đang chọn xem ở góc trái. */
export function useSettingsPlaces() {
  const { user, place } = useSession();
  const all = user?.places ?? [];
  return { all, shown: place ? all.filter((p) => p.id === place.id) : all };
}

/** Lưu, tải lại rồi báo. Server từ chối thì hiện câu của server. Lỗi mạng thì giữ nguyên phần đang nhập để thử lại. */
export function useSave() {
  const { saved } = useSettings();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  async function save(work: Promise<void>, message: string, done: () => void) {
    setBusy(true);
    setFailure('');
    try {
      await work;
      await saved(message);
      done();
    } catch (e) {
      const refused = e instanceof ApiError && e.status < 500;
      setFailure(refused ? e.message : 'Chưa lưu được. Kiểm tra mạng rồi thử lại.');
    } finally {
      setBusy(false);
    }
  }
  return { busy, failure, save };
}

/** Dòng chờ hoặc dòng lỗi khi chưa có dữ liệu. */
export function NotReady() {
  const { error } = useSettings();
  return (
    <Txt
      role={error ? 'alert' : 'status'}
      className={`text-[16px] leading-[22px] ${error ? 'text-danger' : 'text-muted'}`}>
      {error || 'Đang tải…'}
    </Txt>
  );
}
