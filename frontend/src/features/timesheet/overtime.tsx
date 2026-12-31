import { useState } from 'react';
import { View } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { DataTable } from '@/components/ui/data-table';
import { FlatButton } from '@/components/ui/flat-button';
import { Page } from '@/components/ui/page';
import { Txt } from '@/components/ui/txt';
import { workedText } from '@/features/attendance/rules';
import { timeOf } from '@/features/tasks/rules';
import { useRun } from '@/lib/use-run';

import { DecisionBadge, ReasonDialog, TimesheetHeader } from './parts';
import { useTimesheet } from './provider';
import { overtimeRate, shiftText } from './rules';
import { timesheetService } from './service';
import type { Overtime } from './types';

/** W-74 · Giờ làm thêm: phần ở lại từ 15 phút sau giờ kết ca (D-094). */
export function OvertimeList() {
  const { overtime, error, act } = useTimesheet();
  const { busy, failure, run } = useRun();
  const [rejecting, setRejecting] = useState<Overtime | null>(null);
  const approve = (o: Overtime) =>
    run(() => act(() => timesheetService.decideOvertime(o.id, true), `Đã duyệt giờ làm thêm của ${o.name}`), () => {});
  return (
    <Page title="Giờ làm thêm">
      {() => (
        <>
          <TimesheetHeader active="/admin/attendance/overtime" />
          <Txt className="text-[16px] leading-[22px] text-muted">
            Nhân viên ở lại từ 15 phút sau giờ kết ca thì phần dư nằm ở đây. Không duyệt thì không tính công.
          </Txt>
          {failure ? <Banner error>{failure}</Banner> : null}
          <DataTable
            label="Giờ làm thêm"
            rows={overtime ?? []}
            rowKey={(o) => o.id}
            loading={!overtime && !error}
            error={error}
            empty="Tháng này chưa có ai ở lại sau ca."
            columns={[
              { key: 'name', title: 'Nhân viên', width: 170, grow: true, render: (o) => <Txt className="text-[16px] leading-[22px] font-semibold">{o.name}</Txt> },
              { key: 'shift', title: 'Ca', width: 150, render: shiftText },
              { key: 'out', title: 'Giờ ra', width: 72, render: (o) => timeOf(o.checkOutAt) },
              { key: 'extra', title: 'Ngoài ca', width: 124, render: (o) => workedText(o.extraMin) },
              { key: 'rate', title: 'Hệ số', width: 176, render: (o) => overtimeRate(o.date) },
              {
                key: 'decide',
                title: 'Duyệt',
                width: 250,
                render: (o) =>
                  o.canDecide ? (
                    <View className="flex-row gap-[8px] py-[6px]">
                      <FlatButton kind="danger" label="Từ chối" disabled={busy} onPress={() => setRejecting(o)} />
                      <FlatButton kind="primary" label="Duyệt" disabled={busy} onPress={() => void approve(o)} />
                    </View>
                  ) : o.mine && o.status === 'PENDING' ? (
                    <Txt className="text-[16px] leading-[22px] text-muted">Của bạn, chờ Chủ duyệt</Txt>
                  ) : (
                    <View className="gap-[4px] py-[6px]">
                      <DecisionBadge status={o.status} />
                      {o.note ? <Txt className="text-[14px] leading-[20px] text-muted">{o.note}</Txt> : null}
                    </View>
                  ),
              },
            ]}
          />
          <Txt className="text-[14px] leading-[20px] text-muted">
            Giờ từ 22:00 đến 06:00 cộng thêm 30%. Hệ số không đặt thấp hơn mức luật.
          </Txt>
          {rejecting ? (
            <ReasonDialog
              danger
              title={`Từ chối giờ làm thêm của ${rejecting.name}?`}
              label="Lý do từ chối"
              note="Nhân viên nhận thông báo kèm lý do này."
              confirm="Từ chối"
              onSubmit={(reason) =>
                act(() => timesheetService.decideOvertime(rejecting.id, false, reason), `Đã từ chối giờ làm thêm của ${rejecting.name}`)
              }
              onClose={() => setRejecting(null)}
            />
          ) : null}
        </>
      )}
    </Page>
  );
}
