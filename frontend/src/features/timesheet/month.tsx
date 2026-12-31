import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Banner } from '@/components/ui/banner';
import { DataTable } from '@/components/ui/data-table';
import { FlatButton } from '@/components/ui/flat-button';
import { Page } from '@/components/ui/page';
import { Popup } from '@/components/ui/popup';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { TextButton } from '@/features/tasks/parts';
import { dayMonth, shortDay, timeOf } from '@/features/tasks/rules';
import { useRun } from '@/lib/use-run';

import { Fact, ReasonDialog, TimesheetHeader } from './parts';
import { useTimesheet } from './provider';
import { dayChip, hoursText, isMissing, leftText, monthLabel, stageOf, whenText } from './rules';
import { timesheetService } from './service';
import type { Confirmation, Period, PersonRow } from './types';

const CONFIRMATIONS: Record<Confirmation, { label: string; kind: 'off' | 'wait' | 'done' }> = {
  NOT_SENT: { label: 'Chưa gửi', kind: 'off' },
  WAITING: { label: 'Chờ xác nhận', kind: 'wait' },
  CONFIRMED: { label: 'Đã xác nhận', kind: 'done' },
};
const orDash = (n: number, unit = '') => (n ? `${n}${unit}` : '–');
const lower = (month: string) => monthLabel(month).toLowerCase();

/** W-73 · Bảng công tháng: rà, gửi cho nhân viên xác nhận, chốt và mở lại. */
export function MonthTable() {
  const router = useRouter();
  const { month, period, error, editable, reopenable, act } = useTimesheet();
  const sending = useRun();
  const [asking, setAsking] = useState<'close' | 'reopen' | null>(null);
  const [opened, setOpened] = useState<string | null>(null);
  const stage = period && stageOf(period);
  const person = period?.people.find((p) => p.employeeId === opened);
  const empty = !period?.people.length;

  function showLeft() {
    if (period!.pending) router.replace('/admin/attendance/requests');
    else setOpened(period!.people.find((p) => p.missing)?.employeeId ?? null);
  }

  return (
    <Page
      title={`Bảng công ${lower(month)}`}
      actions={
        period ? (
          <View className="flex-row flex-wrap items-center gap-[12px]">
            <View>
              {period.status === 'CLOSED' ? (
                <Badge kind="done" label={`Đã chốt${period.closedAt ? ` ${whenText(period.closedAt)}` : ''}`} />
              ) : (
                <Badge kind="draft" label="Chưa chốt" />
              )}
            </View>
            {empty ? null : stage === 'closed' ? (
              reopenable ? <RaisedButton kind="secondary" height={53} label="Mở lại kỳ công" onPress={() => setAsking('reopen')} /> : null
            ) : !editable ? null : stage === 'toSend' ? (
              <RaisedButton
                height={53}
                label="Gửi cho nhân viên"
                busy={sending.busy}
                onPress={() =>
                  void sending.run(() => act(() => timesheetService.sendPeriod(period.id), `Đã gửi bảng công ${lower(month)}`), () => {})
                }
              />
            ) : (
              <RaisedButton height={53} label="Chốt công" disabled={stage !== 'toClose'} onPress={() => setAsking('close')} />
            )}
          </View>
        ) : null
      }>
      {() => (
        <>
          <TimesheetHeader active="/admin/attendance" />
          {sending.failure ? <Banner error>{sending.failure}</Banner> : null}
          {period && !empty ? <NextStep period={period} editable={editable} onShowLeft={showLeft} /> : null}
          <DataTable
            label={`Bảng công ${lower(month)}`}
            rows={period?.people ?? []}
            rowKey={(p) => p.employeeId}
            loading={!period && !error}
            error={error}
            empty="Tháng này chưa có ca nào trong lịch đã công bố."
            columns={[
              { key: 'name', title: 'Nhân viên', width: 150, grow: true, render: (p) => <Txt className="text-[16px] leading-[22px] font-semibold">{p.name}</Txt> },
              { key: 'worked', title: 'Giờ công', width: 80, align: 'right', render: (p) => hoursText(p.workedMin) },
              { key: 'extra', title: 'Giờ làm thêm', width: 84, align: 'right', render: (p) => (p.overtimeMin ? hoursText(p.overtimeMin) : '–') },
              { key: 'late', title: 'Số lần muộn', width: 80, align: 'right', render: (p) => orDash(p.lateCount) },
              { key: 'lateMin', title: 'Phút muộn', width: 76, align: 'right', render: (p) => orDash(p.lateMin) },
              { key: 'early', title: 'Phút về sớm', width: 80, align: 'right', render: (p) => orDash(p.earlyLeaveMin) },
              { key: 'missing', title: 'Thiếu giờ chấm', width: 84, align: 'right', render: (p) => <Count n={p.missing} /> },
              { key: 'absent', title: 'Không chấm', width: 80, align: 'right', render: (p) => <Count n={p.absent} /> },
              { key: 'confirmed', title: 'Xác nhận', width: 156, render: (p) => <Badge {...CONFIRMATIONS[p.confirmation]} /> },
              { key: 'open', title: '', width: 104, render: (p) => <TextButton label="Chi tiết" onPress={() => setOpened(p.employeeId)} /> },
            ]}
          />
          {person ? <PersonDialog key={person.employeeId} person={person} onClose={() => setOpened(null)} /> : null}
          {asking === 'close' && period ? <CloseDialog period={period} onClose={() => setAsking(null)} /> : null}
          {asking === 'reopen' && period ? (
            <ReasonDialog
              title={`Mở lại kỳ công ${lower(month)}?`}
              warning="Mở lại rồi thì sửa được giờ công. Ai có công thay đổi phải xác nhận lại trước khi chốt."
              label="Lý do"
              note="Chỉ mở lại được khi bảng lương chưa khóa. Việc này được ghi nhật ký."
              confirm="Mở lại kỳ công"
              onSubmit={(reason) => act(() => timesheetService.reopen(period.id, reason), `Đã mở lại kỳ công ${lower(month)}`)}
              onClose={() => setAsking(null)}
            />
          ) : null}
        </>
      )}
    </Page>
  );
}

