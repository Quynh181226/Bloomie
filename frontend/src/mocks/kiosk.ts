import type { Shift } from '@/features/kiosk/shift';
import type { KioskPerson } from '@/features/kiosk/types';

/** DỮ LIỆU GIẢ cho máy quầy. Bỏ file này khi có API (T033, T036). */
export const TERMINAL_NAME = 'Quầy 01';

export const SHIFTS: Shift[] = [
  { name: 'sáng', start: '06:45', end: '14:45' },
  { name: 'chiều', start: '14:45', end: '22:45' },
];

export const STAFF: (KioskPerson & { pin: string })[] = [
  { id: 'e3', code: 'NV003', name: 'Phạm Thảo Vy', pin: '246813' },
  { id: 'e4', code: 'NV004', name: 'Trần Minh Anh', pin: '135792' },
  { id: 'e5', code: 'NV005', name: 'Nguyễn Thu Hà', pin: '314159' },
  { id: 'e6', code: 'NV006', name: 'Đỗ Quốc Bảo', pin: '271828' },
  { id: 'e7', code: 'NV007', name: 'Lý Ngọc Mai', pin: '161803' },
  { id: 'e8', code: 'NV008', name: 'Vũ Hoàng Long', pin: '141421' },
];

export function findByPin(pin: string): KioskPerson | null {
  const found = STAFF.find((p) => p.pin === pin);
  return found ? { id: found.id, code: found.code, name: found.name } : null;
}
