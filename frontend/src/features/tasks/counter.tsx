import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';

import { Camera, type CameraHandle } from '@/components/camera';
import { Badge } from '@/components/ui/badge';
import { Banner } from '@/components/ui/banner';
import { Tabs } from '@/components/ui/choices';
import { FlatButton } from '@/components/ui/flat-button';
import { Icon } from '@/components/ui/icon';
import { Popup } from '@/components/ui/popup';
import { Toast } from '@/components/ui/toast';
import { Txt } from '@/components/ui/txt';
import { PinEntry } from '@/features/kiosk/pin-entry';
import { kioskService } from '@/features/kiosk/service';
import { reasonOf } from '@/lib/api';
import { initials } from '@/lib/format';
import { colors } from '@/theme';

import { Empty } from './parts';
import { counterGroups, stateOf, timeOf } from './rules';
import type { CounterBoard, CounterTask } from './types';

type Person = { id: string; name: string };
type Step = { task: CounterTask; person: Person; session?: string };

const REFRESH = 30_000;
const TOAST_TIME = 3000;

/** W-04 · Việc của ca: ai cũng xem được, tích thì phải nhập PIN của chính người làm. */
export function CounterTasks() {
  const [board, setBoard] = useState<CounterBoard | null>(null);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [chosen, setChosen] = useState<string | null>(null);
  const [step, setStep] = useState<Step | null>(null);
  const [toast, setToast] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const wide = useWindowDimensions().width >= 1000;

  const load = useCallback(
    () =>
      kioskService.tasks().then(
        (next) => {
          setBoard(next);
          setFailed(false);
          setNow(Date.now());
        },
        () => setFailed(true),
      ),
    [],
  );
  useEffect(() => {
    void load();
    const tick = setInterval(load, REFRESH);
    return () => {
      clearInterval(tick);
      clearTimeout(timer.current);
    };
  }, [load]);

  function finished(task: CounterTask) {
    setStep(null);
    void load();
    clearTimeout(timer.current);
    setToast(`Đã xong: ${task.title}`);
    timer.current = setTimeout(() => setToast(''), TOAST_TIME);
  }

  if (!board) {
    return (
      <Txt role={failed ? 'alert' : 'status'} className={`p-[32px] text-[18px] leading-[25px] ${failed ? 'text-danger' : 'text-muted'}`}>
        {failed ? 'Chưa tải được việc. Kiểm tra mạng, máy sẽ tự thử lại.' : 'Đang tải…'}
      </Txt>
    );
  }

  const { groups, current } = counterGroups(board, now);
  const group = groups.find((g) => g.key === chosen) ?? groups.find((g) => g.key === current);
  const left = group ? group.people.filter((p) => p.done < p.tasks.length) : [];

  return (
    <View className="flex-1">
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 32, paddingTop: 20, gap: 20 }}>
        {groups.length > 1 ? (
          <Tabs
            label="Ca hôm nay"
            options={groups.map((g) => ({ value: g.key, label: g.title }))}
            value={group!.key}
            onChange={setChosen}
          />
        ) : null}
        {!group?.tasks.length ? (
          <Empty
            icon="checklist"
            title="Ca này chưa có việc nào"
            note="Khi Quản lý giao việc, việc sẽ hiện ở đây theo từng người."
          />
        ) : (
          <>
            <View className="flex-row flex-wrap items-center gap-[24px]">
              <View>
                <Txt role="heading" aria-level={1} className="text-[24px] leading-[33px] font-bold">
                  {group.title}
                </Txt>
                <Txt className="text-[16px] leading-[22px] text-muted">
                  {group.people.length} người · {group.done}/{group.tasks.length} việc đã xong
                </Txt>
              </View>
              <View className="min-w-[320px] flex-1">
                {!left.length ? (
                  <AllDone />
                ) : group.phase === 'after' ? (
                  <Banner error>
                    {`Hết ca còn ${left.map((p) => `${p.tasks.length - p.done} việc của ${p.name}`).join(', ')}. Quản lý sẽ giao lại, dời ngày hoặc bỏ.`}
                  </Banner>
                ) : (
                  <Banner>Quản lý giao việc cho từng người. Chạm vào việc của bạn rồi nhập PIN để tích.</Banner>
                )}
              </View>
            </View>
            <View className="flex-row flex-wrap items-start gap-[24px]">
              {group.people.map((p) => (
                <View
                  key={p.id}
                  style={{ flexGrow: 1, flexBasis: wide ? '40%' : '100%', maxWidth: wide ? '50%' : '100%' }}
                  className="gap-[12px] rounded-[12px] border border-card-line bg-surface p-[24px]">
                  <View className="flex-row items-center gap-[12px]">
                    <View className="h-[44px] w-[44px] items-center justify-center rounded-full bg-main-soft">
                      <Txt className="text-[16px] leading-[22px] font-semibold">{initials(p.name)}</Txt>
                    </View>
                    <Txt role="heading" aria-level={2} className="flex-1 text-[18px] leading-[25px] font-semibold">
                      {p.name}
                    </Txt>
                    <Txt className="text-[18px] leading-[25px] font-semibold">
                      {p.done}/{p.tasks.length} việc
                    </Txt>
                  </View>
                  <View className="h-[12px] overflow-hidden rounded-[6px] bg-login">
                    <View
                      className={`h-full rounded-[6px] ${p.done === p.tasks.length ? 'bg-success' : 'bg-main'}`}
                      style={{ width: `${(p.done / p.tasks.length) * 100}%` }}
                    />
                  </View>
                  {p.tasks.map((t) => (
                    <Row key={t.id} task={t} now={now} onPress={() => setStep({ task: t, person: p })} />
                  ))}
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>

      {step && !step.session ? (
        <PinStep
          step={step}
          onClose={() => setStep(null)}
          onDone={(session) => setStep({ ...step, session })}
          onFinished={() => finished(step.task)}
        />
      ) : null}
      {step?.session ? (
        <PhotoStep step={step} onClose={() => setStep(null)} onFinished={() => finished(step.task)} />
      ) : null}
      {toast ? <Toast title={toast} /> : null}
    </View>
  );
}

function AllDone() {
  return (
    <View
      role="status"
      className="flex-row items-center gap-[12px] rounded-[12px] bg-surface px-[16px] py-[12px]"
      style={{ borderWidth: 1.5, borderColor: colors['success-ink'] }}>
      <Icon name="check" size={24} color={colors['success-ink']} />
      <Txt className="flex-1 text-[16px] leading-[22px] font-semibold" style={{ color: colors['success-ink'] }}>
        Mọi người trong ca đã làm xong việc được giao.
      </Txt>
    </View>
  );
}

function Row({ task, now, onPress }: { task: CounterTask; now: number; onPress: () => void }) {
  const state = stateOf(task, now);
  const done = !!task.doneAt;
  const bad = state === 'overdue' || state === 'missed';
  const due = `hạn ${timeOf(task.dueAt)}`;
  const line = done
    ? `Xong ${timeOf(task.doneAt!)}, ${due}`
    : state === 'missed'
      ? `Chưa làm khi hết ca, ${due}`
      : `${state === 'overdue' ? 'Quá hạn, ' : ''}${due}${task.photoRequired ? ', cần ảnh' : ''}`;
  return (
    <Pressable
      role="checkbox"
      aria-checked={done}
      aria-label={`${task.title}. ${line}`}
      disabled={done}
      onPress={onPress}
      style={{ outlineColor: colors.main }}
      className={`min-h-[72px] flex-row items-center gap-[16px] rounded-[12px] border px-[16px] py-[10px] ${bad ? 'border-danger' : 'border-card-line'} ${done ? '' : 'hover:bg-frame active:bg-main-soft'}`}>
      <View
        className={`h-[24px] w-[24px] items-center justify-center rounded-[6px] border ${done ? 'border-main bg-main' : 'border-steel bg-surface'}`}>
        {done ? <Icon name="check" size={16} color="#FFFFFF" strokeWidth={3} /> : null}
      </View>
      <View className="min-w-0 flex-1">
        <Txt className="text-[18px] leading-[25px] font-semibold">{task.title}</Txt>
        <Txt className={`text-[16px] leading-[22px] ${bad ? 'text-danger' : 'text-muted'}`}>
          {line[0].toUpperCase() + line.slice(1)}
        </Txt>
        {task.note ? <Txt className="text-[16px] leading-[22px]">{task.note}</Txt> : null}
      </View>
      <View>
        {task.hasPhoto ? (
          <Badge kind="done" label="Có ảnh" />
        ) : !done && task.photoRequired ? (
          <Badge kind="info" label="Cần ảnh" />
        ) : null}
      </View>
    </Pressable>
  );
}

type StepProps = { step: Step; onClose: () => void; onFinished: () => void };

/** Nhập PIN. Việc không cần ảnh thì đúng PIN là xong luôn. */
function PinStep({ step: { task, person }, onClose, onDone, onFinished }: StepProps & { onDone: (session: string) => void }) {
  const [failure, setFailure] = useState('');
  return (
    <Popup visible title={task.title} onClose={onClose}>
      <View className="gap-[16px] p-[3px]">
        {failure ? <Banner error>{failure}</Banner> : null}
        <PinEntry
          hint={`Việc của ${person.name}. Nhập PIN cá nhân 6 số.`}
          purpose="TASKS"
          refuse={(who) =>
            who.id === person.id ? null : `PIN này không phải của ${person.name}. Làm thay thì nhờ Quản lý đổi người.`
          }
          onDone={(_, session) => {
            if (task.photoRequired) return onDone(session);
            setFailure('');
            kioskService.finishTask(task.id, session).then(onFinished, (e) => setFailure(reasonOf(e)));
          }}
        />
      </View>
    </Popup>
  );
}

function PhotoStep({ step: { task, person, session }, onClose, onFinished }: StepProps) {
  const camera = useRef<CameraHandle>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');

  async function shoot() {
    setBusy(true);
    setFailure('');
    try {
      await kioskService.finishTask(task.id, session!, await camera.current!.take());
      onFinished();
    } catch (e) {
      setFailure(reasonOf(e));
      setBusy(false);
    }
  }

  return (
    <Popup
      visible
      width={640}
      title={task.title}
      onClose={onClose}
      actions={
        <>
          <FlatButton label="Hủy" onPress={onClose} />
          <FlatButton kind="primary" label={busy ? 'Đang gửi ảnh…' : 'Chụp và hoàn thành'} disabled={!ready || busy} onPress={() => void shoot()} />
        </>
      }>
      <View className="gap-[16px] p-[3px]">
        <Txt className="text-[16px] leading-[22px] text-muted">Việc của {person.name}. Chụp xong mới tích được.</Txt>
        {failure ? <Banner error>{failure}</Banner> : null}
        <View className="h-[360px] overflow-hidden rounded-[12px] border border-field-off bg-frame">
          <Camera ref={camera} facing="front" onReady={setReady} />
        </View>
      </View>
    </Popup>
  );
}
