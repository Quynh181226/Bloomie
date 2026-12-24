import { createContext, type ReactNode, use, useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { Toast } from '@/components/ui/toast';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';
import type { Place } from '@/features/auth/types';
import { reasonOf } from '@/lib/api';

import { addDays, canAssign, dayOf, mondayOf } from './rules';
import { tasksService } from './service';
import type { Board, Template, Worker, WorkShift } from './types';

type TasksState = {
  place: Place;
  /** Chủ đang xem Tất cả nơi thì chọn nơi ngay trong trang. */
  choose: ((place: Place) => void) | null;
  editable: boolean;
  now: number;
  today: string;
  /** Các tuần đã tải, theo ngày thứ Hai. Tuần này và tuần sau luôn có. */
  boards: Record<string, Board>;
  shifts: WorkShift[];
  people: Worker[];
  templates: Template[];
  error: string;
  /** Tăng sau mỗi lần tải lại, để tab Tất cả việc tải theo. */
  version: number;
  loadWeek: (monday: string) => Promise<void>;
  /** Làm một việc rồi tải lại và báo ở góc màn. */
  act: (work: () => Promise<void>, message: string) => Promise<void>;
};

const TOAST_TIME = 3000;
const REFRESH = 60_000;
const TasksContext = createContext<TasksState | null>(null);

/** Dữ liệu chung của bốn tab Giao việc. */
export function TasksProvider({ children }: { children: ReactNode }) {
  const { user, place } = useSession();
  const [picked, setPicked] = useState<Place | null>(null);
  const places = user?.places ?? [];
  const here = place ?? picked ?? places[0];
  if (!here) return null;
  return (
    <PlaceTasks key={here.id} place={here} choose={!place && places.length > 1 ? setPicked : null}>
      {children}
    </PlaceTasks>
  );
}

function PlaceTasks({ place, choose, children }: Pick<TasksState, 'place' | 'choose'> & { children: ReactNode }) {
  const { user } = useSession();
  const [now, setNow] = useState(() => Date.now());
  const [boards, setBoards] = useState<Record<string, Board>>({});
  const [templates, setTemplates] = useState<Template[]>([]);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);
  const [toast, setToast] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const weeks = useRef(new Set<string>());
  const today = dayOf(now);
  const monday = mondayOf(today);

  const loadWeek = useCallback(
    async (week: string) => {
      weeks.current.add(week);
      const board = await tasksService.board(place.id, week);
      setBoards((old) => ({ ...old, [week]: board }));
    },
    [place.id],
  );
  const reload = useCallback(
    () =>
      Promise.all([
        ...[...new Set([...weeks.current, monday, addDays(monday, 7)])].map(loadWeek),
        tasksService.templates(place.id).then(setTemplates),
      ]).then(
        () => {
          setError('');
          setVersion((n) => n + 1);
        },
        () => setError('Chưa tải được việc. Kiểm tra mạng rồi mở lại trang.'),
      ),
    [place.id, monday, loadWeek],
  );
  useEffect(() => {
    void reload();
    const tick = setInterval(() => {
      setNow(Date.now());
      void reload();
    }, REFRESH);
    return () => clearInterval(tick);
  }, [reload]);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function act(work: () => Promise<void>, message: string) {
    try {
      await work();
    } finally {
      // Hỏng giữa chừng thì phần đã lưu vẫn phải hiện đúng.
      setNow(Date.now());
      await reload();
    }
    clearTimeout(timer.current);
    setToast(message);
    timer.current = setTimeout(() => setToast(''), TOAST_TIME);
  }

  const loaded = Object.values(boards);
  return (
    <TasksContext
      value={{
        place,
        choose,
        editable: canAssign(user?.roles ?? []),
        now,
        today,
        boards,
        shifts: loaded.flatMap((b) => b.shifts),
        people: boards[monday]?.people ?? [],
        templates,
        error,
        version,
        loadWeek,
        act,
      }}>
      <View className="flex-1">
        {children}
        {toast ? <Toast title={toast} /> : null}
      </View>
    </TasksContext>
  );
}

export function useTasks() {
  const value = use(TasksContext);
  if (!value) throw new Error('useTasks phải nằm trong TasksProvider');
  return value;
}

/** Nút trong hộp thoại: khóa khi đang lưu, server từ chối thì hiện câu của server. */
export function useAct() {
  const { act } = useTasks();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  async function run(work: () => Promise<void>, message: string, done: () => void) {
    setBusy(true);
    setFailure('');
    try {
      await act(work, message);
      done();
    } catch (e) {
      setFailure(reasonOf(e));
    } finally {
      setBusy(false);
    }
  }
  return { busy, failure, run };
}

/** Dòng chờ hoặc dòng lỗi khi chưa có dữ liệu. */
export function NotReady() {
  const { error } = useTasks();
  return (
    <Txt
      role={error ? 'alert' : 'status'}
      className={`text-[16px] leading-[22px] ${error ? 'text-danger' : 'text-muted'}`}>
      {error || 'Đang tải…'}
    </Txt>
  );
}
