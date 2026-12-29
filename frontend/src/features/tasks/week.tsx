import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Banner } from '@/components/ui/banner';
import { Page } from '@/components/ui/page';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';

import { AddButton, Empty, TasksHeader, TextButton } from './parts';
import { PersonDay } from './person-day';
import { NotReady, useTasks } from './provider';
import { addDays, boardCell, dayMonth, dayName, dayOf, mondayOf, timeOf } from './rules';
import { type Open, TaskDialogs } from './task-dialogs';
import type { Board } from './types';
import { Unmanned } from './unmanned';
import { hoursNote, WeekCell, WeekGrid } from './week-grid';

type Cell = { personId: string; day: string };

/** W-80 · Giao việc theo tuần: người × ngày của lịch đã công bố. */
export function WeekTasks() {
  const router = useRouter();
  const { boards, today, editable, loadWeek, error } = useTasks();
  const [monday, setMonday] = useState(() => mondayOf(today));
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState<Open | null>(null);
  const [cell, setCell] = useState<Cell | null>(null);
  const board = boards[monday];

  function go(days: number) {
    const next = addDays(monday, days);
    setMonday(next);
    setFailed(false);
    if (!boards[next]) loadWeek(next).catch(() => setFailed(true));
  }

  return (
    <Page
      title={`Giao việc tuần ${dayMonth(monday)} – ${dayMonth(addDays(monday, 6))}`}
      actions={
        <View className="flex-row flex-wrap items-center gap-[12px]">
          {board ? (
            <View>
              {board.published ? (
                <Badge
                  kind="done"
                  label={`Lịch đã công bố${board.publishedAt ? ` ${dayMonth(dayOf(board.publishedAt))} ${timeOf(board.publishedAt)}` : ''}`}
                />
              ) : (
                <Badge kind="wait" label="Lịch chưa công bố" />
              )}
            </View>
          ) : null}
          {editable ? <AddButton label="Giao việc" disabled={!board?.published} onPress={() => setOpen({ kind: 'new' })} /> : null}
        </View>
      }>
      {(inner) => (
        <>
          <TasksHeader
            active="/admin/tasks/week"
            side={
              <View className="flex-row">
                <TextButton label="Tuần trước" onPress={() => go(-7)} />
                <TextButton label="Tuần sau" onPress={() => go(7)} />
              </View>
            }
          />
          {!board ? (
            failed && !error ? (
              <Txt role="alert" className="text-[16px] leading-[22px] text-danger">
                Chưa tải được tuần này. Kiểm tra mạng rồi bấm lại.
              </Txt>
            ) : (
              <NotReady />
            )
          ) : !board.published ? (
            <Empty
              icon="calendar"
              title="Chưa có ai để giao việc"
              note="Công bố lịch tuần xong là thấy ai làm ca nào, lúc đó mới giao việc cho cả tuần."
              action={<RaisedButton label="Mở lịch tuần" height={53} onPress={() => router.push('/admin/shifts')} />}
            />
          ) : (
            <>
              <Unmanned onOpen={setOpen} />
              <Grid board={board} monday={monday} width={inner} onOpen={setCell} />
              <Txt className="text-[14px] leading-[20px] text-muted">
                {editable
                  ? 'Chạm vào ô để giao việc cho người đó trong ngày đó. Ô viền đứt: có ca nhưng chưa giao việc.'
                  : 'Chạm vào ô để xem việc của người đó trong ngày đó.'}
              </Txt>
              {editable ? (
                <Banner>
                  Mỗi người chỉ thấy việc của mình. Giao thêm, đổi người, dời ngày hoặc bỏ lúc nào cũng được, kể cả giữa ca.
                </Banner>
              ) : null}
            </>
          )}
          <TaskDialogs open={open} setOpen={setOpen} />
          {cell && board ? <PersonDay {...cell} board={board} onClose={() => setCell(null)} /> : null}
        </>
      )}
    </Page>
  );
}

type GridProps = { board: Board; monday: string; width: number; onOpen: (cell: Cell) => void };

const LOOK = { given: 'filled', open: 'dashed', unmanned: 'danger', past: 'plain' } as const;

function Grid({ board, monday, width, onOpen }: GridProps) {
  const { today } = useTasks();
  // Người đã nghỉ chỉ hiện nếu tuần đó còn ca hoặc việc.
  const rows = board.people.filter(
    (p) => p.working || board.shifts.some((s) => s.employeeId === p.id) || board.tasks.some((t) => t.assigneeId === p.id),
  );
  return (
    <WeekGrid
      label="Việc trong tuần"
      monday={monday}
      today={today}
      width={width}
      minCell={134}
      people={rows}
      note={(p) => hoursNote(p, board.shifts)}
      cell={(p, day) => {
        const { label, kind } = boardCell(board.shifts, board.tasks, p.id, day, today);
        return kind === 'none' ? (
          <WeekCell label="–" look="plain" />
        ) : (
          <WeekCell
            label={label}
            look={LOOK[kind]}
            accessibleLabel={`${p.name}, ${dayName(day)}: ${label}`}
            onPress={() => onOpen({ personId: p.id, day })}
          />
        );
      }}
    />
  );
}
