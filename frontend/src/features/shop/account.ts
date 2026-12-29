import { z } from 'zod';

import { forgotSchema, setUpSchema } from '../auth/validation.ts';
import { isOpen } from './returns.ts';
import { isPhone } from './rules.ts';
import type { Address, Order, ReturnTicket } from './types.ts';

export const emailSchema = forgotSchema;
export const passwordSchema = setUpSchema;
export const loginSchema = z.object({ email: forgotSchema.shape.email, password: z.string().min(1, 'Nhập mật khẩu') });
export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Nhập họ tên').max(120, 'Họ tên dài quá'),
  email: forgotSchema.shape.email,
  password: z.string().min(1, 'Nhập mật khẩu').pipe(setUpSchema.shape.password),
  agree: z.boolean().refine((v) => v, 'Cần đồng ý để tạo tài khoản'),
});

const phone = z.string().refine(isPhone, 'Số điện thoại cần đủ 10 số.');
export const receiverShape = {
  name: z.string().trim().min(1, 'Nhập họ tên người nhận.'),
  phone,
  province: z.string(),
  ward: z.string().trim().min(1, 'Nhập phường, xã.'),
  street: z.string().trim().min(1, 'Nhập số nhà, tên đường.'),
};
export const addressSchema = z.object({ ...receiverShape, isDefault: z.boolean() });
export const profileSchema = z.object({
  name: z.string().trim().min(1, 'Nhập họ tên.'),
  phone: z.string().refine((v) => !v.trim() || isPhone(v), 'Số điện thoại cần đủ 10 số.'),
  size: z.string(),
  shoe: z.string(),
  skin: z.string(),
  news: z.boolean(),
});

/** Chỉ quay lại trang trong website, không cho địa chỉ lạ dẫn khách đi nơi khác. */
export const safeNext = (next?: string) => (next && /^\/(?![/\\])/.test(next) ? next : '/account');
export const loginHref = (next: string) => `/login?next=${encodeURIComponent(next)}`;

/** Luôn có đúng một địa chỉ mặc định khi sổ không trống. */
export function saveAddress(list: Address[], address: Address): Address[] {
  const first = !list.some((a) => a.id !== address.id && a.isDefault);
  const next = { ...address, isDefault: address.isDefault || first };
  const rest = list.map((a) => (a.id === next.id ? next : next.isDefault ? { ...a, isDefault: false } : a));
  return rest.some((a) => a.id === next.id) ? rest : [...rest, next];
}
export function removeAddress(list: Address[], id: string): Address[] {
  const rest = list.filter((a) => a.id !== id);
  return rest.length && !rest.some((a) => a.isDefault) ? rest.map((a, i) => (i ? a : { ...a, isDefault: true })) : rest;
}
export const fullAddress = ({ street, ward, province }: Pick<Address, 'street' | 'ward' | 'province'>) => [street, ward, province].join(', ');

/** Còn đơn hoặc phiếu đổi trả đang chạy thì chưa cho xóa tài khoản. */
export function blocksDelete(orders: Order[], tickets: ReturnTicket[]) {
  const running = orders.filter((o) => ['new', 'packing', 'shipping'].includes(o.status)).length;
  if (running) return `Còn ${running} đơn đang xử lý. Chờ đơn xong rồi mới xóa được.`;
  const open = tickets.filter(isOpen).length;
  return open ? `Còn ${open} phiếu đổi trả đang xử lý. Chờ phiếu xong rồi mới xóa được.` : null;
}
