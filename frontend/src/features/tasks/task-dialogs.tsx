import { useEffect, useState } from 'react';
import { Image, Pressable, View } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { SelectField } from '@/components/ui/choices';
import { FlatButton } from '@/components/ui/flat-button';
import { InputField } from '@/components/ui/input-field';
import { Popup } from '@/components/ui/popup';
import { SwitchRow } from '@/components/ui/switch-row';
import { Txt } from '@/components/ui/txt';
import { colors } from '@/theme';

import { StateBadge } from './parts';
import { useAct, useTasks } from './provider';
import {
  checkTask,
  checkTime,
  dayMonth,
  dayOf,
  daysToGive,
  formatTimeTyping,
  parseTime,
  repeatDays,
  shortDay,
  suggestTime,
  timeOf,
} from './rules';
import { tasksService } from './service';
import type { Task } from './types';

const NO_TEMPLATE = 'none';
const REPEATS = [
  { value: 'no', label: 'Không lặp' },
  { value: 'week', label: 'Mọi ngày có ca trong tuần' },
  { value: 'pick', label: 'Chọn ngày' },
] as const;
type Repeat = (typeof REPEATS)[number]['value'];

const useNameOf = () => {
  const { people } = useTasks();
  return (id: string) => people.find((p) => p.id === id)?.name ?? 'Người đã nghỉ';
};

type Props = {
  /** Có thì là sửa việc, không thì giao việc mới. */
  task?: Task;
  /** Giao lại thì chọn người khác, dời ngày thì chọn ngày khác. */
  mode?: 'reassign' | 'move';
  onClose: () => void;
  onCancelTask?: () => void;
};

