import { zodResolver } from '@hookform/resolvers/zod';
import { Redirect } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { ErrorLine } from '@/components/ui/error-line';
import { AuthActions, AuthField, AuthForm } from '@/features/auth/form-parts';
import { authService } from '@/features/auth/service';
import { useSession } from '@/features/auth/session';
import { setUpSchema } from '@/features/auth/validation';

export default function FirstSignIn() {
  const { pending, signIn } = useSession();
  const [offline, setOffline] = useState(false);
  const { control, handleSubmit, setFocus, setError, formState } = useForm({
    resolver: zodResolver(setUpSchema),
    defaultValues: { password: '', again: '' },
  });
  const { isSubmitting } = formState;

  if (!pending) return <Redirect href="/admin/login" />;

  const submit = handleSubmit(async ({ password }) => {
    setOffline(false);
    if (password === pending.password)
      return setError('password', { message: 'Hãy đặt mật khẩu khác mật khẩu đang dùng' }, { shouldFocus: true });
    try {
      await signIn(await authService.changePassword(pending.password, password), password);
    } catch {
      setOffline(true);
    }
  });

  return (
    <AuthForm
      title={`Chào ${pending.user.name.split(' ').at(-1)}`}
      subtitle="Đặt mật khẩu của riêng bạn. Mã PIN ở máy quầy do Quản lý đưa cho bạn.">
      {offline ? <ErrorLine>Chưa kết nối được máy chủ. Kiểm tra mạng rồi thử lại.</ErrorLine> : null}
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
      <AuthActions button={{ label: 'Bắt đầu dùng', onPress: () => submit(), busy: isSubmitting }} />
    </AuthForm>
  );
}
