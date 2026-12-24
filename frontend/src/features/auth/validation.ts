import { z } from 'zod';

const PHONE = /^0\d{9}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Bỏ dấu cách, dấu chấm trong số điện thoại; email về chữ thường. */
export function cleanAccount(value: string) {
  const v = value.trim();
  return v.includes('@') ? v.toLowerCase() : v.replace(/[\s.-]/g, '').replace(/^\+84/, '0');
}

const email = z
  .string()
  .transform(cleanAccount)
  .pipe(z.string().min(1, 'Nhập email').regex(EMAIL, 'Email chưa đúng, ví dụ ten@gmail.com'));

const newPassword = z
  .string()
  .min(1, 'Nhập mật khẩu mới')
  .refine((v) => v.length >= 8 && /\p{L}/u.test(v) && /\d/.test(v), 'Cần ít nhất 8 ký tự, có chữ và số')
  .refine((v) => v.length <= 128, 'Mật khẩu dài tối đa 128 ký tự');

const twice = { password: newPassword, again: z.string().min(1, 'Nhập lại mật khẩu') };
const same = (v: { password: string; again: string }) => v.password === v.again;
const notSame = { path: ['again'], message: 'Hai mật khẩu chưa giống nhau' };

export const signInSchema = z.object({
  account: z
    .string()
    .transform(cleanAccount)
    .pipe(
      z
        .string()
        .min(1, 'Nhập số điện thoại hoặc email')
        .refine((v) => PHONE.test(v) || EMAIL.test(v), 'Số điện thoại hoặc email chưa đúng'),
    ),
  password: z.string().min(1, 'Nhập mật khẩu'),
});

export const forgotSchema = z.object({ email });

export const resetSchema = z
  .object({ code: z.string().regex(/^\d{6}$/, 'Mã gồm 6 chữ số'), ...twice })
  .refine(same, notSame);

/** Mã PIN do máy cấp nên không hỏi ở đây (D-078). */
export const setUpSchema = z.object(twice).refine(same, notSame);
