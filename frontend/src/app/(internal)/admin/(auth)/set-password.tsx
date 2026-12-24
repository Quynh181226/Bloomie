import { zodResolver } from '@hookform/resolvers/zod';
import { Redirect } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { ErrorLine } from '@/components/ui/error-line';
import { canResend } from '@/features/auth/lockout';
import { AuthActions, AuthField, AuthForm } from '@/features/auth/form-parts';
import { authService } from '@/features/auth/service';
import { useSession } from '@/features/auth/session';
import { countdown, useNow } from '@/features/auth/use-now';
import { resetSchema } from '@/features/auth/validation';

export default function ResetPassword() {
  const session = useSession();
  const [offline, setOffline] = useState(false);
  const { control, handleSubmit, setFocus, setError, resetField, formState } = useForm({
    resolver: zodResolver(resetSchema),
    defaultValues: { code: '', password: '', again: '' },
  });
  const { isSubmitting } = formState;
  const now = useNow(!!session.reset);

  if (!session.reset) return <Redirect href="/admin/forgot-password" />;
  const { email, expiresAt } = session.reset;
  const left = expiresAt.getTime() - now;
  const expired = left <= 0;

  const submit = handleSubmit(async ({ code, password }) => {
    setOffline(false);
    try {
      const result = await authService.resetPassword(email, code, password);
      if (result.ok) {
        await session.signIn(result.user, password);
        return;
      }
      setError('code', {
        message: result.reason === 'expired' ? 'Mã đã hết hạn. Bấm Gửi lại mã.' : 'Mã chưa đúng hoặc không còn dùng được. Kiểm tra lại email.',
      });
    } catch {
      setOffline(true);
    }
  });

  const resend = async () => {
    setOffline(false);
    try {
      const next = await authService.requestCode(email);
      resetField('code');
      session.startReset({ email, expiresAt: next.expiresAt });
    } catch {
      setOffline(true);
    }
  };

  return (
    <AuthForm title="Đặt mật khẩu mới">
      {offline ? <ErrorLine>Chưa kết nối được máy chủ. Kiểm tra mạng rồi thử lại.</ErrorLine> : null}
      <AuthField
        control={control}
        name="code"
        label="Mã 6 số"
        icon="key"
        placeholder="Nhập mã trong email"
        hint={expired ? 'Mã đã hết hạn' : `Mã hết hạn sau ${countdown(left)}`}
        autoComplete="one-time-code"
        inputMode="numeric"
        maxLength={6}
        returnKeyType="next"
        onSubmitEditing={() => setFocus('password')}
      />
      <AuthField
        control={control}
        name="password"
        label="Mật khẩu mới"
        icon="lock"
        password
        placeholder="Nhập mật khẩu mới"
        hint="Ít nhất 8 ký tự, có chữ và số"
        autoComplete="new-password"
        returnKeyType="next"
        onSubmitEditing={() => setFocus('again')}
      />
      <AuthField
        control={control}
        name="again"
        label="Nhập lại mật khẩu"
        icon="lock"
        password
        placeholder="Nhập lại mật khẩu mới"
        autoComplete="new-password"
        returnKeyType="go"
        onSubmitEditing={() => submit()}
      />
      <AuthActions
        link={canResend(expiresAt, now) ? { label: 'Gửi lại mã', onPress: resend } : undefined}
        button={{ label: 'Lưu và đăng nhập', onPress: () => submit(), busy: isSubmitting }}
      />
    </AuthForm>
  );
}
