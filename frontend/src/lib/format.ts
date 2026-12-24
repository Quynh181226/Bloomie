/** 1250000 → "1.250.000đ". Tự chấm hàng nghìn vì không phải máy Android nào cũng có sẵn vi-VN. */
export function money(amount: number) {
  const digits = String(Math.abs(Math.round(amount))).replace(/\B(?=(\d{3})+$)/g, '.');
  return `${amount < 0 ? '-' : ''}${digits}đ`;
}

/** 1650000 → "1,65 tr" */
export function shortMoney(amount: number) {
  if (amount < 1_000_000) return `${Math.round(amount / 1000)}k`;
  return `${String(Math.round(amount / 10_000) / 100).replace('.', ',')} tr`;
}

const DAYS = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const two = (n: number) => String(n).padStart(2, '0');

/** "Thứ Ba, 22/12/2026" */
export const longDate = (d: Date) =>
  `${DAYS[d.getDay()]}, ${two(d.getDate())}/${two(d.getMonth() + 1)}/${d.getFullYear()}`;

/** Phạm Thảo Vy → PV */
export const initials = (name: string) => {
  const parts = name.split(' ');
  return (parts[0][0] + parts.at(-1)![0]).toUpperCase();
};
