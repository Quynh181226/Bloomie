import { useRouter } from 'expo-router';
import { createContext, type ReactNode, use, useCallback, useEffect, useRef, useState } from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';

import { Camera, type CameraHandle } from '@/components/camera';
import { Badge } from '@/components/ui/badge';
import { Banner } from '@/components/ui/banner';
import { Tabs } from '@/components/ui/choices';
import { FlatButton } from '@/components/ui/flat-button';
import { Icon } from '@/components/ui/icon';
import { Popup } from '@/components/ui/popup';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { AppScreen } from '@/features/staff-app/shell';
import { reasonOf } from '@/lib/api';
import { colors } from '@/theme';

import { Empty, TextButton } from './parts';
import { dayMonth, dayOf, dueLabel, splitMine, stateOf, STATES, timeOf } from './rules';
import { tasksService } from './service';
import type { OwnTask } from './types';

type Mine = { tasks: OwnTask[] | null; now: number; failed: boolean; reload: () => Promise<void> };
const MineContext = createContext<Mine | null>(null);
const REFRESH = 60_000;

/** Việc của người đang đăng nhập, dùng chung cho danh sách và chi tiết. */
export function MyTasksProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<OwnTask[] | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [failed, setFailed] = useState(false);
  const reload = useCallback(
    () =>
      tasksService.mine().then(
        (next) => {
          setTasks(next);
          setNow(Date.now());
          setFailed(false);
        },
        () => setFailed(true),
      ),
    [],
  );
  useEffect(() => {
    void reload();
    const tick = setInterval(reload, REFRESH);
    return () => clearInterval(tick);
  }, [reload]);
  return <MineContext value={{ tasks, now, failed, reload }}>{children}</MineContext>;
}

function useMine() {
  const value = use(MineContext);
  if (!value) throw new Error('useMine phải nằm trong MyTasksProvider');
  return value;
}

const TABS = [
  { value: 'today', label: 'Hôm nay' },
  { value: 'upcoming', label: 'Sắp tới' },
  { value: 'done', label: 'Đã xong' },
] as const;
type Tab = (typeof TABS)[number]['value'];
const EMPTY: Record<Tab, [title: string, note: string]> = {
  today: ['Bạn không có việc nào', 'Quản lý giao việc thì việc hiện ở đây.'],
  upcoming: ['Chưa có việc sắp tới', 'Việc của những ngày sau hiện ở đây khi Quản lý giao.'],
  done: ['Chưa có việc nào xong', 'Việc bạn đã tích xong nằm ở đây.'],
};

/** M-20 · Việc của tôi. */
export function MyTasks() {
  const router = useRouter();
  const { tasks, now, failed } = useMine();
  const [tab, setTab] = useState<Tab>('today');
  const shown = splitMine(tasks ?? [], now)[tab];

  return (
    <AppScreen title="Việc của tôi">
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 16, gap: 12 }}>
        <Tabs label="Việc của tôi" options={TABS} value={tab} onChange={setTab} />
        {failed ? <Banner error>Chưa tải được việc. Kiểm tra mạng, app sẽ tự thử lại.</Banner> : null}
        {!tasks && !failed ? <Txt role="status" className="text-[16px] leading-[22px] text-muted">Đang tải…</Txt> : null}
        {shown.map((task) => {
          const state = stateOf(task, now);
          const late = state === 'overdue';
          const waiting = tab === 'upcoming' && task.photoRequired;
          return (
            <Pressable
              key={task.id}
              role="link"
              onPress={() => router.push(`/app/tasks/${task.id}`)}
              style={{ outlineColor: colors.main }}
              className={`flex-row items-center gap-[10px] rounded-[12px] border bg-surface p-[12px] hover:bg-frame active:bg-main-soft ${late ? 'border-danger' : 'border-card-line'}`}>
              <View className="min-w-0 flex-1 gap-[4px]">
                <Txt className="text-[16px] leading-[22px] font-semibold">{task.title}</Txt>
                <Txt className={`text-[14px] leading-[20px] ${late ? 'text-danger' : 'text-muted'}`}>
                  {task.doneAt
                    ? `Xong ${dayMonth(dayOf(task.doneAt))} ${timeOf(task.doneAt)}`
                    : dueLabel(task.dueAt, now)}
                </Txt>
              </View>
              <View>
                {waiting ? <Badge kind="info" label="Cần ảnh" /> : <Badge kind={STATES[state].look} label={STATES[state].label} />}
              </View>
              <Icon name="chevron-right" size={18} color={colors.muted} />
            </Pressable>
          );
        })}
        {tasks && !shown.length ? <Empty icon="check" title={EMPTY[tab][0]} note={EMPTY[tab][1]} /> : null}
        {shown.length && tab !== 'done' ? (
          <Txt className="text-[14px] leading-[20px] text-muted">
            {tab === 'today'
              ? 'Quản lý giao việc cho bạn. Tích ở đây hoặc trên máy quầy, mục Việc của ca.'
              : 'Quản lý có thể thêm, đổi hoặc bỏ việc.'}
          </Txt>
        ) : null}
      </ScrollView>
    </AppScreen>
  );
}

