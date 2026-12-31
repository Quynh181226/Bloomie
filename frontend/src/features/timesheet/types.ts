export type Field = 'CHECK_IN' | 'CHECK_OUT';
export type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'REPLACED';
export type Decision = 'PENDING' | 'APPROVED' | 'REJECTED';

export type DayRequest = { field: Field; time: string; reason: string; status: RequestStatus; reviewNote: string | null; requestedAt: string };

/** MISSING_IN, MISSING_OUT: ca đã hết mà thiếu một lượt chấm. ABSENT: không chấm lượt nào. */
export type DayState = 'UPCOMING' | 'WORKING' | 'DONE' | 'MISSING_IN' | 'MISSING_OUT' | 'ABSENT';

/** Một ca đã xếp trong tháng, kèm giờ chấm và công. */
export type WorkDay = {
  shiftId: string;
  attendanceId: string | null;
  branchId: string;
  employeeId: string;
  date: string;
  /** Tên ca mẫu như "Sáng", null khi giờ đặt riêng. */
  shiftName: string | null;
  start: string;
  end: string;
  checkInAt: string | null;
  checkOutAt: string | null;
  state: DayState;
  lateMin: number;
  earlyLeaveMin: number;
  workedMin: number;
  photoMissing: boolean;
  /** Phút ở lại sau ca, 0 khi dưới 15 phút. */
  extraMin: number;
  overtimeStatus: Decision | null;
  /** Phần ở lại đã được duyệt. */
  overtimeMin: number;
  overtimeNote: string | null;
  /** Yêu cầu chỉnh công, mới nhất đứng đầu. */
  requests: DayRequest[];
};

export type Total = {
  workDays: number;
  workedMin: number;
  overtimeMin: number;
  lateCount: number;
  lateMin: number;
  earlyLeaveMin: number;
  /** Ca thiếu một lượt chấm. */
  missing: number;
  absent: number;
};

export type Confirmation = 'NOT_SENT' | 'WAITING' | 'CONFIRMED';
export type PeriodStatus = 'OPEN' | 'CLOSED';

/** Bảng công của mình ở một nơi. */
export type OwnPeriod = {
  id: string | null;
  branchId: string;
  status: PeriodStatus;
  confirmation: Confirmation;
  workedMin: number;
  overtimeMin: number;
  confirmedByOther: boolean;
};
export type Mine = { month: string; total: Total; days: WorkDay[]; periods: OwnPeriod[] };

export type PersonRow = Total & {
  employeeId: string;
  name: string;
  working: boolean;
  confirmation: Confirmation;
  sentAt: string | null;
  confirmedAt: string | null;
  substituteReason: string | null;
  mine: boolean;
  /** Quản lý xác nhận thay được. */
  canSubstitute: boolean;
  days: WorkDay[];
};

/** Kỳ công một tháng của một nơi. */
export type Period = {
  id: string;
  branchId: string;
  month: string;
  status: PeriodStatus;
  closedBy: string | null;
  closedAt: string | null;
  /** Đã hết ca cuối của tháng. */
  monthOver: boolean;
  pending: number;
  missing: number;
  people: PersonRow[];
};

/** Yêu cầu chỉnh công ở màn duyệt. */
export type Adjustment = {
  id: string;
  attendanceId: string;
  branchId: string;
  employeeId: string;
  name: string;
  date: string;
  shiftName: string | null;
  start: string;
  end: string;
  checkInAt: string | null;
  checkOutAt: string | null;
  field: Field;
  /** Giờ trước khi sửa, null là trống. */
  oldValue: string | null;
  newValue: string;
  reason: string;
  requestedAt: string;
  status: RequestStatus;
  reviewedBy: string | null;
  reviewedAt: string | null;
  reviewNote: string | null;
  photos: PhotoKind[];
  mine: boolean;
  canDecide: boolean;
};

/** Giờ ở lại sau ca. `id` là mã lượt chấm công. */
export type Overtime = {
  id: string;
  employeeId: string;
  name: string;
  date: string;
  shiftName: string | null;
  start: string;
  end: string;
  checkOutAt: string;
  extraMin: number;
  status: Decision;
  decidedBy: string | null;
  decidedAt: string | null;
  note: string | null;
  mine: boolean;
  canDecide: boolean;
};

export type PhotoKind = 'IN' | 'OUT';
export type Ask = { shiftId: string; field: Field; time: string; reason: string };
/** `employeeId` chỉ có khi Quản lý xác nhận thay. */
export type Confirm = { workedMin: number; overtimeMin: number; employeeId?: string; substituteReason?: string };

export type TimesheetService = {
  mine(month: string): Promise<Mine>;
  ask(ask: Ask): Promise<void>;
  /** Yêu cầu người đang dùng duyệt được, ở mọi nơi họ phụ trách. */
  waiting(): Promise<Adjustment[]>;
  adjustments(placeId: string, month: string): Promise<Adjustment[]>;
  decide(id: string, approve: boolean, note?: string): Promise<void>;
  overtime(placeId: string, month: string): Promise<Overtime[]>;
  decideOvertime(id: string, approve: boolean, note?: string): Promise<void>;
  /** Ảnh dạng data URL. */
  photo(attendanceId: string, kind: PhotoKind): Promise<string>;
  period(placeId: string, month: string): Promise<Period>;
  sendPeriod(id: string): Promise<void>;
  confirm(id: string, confirm: Confirm): Promise<void>;
  close(id: string): Promise<void>;
  reopen(id: string, reason: string): Promise<void>;
};
