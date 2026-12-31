import type { Api } from '../../lib/api.ts';
import type { Adjustment, Overtime, TimesheetService } from './types.ts';

/** Chỉnh công, làm thêm và bảng công với workforce-service (T065 → T067). */
export function createTimesheetService(api: Api): TimesheetService {
  const call = <T = void>(method: string, path: string, body?: object) => api.call<T>(method, `workforce/v1/${path}`, { body });
  const adjustments = (path: string) => call<{ adjustments: Adjustment[] }>('GET', `attendance-adjustments${path}`).then((r) => r.adjustments);
  const decide = (path: string, approve: boolean, note?: string) =>
    call('POST', `${path}/decision`, { decision: approve ? 'APPROVE' : 'REJECT', ...(note ? { note } : {}) });

  return {
    mine: (month) => call('GET', `me/timesheet?month=${month}`),
    ask: (ask) => call('POST', 'attendance-adjustments', ask),
    waiting: () => adjustments('/waiting'),
    adjustments: (branchId, month) => adjustments(`?branchId=${branchId}&month=${month}`),
    decide: (id, approve, note) => decide(`attendance-adjustments/${id}`, approve, note),
    overtime: (branchId, month) => call<{ overtime: Overtime[] }>('GET', `overtime?branchId=${branchId}&month=${month}`).then((r) => r.overtime),
    decideOvertime: (id, approve, note) => decide(`overtime/${id}`, approve, note),
    photo: (attendanceId, kind) => call<{ data: string }>('GET', `attendance/${attendanceId}/photos/${kind}`).then((r) => r.data),
    period: (branchId, month) => call('GET', `timesheet-periods?branchId=${branchId}&month=${month}`),
    sendPeriod: (id) => call('POST', `timesheet-periods/${id}/send`),
    confirm: (id, { workedMin, overtimeMin, employeeId, substituteReason }) =>
      call('POST', `timesheet-periods/${id}/confirmations`, { workedMin, overtimeMin, employeeId, substituteReason }),
    close: (id) => call('POST', `timesheet-periods/${id}/close`),
    reopen: (id, reason) => call('POST', `timesheet-periods/${id}/reopen`, { reason }),
  };
}
