import type { Place } from '../auth/types.ts';

/** Các ngưỡng và cài đặt chung. Ô số đang để trống là null. */
export type General = {
  discountPct: number | null;
  nearExpiryDays: number | null;
  receivingMinDays: number | null;
  lateGraceMin: number | null;
  cashGap: number | null;
  earlyMin: number | null;
  lateCount: number | null;
  gapCount: number | null;
  autoLockMin: number | null;
  photoDays: number | null;
  takePhoto: boolean;
  floatKeep: number | null;
  floatGap: number | null;
  payTransfer: boolean;
  payCard: boolean;
  payWallet: boolean;
  shopName: string;
  /** Địa chỉ theo mã nơi. */
  addresses: Record<string, string>;
};

/** Khóa của các ô số. */
export type NumberKey = {
  [K in keyof General]-?: General[K] extends number | null ? K : never;
}[keyof General];
/** Khóa của các công tắc. */
export type SwitchKey = { [K in keyof General]-?: General[K] extends boolean ? K : never }[keyof General];

export type RegisteredTerminal = { id: string; name: string; placeId: string; registeredOn: string };

/** Nhân viên và Quản lý theo từng nơi. Chủ có mọi nơi nên không ghi nơi. */
export type RoleSet = { owner: boolean; at: Record<string, 'manager' | 'staff'> };
export type Person = RoleSet & { id: string; name: string };

export type Holiday = { id: string; name: string; from: string; to: string; rate: number };
export type HolidayDraft = { name: string; from: string; to: string; rate: string };

/** Hạn đổi trả ghi bằng số ngày, "0" là trong ngày mua. */
export type ReturnPolicy = {
  storeRefund: string;
  storeExchange: string;
  webRefund: string;
  webExchange: string;
  dropCodeBelowLevel: boolean;
  chargeKeptGift: boolean;
  refundCheaperSwap: boolean;
  chargeFirstDelivery: boolean;
};

export type SettingsData = {
  general: General;
  terminals: RegisteredTerminal[];
  people: Person[];
  holidays: Holiday[];
  returns: ReturnPolicy;
};

export type SettingsService = {
  load(): Promise<SettingsData>;
  /** Chỉ gửi những mục đã đổi. Server ghi nhật ký ai đổi, lúc nào, cũ → mới (FR-SYS-13). */
  saveGeneral(change: Partial<General>): Promise<void>;
  revokeTerminal(id: string): Promise<void>;
  saveRoles(personId: string, roles: RoleSet): Promise<void>;
  /** Không có id là thêm mới. */
  saveHoliday(holiday: Omit<Holiday, 'id'>, id?: string): Promise<void>;
  saveReturns(change: Partial<ReturnPolicy>): Promise<void>;
};

export type ThisTerminal = { name: string; place: Place } | null;
