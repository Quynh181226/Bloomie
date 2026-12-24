import { useRouter } from 'expo-router';
import { type ReactNode, useEffect, useState } from 'react';
import { View } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { type Column, DataTable } from '@/components/ui/data-table';
import { FlatButton } from '@/components/ui/flat-button';
import { InputField, MoneyField } from '@/components/ui/input-field';
import { Page, Panel } from '@/components/ui/page';
import { Popup } from '@/components/ui/popup';
import { RaisedButton } from '@/components/ui/raised-button';
import { SwitchRow } from '@/components/ui/switch-row';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';
import { RegisterDialog } from '@/features/kiosk/register-dialog';
import { useTerminal } from '@/features/kiosk/terminal';
import { showDate } from '@/features/products/rules';

import { changedKeys, checkSettings } from './rules';
import { settingsService } from './service';
import { NotReady, useSave, useSettings, useSettingsPlaces } from './settings';
import { SettingsTabs } from './tabs';
import type { General, NumberKey, RegisteredTerminal, SwitchKey } from './types';

const SAVE_FIRST = 'Có ô chưa đúng. Sửa ô báo đỏ rồi lưu lại.';

/** W-98 · Cửa hàng và máy quầy. */
export function GeneralSettings() {
  const router = useRouter();
  const { user } = useSession();
  const { data, drafts, setDrafts } = useSettings();
  const { busy, failure, save } = useSave();
  const terminal = useTerminal();
  const [registering, setRegistering] = useState(false);
  const [tried, setTried] = useState(false);

  // Đăng ký xong thì máy này thành máy quầy, chuyển về màn chờ.
  useEffect(() => {
    if (registering && terminal) router.replace('/pos');
  }, [registering, terminal, router]);

  const saved = data?.general;
  const draft = drafts.general ?? saved;
  const changed = saved && draft ? changedKeys(saved, draft) : [];
  const errors = draft ? checkSettings(draft) : {};
  const wrong = Object.keys(errors).length > 0;

  function submit() {
    setTried(true);
    if (!draft || wrong) return;
    const change = Object.fromEntries(changed.map((key) => [key, draft[key]]));
    void save(settingsService.saveGeneral(change), 'Đã lưu. Áp dụng cho giao dịch mới', () => {
      setDrafts({ general: undefined });
      setTried(false);
    });
  }

  return (
    <Page
      title="Cửa hàng và máy quầy"
      actions={
        <>
          {terminal ? null : (
            <RaisedButton
              label="Đăng ký máy này"
              kind="secondary"
              height={53}
              paddingX={20}
              onPress={() => setRegistering(true)}
            />
          )}
          <RaisedButton
            label="Lưu thay đổi"
            height={53}
            paddingX={20}
            disabled={!changed.length}
            busy={busy}
            onPress={submit}
          />
        </>
      }>
      {(inner) => (
        <>
          <SettingsTabs active="/admin/settings" />
          {failure || (tried && wrong) ? <Banner error>{failure || SAVE_FIRST}</Banner> : null}
          {data && draft ? (
            <Form
              inner={inner}
              draft={draft}
              errors={tried ? errors : {}}
              terminals={data.terminals}
              onChange={(change) => setDrafts({ general: { ...draft, ...change } })}
            />
          ) : (
            <NotReady />
          )}
          {user ? (
            <RegisterDialog visible={registering} places={user.places} onClose={() => setRegistering(false)} />
          ) : null}
        </>
      )}
    </Page>
  );
}

type FormProps = {
  inner: number;
  draft: General;
  errors: Partial<Record<keyof General, string>>;
  terminals: RegisteredTerminal[];
  onChange: (change: Partial<General>) => void;
};

