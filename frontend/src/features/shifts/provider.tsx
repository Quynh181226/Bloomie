import { useGlobalSearchParams } from 'expo-router';
import { createContext, type ReactNode, use, useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { Toast } from '@/components/ui/toast';
import { useSession } from '@/features/auth/session';
import type { Place } from '@/features/auth/types';
import { addDays, dayOf, isDay, mondayOf } from '@/features/tasks/rules';

import { canArrange } from './rules';
import { shiftsService } from './service';
import type { Week } from './types';

type ShiftsState = {
  place: Place;
  /** Chủ đang xem Tất cả nơi thì chọn nơi ngay trong trang. */
  choose: ((place: Place) => void) | null;
  editable: boolean;
  today: string;
  monday: string;
  /** Sang tuần khác, tính bằng ngày. */
  go: (days: number) => void;
  /** Chưa tải xong thì undefined. */
  week?: Week;
  error: string;
  /** Làm một việc rồi tải lại và báo ở góc màn. Việc trả về câu để báo. */
  act: (work: () => Promise<string>) => Promise<void>;
};

const TOAST_TIME = 3000;
const ShiftsContext = createContext<ShiftsState | null>(null);

/** Dữ liệu chung của hai tab Lịch tuần và Ca mẫu. */
export function ShiftsProvider({ children }: { children: ReactNode }) {
  const { user, place } = useSession();
  const [picked, setPicked] = useState<Place | null>(null);
  // Mở từ thông báo thì tới đúng tuần đó.
  const { week } = useGlobalSearchParams<{ week?: string }>();
  const places = user?.places ?? [];
  const here = place ?? picked ?? places[0];
  if (!here) return null;
  return (
    <PlaceShifts key={`${here.id} ${week}`} start={isDay(week) ? mondayOf(week) : null} place={here} choose={!place && places.length > 1 ? setPicked : null}>
      {children}
    </PlaceShifts>
  );
}

type PlaceProps = Pick<ShiftsState, 'place' | 'choose'> & { start: string | null; children: ReactNode };

function PlaceShifts({ place, choose, start, children }: PlaceProps) {
  const { user } = useSession();
  const [today] = useState(() => dayOf(Date.now()));
  // Lịch thường xếp cho tuần sau, nên mở ra là thấy tuần sau.
  const [monday, setMonday] = useState(() => start ?? addDays(mondayOf(today), 7));
  const [weeks, setWeeks] = useState<Record<string, Week>>({});
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const load = useCallback(
    () =>
      shiftsService.week(place.id, monday).then(
        (week) => {
          setError('');
          setWeeks((old) => ({ ...old, [monday]: week }));
        },
        () => setError('Chưa tải được lịch. Kiểm tra mạng rồi mở lại trang.'),
      ),
    [place.id, monday],
  );
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function act(work: () => Promise<string>) {
    let message = '';
    try {
      message = await work();
    } finally {
      // Bị từ chối thường vì người khác vừa sửa, nên cũng tải lại.
      await load();
    }
    clearTimeout(timer.current);
    setToast(message);
    timer.current = setTimeout(() => setToast(''), TOAST_TIME);
  }

  return (
    <ShiftsContext
      value={{
        place,
        choose,
        editable: canArrange(user?.roles ?? []),
        today,
        monday,
        go: (days) => setMonday(addDays(monday, days)),
        week: weeks[monday],
        error,
        act,
      }}>
      <View className="flex-1">
        {children}
        {toast ? <Toast title={toast} /> : null}
      </View>
    </ShiftsContext>
  );
}

export function useShifts() {
  const value = use(ShiftsContext);
  if (!value) throw new Error('useShifts phải nằm trong ShiftsProvider');
  return value;
}
