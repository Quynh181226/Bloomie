import { useGlobalSearchParams } from 'expo-router';
import { createContext, type ReactNode, use, useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { Toast } from '@/components/ui/toast';
import { useSession } from '@/features/auth/session';
import type { Place } from '@/features/auth/types';

import { addMonths, canClose, canReopen, isMonth, monthOf } from './rules';
import { timesheetService } from './service';
import type { Adjustment, Overtime, Period } from './types';

type Loaded = { period: Period; adjustments: Adjustment[]; overtime: Overtime[] };
type TimesheetState = Partial<Loaded> & {
  place: Place;
  /** Chủ đang xem Tất cả nơi thì chọn nơi ngay trong trang. */
  choose: ((place: Place) => void) | null;
  month: string;
  /** null khi đang ở tháng này: tháng sau chưa có công. */
  next: (() => void) | null;
  previous: () => void;
  /** Quản lý gửi, chốt và mở lại được, Chủ chỉ xem. */
  editable: boolean;
  reopenable: boolean;
  error: string;
  /** Làm một việc rồi tải lại và báo ở góc màn. */
  act: (work: () => Promise<void>, message: string) => Promise<void>;
};

const TOAST_TIME = 3000;
const TimesheetContext = createContext<TimesheetState | null>(null);

/** Dữ liệu chung của ba tab Bảng công, Yêu cầu chỉnh công và Làm thêm. */
export function TimesheetProvider({ children }: { children: ReactNode }) {
  const { user, place } = useSession();
  const [picked, setPicked] = useState<Place | null>(null);
  // Mở từ thông báo thì tới đúng tháng đó.
  const { month } = useGlobalSearchParams<{ month?: string }>();
  const [wanted, setWanted] = useState(() => ({ param: month, month: isMonth(month) ? month : monthOf(Date.now()) }));
  // Đổi tab thì đường dẫn mất `month`, lúc đó giữ tháng đang xem.
  if (month && month !== wanted.param) setWanted({ param: month, month: isMonth(month) ? month : wanted.month });
  const places = user?.places ?? [];
  const here = place ?? picked ?? places[0];
  if (!here) return null;
  return (
    <PlaceMonth
      key={`${here.id} ${wanted.month}`}
      place={here}
      choose={!place && places.length > 1 ? setPicked : null}
      month={wanted.month}
      go={(n) => setWanted({ param: month, month: addMonths(wanted.month, n) })}>
      {children}
    </PlaceMonth>
  );
}

type PlaceProps = Pick<TimesheetState, 'place' | 'choose' | 'month'> & { go: (n: number) => void; children: ReactNode };

function PlaceMonth({ place, choose, month, go, children }: PlaceProps) {
  const { user } = useSession();
  const [thisMonth] = useState(() => monthOf(Date.now()));
  const [loaded, setLoaded] = useState<Loaded>();
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const load = useCallback(
    () =>
      Promise.all([
        timesheetService.period(place.id, month),
        timesheetService.adjustments(place.id, month),
        timesheetService.overtime(place.id, month),
      ]).then(
        ([period, adjustments, overtime]) => {
          setError('');
          setLoaded({ period, adjustments, overtime });
        },
        () => setError('Chưa tải được bảng công. Kiểm tra mạng rồi mở lại trang.'),
      ),
    [place.id, month],
  );
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function act(work: () => Promise<void>, message: string) {
    try {
      await work();
    } finally {
      // Bị từ chối thường vì người khác vừa xử lý, nên cũng tải lại.
      await load();
    }
    clearTimeout(timer.current);
    setToast(message);
    timer.current = setTimeout(() => setToast(''), TOAST_TIME);
  }

  return (
    <TimesheetContext
      value={{
        ...loaded,
        place,
        choose,
        month,
        previous: () => go(-1),
        next: month < thisMonth ? () => go(1) : null,
        editable: canClose(user?.roles ?? []),
        reopenable: canReopen(user?.roles ?? []),
        error,
        act,
      }}>
      <View className="flex-1">
        {children}
        {toast ? <Toast title={toast} /> : null}
      </View>
    </TimesheetContext>
  );
}

export function useTimesheet() {
  const value = use(TimesheetContext);
  if (!value) throw new Error('useTimesheet phải nằm trong TimesheetProvider');
  return value;
}