/** M-20 · Chi tiết việc: chụp ảnh nếu cần rồi bấm Hoàn thành. */
export function MyTask({ id }: { id: string }) {
  const router = useRouter();
  const { tasks, now, reload } = useMine();
  const [photo, setPhoto] = useState<string | null>(null);
  const [shooting, setShooting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const task = tasks?.find((t) => t.id === id);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/app/tasks'));

  async function finish() {
    setBusy(true);
    setFailure('');
    try {
      await tasksService.finish(id, photo ?? undefined);
      await reload();
      back();
    } catch (e) {
      setFailure(reasonOf(e));
      setBusy(false);
    }
  }

  if (!task) {
    return (
      <AppScreen title="Chi tiết việc" onBack={back}>
        <View className="p-[16px]">
          <Txt role="status" className="text-[16px] leading-[22px] text-muted">
            {tasks ? 'Việc này không còn nữa. Quản lý có thể đã đổi người hoặc bỏ việc.' : 'Đang tải…'}
          </Txt>
        </View>
      </AppScreen>
    );
  }

  const late = !task.doneAt && now > Date.parse(task.dueAt);
  const facts: [label: string, value: string][] = [
    ['Người giao', task.assignerName],
    ['Hạn', `${dayMonth(dayOf(task.dueAt))} ${timeOf(task.dueAt)}${late ? ', đã trễ' : ''}`],
    ['Cần ảnh', task.photoRequired ? 'Có' : 'Không'],
    ...(task.doneAt
      ? ([['Xong lúc', `${dayMonth(dayOf(task.doneAt))} ${timeOf(task.doneAt)}`]] as [string, string][])
      : []),
  ];

  return (
    <AppScreen
      title="Chi tiết việc"
      onBack={back}
      footer={
        task.doneAt ? null : (
          <RaisedButton
            label="Hoàn thành"
            height={53}
            disabled={task.photoRequired && !photo}
            busy={busy}
            onPress={() => void finish()}
          />
        )
      }>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <View className="gap-[10px] rounded-[12px] border border-card-line bg-surface p-[16px]">
          <Txt role="heading" aria-level={2} className="text-[24px] leading-[33px] font-bold">
            {task.title}
          </Txt>
          {task.note ? <Txt className="text-[16px] leading-[22px] text-muted">{task.note}</Txt> : null}
          {facts.map(([label, value]) => (
            <View key={label} className="flex-row justify-between gap-[12px]">
              <Txt className="text-[16px] leading-[22px] text-muted">{label}</Txt>
              <Txt className={`shrink text-right text-[16px] leading-[22px] font-semibold ${late && label === 'Hạn' ? 'text-danger' : ''}`}>
                {value}
              </Txt>
            </View>
          ))}
        </View>
        {task.returnNote && !task.doneAt ? (
          <Banner error>{`Quản lý trả lại: ${task.returnNote.replace(/\.$/, '')}. Hạn mới ${timeOf(task.dueAt)}.`}</Banner>
        ) : null}
        {failure ? <Banner error>{failure}</Banner> : null}
        {task.photoRequired && !task.doneAt ? (
          <>
            <Pressable
              role="button"
              aria-label={photo ? 'Chụp lại' : 'Chụp ảnh'}
              onPress={() => setShooting(true)}
              style={{ outlineColor: colors.main }}
              className="h-[200px] items-center justify-center gap-[8px] overflow-hidden rounded-[12px] border border-steel bg-frame hover:bg-main-soft active:bg-main-soft">
              {photo ? (
                <Image source={{ uri: photo }} accessibilityLabel="Ảnh vừa chụp" resizeMode="contain" style={{ width: '100%', height: '100%' }} />
              ) : (
                <>
                  <Icon name="camera" size={32} color={colors.muted} />
                  <Txt className="text-[16px] leading-[22px] text-muted">
                    {task.returnNote ? 'Chạm để chụp ảnh mới' : 'Chạm để chụp ảnh'}
                  </Txt>
                </>
              )}
            </Pressable>
            {photo ? (
              <View className="items-center">
                <TextButton label="Chụp lại" onPress={() => setShooting(true)} />
              </View>
            ) : (
              <Txt className="text-[14px] leading-[20px] text-muted">Phải có ảnh mới bấm hoàn thành được.</Txt>
            )}
          </>
        ) : null}
      </ScrollView>
      {shooting ? (
        <ShootDialog
          onClose={() => setShooting(false)}
          onDone={(next) => {
            setPhoto(next);
            setShooting(false);
          }}
        />
      ) : null}
    </AppScreen>
  );
}

function ShootDialog({ onClose, onDone }: { onClose: () => void; onDone: (photo: string) => void }) {
  const camera = useRef<CameraHandle>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  function shoot() {
    setBusy(true);
    camera.current!.take().then(onDone, () => {
      setFailed(true);
      setBusy(false);
    });
  }
  return (
    <Popup
      visible
      title="Chụp ảnh"
      onClose={onClose}
      actions={
        <>
          <FlatButton label="Hủy" onPress={onClose} />
          <FlatButton kind="primary" label={busy ? 'Đang chụp…' : 'Chụp'} disabled={!ready || busy} onPress={shoot} />
        </>
      }>
      <View className="gap-[12px] p-[3px]">
        {failed ? <Banner error>Chưa chụp được. Bạn thử lại nhé.</Banner> : null}
        <View className="h-[380px] overflow-hidden rounded-[12px] border border-field-off bg-frame">
          <Camera ref={camera} facing="back" onReady={setReady} />
        </View>
      </View>
    </Popup>
  );
}