/** W-80 · Giao một việc, Sửa việc. */
export function TaskDialog({ task, mode, onClose, onCancelTask }: Props) {
  const { place, people, shifts, templates, now } = useTasks();
  const { busy, failure, run } = useAct();
  const nameOf = useNameOf();
  const [draft, setDraft] = useState({
    title: task?.title ?? '',
    note: task?.note ?? '',
    photoRequired: task?.photoRequired ?? false,
    assigneeId: task && mode !== 'reassign' ? task.assigneeId : null,
    date: task && !mode ? task.date : null,
    time: task && !mode ? timeOf(task.dueAt) : '',
  });
  const [template, setTemplate] = useState(NO_TEMPLATE);
  const [repeat, setRepeat] = useState<Repeat>('no');
  const [picked, setPicked] = useState<string[]>([]);
  const [tried, setTried] = useState(false);

  const days = daysToGive(shifts, draft.assigneeId, now);
  const kept =
    !!task &&
    task.shiftEndsAt !== null &&
    draft.assigneeId === task.assigneeId &&
    draft.date === task.date &&
    parseTime(draft.time) === timeOf(task.dueAt);
  // Việc quá hạn: ngày cũ đã qua nhưng vẫn phải hiện đúng trong ô.
  const dayOptions = days.map((d) => ({ value: d.date, label: d.label }));
  if (draft.date && !days.some((d) => d.date === draft.date)) {
    dayOptions.unshift({ value: draft.date, label: `${shortDay(draft.date)} ${dayMonth(draft.date)}` });
  }
  const problems = checkTask(draft, shifts, now, kept);
  if (draft.assigneeId && !days.length && !kept) problems.date = 'Người này không còn ca nào trong lịch đã công bố';
  const errors = tried ? problems : {};
  const change = (part: Partial<typeof draft>) => setDraft({ ...draft, ...part });

  function choosePerson(assigneeId: string) {
    const open = daysToGive(shifts, assigneeId, now);
    const date = (open.find((d) => d.date === (draft.date ?? task?.date)) ?? open[0])?.date ?? null;
    chooseDay(date, assigneeId);
  }
  function chooseDay(date: string | null, assigneeId = draft.assigneeId!) {
    const fits = date && draft.time && !checkTime(draft.time, shifts, assigneeId, date, now);
    const part = templates.find((t) => t.id === template)?.part;
    change({ assigneeId, date, time: fits ? draft.time : date ? suggestTime(shifts, assigneeId, date, now, part) : '' });
    setPicked(date ? [date] : []);
  }
  function chooseTemplate(id: string) {
    setTemplate(id);
    const chosen = templates.find((t) => t.id === id);
    if (!chosen) return;
    change({
      title: chosen.content,
      photoRequired: chosen.photoRequired,
      ...(draft.assigneeId && draft.date && { time: suggestTime(shifts, draft.assigneeId, draft.date, now, chosen.part) }),
    });
  }

  function submit() {
    setTried(true);
    if (Object.keys(problems).length) return;
    const { title, note, photoRequired } = draft;
    const content = { title: title.trim(), note: note.trim(), photoRequired };
    const [assigneeId, date, dueTime] = [draft.assigneeId!, draft.date!, parseTime(draft.time)!];
    if (task) {
      void run(() => tasksService.change(task.id, { ...content, assigneeId, date, dueTime }), 'Đã lưu việc', onClose);
      return;
    }
    const wanted = repeat === 'no' ? [date] : repeat === 'week' ? repeatDays(shifts, assigneeId, date) : picked;
    const message = `Đã giao cho ${nameOf(assigneeId)}${wanted.length > 1 ? `, ${wanted.length} ngày` : ''}`;
    void run(() => tasksService.add(place.id, { ...content, assigneeId, days: wanted, dueTime }), message, onClose);
  }

  return (
    <Popup
      visible
      width={640}
      title={mode === 'reassign' ? 'Giao lại việc' : mode === 'move' ? 'Dời ngày' : task ? 'Sửa việc' : 'Giao một việc'}
      onClose={onClose}
      actions={
        <>
          {task && !mode && onCancelTask ? <FlatButton kind="danger" label="Bỏ việc" onPress={onCancelTask} /> : null}
          <FlatButton label="Hủy" onPress={onClose} />
          <FlatButton kind="primary" label={task ? 'Lưu thay đổi' : 'Giao việc'} disabled={busy} onPress={submit} />
        </>
      }>
      <View className="gap-[16px] p-[3px]">
        {failure ? <Banner error>{failure}</Banner> : null}
        <InputField
          label="Nội dung"
          placeholder="Ví dụ: Dán tem giá đợt hàng mới"
          maxLength={160}
          value={draft.title}
          error={errors.title}
          onChangeText={(title) => change({ title })}
        />
        {task && (mode === 'reassign' || draft.assigneeId !== task.assigneeId) ? (
          <InputField label="Trước đó giao cho" readOnly value={nameOf(task.assigneeId)} />
        ) : null}
        <Pair>
          <SelectField
            label="Người làm"
            options={people
              .filter((p) => p.working && !(mode === 'reassign' && p.id === task?.assigneeId))
              .map((p) => ({ value: p.id, label: p.name }))}
            value={draft.assigneeId}
            error={errors.assigneeId}
            onChange={choosePerson}
          />
          <SelectField
            label="Ngày làm"
            options={dayOptions}
            value={draft.date}
            disabled={!draft.assigneeId}
            error={errors.date}
            onChange={(date) => chooseDay(date)}
          />
        </Pair>
        <Pair>
          <InputField
            label="Hạn chót"
            placeholder="17:00"
            inputMode="numeric"
            value={draft.time}
            error={errors.time}
            hint="Trong giờ ca của người làm"
            onChangeText={(text) => change({ time: formatTimeTyping(text) })}
          />
          {task ? null : (
            <SelectField label="Lặp lại" options={REPEATS} value={repeat} disabled={!draft.date} onChange={setRepeat} />
          )}
        </Pair>
        {repeat === 'pick' && draft.date ? (
          <DayPicker days={days.map((d) => d.date)} value={picked} onChange={(next) => next.length && setPicked(next)} />
        ) : null}
        {task ? null : (
          <SelectField
            label="Lấy từ việc mẫu"
            options={[
              { value: NO_TEMPLATE, label: 'Không dùng mẫu' },
              ...templates.map((t) => ({ value: t.id, label: t.content })),
            ]}
            value={template}
            onChange={chooseTemplate}
          />
        )}
        <InputField
          label="Ghi chú"
          placeholder="Dặn thêm cho người làm, không bắt buộc"
          maxLength={300}
          value={draft.note}
          onChangeText={(note) => change({ note })}
        />
        <SwitchRow
          label="Cần ảnh xác nhận"
          hint="Người làm phải gửi ảnh khi xong"
          value={draft.photoRequired}
          onChange={(photoRequired) => change({ photoRequired })}
        />
      </View>
    </Popup>
  );
}

