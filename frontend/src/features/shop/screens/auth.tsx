import { zodResolver } from '@hookform/resolvers/zod';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, TextInput, View } from 'react-native';

import { ErrorLine } from '@/components/ui/error-line';
import { Icon } from '@/components/ui/icon';
import { Txt } from '@/components/ui/txt';
import { AuthActions, AuthField, AuthForm } from '@/features/auth/form-parts';
import { canResend, CODE_MINUTES, LOCK_MINUTES, MAX_ATTEMPTS, RESEND_SECONDS } from '@/features/auth/lockout';
import { useAuthLayout } from '@/features/auth/scene';
import { clock, countdown, useNow } from '@/features/auth/use-now';
import { ApiError } from '@/lib/api';
import { colors, fonts } from '@/theme';

import { emailSchema, loginSchema, passwordSchema, registerSchema } from '../account';
import { customerService } from '../store';
import type { CodeResult } from '../types';
import { useTitle } from '../ui/page';
import { Go } from '../ui/parts';

const OFFLINE = 'Chưa làm được lúc này. Kiểm tra mạng rồi thử lại.';
/** Câu của server khi server từ chối, ví dụ gửi mã nhiều lần quá. */
const whyNot = (e: unknown) => (e instanceof ApiError && e.status < 500 ? e.message : OFFLINE);

/** Giữ trang cần quay lại khi khách đi qua lại giữa đăng nhập, đăng ký và quên mật khẩu. */
function useAuthHref() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  return (path: string) => (next ? `${path}?next=${encodeURIComponent(next)}` : path) as Href;
}

const LINK = 'text-[14.5px] leading-[21px] font-semibold text-main-ink underline';

/** Hàng chữ dưới nút: đăng ký, gửi lại mã hoặc quay về mua hàng. */
function Below({ register, resend }: { register?: boolean; resend?: React.ReactNode }) {
  const hrefOf = useAuthHref();
  const { phone } = useAuthLayout();
  return (
    <View className="min-h-[24px] flex-row flex-wrap items-center justify-between gap-x-[16px] gap-y-[8px]">
      {register ? (
        <View className="flex-row items-center gap-[8px]">
          <Txt className="text-[14.5px] leading-[21px] text-muted">{phone ? 'Khách mới?' : 'Chưa có tài khoản?'}</Txt>
          <Go href={hrefOf('/register')} className="min-h-[24px] justify-center"><Txt className={LINK}>Đăng ký</Txt></Go>
        </View>
      ) : null}
      {resend}
      <Go href="/" className="min-h-[24px] justify-center"><Txt className={LINK}>Về trang mua hàng</Txt></Go>
    </View>
  );
}

/** S-30 Đăng nhập. */
export function LoginScreen() {
  useTitle('Đăng nhập');
  const router = useRouter();
  const hrefOf = useAuthHref();
  const [problem, setProblem] = useState<'wrong' | { why: string } | Date | null>(null);
  const { control, handleSubmit, setFocus, formState } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });
  const now = useNow(problem instanceof Date);
  const locked = problem instanceof Date && problem.getTime() > now;
  const wrong = problem === 'wrong';
  const submit = handleSubmit(async ({ email, password }) => {
    if (locked) return;
    setProblem(null);
    try {
      const result = await customerService.signIn(email, password);
      if (result.ok) return;
      setProblem(result.until ?? 'wrong');
      setFocus('password');
    } catch (e) {
      setProblem({ why: whyNot(e) });
    }
  });
  return (
    <AuthForm title="Đăng nhập" subtitle="Dùng email bạn đã đăng ký.">
      {locked ? <ErrorLine>{`Đã sai ${MAX_ATTEMPTS} lần nên khóa ${LOCK_MINUTES} phút. Đăng nhập lại được lúc ${clock(problem)}.`}</ErrorLine> : null}
      {typeof problem === 'object' && problem && 'why' in problem ? <ErrorLine>{problem.why}</ErrorLine> : null}
      <AuthField
        control={control} name="email" label="Email" icon="mail" placeholder="ten@gmail.com" autoComplete="email" inputMode="email"
        returnKeyType="next" onSubmitEditing={() => setFocus('password')} onEdit={() => setProblem(null)} error={wrong}
      />
      <AuthField
        control={control} name="password" label="Mật khẩu" icon="lock" password placeholder="Nhập mật khẩu" autoComplete="current-password"
        returnKeyType="go" onSubmitEditing={() => submit()} onEdit={() => wrong && setProblem(null)} editable={!locked} dimmed={locked}
        error={wrong && 'Email hoặc mật khẩu chưa đúng.'}
      />
      <AuthActions
        link={{ label: 'Quên mật khẩu?', onPress: () => router.push(hrefOf('/forgot-password')) }}
        button={{ label: 'Đăng nhập', onPress: () => submit(), disabled: locked, busy: formState.isSubmitting }}
      />
      <Below register />
    </AuthForm>
  );
}

