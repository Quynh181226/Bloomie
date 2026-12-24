import { View } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { FlatButton } from '@/components/ui/flat-button';

import { useAct, useTasks } from './provider';
import { dayName, mondayOf, timeOf, unmannedGroups } from './rules';
import { tasksService } from './service';
import type { Open } from './task-dialogs';
import type { Task } from './types';

/** Lịch đổi, người làm không còn ca đó: Quản lý chọn người khác hoặc bỏ việc (FR-TSK-06). */
export function Unmanned({ onOpen }: { onOpen: (open: Open) => void }) {
  const { boards, today, shifts, people, now, editable } = useTasks();
  const { busy, failure, run } = useAct();
  const tasks = Object.values(boards).flatMap((b) => b.tasks);
  const lost = boards[mondayOf(today)]?.leftover ?? [];
  const nameOf = (id: string) => people.find((p) => p.id === id)?.name ?? 'Người cũ';

  async function hand(own: Task[], assigneeId: string) {
    for (const { id, title, note, photoRequired, date, dueAt } of own) {
      await tasksService.change(id, { title, note, photoRequired, assigneeId, date, dueTime: timeOf(dueAt) });
    }
  }

  return unmannedGroups(lost, shifts, tasks, now).map(({ key, date, assigneeId, tasks: own, substitute }) => (
    <View key={key} className="gap-[12px]">
      <Banner error>
        {`${dayName(date)} ${nameOf(assigneeId)} không còn ca. ${own.length} việc chưa có người làm: ${own.map((t) => t.title).join(', ')}.`}
      </Banner>
      {failure ? <Banner error>{failure}</Banner> : null}
      {editable ? (
        <View className="flex-row flex-wrap gap-[8px]">
          {substitute ? (
            <FlatButton
              kind="primary"
              label={`Chuyển cho ${nameOf(substitute)}`}
              disabled={busy}
              onPress={() => void run(() => hand(own, substitute), `Đã chuyển cho ${nameOf(substitute)}`, () => {})}
            />
          ) : null}
          {own.map((task) => (
            <FlatButton
              key={task.id}
              label={own.length > 1 ? `Chọn người cho “${task.title}”` : 'Chọn người khác'}
              onPress={() => onOpen({ kind: 'reassign', task })}
            />
          ))}
          <FlatButton kind="danger" label="Bỏ việc" onPress={() => onOpen({ kind: 'cancel', tasks: own })} />
        </View>
      ) : null}
    </View>
  ));
}
