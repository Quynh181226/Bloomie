import { type ReactNode, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { Chips, SelectField } from '@/components/ui/choices';
import { FlatButton } from '@/components/ui/flat-button';
import { InputField } from '@/components/ui/input-field';
import { Popup } from '@/components/ui/popup';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';
import { ROLE_NAMES } from '@/features/auth/types';
import { isoDate, showDate } from '@/features/products/rules';
import { formatDateTyping, parseDate } from '@/features/settings/rules';

import { checkStaff, type Refusal, refusalOf, toNewEmployee } from './rules';
import { staffService } from './service';
import { type Added, type Employee, type Employment, EMPLOYMENT_NAMES, type StaffDraft } from './types';

const EMPLOYMENTS = Object.entries(EMPLOYMENT_NAMES).map(([value, label]) => ({ value: value as Employment, label }));
const firstName = (name: string) => name.trim().split(/\s+/).at(-1)!;

/** Gửi lên server, giữ hộp mở khi bị từ chối. */
function useSend() {
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  async function send<T>(work: Promise<T>, done: (result: T) => void) {
    setBusy(true);
    setRefusal(null);
    try {
      done(await work);
    } catch (e) {
      setRefusal(refusalOf(e));
      setBusy(false);
    }
  }
  return { busy, refusal, send };
}

const Line = ({ children, muted }: { children: ReactNode; muted?: boolean }) => (
  <Txt className={`text-[16px] leading-[22px] ${muted ? 'text-muted' : ''}`}>{children}</Txt>
);

function Fields({ children }: { children: ReactNode[] }) {
  const narrow = useWindowDimensions().width < 600;
  const pairs = Array.from({ length: Math.ceil(children.length / 2) }, (_, i) => children.slice(i * 2, i * 2 + 2));
  return pairs.map((pair, i) => (
    <View key={i} className={narrow ? 'gap-[16px]' : 'flex-row gap-[12px]'}>
      {pair.map((field, k) => (
        <View key={k} className={narrow ? '' : 'min-w-0 flex-1'}>
          {field}
        </View>
      ))}
    </View>
  ));
}

type FormProps = {
  people: Employee[];
  /** Không có là thêm người mới. */
  person?: Employee;
  onClose: () => void;
  onAdded?: (added: Added) => void;
  onSaved?: (name: string) => void;
  onOpen?: (kind: 'leave' | 'pin' | 'password') => void;
};

/** W-70 · Thêm hoặc sửa nhân sự. Quản lý chỉ thêm, sửa Nhân viên ở nơi mình (D-080). */
export function StaffDialog({ people, person, onClose, onAdded, onSaved, onOpen }: FormProps) {
  const { user } = useSession();
  const { busy, refusal, send } = useSend();
  const isOwner = !!user?.roles.includes('owner');
  const places = user?.places ?? [];
  const [draft, setDraft] = useState<StaffDraft>({
    name: person?.name ?? '',
    phone: person?.phone ?? '',
    email: person?.email ?? '',
    placeId: person?.place.id ?? (places.length === 1 ? places[0].id : null),
    employment: person?.employment ?? null,
    startDate: showDate(person?.startDate ?? isoDate(new Date())),
    role: person?.role ?? (isOwner ? null : 'staff'),
  });
  const [tried, setTried] = useState(false);
  /** Nội dung vừa bị server từ chối, sửa lại ô đó thì thôi báo. */
  const [sent, setSent] = useState<StaffDraft | null>(null);

  const problems = checkStaff(draft, people, person?.id);
  const errors = tried ? { ...problems } : {};
  if (refusal?.field && sent?.[refusal.field] === draft[refusal.field]) errors[refusal.field] ??= refusal.message;
  const change = (part: Partial<StaffDraft>) => setDraft({ ...draft, ...part });

  // Vai trò và nơi làm đi cùng nhau: chỉ Chủ đổi được, người có nhiều vai trò thì đổi ở W-99.
  const fixedRole = !!person && (!isOwner || person.severalRoles || person.role === 'owner');

  function submit() {
    setTried(true);
    if (Object.keys(problems).length) return;
    setSent(draft);
    const ready = toNewEmployee(draft);
    if (person) void send(staffService.change(person.id, ready), () => onSaved?.(ready.name));
    else void send(staffService.add(ready), (added) => onAdded?.(added));
  }

  const nameField = (
    <InputField
      key="name"
      label="Họ tên"
      autoCapitalize="words"
      maxLength={120}
      value={draft.name}
      error={errors.name}
      onChangeText={(name) => change({ name })}
    />
  );
  const placeField = (
    <SelectField
      key="place"
      label="Nơi làm"
      options={places.map((p) => ({ value: p.id, label: p.name }))}
      value={draft.placeId}
      disabled={fixedRole}
      error={errors.placeId}
      onChange={(placeId) => change({ placeId })}
    />
  );
  const phoneField = (
    <InputField
      key="phone"
      label="SĐT"
      inputMode="tel"
      maxLength={16}
      value={draft.phone}
      error={errors.phone}
      onChangeText={(phone) => change({ phone })}
    />
  );
  const emailField = (
    <InputField
      key="email"
      label="Email"
      inputMode="email"
      autoCapitalize="none"
      maxLength={120}
      value={draft.email}
      error={errors.email}
      onChangeText={(email) => change({ email })}
    />
  );
  const employmentField = (
    <SelectField
      key="employment"
      label="Loại hình"
      options={EMPLOYMENTS}
      value={draft.employment}
      error={errors.employment}
      onChange={(employment) => change({ employment })}
    />
  );

  return (
    <Popup
      visible
      width={640}
      title={person ? `${person.name} · ${person.code}` : 'Thêm nhân sự'}
      onClose={onClose}
      actions={
        <>
          <FlatButton label="Hủy" onPress={onClose} />
          <FlatButton kind="primary" label="Lưu" disabled={busy} onPress={submit} />
        </>
      }>
      <View className="gap-[16px] p-[3px]">
        {refusal && !refusal.field ? <Banner error>{refusal.message}</Banner> : null}
        {person ? (
          <>
            {nameField}
            <Fields>{[placeField, emailField, phoneField, employmentField]}</Fields>
          </>
        ) : (
          <Fields>
            {[
              nameField,
              phoneField,
              emailField,
              placeField,
              employmentField,
              <InputField
                key="start"
                label="Ngày vào làm"
                placeholder="Ngày/tháng/năm"
                inputMode="numeric"
                value={draft.startDate}
                error={errors.startDate}
                onChangeText={(text) => change({ startDate: formatDateTyping(text) })}
              />,
            ]}
          </Fields>
        )}
        {fixedRole ? (
          <View className="gap-[4px]">
            <Line>Chức vụ: {ROLE_NAMES[person.role]}</Line>
            {isOwner ? <Line muted>Đổi nơi làm và chức vụ của người này ở Cài đặt, mục Vai trò.</Line> : null}
          </View>
        ) : (
          <Chips
            label="Chức vụ"
            options={[
              ...(isOwner ? [{ value: 'manager' as const, label: ROLE_NAMES.manager }] : []),
              { value: 'staff' as const, label: ROLE_NAMES.staff },
            ]}
            value={draft.role === 'owner' ? null : draft.role}
            error={errors.role}
            onChange={(role) => change({ role })}
          />
        )}
        {person ? (
          <View className="flex-row flex-wrap gap-[12px]">
            <FlatButton label="Cấp mã PIN mới" onPress={() => onOpen?.('pin')} />
            {/* DOC-16 dòng 1: chỉ Chủ sửa tài khoản. Tài khoản của chính mình thì đổi ở chỗ khác. */}
            {isOwner && person.userId !== user?.id ? (
              <FlatButton label="Đặt lại mật khẩu" onPress={() => onOpen?.('password')} />
            ) : null}
            {person.userId !== user?.id ? (
              <FlatButton kind="danger" label="Cho nghỉ việc" onPress={() => onOpen?.('leave')} />
            ) : null}
          </View>
        ) : (
          <Banner>Máy tự cấp mã nhân viên, mã PIN và mật khẩu tạm. Người mới tự đặt mật khẩu ở lần đăng nhập đầu.</Banner>
        )}
      </View>
    </Popup>
  );
}

type AskProps = { person: Employee; onBack: () => void };

export function LeaveDialog({ person, onBack, onDone }: AskProps & { onDone: () => void }) {
  const { busy, refusal, send } = useSend();
  const today = isoDate(new Date());
  const [text, setText] = useState(showDate(today > person.startDate ? today : person.startDate));
  const [tried, setTried] = useState(false);
  const lastDay = parseDate(text);
  const problem = !lastDay
    ? 'Nhập ngày có thật, ví dụ 31/12/2026'
    : lastDay < person.startDate
      ? `Phải từ ngày vào làm ${showDate(person.startDate)} trở đi`
      : undefined;

  function submit() {
    setTried(true);
    if (lastDay && !problem) void send(staffService.leave(person.id, lastDay), onDone);
  }

  return (
    <Popup
      visible
      width={520}
      title={`Cho ${person.name} nghỉ việc?`}
      onClose={onBack}
      actions={
        <>
          <FlatButton label="Quay lại" onPress={onBack} />
          <FlatButton kind="danger" label="Cho nghỉ việc" disabled={busy} onPress={submit} />
        </>
      }>
      <View className="gap-[16px] p-[3px]">
        {refusal ? <Banner error>{refusal.message}</Banner> : null}
        {/* Figma có thêm "ca sắp tới bị gỡ". Chưa có lịch ca (T061) nên chưa hứa. */}
        <Line muted>Tài khoản và mã PIN bị khóa ngay. Lịch sử công, hóa đơn và lương vẫn được giữ.</Line>
        <InputField
          label="Ngày nghỉ"
          placeholder="Ngày/tháng/năm"
          inputMode="numeric"
          value={text}
          error={tried ? problem : undefined}
          onChangeText={(next) => setText(formatDateTyping(next))}
        />
      </View>
    </Popup>
  );
}

/** Hỏi trước khi cấp mã PIN mới hoặc đặt lại mật khẩu. */
export function RenewDialog({
  kind,
  person,
  onBack,
  onDone,
}: AskProps & { kind: 'pin' | 'password'; onDone: (secret: string) => void }) {
  const { busy, refusal, send } = useSend();
  const who = firstName(person.name);
  const words =
    kind === 'pin'
      ? {
          title: `Cấp mã PIN mới cho ${person.name}?`,
          text: `Mã cũ hết dùng ngay. Mã mới chỉ hiện một lần để bạn đưa cho ${who}.`,
          note: 'Mật khẩu đăng nhập không đổi.',
          button: 'Cấp mã mới',
        }
      : {
          title: `Đặt lại mật khẩu cho ${person.name}?`,
          text: `Mật khẩu cũ hết hiệu lực. ${who} nhận mật khẩu tạm và phải đổi ngay ở lần đăng nhập đầu.`,
          note: 'Mã PIN ở máy quầy không đổi.',
          button: 'Đặt lại mật khẩu',
        };

  return (
    <Popup
      visible
      title={words.title}
      onClose={onBack}
      actions={
        <>
          <FlatButton label="Quay lại" onPress={onBack} />
          <FlatButton
            kind="primary"
            label={words.button}
            disabled={busy}
            onPress={() =>
              void send(kind === 'pin' ? staffService.newPin(person.id) : staffService.resetPassword(person.id), onDone)
            }
          />
        </>
      }>
      <View className="gap-[16px] p-[3px]">
        {refusal ? <Banner error>{refusal.message}</Banner> : null}
        <Line>{words.text}</Line>
        <Line muted>{words.note}</Line>
      </View>
    </Popup>
  );
}

export type Secret = { title: string; name: string; pin?: string; password?: string };

/** Mã PIN và mật khẩu tạm, chỉ hiện một lần. Chưa có khung Figma. Phải bấm nút mới đóng, để không lỡ tay mất mã. */
export function SecretDialog({ secret, onClose }: { secret: Secret; onClose: () => void }) {
  const rows = [
    ['Mã PIN ở máy quầy', secret.pin],
    ['Mật khẩu tạm', secret.password],
  ].filter(([, value]) => value);
  return (
    <Popup
      visible
      title={secret.title}
      onClose={() => {}}
      actions={<FlatButton kind="primary" label="Đã ghi lại" onPress={onClose} />}>
      <View className="gap-[16px] p-[3px]">
        {rows.map(([label, value]) => (
          <View key={label} className="gap-[4px] rounded-[12px] border border-steel px-[16px] py-[12px]">
            <Txt className="text-[14px] leading-[20px] font-semibold">{label}</Txt>
            <Txt selectable className="text-[28px] leading-[38px] font-bold" style={{ letterSpacing: 3 }}>
              {value}
            </Txt>
          </View>
        ))}
        <Line>Ghi lại rồi đưa cho {firstName(secret.name)}. Đóng hộp này thì không xem lại được.</Line>
        {secret.password ? <Line muted>Mật khẩu tạm chỉ dùng để đăng nhập lần đầu, sau đó phải đặt mật khẩu mới.</Line> : null}
      </View>
    </Popup>
  );
}