/** S-30 Đăng ký, rồi nhập mã gửi qua email mới có tài khoản. */
export function RegisterScreen() {
  useTitle('Đăng ký');
  const router = useRouter();
  const hrefOf = useAuthHref();
  const [sent, setSent] = useState<{ email: string; expiresAt: Date } | null>(null);
  const [problem, setProblem] = useState<'taken' | { why: string } | null>(null);
  const { control, handleSubmit, setFocus, getValues, formState } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', agree: false },
  });
  const submit = handleSubmit(async ({ name, email, password }) => {
    setProblem(null);
    try {
      const result = await customerService.startSignUp({ name, email, password });
      if ('taken' in result) setProblem('taken');
      else setSent({ email, ...result });
    } catch (e) {
      setProblem({ why: whyNot(e) });
    }
  });
  if (sent) {
    return (
      <CodeForm
        title="Xác nhận email"
        sent={sent}
        onBack={() => setSent(null)}
        onResend={async () => {
          const { name, password } = getValues();
          const result = await customerService.startSignUp({ name: name.trim(), email: sent.email, password });
          if ('expiresAt' in result) setSent({ ...sent, ...result });
        }}
        onCheck={(code) => customerService.finishSignUp(sent.email, code)}
      />
    );
  }
  return (
    <AuthForm title="Đăng ký" subtitle="Để ghi đơn và giữ hóa đơn của bạn.">
      {typeof problem === 'object' && problem && 'why' in problem ? <ErrorLine>{problem.why}</ErrorLine> : null}
      <AuthField control={control} name="name" label="Họ tên" icon="user" placeholder="Nhập họ tên" autoComplete="name" autoCapitalize="words" returnKeyType="next" onSubmitEditing={() => setFocus('email')} />
      <AuthField
        control={control} name="email" label="Email" icon="mail" placeholder="ten@gmail.com" autoComplete="email" inputMode="email"
        returnKeyType="next" onSubmitEditing={() => setFocus('password')} onEdit={() => setProblem(null)}
        error={problem === 'taken' && 'Email này đã có tài khoản.'}
      />
      <AuthField control={control} name="password" label="Mật khẩu" icon="lock" password placeholder="Từ 8 ký tự, có chữ và số" autoComplete="new-password" returnKeyType="go" onSubmitEditing={() => submit()} />
      <View className="gap-[4px]">
        <Controller
          control={control}
          name="agree"
          render={({ field, fieldState }) => (
            <>
              <Pressable role="checkbox" aria-checked={field.value} onPress={() => field.onChange(!field.value)} style={{ outlineColor: colors.main }} className="min-h-[24px] flex-row gap-[12px] rounded-[8px]">
                <View className={`mt-[1px] h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[6px] border ${field.value ? 'border-main bg-main' : 'border-steel bg-surface'}`}>
                  {field.value ? <Icon name="check" size={14} strokeWidth={3} color="#FFFFFF" /> : null}
                </View>
                <Txt className="shrink text-[14.5px] leading-[24px]">Đồng ý để Bloomie lưu tên, email và địa chỉ để giao hàng</Txt>
              </Pressable>
              {fieldState.error ? <Txt role="alert" className="text-[14px] leading-[20px] font-medium text-danger">{fieldState.error.message}</Txt> : null}
            </>
          )}
        />
        <Go href="/terms" className="min-h-[24px] justify-center self-start hover:underline"><Txt className="text-[14.5px] leading-[21px] font-semibold text-main-ink">Cửa hàng dùng dữ liệu thế nào</Txt></Go>
      </View>
      <AuthActions
        link={{ label: 'Đã có tài khoản', onPress: () => router.replace(hrefOf('/login')) }}
        button={{ label: 'Đăng ký', onPress: () => submit(), busy: formState.isSubmitting }}
      />
      <Below />
    </AuthForm>
  );
}

