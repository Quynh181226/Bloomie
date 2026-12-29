import type { Worker, WorkShift } from '../tasks/types.ts';

/** `homePlace` là nơi làm chính của người từ nơi khác sang, còn lại null. */
export type Person = Worker & { homePlace: string | null };

/** `clocked`: đã có người chấm công ca này nên không sửa được nữa. */
export type Shift = WorkShift & { templateId: string | null; clocked: boolean };

export type Free = { employeeId: string; date: string; start: string; end: string };

/** Ca chính có định mức, ca ngắn thì không (BR-35). */
export type Kind = 'MAIN' | 'SHORT';
export type NewTemplate = { name: string; kind: Kind; start: string; end: string; weekday: number | null; weekend: number | null };
export type ShiftTemplate = NewTemplate & { id: string };

/** Lịch một tuần của một nơi. */
export type Week = {
  published: boolean;
  publishedAt: string | null;
  understaffReason: string | null;
  people: Person[];
  shifts: Shift[];
  availability: Free[];
  templates: ShiftTemplate[];
};

/** Giờ của một ca: theo ca mẫu, hoặc tự nhập. */
export type Hours = { templateId: string } | { start: string; end: string };

/** Ca của mình trên app. Ca ngắn và giờ riêng không có tên. */
export type OwnShift = { id: string; branchId: string; date: string; name: string | null; start: string; end: string };
/**
 * Ngày bị sửa sau khi công bố, từ hôm nay trở đi. `before` rỗng là trước đó được nghỉ.
 * `canDecline`: còn báo được là mình không làm được, tới lúc ca bắt đầu (D-092).
 */
export type ShiftChange = {
  branchId: string;
  date: string;
  before: Pick<OwnShift, 'name' | 'start' | 'end'>[];
  changedBy: string;
  changedAt: string;
  reason: string | null;
  seen: boolean;
  declined: boolean;
  canDecline: boolean;
};
/** `published`: những nơi mình làm đã công bố lịch tuần này. */
export type OwnWeek = { published: string[]; shifts: OwnShift[]; changes: ShiftChange[] };

export type FreeDay = Omit<Free, 'employeeId'>;
export type FreeChoice = { name: string; start: string; end: string };
/** Đăng ký giờ rảnh cho tuần sau, sửa được đến hết `lastDay`. */
export type Registration = { weekStart: string; lastDay: string; open: boolean; days: FreeDay[]; templates: FreeChoice[] };

/** Hai bản: gọi API (`api-service.ts`) và dữ liệu giả (`src/mocks/shifts.ts`). */
export type ShiftsService = {
  week(placeId: string, monday: string): Promise<Week>;
  add(placeId: string, employeeId: string, days: string[], hours: Hours, reason: string): Promise<void>;
  change(id: string, hours: Hours, reason: string): Promise<void>;
  remove(id: string, reason: string): Promise<void>;
  copy(placeId: string, monday: string): Promise<{ copied: number; skipped: number }>;
  publish(placeId: string, monday: string, reason: string): Promise<void>;
  saveTemplate(placeId: string, template: NewTemplate, id?: string): Promise<void>;
  removeTemplate(id: string): Promise<void>;
  /** Các việc trên app, luôn của người đang đăng nhập. */
  mine(monday: string): Promise<OwnWeek>;
  /** Trả lời ca vừa đổi: đã xem, hoặc mình không làm được. */
  answerChange(placeId: string, date: string, answer: 'seen' | 'decline'): Promise<void>;
  registration(): Promise<Registration>;
  register(weekStart: string, days: FreeDay[]): Promise<void>;
};