const Count = ({ n }: { n: number }) => (
  <Txt className={`text-right text-[16px] leading-[22px] ${n ? 'font-semibold text-danger' : ''}`}>{orDash(n, ' ca')}</Txt>
);

/** Câu nói bước tiếp theo, để người xem biết vì sao nút chốt còn mờ. */
function NextStep({ period, editable, onShowLeft }: { period: Period; editable: boolean; onShowLeft: () => void }) {
  const stage = stageOf(period);
  const waiting = period.people.filter((p) => p.confirmation === 'WAITING');
  if (stage === 'left') {
    return (
      <View className="flex-row flex-wrap items-center gap-[12px]">
        <View className="min-w-[280px] flex-1">
          <Banner warn>{leftText(period)}</Banner>
        </View>
        <FlatButton label="Xem việc còn lại" onPress={onShowLeft} />
      </View>
    );
  }
  if (stage === 'running') return <Banner>Chưa hết tháng. Hết ca cuối của tháng thì gửi bảng công cho nhân viên xác nhận.</Banner>;
  if (stage === 'toSend') return <Banner done>{`Đã xử lý hết yêu cầu.${editable ? ' Gửi bảng công để mọi người xác nhận rồi mới chốt.' : ''}`}</Banner>;
  if (stage === 'waiting') {
    const names = waiting.slice(0, 3).map((p) => p.name).join(', ');
    return <Banner warn>{`Còn ${waiting.length} người chưa xác nhận công: ${names}${waiting.length > 3 ? '…' : ''}.`}</Banner>;
  }
  if (stage === 'toClose') return <Banner done>Mọi người đã xác nhận. Có thể chốt công.</Banner>;
  return <Banner done>{`${period.closedBy ?? 'Quản lý'} đã chốt. Giờ công này dùng để tính lương.`}</Banner>;
}

function CloseDialog({ period, onClose }: { period: Period; onClose: () => void }) {
  const { act } = useTimesheet();
  const { busy, failure, run } = useRun();
  const label = lower(period.month);
  const sum = (of: (p: PersonRow) => number) => period.people.reduce((n, p) => n + of(p), 0);
  return (
    <Popup
      visible
      title={`Chốt công ${label}?`}
      onClose={onClose}
      actions={
        <>
          <FlatButton label="Quay lại" onPress={onClose} />
          <FlatButton
            kind="primary"
            label="Chốt công"
            disabled={busy}
            onPress={() => void run(() => act(() => timesheetService.close(period.id), `Đã chốt công ${label}`), onClose)}
          />
        </>
      }>
      <View className="gap-[12px]">
        {failure ? <Banner error>{failure}</Banner> : null}
        <Txt className="text-[16px] leading-[22px]">
          Sau khi chốt, giờ công chuyển sang tính lương. Chỉ mở lại được khi bảng lương chưa khóa.
        </Txt>
        <Fact name="Nhân viên" value={String(period.people.length)} strong />
        <Fact name="Tổng giờ công" value={`${hoursText(sum((p) => p.workedMin))} giờ`} strong />
        <Fact name="Giờ làm thêm đã duyệt" value={`${hoursText(sum((p) => p.overtimeMin))} giờ`} strong />
      </View>
    </Popup>
  );
}