/** S-30 Quên mật khẩu: email, mã 6 số, mật khẩu mới. */
export function ForgotScreen() {
  useTitle('Quên mật khẩu');
  const router = useRouter();
  const hrefOf = useAuthHref();
  const [sent, setSent] = useState<{ email: string; expiresAt: Date } | null>(null);
  const [code, setCode] = useState('');
  const [failure, setFailure] = useState('');
  const { control, handleSubmit, formState } = useForm({ resolver: zodResolver(emailSchema), defaultValues: { email: '' } });
  const submit = handleSubmit(async ({ email }) => {
    setFailure('');
    try {
      setSent({ email, ...(await customerService.requestCode(email)) });
    } catch (e) {
      setFailure(whyNot(e));
    }
  });
  if (sent && code) return <NewPasswordForm email={sent.email} code={code} onExpired={() => setCode('')} />;
  if (sent) {
    return (
      <CodeForm
        title="Nhập mã xác nhận"
        sent={sent}
        onBack={() => setSent(null)}
        onResend={async () => setSent({ ...sent, ...(await customerService.requestCode(sent.email)) })}
        onCheck={async (value) => {
          const result = await customerService.checkCode(sent.email, value);
          if (result.ok) setCode(value);
          return result;
        }}
      />
    );
  }
  return (
    <AuthForm title="Quên mật khẩu" subtitle="Bloomie gửi mã 6 số qua email.">
      {failure ? <ErrorLine>{failure}</ErrorLine> : null}
      <AuthField control={control} name="email" label="Email" icon="mail" placeholder="ten@gmail.com" autoComplete="email" inputMode="email" returnKeyType="send" onSubmitEditing={() => submit()} />
      <AuthActions
        link={{ label: 'Quay lại', onPress: () => router.replace(hrefOf('/login')) }}
        button={{ label: 'Gửi mã', onPress: () => submit(), busy: formState.isSubmitting }}
      />
      <Below register />
    </AuthForm>
  );
}

function NewPasswordForm({ email, code, onExpired }: { email: string; code: string; onExpired: () => void }) {
  const router = useRouter();
  const hrefOf = useAuthHref();
  const [failure, setFailure] = useState('');
  const { control, handleSubmit, setFocus, formState } = useForm({ resolver: zodResolver(passwordSchema), defaultValues: { password: '', again: '' } });
  const submit = handleSubmit(async ({ password }) => {
    setFailure('');
    try {
      const result = await customerService.resetPassword(email, code, password);
      if (!result.ok) onExpired();
    } catch (e) {
      setFailure(whyNot(e));
    }
  });
  return (
    <AuthForm title="Đặt mật khẩu mới" subtitle="Từ 8 ký tự, có chữ và số.">
      {failure ? <ErrorLine>{failure}</ErrorLine> : null}
      <AuthField control={control} name="password" label="Mật khẩu mới" icon="lock" password placeholder="Nhập mật khẩu mới" autoComplete="new-password" returnKeyType="next" onSubmitEditing={() => setFocus('again')} />
      <AuthField control={control} name="again" label="Nhập lại mật khẩu" icon="lock" password placeholder="Nhập lại" autoComplete="new-password" returnKeyType="go" onSubmitEditing={() => submit()} />
      <AuthActions
        link={{ label: 'Quay lại đăng nhập', onPress: () => router.replace(hrefOf('/login')) }}
        button={{ label: 'Lưu', onPress: () => submit(), busy: formState.isSubmitting }}
      />
      <Below />
    </AuthForm>
  );
}

