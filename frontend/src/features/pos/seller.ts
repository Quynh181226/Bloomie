import type { KioskPerson } from '../kiosk/types';

type Seller = { person: KioskPerson; session: string };

/** Người vừa nhập PIN ở màn chờ, chuyển sang màn bán hàng. Chỉ ở trong bộ nhớ: phiên PIN không được nằm trên địa chỉ trang. */
let current: Seller | null = null;
export const getSeller = () => current;
export const setSeller = (next: Seller | null) => {
  current = next;
};
