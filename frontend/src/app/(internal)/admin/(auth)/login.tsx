import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Platform, useWindowDimensions } from 'react-native';

import { ErrorLine } from '@/components/ui/error-line';
import { AuthActions, AuthField, AuthForm } from '@/features/auth/form-parts';
import { MAX_ATTEMPTS } from '@/features/auth/lockout';
import { authService } from '@/features/auth/service';
import { useSession } from '@/features/auth/session';
import type { SignInResult } from '@/features/auth/types';
import { clock, useNow } from '@/features/auth/use-now';
import { signInSchema } from '@/features/auth/validation';

type Failure = Extract<SignInResult, { ok: false }> | { ok: false; reason: 'network' };

export default function SignIn() {
  const router = useRouter();
  const session = useSession();
  const { width } = useWindowDimensions();
  const [failure, setFailure] = useState<Failure | null>(null);
  const { control, handleSubmit, setFocus, resetField, formState } = useForm({
    resolver: zodResolver(signInSchema),
    defaultValues: { account: '', password: '' },
  });
  const { isSubmitting } = formState;

  const now = useNow(failure?.reason === 'locked');
  const locked = failure?.reason === 'locked' && failure.until.getTime() > now;
  const wrong = failure?.reason === 'wrong';

  const submit = handleSubmit(async ({ account, password }) => {
    if (locked) return;
    setFailure(null);
    try {
      const result = await authService.signIn(account, password);
      if (result.ok) {
        await session.signIn(result.user, password);
        if (result.user.mustSetUp) router.replace('/admin/first-login');
        return;
      }
      setFailure(result);
      if (result.reason === 'locked') resetField('password');
      // Gửi xong ô mất con trỏ, đưa lại để gõ lại được ngay.
      else setFocus('password');
    } catch {
      setFailure({ ok: false, reason: 'network' });
    }
  });

  const message =
    failure?.reason === 'wrong'
      ? `Sai số điện thoại hoặc mật khẩu. Còn ${failure.attemptsLeft} lần thử.`
      : failure?.reason === 'disabled'
        ? 'Tài khoản này đã ngừng dùng. Hãy hỏi Chủ cửa hàng.'
      : failure?.reason === 'network'
        ? 'Chưa kết nối được máy chủ. Kiểm tra mạng rồi thử lại.'
        : locked
          ? `Đã sai ${MAX_ATTEMPTS} lần. Đăng nhập lại được lúc ${clock(failure.until)}.`
          : null;

  return (
    <AuthForm
      title="Đăng nhập"
      subtitle={Platform.OS === 'web' ? 'Dành cho nhân viên cửa hàng' : 'Lịch, chấm công và phiếu lương của bạn'}>
      {message ? <ErrorLine>{message}</ErrorLine> : null}
      <AuthField
        control={control}
        name="account"
        label="Số điện thoại hoặc email"
        icon="user"
        placeholder={width < 380 ? 'Số điện thoại hoặc email' : 'Nhập số điện thoại hoặc email'}
        autoComplete="username"
        inputMode="email"
        returnKeyType="next"
        onSubmitEditing={() => setFocus('password')}
        // Khóa theo tài khoản, nên gõ tài khoản khác là đăng nhập được ngay.
        onEdit={() => setFailure(null)}
        error={wrong}
        dimmed={locked}
      />
      <AuthField
        control={control}
        name="password"
        label="Mật khẩu"
        icon="lock"
        password
        placeholder={locked ? '' : 'Nhập mật khẩu'}
        autoComplete="current-password"
        returnKeyType="go"
        onSubmitEditing={() => submit()}
        editable={!locked}
        error={wrong}
        dimmed={locked}
      />
      <AuthActions
        link={{ label: 'Quên mật khẩu?', onPress: () => router.push('/admin/forgot-password') }}
        button={{ label: 'Đăng nhập', onPress: () => submit(), disabled: locked, busy: isSubmitting }}
      />
    </AuthForm>
  );
}