function Form({ inner, draft, errors, terminals, onChange }: FormProps) {
  const { shown } = useSettingsPlaces();
  const wide = inner >= 900;
  const row = wide ? ({ flexDirection: 'row', alignItems: 'flex-start' } as const) : undefined;
  const third = wide ? { flex: 1, minWidth: 0 } : undefined;

  const amount = (key: NumberKey, label: string, unit: string, hint?: string) => (
    <UnitField
      label={label}
      unit={unit}
      hint={hint}
      value={draft[key]}
      error={errors[key]}
      onChange={(value) => onChange({ [key]: value })}
    />
  );
  const money = (key: NumberKey, label: string, hint?: string) => (
    <MoneyField
      label={label}
      hint={hint}
      value={draft[key]}
      error={errors[key]}
      onChange={(value) => onChange({ [key]: value })}
    />
  );
  const toggle = (key: SwitchKey, label: string, hint: string) => (
    <SwitchRow label={label} hint={hint} value={draft[key]} onChange={(value) => onChange({ [key]: value })} />
  );

  return (
    <>
      <View className="gap-[16px]" style={row}>
        <View style={wide ? { width: inner >= 1100 ? 400 : 320 } : undefined}>
          <Panel title="Ngưỡng nghiệp vụ">
            {amount('discountPct', 'Giảm giá cần Quản lý duyệt', '%')}
            {amount('nearExpiryDays', 'Báo hàng cận hạn trước', ' ngày')}
            {amount('receivingMinDays', 'Hạn dùng tối thiểu khi nhận hàng', ' ngày')}
            {amount('lateGraceMin', 'Ân hạn đi muộn', ' phút')}
            {money('cashGap', 'Báo gấp khi lệch két trên')}
            <Txt className="text-[14px] leading-[20px] text-main">Mọi thay đổi được ghi nhật ký.</Txt>
          </Panel>
        </View>
        <View style={wide ? { flex: 1, minWidth: 0 } : undefined}>
          <Panel title="Máy quầy đã đăng ký">
            <Terminals terminals={terminals} compact={inner < 700} />
            <Txt className="text-[14px] leading-[20px] text-main">
              Chỉ máy đã đăng ký mới bán hàng và chấm công được.
            </Txt>
            <Heading>Thông tin cửa hàng</Heading>
            <InputField
              label="Tên cửa hàng"
              maxLength={120}
              value={draft.shopName}
              error={errors.shopName}
              onChangeText={(shopName) => onChange({ shopName })}
            />
            {shown.map((place) => (
              <InputField
                key={place.id}
                label={`Địa chỉ ${place.name}`}
                maxLength={200}
                value={draft.addresses[place.id] ?? ''}
                onChangeText={(text) => onChange({ addresses: { ...draft.addresses, [place.id]: text } })}
              />
            ))}
            <Heading>Chấm công và cảnh báo</Heading>
            <View className="gap-[12px]" style={row}>
              <View style={third}>{amount('earlyMin', 'Vào ca sớm tối đa', ' phút')}</View>
              <View style={third}>{amount('lateCount', 'Báo khi đi muộn', ' lần một tháng')}</View>
              <View style={third}>{amount('gapCount', 'Báo Chủ khi lệch két', ' lần một tháng')}</View>
            </View>
          </Panel>
        </View>
      </View>
      <Panel title="Cài đặt máy quầy">
        <View className="gap-x-[32px] gap-y-[24px]" style={row}>
          <Group title="Khóa và chấm công" style={third}>
            {amount('autoLockMin', 'Tự khóa khi không ai bấm', ' phút')}
            {amount('photoDays', 'Giữ ảnh chấm công', ' ngày')}
            {toggle('takePhoto', 'Chụp ảnh khi chấm công', 'Webcam lỗi vẫn chấm được')}
          </Group>
          <Group title="Tiền trong két" style={third}>
            {money('floatKeep', 'Mức để lại két cuối ca')}
            {money('floatGap', 'Được lệch tối đa')}
            <Txt className="text-[14px] leading-[20px] text-muted">Lệch quá thì phải có Quản lý duyệt.</Txt>
          </Group>
          <Group title="Cách trả tiền ở quầy" style={third}>
            {toggle('payTransfer', 'Chuyển khoản', 'Ngân hàng mẫu •••• 2718')}
            {toggle('payCard', 'Thẻ', 'Máy quẹt thẻ, đang giả lập')}
            {toggle('payWallet', 'Ví điện tử', 'MoMo, ZaloPay, VNPAY-QR')}
            <Txt className="text-[14px] leading-[20px] text-muted">Tiền mặt luôn bật.</Txt>
          </Group>
        </View>
      </Panel>
    </>
  );
}

const Heading = ({ children }: { children: string }) => (
  <Txt role="heading" aria-level={2} className="text-[18px] leading-[25px] font-semibold">
    {children}
  </Txt>
);

