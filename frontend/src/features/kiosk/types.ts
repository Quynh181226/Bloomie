import type { Card, Press, RunningShift } from '@/features/attendance/types';
import type { Place } from '@/features/auth/types';
import type { PosService } from '@/features/pos/types';
import type { CounterBoard } from '@/features/tasks/types';

/** Người tìm được theo mã PIN. `role` là chức vụ để hiện, phiên ở máy quầy luôn chỉ có quyền Nhân viên. */
export type KioskPerson = { id: string; code: string; name: string; role: 'staff' | 'manager' };

/** Máy quầy đã đăng ký: tên máy và nơi đặt máy. `takePhoto` false khi Cài đặt tắt chụp ảnh chấm công. */
export type Terminal = { name: string; place: Place; takePhoto?: boolean };

/** Vào bán hàng (SELL), tích việc của ca (TASKS), chấm công (ATTENDANCE) hay Quản lý duyệt giảm giá (MANAGER_APPROVAL). */
export type PinPurpose = 'SELL' | 'TASKS' | 'ATTENDANCE' | 'MANAGER_APPROVAL';
/** `session` là phiên của người vừa nhập PIN, chỉ dùng ở máy quầy này và hết hạn sau vài phút. Khi duyệt giảm giá thì là mã duyệt dùng một lần. */
export type PinResult = { ok: true; person: KioskPerson; session: string } | { ok: false; message: string };
export type RegisterResult = { ok: true } | { ok: false; message: string };

export type KioskService = {
  /** Máy này là máy quầy nào, null khi chưa đăng ký hoặc đã bị thu hồi. */
  terminal: { get(): Terminal | null; subscribe(changed: () => void): () => void };
  /** Hỏi lại server xem máy còn được dùng không. Mất mạng thì giữ như cũ. */
  check(): Promise<void>;
  /** Cần Chủ, hoặc Quản lý của nơi đó, đang đăng nhập (FR-SYS-10). */
  register(place: Place, name: string): Promise<RegisterResult>;
  /** PIN không ai trùng ai nên chỉ cần PIN (FR-SYS-05, FR-SYS-06). */
  enterPin(pin: string, purpose: PinPurpose): Promise<PinResult>;
  /** Việc hôm nay của nơi đặt máy, xem được khi chưa nhập PIN (W-04). */
  tasks(): Promise<CounterBoard>;
  /** Tích xong một việc bằng phiên của chính người làm. */
  finishTask(id: string, session: string, photo?: string): Promise<void>;
  /** Thẻ chấm công hôm nay của người vừa nhập PIN (W-03). */
  attendance(session: string): Promise<Card>;
  /** Vào ca hoặc Ra ca. Gửi lại lần nữa thì server giữ giờ lần đầu, nên mất mạng cứ thử lại. */
  clock(session: string, press: Press): Promise<Card>;
  /** Các ca hôm nay của nơi đặt máy và ai đang trong ca, xem được khi chưa nhập PIN (W-02). */
  shifts(): Promise<RunningShift[]>;
  /** Màn bán hàng W-10 bằng phiên của người vừa nhập PIN. */
  sell(session: string): PosService;
};