/** Từng ngày công của một người, ngày mới nhất đứng đầu. */
function PersonDialog({ person, onClose }: { person: PersonRow; onClose: () => void }) {
  const router = useRouter();
  const { month, period, editable, act } = useTimesheet();
  const [substituting, setSubstituting] = useState(false);
  const days = person.days.filter((d) => d.state !== 'UPCOMING').toReversed();
  if (substituting && period) {
    return (
      <ReasonDialog
        title={`Xác nhận công thay ${person.name}?`}
        warning={`Giờ công ${lower(month)} là ${hoursText(person.workedMin)} giờ, làm thêm ${hoursText(person.overtimeMin)} giờ.`}
        label="Lý do xác nhận thay"
        confirm="Xác nhận thay"
        onSubmit={(substituteReason) =>
          act(() => {
            const { workedMin, overtimeMin, employeeId } = person;
            return timesheetService.confirm(period.id, { workedMin, overtimeMin, employeeId, substituteReason });
          }, `Đã xác nhận công thay ${person.name}`)
        }
        onClose={() => setSubstituting(false)}
      />
    );
  }
  return (
    <Popup
      visible
      width={760}
      title={person.name}
      onClose={onClose}
      actions={
        <>
          <FlatButton label="Đóng" onPress={onClose} />
          {editable && person.canSubstitute && period?.status === 'OPEN' ? (
            <FlatButton label="Xác nhận thay" onPress={() => setSubstituting(true)} />
          ) : null}
          {person.days.some((d) => d.requests.length) ? (
            <FlatButton kind="primary" label="Xem yêu cầu chỉnh công" onPress={() => router.replace('/admin/attendance/requests')} />
          ) : null}
        </>
      }>
      <View className="gap-[12px]">
        <Txt className="text-[16px] leading-[22px] text-muted">
          {`${monthLabel(month)}: ${person.workDays} ngày công, ${hoursText(person.workedMin)} giờ.`}
          {person.substituteReason ? ` Quản lý đã xác nhận thay: ${person.substituteReason}.` : ''}
        </Txt>
        {person.missing ? <Banner warn>{`${person.name} cần gửi yêu cầu chỉnh công trên app cho ca thiếu giờ chấm.`}</Banner> : null}
        <DataTable
          label={`Ngày công của ${person.name}`}
          rows={days}
          rowKey={(d) => d.shiftId}
          empty="Chưa có ngày công nào."
          columns={[
            { key: 'date', title: 'Ngày', width: 92, render: (d) => `${shortDay(d.date)} ${dayMonth(d.date)}` },
            { key: 'shift', title: 'Ca', width: 124, grow: true, render: (d) => d.shiftName ?? `${d.start} – ${d.end}` },
            { key: 'in', title: 'Vào', width: 72, render: (d) => <Clock at={d.checkInAt} missing={isMissing(d)} /> },
            { key: 'out', title: 'Ra', width: 72, render: (d) => <Clock at={d.checkOutAt} missing={isMissing(d)} /> },
            { key: 'worked', title: 'Giờ công', width: 84, align: 'right', render: (d) => hoursText(d.workedMin) },
            {
              key: 'note',
              title: 'Ghi chú',
              width: 184,
              render: (d) => {
                const chip = dayChip(d);
                return chip ? <Badge {...chip} /> : '';
              },
            },
          ]}
        />
      </View>
    </Popup>
  );
}

const Clock = ({ at, missing }: { at: string | null; missing: boolean }) => (
  <Txt className={`text-[16px] leading-[22px] ${!at && missing ? 'font-semibold text-danger' : ''}`}>
    {at ? timeOf(at) : missing ? 'Thiếu' : '–'}
  </Txt>
);