export const Pair = ({ children }: { children: React.ReactNode }) => (
  <View className="gap-[16px] sm:flex-row">
    {(Array.isArray(children) ? children : [children]).filter(Boolean).map((child, i) => (
      <View key={i} className="min-w-0 sm:flex-1">
        {child}
      </View>
    ))}
  </View>
);

/** Chọn nhiều ngày trong những ngày người đó có ca. */
export function DayPicker({ days, value, onChange }: { days: string[]; value: string[]; onChange: (days: string[]) => void }) {
  return (
    <View role="group" aria-label="Những ngày làm" className="flex-row flex-wrap gap-[8px]">
      {days.map((day) => {
        const on = value.includes(day);
        return (
          <Pressable
            key={day}
            role="checkbox"
            aria-checked={on}
            onPress={() => onChange(on ? value.filter((d) => d !== day) : [...value, day].sort())}
            style={{ outlineColor: colors.main }}
            className={`h-[44px] justify-center rounded-full border px-[16px] ${on ? 'border-ink bg-main-soft' : 'border-steel bg-surface hover:border-main'}`}>
            <Txt className={`text-[16px] leading-[22px] ${on ? 'font-semibold' : ''}`}>
              {shortDay(day)} {dayMonth(day)}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

/** W-80 · Xem việc đã xong. Chủ xem được mọi việc nhưng không sửa. */
export function ViewDialog({ task, onClose, onReturn }: { task: Task; onClose: () => void; onReturn?: () => void }) {
  const nameOf = useNameOf();
  const [photo, setPhoto] = useState<string | null>(null);
  const [broken, setBroken] = useState(false);
  useEffect(() => {
    if (!task.hasPhoto) return;
    let open = true;
    tasksService.photo(task.id).then(
      (next) => open && setPhoto(next),
      () => open && setBroken(true),
    );
    return () => {
      open = false;
    };
  }, [task]);
  const due = `hạn ${dayMonth(dayOf(task.dueAt))} ${timeOf(task.dueAt)}`;

  return (
    <Popup
      visible
      title={task.title}
      onClose={onClose}
      actions={
        <>
          {onReturn ? <FlatButton label="Trả lại để làm lại" onPress={onReturn} /> : null}
          <FlatButton kind="primary" label="Đóng" onPress={onClose} />
        </>
      }>
      <View className="gap-[16px] p-[3px]">
        <Txt className="text-[16px] leading-[22px] text-muted">
          {nameOf(task.assigneeId)} · {task.doneAt ? `xong lúc ${timeOf(task.doneAt)}, ${due}` : due}
        </Txt>
        <StateBadge task={task} />
        {task.note ? <Txt className="text-[16px] leading-[22px]">{task.note}</Txt> : null}
        {task.hasPhoto ? (
          <View className="h-[270px] items-center justify-center overflow-hidden rounded-[12px] border border-field-off bg-frame">
            {photo ? (
              <Image
                source={{ uri: photo }}
                accessibilityLabel={`Ảnh ${task.title}`}
                resizeMode="contain"
                style={{ width: '100%', height: '100%' }}
              />
            ) : (
              <Txt role="status" className="text-[16px] leading-[22px] text-muted">
                {broken ? 'Chưa tải được ảnh. Đóng rồi mở lại.' : 'Đang tải ảnh…'}
              </Txt>
            )}
          </View>
        ) : null}
      </View>
    </Popup>
  );
}

/** W-80 · Trả lại để làm lại. Bắt buộc có lý do. */
export function ReturnDialog({ task, onClose }: { task: Task; onClose: () => void }) {
  const { shifts, now } = useTasks();
  const { busy, failure, run } = useAct();
  const nameOf = useNameOf();
  const days = daysToGive(shifts, task.assigneeId, now);
  const first = days[0]?.date ?? null;
  const [reason, setReason] = useState('');
  const [date, setDate] = useState(first);
  const [time, setTime] = useState(first ? suggestTime(shifts, task.assigneeId, first, now) : '');
  const [tried, setTried] = useState(false);
  const wrongReason = reason.trim() ? undefined : 'Hãy ghi lý do để người làm biết cần sửa gì';
  const wrongTime = (date && checkTime(time, shifts, task.assigneeId, date, now)) || undefined;

  function submit() {
    setTried(true);
    if (wrongReason || wrongTime || !date) return;
    const back = { reason: reason.trim(), date, dueTime: parseTime(time)! };
    void run(() => tasksService.giveBack(task.id, back), `Đã trả lại cho ${nameOf(task.assigneeId)}`, onClose);
  }

  return (
    <Popup
      visible
      width={600}
      title={`Trả lại “${task.title}”?`}
      onClose={onClose}
      actions={
        <>
          <FlatButton label="Quay lại" onPress={onClose} />
          <FlatButton kind="primary" label="Trả lại việc" disabled={busy || !date} onPress={submit} />
        </>
      }>
      <View className="gap-[16px] p-[3px]">
        {failure ? <Banner error>{failure}</Banner> : null}
        <InputField
          label="Lý do"
          placeholder="Ví dụ: Thiếu bảng giá ở tầng 2"
          maxLength={300}
          value={reason}
          error={tried ? wrongReason : undefined}
          onChangeText={setReason}
        />
        {date ? (
          <Pair>
            <SelectField
              label="Ngày làm lại"
              options={days.map((d) => ({ value: d.date, label: d.label }))}
              value={date}
              onChange={(next) => {
                setDate(next);
                setTime(suggestTime(shifts, task.assigneeId, next, now));
              }}
            />
            <InputField
              label="Hạn mới"
              inputMode="numeric"
              value={time}
              error={tried ? wrongTime : undefined}
              onChangeText={(text) => setTime(formatTimeTyping(text))}
            />
          </Pair>
        ) : (
          <Banner error>{`${nameOf(task.assigneeId)} không còn ca nào trong lịch đã công bố.`}</Banner>
        )}
      </View>
    </Popup>
  );
}

/** W-80 · Bỏ việc. */
export function CancelDialog({ tasks, onClose }: { tasks: Task[]; onClose: () => void }) {
  const { busy, failure, run } = useAct();
  const nameOf = useNameOf();
  const [first] = tasks;
  const many = tasks.length > 1;
  async function drop() {
    for (const { id } of tasks) await tasksService.cancel(id);
  }
  return (
    <Popup
      visible
      title={many ? `Bỏ ${tasks.length} việc?` : `Bỏ việc “${first.title}”?`}
      onClose={onClose}
      actions={
        <>
          <FlatButton label="Quay lại" onPress={onClose} />
          <FlatButton kind="danger" label="Bỏ việc" disabled={busy} onPress={() => void run(drop, 'Đã bỏ việc', onClose)} />
        </>
      }>
      <View className="gap-[16px] p-[3px]">
        {failure ? <Banner error>{failure}</Banner> : null}
        <Txt className="text-[16px] leading-[22px] text-muted">
          Việc không còn trong danh sách của {nameOf(first.assigneeId)}.
        </Txt>
      </View>
    </Popup>
  );
}

export type Open =
  | { kind: 'new' }
  | { kind: 'task' | 'edit' | 'reassign' | 'move' | 'return'; task: Task }
  | { kind: 'cancel'; tasks: Task[] };

/** Hộp thoại đang mở của một trang. `task` là bấm vào một việc: chưa xong thì sửa, xong rồi thì xem. */
export function TaskDialogs({ open, setOpen }: { open: Open | null; setOpen: (open: Open | null) => void }) {
  const { editable } = useTasks();
  const close = () => setOpen(null);
  if (!open) return null;
  if (open.kind === 'new') return <TaskDialog onClose={close} />;
  if (open.kind === 'cancel') return <CancelDialog tasks={open.tasks} onClose={close} />;
  const { kind, task } = open;
  if (kind === 'return') return <ReturnDialog task={task} onClose={close} />;
  if (kind === 'reassign' || kind === 'move') return <TaskDialog task={task} mode={kind} onClose={close} />;
  if (task.doneAt || !editable) {
    const canReturn = editable && !!task.doneAt;
    return <ViewDialog task={task} onClose={close} onReturn={canReturn ? () => setOpen({ kind: 'return', task }) : undefined} />;
  }
  return <TaskDialog task={task} onClose={close} onCancelTask={() => setOpen({ kind: 'cancel', tasks: [task] })} />;
}
