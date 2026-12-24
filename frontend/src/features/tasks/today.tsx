import { useState } from 'react';
import { View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { type Column, DataTable } from '@/components/ui/data-table';
import { FlatButton } from '@/components/ui/flat-button';
import { Page, Panel } from '@/components/ui/page';
import { Txt } from '@/components/ui/txt';
import { longDate } from '@/lib/format';

import { AddButton, Empty, TasksHeader } from './parts';
import { NotReady, useTasks } from './provider';
import { dayMonth, dayOf, mondayOf, shiftGroups, shortDay, stateOf, timeOf } from './rules';
import { type Open, TaskDialogs } from './task-dialogs';
import type { Task } from './types';
import { Unmanned } from './unmanned';

/** W-80 · Công việc hôm nay, chia theo ca. */
export function TodayTasks() {
  const { boards, today, now, editable, people } = useTasks();
  const [open, setOpen] = useState<Open | null>(null);
  const board = boards[mondayOf(today)];
  const nameOf = (id: string) => people.find((p) => p.id === id)?.name ?? 'Người đã nghỉ';
  const groups = board ? shiftGroups(board.shifts, board.tasks, today, now) : [];
  const missed = board?.leftover.filter((t) => t.shiftEndsAt !== null) ?? [];

  const progress = (task: Task) => {
    const bad = ['overdue', 'missed'].includes(stateOf(task, now));
    return (
      <Txt className={`text-[16px] leading-[22px] ${bad ? 'font-semibold text-danger' : ''}`}>
        {task.doneAt ? `Xong ${timeOf(task.doneAt)}` : `${bad ? 'Quá hạn' : 'Hạn'} ${timeOf(task.dueAt)}`}
      </Txt>
    );
  };

  return (
    <Page
      title="Công việc hôm nay"
      actions={
        editable ? <AddButton label="Giao việc" disabled={!board} onPress={() => setOpen({ kind: 'new' })} /> : null
      }>
      {(inner) => {
        const small = inner < 700;
        const columns: Column<Task>[] = [
          {
            key: 'title',
            title: 'Việc',
            width: small ? 170 : 220,
            grow: true,
            render: (t) => (
              <View className="py-[8px]">
                <Txt className="text-[16px] leading-[22px] font-semibold">{t.title}</Txt>
                {small ? <Txt className="text-[14px] leading-[20px] text-muted">{nameOf(t.assigneeId)}</Txt> : null}
              </View>
            ),
          },
          ...(small
            ? []
            : ([{ key: 'who', title: 'Người làm', width: 180, render: (t) => nameOf(t.assigneeId) }] satisfies Column<Task>[])),
          { key: 'progress', title: 'Tiến độ', width: small ? 100 : 160, render: progress },
        ];
        return (
          <>
            <Txt className="-mt-[12px] text-[16px] leading-[22px] text-muted">{longDate(new Date(`${today}T12:00:00`))}</Txt>
            <TasksHeader active="/admin/tasks" />
            {board ? <Unmanned onOpen={setOpen} /> : <NotReady />}
            {missed.length ? (
              <Panel
                title="Việc dở cần xử lý"
                action={<Badge kind="bad" label={`${missed.length} việc`} />}>
                {missed.map((t) => (
                  <View
                    key={t.id}
                    className="flex-row flex-wrap items-center gap-[12px] border-t border-field-off pt-[12px]">
                    <View className="min-w-[220px] flex-1 gap-[2px]">
                      <Txt className="text-[16px] leading-[22px] font-semibold">{t.title}</Txt>
                      <Txt className="text-[14px] leading-[20px] text-danger">
                        {nameOf(t.assigneeId)} · quá hạn từ {dayMonth(dayOf(t.dueAt))} {timeOf(t.dueAt)}
                      </Txt>
                    </View>
                    {editable ? (
                      <View className="flex-row flex-wrap gap-[8px]">
                        <FlatButton label="Giao lại" onPress={() => setOpen({ kind: 'reassign', task: t })} />
                        <FlatButton label="Dời ngày" onPress={() => setOpen({ kind: 'move', task: t })} />
                        <FlatButton kind="danger" label="Bỏ việc" onPress={() => setOpen({ kind: 'cancel', tasks: [t] })} />
                      </View>
                    ) : null}
                  </View>
                ))}
              </Panel>
            ) : null}
            {board && !groups.length ? (
              <Empty
                icon="calendar"
                title="Hôm nay chưa có ca nào"
                note={
                  board.published
                    ? `Lịch tuần này không xếp ai làm ${shortDay(today)} ${dayMonth(today)}.`
                    : 'Lịch tuần này chưa công bố, nên chưa giao việc được.'
                }
              />
            ) : null}
            {groups.map((g) => (
              <Panel
                key={g.key}
                title={g.title}
                action={
                  !g.tasks.length ? null : g.done === g.tasks.length ? (
                    <Badge kind="done" label={`Xong ${g.done}/${g.tasks.length}`} />
                  ) : g.phase === 'before' ? (
                    <Badge kind="info" label={`Chưa bắt đầu ${g.done}/${g.tasks.length}`} />
                  ) : g.phase === 'during' ? (
                    <Badge kind="wait" label={`Đang làm ${g.done}/${g.tasks.length}`} />
                  ) : (
                    <Badge kind="bad" label={`Hết ca, xong ${g.done}/${g.tasks.length}`} />
                  )
                }>
                <DataTable
                  label={g.title}
                  columns={columns}
                  rows={g.tasks}
                  rowKey={(t) => t.id}
                  empty={`Chưa giao việc cho ${g.members.map(nameOf).join(', ')}.`}
                  onSelect={(task) => setOpen({ kind: 'task', task })}
                  selectLabel={(t) => `${t.doneAt || !editable ? 'Xem' : 'Sửa'} ${t.title}, ${nameOf(t.assigneeId)}`}
                />
              </Panel>
            ))}
            <TaskDialogs open={open} setOpen={setOpen} />
          </>
        );
      }}
    </Page>
  );
}
