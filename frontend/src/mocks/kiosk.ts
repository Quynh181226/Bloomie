import type { KioskPerson } from '@/features/kiosk/types';

/** DỮ LIỆU GIẢ cho máy quầy. Bỏ file này khi có API (T033, T036). */
export const TERMINAL_NAME = 'Quầy 01';

export const STAFF: (KioskPerson & { pin: string })[] = [
  { id: 'e2', code: 'NV002', name: 'Ngô Thanh Tùng', role: 'manager', pin: '112358' },
  { id: 'e3', code: 'NV003', name: 'Phạm Thảo Vy', role: 'staff', pin: '246813' },
  { id: 'e4', code: 'NV004', name: 'Trần Minh Anh', role: 'staff', pin: '135792' },
  { id: 'e5', code: 'NV005', name: 'Nguyễn Thu Hà', role: 'staff', pin: '314159' },
  { id: 'e6', code: 'NV006', name: 'Đỗ Quốc Bảo', role: 'staff', pin: '271828' },
  { id: 'e7', code: 'NV007', name: 'Lý Ngọc Mai', role: 'staff', pin: '161803' },
  { id: 'e8', code: 'NV008', name: 'Vũ Hoàng Long', role: 'staff', pin: '141421' },
];

export function findByPin(pin: string): KioskPerson | null {
  const found = STAFF.find((p) => p.pin === pin);
  return found ? { id: found.id, code: found.code, name: found.name, role: found.role } : null;
}
