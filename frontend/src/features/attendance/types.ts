export type AttendanceState = 'NO_SHIFT' | 'TOO_EARLY' | 'NOT_IN' | 'WORKING' | 'DONE' | 'MISSED';
export type ClockAction = 'IN' | 'OUT';

/** Thẻ của mình hôm nay ở nơi đặt máy (W-03). `opensAt` là giờ sớm nhất bấm được Vào ca. */
export type Card = {
  state: AttendanceState;
  date: string;
  shiftId: string | null;
  /** Tên ca mẫu như "Sáng", null khi giờ đặt riêng. */
  shiftName: string | null;
  start: string | null;
  end: string | null;
  opensAt: string | null;
  checkInAt: string | null;
  checkOutAt: string | null;
  lateMin: number;
  earlyLeaveMin: number;
  workedMin: number | null;
  photoMissing: boolean;
  /** Cài đặt có bật chụp ảnh không. */
  takePhoto: boolean;
};

/** `photo` null khi webcam lỗi hoặc Cài đặt đã tắt chụp ảnh. */
export type Press = { shiftId: string; action: ClockAction; photo: string | null };

/** Một khung giờ hôm nay và người đang trong ca. */
export type RunningShift = { name: string | null; start: string; end: string; here: string[] };
