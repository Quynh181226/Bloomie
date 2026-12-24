import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { SelectField } from '@/components/ui/choices';
import { type Column, DataTable } from '@/components/ui/data-table';
import { Icon } from '@/components/ui/icon';
import { InputField } from '@/components/ui/input-field';
import { Page } from '@/components/ui/page';
import { Txt } from '@/components/ui/txt';
import { colors } from '@/theme';

import { AddButton, StateBadge, TasksHeader } from './parts';
import { useTasks } from './provider';
import { dayMonth, dayOf, searchTasks, STATES, stateOf, type TaskState, timeOf } from './rules';
import { tasksService } from './service';
import { type Open, TaskDialogs } from './task-dialogs';
import type { Task, Worker } from './types';

const STATUSES = [
  { value: 'all', label: 'Tất cả' },
  ...(Object.keys(STATES) as TaskState[]).map((value) => ({ value, label: STATES[value].label })),
] as const satisfies { value: TaskState | 'all'; label: string }[];

/** W-80 · Tất cả việc của một nơi, mới nhất ở trên. */
export function AllTasks() {
  const { place, now, editable, version } = useTasks();
  const [data, setData] = useState<{ people: Worker[]; tasks: Task[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [text, setText] = useState('');
  const [person, setPerson] = useState('all');
  const [status, setStatus] = useState<TaskState | 'all'>('all');
  const [open, setOpen] = useState<Open | null>(null);

  useEffect(() => {
    let current = true;
    tasksService.all(place.id).then(
      (next) => {
        if (!current) return;
        setData(next);
        setFailed(false);
      },
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [place.id, version]);

  const nameOf = (id: string) => data?.people.find((p) => p.id === id)?.name ?? 'Người đã nghỉ';
  const due = (t: Task) => (
    <Txt
      className={`text-[16px] leading-[22px] ${['overdue', 'missed'].includes(stateOf(t, now)) ? 'font-semibold text-danger' : ''}`}>
      {dayMonth(dayOf(t.dueAt))} {timeOf(t.dueAt)}
    </Txt>
  );

  return (
    <Page
      title="Tất cả việc"
      actions={editable ? <AddButton label="Giao việc" disabled={!data} onPress={() => setOpen({ kind: 'new' })} /> : null}>
      {(inner) => {
        const small = inner < 700;
        const columns: Column<Task>[] = small
          ? [
              {
                key: 'title',
                title: 'Việc',
                width: 220,
                grow: true,
                render: (t) => (
                  <View className="gap-[4px] py-[8px]">
                    <Txt className="text-[16px] leading-[22px] font-semibold">{t.title}</Txt>
                    <Txt className="text-[14px] leading-[20px] text-muted">{nameOf(t.assigneeId)}</Txt>
                    <StateBadge task={t} />
                  </View>
                ),
              },
              { key: 'due', title: 'Hạn', width: 110, render: due },
            ]
          : [
              {
                key: 'title',
                title: 'Việc',
                width: 220,
                grow: true,
                render: (t) => <Txt className="py-[8px] text-[16px] leading-[22px] font-semibold">{t.title}</Txt>,
              },
              { key: 'who', title: 'Người làm', width: 180, render: (t) => nameOf(t.assigneeId) },
              { key: 'due', title: 'Hạn', width: 130, render: due },
              { key: 'state', title: 'Trạng thái', width: 200, render: (t) => <StateBadge task={t} /> },
              {
                key: 'open',
                title: '',
                width: 56,
                align: 'center',
                render: () => <Icon name="chevron-right" size={20} color={colors.muted} />,
              },
            ];
        const half = small ? { flexGrow: 1, flexBasis: '45%' as const } : { width: 220 };
        return (
          <>
            <TasksHeader active="/admin/tasks/all" />
            <View className="flex-row flex-wrap gap-[12px]">
              <View style={{ flexGrow: 1, flexBasis: small ? '100%' : 260 }}>
                <InputField label="Tìm việc" placeholder="Tên việc" value={text} onChangeText={setText} />
              </View>
              <View style={half}>
                <SelectField
                  label="Người làm"
                  options={[{ value: 'all', label: 'Tất cả' }, ...(data?.people ?? []).map((p) => ({ value: p.id, label: p.name }))]}
                  value={person}
                  onChange={setPerson}
                />
              </View>
              <View style={half}>
                <SelectField label="Trạng thái" options={STATUSES} value={status} onChange={setStatus} />
              </View>
            </View>
            <DataTable
              label="Tất cả việc"
              columns={columns}
              rows={searchTasks(data?.tasks ?? [], { text, person, status }, now)}
              rowKey={(t) => t.id}
              loading={!data && !failed}
              error={!data && failed ? 'Chưa tải được việc. Kiểm tra mạng rồi mở lại trang.' : undefined}
              empty={data?.tasks.length ? 'Không có việc nào khớp.' : 'Chưa giao việc nào.'}
              onSelect={(task) => setOpen({ kind: 'task', task })}
              selectLabel={(t) => `${t.doneAt || !editable ? 'Xem' : 'Sửa'} ${t.title}, ${nameOf(t.assigneeId)}`}
            />
            <TaskDialogs open={open} setOpen={setOpen} />
          </>
        );
      }}
    </Page>
  );
}
