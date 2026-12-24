import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { ErrorLine } from '@/components/ui/error-line';
import { AuthActions, AuthField, AuthForm } from '@/features/auth/form-parts';
import { authService } from '@/features/auth/service';
import { useSession } from '@/features/auth/session';
import { forgotSchema } from '@/features/auth/validation';

export default function ForgotPassword() {
  const router = useRouter();
  const { startReset } = useSession();
  const [offline, setOffline] = useState(false);
  const { control, handleSubmit, formState } = useForm({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
  });
  const { isSubmitting } = formState;

  const submit = handleSubmit(async ({ email }) => {
    setOffline(false);
    try {
      const { expiresAt } = await authService.requestCode(email);
      startReset({ email, expiresAt });
      router.push('/admin/set-password');
    } catch {
      setOffline(true);
    }
  });

  return (
    <AuthForm
      title="Quên mật khẩu"
      subtitle="Nhập email đã đăng ký. Bloomie gửi mã 6 số qua email để đặt lại mật khẩu.">
      {offline ? <ErrorLine>Chưa kết nối được máy chủ. Kiểm tra mạng rồi thử lại.</ErrorLine> : null}
      <AuthField
        control={control}
        name="email"
        label="Email"
        icon="mail"
        placeholder="Nhập email"
        autoComplete="email"
        inputMode="email"
        returnKeyType="send"
        onSubmitEditing={() => submit()}
      />
      <AuthActions
        link={{ label: 'Quay lại đăng nhập', onPress: () => router.replace('/admin/login') }}
        button={{ label: 'Gửi mã', onPress: () => submit(), busy: isSubmitting }}
      />
    </AuthForm>
  );
}
