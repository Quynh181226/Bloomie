import type { Place } from '@/features/auth/types';

/** DỮ LIỆU GIẢ: 3 cửa hàng ở Hà Nội và 1 kho tổng cho website (D-065). Tên thật đặt ở W-98. */
export const PLACES: Place[] = [
  { id: 'ch1', name: 'Cửa hàng 1', short: 'CH 1', kind: 'store' },
  { id: 'ch2', name: 'Cửa hàng 2', short: 'CH 2', kind: 'store' },
  { id: 'ch3', name: 'Cửa hàng 3', short: 'CH 3', kind: 'store' },
  { id: 'kho', name: 'Kho tổng', short: 'Kho', kind: 'warehouse' },
];

/** Số liệu mẫu ghi theo mã nơi giả. Nơi lấy từ server thì dò theo tên, không thấy thì lấy nơi cùng loại. */
export const mockPlaceId = (place: Place | null) =>
  place && (PLACES.find((p) => p.name === place.name) ?? PLACES.find((p) => p.kind === place.kind)!).id;
