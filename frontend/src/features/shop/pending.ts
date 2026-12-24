/** Các trang có liên kết nhưng chưa làm. Làm xong trang nào thì thêm file route và xóa dòng ở đây. */
export const PENDING: Record<string, string> = {
  search: 'Tìm kiếm',
  brands: 'Thương hiệu',
  orders: 'Tra cứu đơn',
  login: 'Đăng nhập',
  register: 'Đăng ký',
  account: 'Tài khoản',
  'account/favorites': 'Yêu thích',
  services: 'Dịch vụ',
  'services/booking': 'Đặt lịch tư vấn',
  'size-guide': 'Chọn size',
  stores: 'Cửa hàng và liên hệ',
  shipping: 'Giao hàng và thanh toán',
  returns: 'Đổi trả',
  faq: 'Câu hỏi thường gặp',
  about: 'Về cửa hàng',
  terms: 'Bảo mật và điều khoản',
};
