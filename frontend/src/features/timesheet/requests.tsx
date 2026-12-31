import { useState } from 'react';
import { View } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { DataTable } from '@/components/ui/data-table';
import { Icon } from '@/components/ui/icon';
import { Page, Panel } from '@/components/ui/page';
import { Popup } from '@/components/ui/popup';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { timeOf } from '@/features/tasks/rules';
import { useRun } from '@/lib/use-run';

import { DecisionBadge, Fact, Photos, ReasonDialog, TimesheetHeader } from './parts';
import { useTimesheet } from './provider';
import { askText, FIELDS, shiftText, whenText } from './rules';
import { timesheetService } from './service';
import type { Adjustment } from './types';

const PANEL = 360;
/** Hẹp hơn mức này thì phần đối chiếu mở thành hộp. */
const WIDE = 960;

/** W-74 · Yêu cầu chỉnh công: chọn một dòng, đối chiếu giờ chấm và ảnh rồi duyệt hoặc từ chối. */
export function Requests() {
  const { adjustments, error } = useTimesheet();
  const [picked, setPicked] = useState<string | null>(null);
  const list = adjustments ?? [];
  const find = (id: string | null) => list.find((q) => q.id === id);
  return (
    <Page title="Yêu cầu chỉnh công">
      {(inner) => {
        const wide = inner >= WIDE;
        const current = find(picked) ?? (wide ? (list.find((q) => q.canDecide) ?? list[0]) : undefined);
        return (
          <>
            <TimesheetHeader active="/admin/attendance/requests" />
            <View className="flex-row items-start gap-[16px]">
              <View className="min-w-0 flex-1">
                <DataTable
                  label="Yêu cầu chỉnh công"
                  rows={list}
                  rowKey={(q) => q.id}
                  loading={!adjustments && !error}
                  error={error}
                  empty="Tháng này chưa có yêu cầu chỉnh công nào."
                  onSelect={(q) => setPicked(q.id)}
                  selectLabel={(q) => `Xem yêu cầu của ${q.name}, ${shiftText(q)}`}
                  columns={[
                    {
                      key: 'name',
                      title: 'Nhân viên',
                      width: 170,
                      grow: true,
                      render: (q) => (
                        <View className="flex-row items-center gap-[4px]">
                          <Txt className={`flex-1 text-[16px] leading-[22px] font-semibold ${q.mine ? 'text-muted' : ''}`}>{q.name}</Txt>
                          {q.id === current?.id ? <Icon name="chevron-right" size={20} /> : null}
                        </View>
                      ),
                    },
                    { key: 'shift', title: 'Ca', width: 150, render: shiftText },
                    { key: 'asked', title: 'Giờ đề nghị', width: 180, render: askText },
                    { key: 'sent', title: 'Gửi lúc', width: 112, render: (q) => whenText(q.requestedAt) },
                    {
                      key: 'status',
                      title: 'Trạng thái',
                      width: 142,
                      render: (q) =>
                        q.mine && q.status === 'PENDING' ? (
                          <Txt className="text-[16px] leading-[22px] text-muted">Của bạn</Txt>
                        ) : (
                          <DecisionBadge status={q.status} />
                        ),
                    },
                  ]}
                />
              </View>
              {wide && current ? (
                <View style={{ width: PANEL }}>
                  <Panel title={current.name}>
                    <Compare key={current.id} asked={current} onDecide={() => setPicked(current.id)} />
                  </Panel>
                </View>
              ) : null}
            </View>
            {!wide && current ? (
              <Popup visible title={current.name} closeLabel="Đóng" onClose={() => setPicked(null)}>
                <Compare key={current.id} asked={current} onDecide={() => setPicked(current.id)} />
              </Popup>
            ) : null}
          </>
        );
      }}
    </Page>
  );
}

/** `onDecide` giữ người này trên màn sau khi xử lý, để bấm đúp không duyệt nhầm người kế tiếp. */
function Compare({ asked, onDecide }: { asked: Adjustment; onDecide: () => void }) {
  const { act } = useTimesheet();
  const { busy, failure, run } = useRun();
  const decide = (approve: boolean, message: string, note?: string) => {
    onDecide();
    return act(() => timesheetService.decide(asked.id, approve, note), message);
  };
  const [rejecting, setRejecting] = useState(false);
  const clocked = (at: string | null) => ({ value: at ? timeOf(at) : 'Thiếu', bad: !at });
  // Duyệt xong thì giờ chấm đã đổi, nên cho xem giờ trước khi sửa.
  const before = (field: Adjustment['field'], at: string | null) => clocked(asked.field === field ? asked.oldValue : at);
  return (
    <View className="gap-[12px]">
      <Fact name="Ca" value={shiftText(asked)} />
      <Fact name="Giờ vào đã chấm" {...before('CHECK_IN', asked.checkInAt)} />
      <Fact name="Giờ ra đã chấm" {...before('CHECK_OUT', asked.checkOutAt)} />
      <Fact name="Giờ đề nghị" value={`${FIELDS[asked.field]} ${timeOf(asked.newValue)}`} strong />
      <Photos attendanceId={asked.attendanceId} kinds={asked.photos} height={140} />
      <Fact name="Lý do" value={asked.reason} />
      {asked.reviewedAt ? (
        <Fact name={asked.status === 'APPROVED' ? 'Người duyệt' : 'Người từ chối'} value={`${asked.reviewedBy ?? ''}, ${whenText(asked.reviewedAt)}`} />
      ) : null}
      {asked.reviewNote ? <Fact name="Ghi chú" value={asked.reviewNote} /> : null}
      {failure ? <Banner error>{failure}</Banner> : null}
      {asked.canDecide ? (
        <View className="flex-row gap-[12px]">
          <View className="flex-1">
            <RaisedButton kind="danger" height={53} label="Từ chối" disabled={busy} onPress={() => setRejecting(true)} />
          </View>
          <View className="flex-1">
            <RaisedButton
              height={53}
              label="Duyệt"
              busy={busy}
              onPress={() =>
                void run(
                  () => decide(true, `Đã duyệt yêu cầu của ${asked.name}. Giờ công đã tính lại.`),
                  () => {},
                )
              }
            />
          </View>
        </View>
      ) : null}
      {asked.status === 'PENDING' ? (
        <Txt className="text-[14px] leading-[20px] text-muted">
          {asked.mine ? 'Yêu cầu của bạn do Chủ duyệt.' : 'Không ai tự duyệt yêu cầu của chính mình.'}
        </Txt>
      ) : null}
      {rejecting ? (
        <ReasonDialog
          danger
          title={`Từ chối yêu cầu của ${asked.name}?`}
          label="Lý do từ chối"
          note="Nhân viên nhận thông báo kèm lý do này."
          confirm="Từ chối yêu cầu"
          onSubmit={(reason) => decide(false, `Đã từ chối yêu cầu của ${asked.name}`, reason)}
          onClose={() => setRejecting(false)}
        />
      ) : null}
    </View>
  );
}