type CodeFormProps = {
  title: string;
  sent: { email: string; expiresAt: Date };
  onBack: () => void;
  onResend: () => Promise<void>;
  onCheck: (code: string) => Promise<CodeResult>;
};

function CodeForm({ title, sent, onBack, onResend, onCheck }: CodeFormProps) {
  const now = useNow(true);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const free = canResend(sent.expiresAt, now);
  const wait = sent.expiresAt.getTime() - CODE_MINUTES * 60_000 + RESEND_SECONDS * 1000 - now;

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (e) {
      setError(whyNot(e));
    }
    setBusy(false);
  };
  const confirm = () => {
    if (busy) return;
    if (code.length < 6) return setError('Nhập đủ 6 số.');
    run(async () => {
      const result = await onCheck(code);
      if (!result.ok) setError(result.reason === 'wrong' ? `Mã chưa đúng, còn ${result.left} lần thử.` : 'Mã này hết dùng được. Gửi lại mã mới.');
    });
  };
  const resend = () =>
    run(async () => {
      await onResend();
      setCode('');
    });
  return (
    <AuthForm title={title} subtitle={`Mã gửi tới ${sent.email}.\nDùng trong ${CODE_MINUTES} phút.`}>
      <View className="gap-[8px]">
        <CodeBoxes value={code} error={!!error} onChange={(next) => { setCode(next); setError(null); }} onSubmit={confirm} />
        {error ? <Txt role="alert" className="text-[14.5px] leading-[21px] font-medium text-danger">{error}</Txt> : null}
      </View>
      <AuthActions link={{ label: 'Đổi email', onPress: onBack }} button={{ label: 'Xác nhận', onPress: confirm, busy }} />
      <Below
        resend={
          free ? (
            <Pressable role="button" disabled={busy} onPress={resend} style={{ outlineColor: colors.main }} className="min-h-[24px] justify-center"><Txt className={LINK}>Gửi lại mã</Txt></Pressable>
          ) : (
            <Txt className="text-[14.5px] leading-[21px] text-muted">Gửi lại sau {countdown(wait)}</Txt>
          )
        }
      />
    </AuthForm>
  );
}

/** Sáu ô số. Bên trong là một ô nhập duy nhất nên dán mã hoặc tự điền từ email đều được. */
function CodeBoxes({ value, error, onChange, onSubmit }: { value: string; error: boolean; onChange: (value: string) => void; onSubmit: () => void }) {
  const [focus, setFocus] = useState(true);
  return (
    <View className="flex-row gap-[8px] md:gap-[12px]">
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const here = focus && i === Math.min(value.length, 5);
        return (
          <View
            key={i}
            aria-hidden
            className={`h-[56px] flex-1 items-center justify-center rounded-[14px] bg-surface ${error ? 'border-danger' : here ? 'border-main' : 'border-field'}`}
            style={{ borderWidth: 1.5, boxShadow: here ? `0 0 0 3px ${error ? colors.danger : colors.main}33` : undefined }}>
            <Txt className="text-[22px] leading-[30px] font-bold">{value[i] ?? ''}</Txt>
          </View>
        );
      })}
      <TextInput
        autoFocus
        aria-label="Mã 6 số"
        aria-invalid={error}
        value={value}
        onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, 6))}
        onSubmitEditing={onSubmit}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        inputMode="numeric"
        autoComplete="one-time-code"
        caretHidden
        style={{ position: 'absolute', inset: 0, opacity: 0, fontFamily: fonts.regular, fontSize: 16 }}
      />
    </View>
  );
}
