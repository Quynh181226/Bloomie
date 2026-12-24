import { useState } from 'react';
import { View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Banner } from '@/components/ui/banner';
import { SelectField } from '@/components/ui/choices';
import { type Column, DataTable } from '@/components/ui/data-table';
import { EditButton, RemoveButton } from '@/components/ui/edit-button';
import { FlatButton } from '@/components/ui/flat-button';
import { InputField } from '@/components/ui/input-field';
import { Popup } from '@/components/ui/popup';
import { SwitchRow } from '@/components/ui/switch-row';
import { Txt } from '@/components/ui/txt';

import { StateBadge } from './parts';
import { useAct, useTasks } from './provider';
import { checkTime, dayName, formatTimeTyping, parseTime, suggestTime, timeOf } from './rules';
import { tasksService } from './service';
import { ViewDialog } from './task-dialogs';
import type { Board, Content, Task } from './types';

/** Một dòng trong hộp: việc đã giao hoặc việc vừa thêm mà chưa lưu. */
type Line = Content & { key: string; time: string; task?: Task };
type Pending = { added: Line[]; changed: Record<string, Line>; removed: string[] };
const NOTHING: Pending = { added: [], changed: {}, removed: [] };

const toLine = (task: Task): Line => ({
  key: task.id,
  task,
  title: task.title,
  note: task.note,
  photoRequired: task.photoRequired,
  time: timeOf(task.dueAt),
});

type Props = { personId: string; day: string; board: Board; onClose: () => void };

/** W-80 · Việc của một người trong ngày. Thêm, sửa, bỏ nhiều việc rồi mới lưu một lượt. */
export function PersonDay({ personId, day, board, onClose }: Props) {
  const { place, people, shifts, templates, now, editable } = useTasks();
  const { busy, failure, run } = useAct();
  const [pending, setPending] = useState(NOTHING);
  const [editing, setEditing] = useState<Line | null>(null);
  const [viewing, setViewing] = useState<Task | null>(null);
  const [nextKey, setNextKey] = useState(1);

  const name = people.find((p) => p.id === personId)?.name ?? '';
  const own = board.shifts.filter((s) => s.employeeId === personId && s.date === day);
  const lines = [
    ...board.tasks
      .filter((t) => t.assigneeId === personId && t.date === day && !pending.removed.includes(t.id))
      .map((t) => pending.changed[t.id] ?? toLine(t)),
    ...pending.added,
  ].sort((a, b) => a.time.localeCompare(b.time));
  const dirty = pending.added.length + pending.removed.length + Object.keys(pending.changed).length > 0;
  const canAdd = editable && !!suggestTime(shifts, personId, day, now) && own.some((s) => !checkTime(s.end, shifts, personId, day, now));

  const blank = (): Line => ({
    key: `new-${nextKey}`,
    title: '',
    note: '',
    photoRequired: false,
    time: suggestTime(shifts, personId, day, now),
  });
  function keep(line: Line) {
    setNextKey(nextKey + 1);
    setPending((old) =>
      line.task
        ? { ...old, changed: { ...old.changed, [line.key]: line } }
        : { ...old, added: [...old.added.filter((l) => l.key !== line.key), line] },
    );
    setEditing(null);
  }
  const remove = (line: Line) =>
    setPending((old) =>
      line.task
        ? { ...old, removed: [...old.removed, line.key] }
        : { ...old, added: old.added.filter((l) => l.key !== line.key) },
    );

  /** Lưu từng việc, xong việc nào bỏ khỏi phần chờ việc đó để bấm lại không giao trùng. */
  async function save() {
    for (const id of pending.removed) {
      await tasksService.cancel(id);
      setPending((old) => ({ ...old, removed: old.removed.filter((one) => one !== id) }));
    }
    for (const { key, title, note, photoRequired, time } of Object.values(pending.changed)) {
      if (pending.removed.includes(key)) continue;
      await tasksService.change(key, { title, note, photoRequired, assigneeId: personId, date: day, dueTime: time });
      setPending((old) => ({ ...old, changed: Object.fromEntries(Object.entries(old.changed).filter(([id]) => id !== key)) }));
    }
    for (const { key, title, note, photoRequired, time } of pending.added) {
      await tasksService.add(place.id, { title, note, photoRequired, assigneeId: personId, days: [day], dueTime: time });
      setPending((old) => ({ ...old, added: old.added.filter((l) => l.key !== key) }));
    }
  }

  if (viewing) return <ViewDialog task={viewing} onClose={() => setViewing(null)} />;
  if (editing) return <LineDialog line={editing} personId={personId} day={day} onBack={() => setEditing(null)} onKeep={keep} />;

  const columns: Column<Line>[] = [
    { key: 'time', title: 'Hạn', width: 80, render: (l) => l.time },
    {
      key: 'title',
      title: 'Việc',
      width: 190,
      grow: true,
      render: (l) => <Txt className="py-[8px] text-[16px] leading-[22px] font-semibold">{l.title}</Txt>,
    },
    {
      key: 'photo',
      title: 'Cần ảnh',
      width: 126,
      render: (l) => (l.photoRequired ? <Badge kind="info" label="Cần ảnh" /> : <Txt className="text-[16px] text-muted">Không</Txt>),
    },
    {
      key: 'actions',
      title: '',
      width: 150,
      align: 'center',
      render: (l) =>
        l.task?.doneAt || !editable ? (
          l.task ? <StateBadge task={l.task} /> : null
        ) : (
          <View className="flex-row gap-[8px]">
            <EditButton label={`Sửa ${l.title}`} onPress={() => setEditing(l)} />
            <RemoveButton label={`Bỏ ${l.title}`} onPress={() => remove(l)} />
          </View>
        ),
    },
  ];

  return (
    <Popup
      visible
      width={760}
      title={`${name} · ${dayName(day)}`}
      onClose={onClose}
      actions={
        editable ? (
          <>
            <FlatButton label={dirty ? 'Hủy' : 'Đóng'} onPress={onClose} />
            <FlatButton
              kind="primary"
              label="Lưu việc"
              disabled={busy || !dirty}
              onPress={() => void run(save, `Đã lưu việc của ${name}`, onClose)}
            />
          </>
        ) : undefined
      }
      closeLabel="Đóng">
      <View className="gap-[16px] p-[3px]">
        <Txt className="text-[14px] leading-[20px] text-muted">
          {own.length
            ? own.map((s) => `Ca ${s.name ? s.name.toLowerCase() + ' ' : ''}${s.start} – ${s.end}`).join(', ')
            : 'Không còn ca'}{' '}
          · {lines.length} việc
        </Txt>
        {failure ? <Banner error>{failure}</Banner> : null}
        <DataTable
          label={`Việc của ${name}`}
          columns={columns}
          rows={lines}
          rowKey={(l) => l.key}
          empty="Chưa giao việc nào."
        />
        {canAdd ? (
          <>
            <View className="flex-row flex-wrap items-end gap-[8px]">
              <FlatButton label="+ Việc mới" onPress={() => setEditing(blank())} />
              <View className="min-w-[240px] flex-1">
                <SelectField
                  label="Lấy từ việc mẫu"
                  options={templates.map((t) => ({ value: t.id, label: t.content }))}
                  value={null}
                  onChange={(id) => {
                    const t = templates.find((one) => one.id === id)!;
                    const time = suggestTime(shifts, personId, day, now, t.part);
                    keep({ ...blank(), title: t.content, photoRequired: t.photoRequired, time });
                  }}
                />
              </View>
            </View>
            <Banner>{`Lưu xong, ${name} thấy việc trong app và ở máy quầy.`}</Banner>
          </>
        ) : null}
      </View>
    </Popup>
  );
}