function Group({ title, style, children }: { title: string; style?: object; children: ReactNode }) {
  return (
    <View className="gap-[14px]" style={style}>
      <Txt role="heading" aria-level={3} className="text-[16px] leading-[22px] font-bold">
        {title}
      </Txt>
      {children}
    </View>
  );
}

type UnitProps = {
  label: string;
  /** Chữ đi sau số, ví dụ " ngày". */
  unit: string;
  value: number | null;
  error?: string;
  hint?: string;
  onChange: (value: number | null) => void;
};

/** Ô số có đơn vị. Đang gõ thì chỉ hiện số. */
function UnitField({ unit, value, onChange, ...props }: UnitProps) {
  const [typing, setTyping] = useState(false);
  return (
    <InputField
      {...props}
      inputMode="numeric"
      value={value === null ? '' : typing ? String(value) : `${value}${unit}`}
      onFocus={() => setTyping(true)}
      onBlur={() => setTyping(false)}
      onChangeText={(text) => {
        const digits = text.replace(/\D/g, '').slice(0, 4);
        onChange(digits ? Number(digits) : null);
      }}
    />
  );
}

/** Máy ở nơi đang chọn xem. Thu hồi có hiệu lực ngay, không chờ nút Lưu thay đổi. */
function Terminals({ terminals, compact }: { terminals: RegisteredTerminal[]; compact: boolean }) {
  const { shown } = useSettingsPlaces();
  const { busy, failure, save } = useSave();
  const [revoking, setRevoking] = useState<RegisteredTerminal | null>(null);
  const placeName = (t: RegisteredTerminal) => shown.find((p) => p.id === t.placeId)?.name ?? '';
  const close = () => setRevoking(null);

  const name = (t: RegisteredTerminal) => (
    <View className="py-[6px]">
      <Txt className="text-[16px] leading-[22px] font-semibold">{t.name}</Txt>
      {compact ? <Txt className="text-[14px] leading-[20px] text-muted">{placeName(t)}</Txt> : null}
    </View>
  );
  const columns: Column<RegisteredTerminal>[] = [
    { key: 'name', title: 'Tên máy', width: 130, grow: true, render: name },
    ...(compact
      ? []
      : ([
          { key: 'place', title: 'Nơi đặt', width: 120, render: placeName },
          { key: 'date', title: 'Ngày đăng ký', width: 130, render: (t) => showDate(t.registeredOn) },
        ] satisfies Column<RegisteredTerminal>[])),
    {
      key: 'revoke',
      title: '',
      width: 110,
      align: 'center',
      render: (t) => (
        <RaisedButton
          label="Thu hồi"
          accessibleLabel={`Thu hồi ${t.name}, ${placeName(t)}`}
          kind="danger"
          height={37}
          edge={3}
          radius={11}
          paddingX={14}
          onPress={() => setRevoking(t)}
        />
      ),
    },
  ];

  return (
    <>
      <DataTable
        label="Máy quầy đã đăng ký"
        columns={columns}
        rows={terminals.filter((t) => shown.some((p) => p.id === t.placeId))}
        rowKey={(t) => t.id}
        empty="Chưa có máy nào ở nơi này."
      />
      {revoking ? (
        <Popup
          visible
          width={520}
          title={`Thu hồi ${revoking.name}?`}
          onClose={close}
          actions={
            <>
              <FlatButton label="Quay lại" onPress={close} />
              <FlatButton
                kind="danger"
                label="Thu hồi máy"
                disabled={busy}
                onPress={() =>
                  save(settingsService.revokeTerminal(revoking.id), `Đã thu hồi ${revoking.name}`, close)
                }
              />
            </>
          }>
          <View className="gap-[12px]">
            <Txt className="text-[16px] leading-[22px] text-muted">
              Máy này không bán hàng và không chấm công được nữa cho tới khi đăng ký lại. Dữ liệu cũ vẫn giữ.
            </Txt>
            <Txt className="text-[16px] leading-[22px]">Nơi đặt: {placeName(revoking)}</Txt>
            {failure ? <Banner error>{failure}</Banner> : null}
          </View>
        </Popup>
      ) : null}
    </>
  );
}
