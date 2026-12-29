/** Thông tin liên hệ MẪU theo Figma S-47. Nối server thì lấy từ Cài đặt cửa hàng. */
// Dấu cách không ngắt dòng để số không bị tách đôi.
export const HOTLINE = '024\u00a00000\u00a00000';
export const EMAIL = 'cskh@bloomie.example';
export const OPEN_HOURS = '07:00 – 22:30';

/** Ba cửa hàng đón khách. Kho tổng không có ở đây vì không tiếp khách. */
export const STORES = [
  { id: 'ch1', name: 'Cửa hàng 1', street: 'số 12 đường Mẫu 1' },
  { id: 'ch2', name: 'Cửa hàng 2', street: 'số 25 đường Mẫu 2' },
  { id: 'ch3', name: 'Cửa hàng 3', street: 'số 8 đường Mẫu 3' },
];
type Store = (typeof STORES)[number];
/** "Số 12 đường Mẫu 1, Hà Nội" */
export const placeOf = ({ street }: Store) => `S${street.slice(1)}, Hà Nội`;
export const storeOf = (id: string) => STORES.find((s) => s.id === id) ?? STORES[0];

/** Các trang hỗ trợ, xếp theo menu bên trái của Figma S-42 → S-48. */
export const HELP_PAGES = [
  { href: '/size-guide', label: 'Chọn size' },
  { href: '/shipping', label: 'Giao hàng và thanh toán' },
  { href: '/returns', label: 'Đổi trả' },
  { href: '/faq', label: 'Câu hỏi thường gặp' },
  { href: '/stores', label: 'Cửa hàng và liên hệ' },
  { href: '/about', label: 'Về cửa hàng' },
  { href: '/terms', label: 'Bảo mật và điều khoản' },
] as const;
