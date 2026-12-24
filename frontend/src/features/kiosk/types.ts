import type { Place } from '@/features/auth/types';
import type { CounterBoard } from '@/features/tasks/types';

/** Người tìm được theo mã PIN. */
export type KioskPerson = { id: string; code: string; name: string };

/** Máy quầy đã đăng ký: tên máy và nơi đặt máy. */
export type Terminal = { name: string; place: Place };

/** Vào bán hàng (SELL) hay tích việc của ca (TASKS). */
export type PinPurpose = 'SELL' | 'TASKS';
/** `session` là phiên của người vừa nhập PIN, chỉ dùng ở máy quầy này và hết hạn sau vài phút. */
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
};