type LineProps = { line: Line; personId: string; day: string; onBack: () => void; onKeep: (line: Line) => void };

function LineDialog({ line, personId, day, onBack, onKeep }: LineProps) {
  const { shifts, now } = useTasks();
  const [draft, setDraft] = useState(line);
  const [tried, setTried] = useState(false);
  const time = parseTime(draft.time);
  const kept = !!line.task && time === timeOf(line.task.dueAt) && line.task.shiftEndsAt !== null;
  const wrongTitle = draft.title.trim() ? undefined : 'Hãy nhập nội dung việc';
  const wrongTime = kept ? undefined : (checkTime(draft.time, shifts, personId, day, now) ?? undefined);

  function submit() {
    setTried(true);
    if (!wrongTitle && !wrongTime) onKeep({ ...draft, title: draft.title.trim(), note: draft.note.trim(), time: time! });
  }

  return (
    <Popup
      visible
      title={line.task ? 'Sửa việc' : 'Việc mới'}
      onClose={onBack}
      actions={
        <>
          <FlatButton label="Quay lại" onPress={onBack} />
          <FlatButton kind="primary" label="Xong" onPress={submit} />
        </>
      }>
      <View className="gap-[16px] p-[3px]">
        <InputField
          label="Nội dung"
          maxLength={160}
          value={draft.title}
          error={tried ? wrongTitle : undefined}
          onChangeText={(title) => setDraft({ ...draft, title })}
        />
        <InputField
          label="Hạn chót"
          placeholder="17:00"
          inputMode="numeric"
          value={draft.time}
          error={tried ? wrongTime : undefined}
          onChangeText={(text) => setDraft({ ...draft, time: formatTimeTyping(text) })}
        />
        <InputField
          label="Ghi chú"
          placeholder="Không bắt buộc"
          maxLength={300}
          value={draft.note}
          onChangeText={(note) => setDraft({ ...draft, note })}
        />
        <SwitchRow
          label="Cần ảnh xác nhận"
          hint="Người làm phải gửi ảnh khi xong"
          value={draft.photoRequired}
          onChange={(photoRequired) => setDraft({ ...draft, photoRequired })}
        />
      </View>
    </Popup>
  );
}
