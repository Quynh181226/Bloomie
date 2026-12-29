import { useState } from 'react';
import { View } from 'react-native';

import { SelectField } from '@/components/ui/choices';
import { ErrorLine } from '@/components/ui/error-line';
import { InputField, MoneyField } from '@/components/ui/input-field';
import { Page, Panel } from '@/components/ui/page';
import { RaisedButton } from '@/components/ui/raised-button';
import { SwitchRow } from '@/components/ui/switch-row';
import { useSession } from '@/features/auth/session';
import { Fact, SideBySide } from '@/features/purchasing/parts';
import { formatDateTyping, parseDate } from '@/features/settings/rules';
import { SLOTS } from '@/features/shop/booking';
import type { Rules } from '@/features/shop/shelf';
import { useRun } from '@/lib/use-run';

import { Ask, Hint, LookBadge, Text, Waiting, WebsiteTabs } from './parts';
import { type Saved, useRead } from './provider';
import { isBoss, isClosed, showDay, when } from './rules';
import { webAdmin } from './service';
import type { WebSettings as Settings } from './types';

const REPLY = [4, 12, 24, 48, 72].map((n) => ({ value: String(n), label: `${n} giờ` }));
const HOURS = ['08:00', ...SLOTS].map((value) => ({ value, label: value }));

/** W-36 · Phí giao, cách trả tiền, hạn trả lời khách, tạm đóng website (FR-WEB-15). */
export function WebSettings() {
  const { user } = useSession();
  const { data, loading, error, saved } = useRead('settings');
  const tabs = <WebsiteTabs active="settings" />;
  if (!isBoss(user?.roles ?? [])) return <Waiting title="Website" tabs={tabs} missing="Chủ hoặc Quản lý mới xem cài đặt website." />;
  if (!data) return <Waiting title="Website" tabs={tabs} loading={loading} error={error} />;
  return <SettingsForm settings={data} canEdit={!!user?.roles.includes('owner')} saved={saved} />;
}

type Draft = Omit<Rules, 'capitalFee' | 'otherFee' | 'freeFrom' | 'reopenAt'> & Record<'capitalFee' | 'otherFee' | 'freeFrom', number | null>;

function SettingsForm({ settings: { rules, refundDays, exchangeDays }, canEdit, saved }: { settings: Settings; canEdit: boolean; saved: Saved }) {
  const { busy, failure, run } = useRun();
  const [draft, setDraft] = useState<Draft>(rules);
  const [closing, setClosing] = useState(false);
  const [tried, setTried] = useState(false);
  const [now] = useState(() => new Date());
  const closed = isClosed(rules.reopenAt, now);
  const set = (next: Partial<Draft>) => setDraft({ ...draft, ...next });
  const { capitalFee, otherFee, freeFrom } = draft;
  const noPay = !draft.cod && !draft.transfer;

  function save() {
    setTried(true);
    if (capitalFee === null || otherFee === null || freeFrom === null || noPay) return;
    void run(async () => {
      await webAdmin.saveSettings({ ...draft, capitalFee, otherFee, freeFrom, reopenAt: closed ? rules.reopenAt : null });
      await saved('Đã lưu cài đặt website');
    }, () => setTried(false));
  }
  const reopen = () =>
    void run(async () => {
      await webAdmin.saveSettings({ ...rules, reopenAt: null });
      await saved('Website đã mở lại');
    }, () => {});
  const fee = (label: string, key: 'capitalFee' | 'otherFee' | 'freeFrom') => (
    <View style={{ flexGrow: 1, flexBasis: 180 }}>
      <MoneyField label={label} readOnly={!canEdit} value={draft[key]} onChange={(value) => set({ [key]: value })} error={tried && draft[key] === null ? 'Nhập số tiền, ghi 0 nếu miễn phí' : undefined} />
    </View>
  );
  const yesNo = (on: boolean) => (on ? 'Có' : 'Không');

  return (
    <Page title="Website" actions={canEdit ? <RaisedButton label="Lưu cài đặt" height={53} paddingX={20} busy={busy} onPress={save} /> : null}>
      {(inner) => (
        <>
          <WebsiteTabs active="settings" />
          {failure ? <ErrorLine>{failure}</ErrorLine> : null}
          {canEdit ? null : <Hint>Chỉ Chủ sửa được cài đặt website.</Hint>}
          <SideBySide
            inner={inner}
            main={
              <>
                <Panel title="Giao hàng">
                  <View className="flex-row flex-wrap gap-[12px]">
                    {fee('Phí giao Hà Nội', 'capitalFee')}
                    {fee('Phí giao tỉnh khác', 'otherFee')}
                    {fee('Miễn phí cho đơn từ', 'freeFrom')}
                  </View>
                  {canEdit ? (
                    <SwitchRow label="Giao toàn quốc" hint="Hà Nội 1 – 2 ngày, tỉnh khác 3 – 5 ngày. Tắt thì chỉ giao Hà Nội" value={draft.nationwide} onChange={(nationwide) => set({ nationwide })} />
                  ) : (
                    <Fact label="Giao toàn quốc">{yesNo(draft.nationwide)}</Fact>
                  )}
                </Panel>
                <Panel title="Thanh toán">
                  {canEdit ? (
                    <>
                      <SwitchRow label="Trả khi nhận hàng (COD)" value={draft.cod} onChange={(cod) => set({ cod })} />
                      <SwitchRow label="Chuyển khoản trước" value={draft.transfer} onChange={(transfer) => set({ transfer })} />
                      {noPay ? <ErrorLine>Cần bật ít nhất một cách trả tiền.</ErrorLine> : null}
                    </>
                  ) : (
                    <>
                      <Fact label="Trả khi nhận hàng (COD)">{yesNo(draft.cod)}</Fact>
                      <Fact label="Chuyển khoản trước">{yesNo(draft.transfer)}</Fact>
                    </>
                  )}
                </Panel>
              </>
            }
            side={
              <>
                <Panel title="Tình trạng website">
                  <LookBadge look={closed ? { label: 'Đang tạm đóng', kind: 'wait' } : { label: 'Đang mở', kind: 'done' }} />
                  <Text>{closed ? `Tự mở lại lúc ${when(rules.reopenAt!)}.` : 'Khách xem và đặt được hàng.'}</Text>
                  {canEdit ? (
                    closed ? <RaisedButton label="Mở lại ngay" height={53} busy={busy} onPress={reopen} /> : <RaisedButton label="Tạm đóng" kind="danger" height={53} onPress={() => setClosing(true)} />
                  ) : null}
                </Panel>
                <Panel title="Đổi trả">
                  <Fact label="Trả hàng">{`${refundDays} ngày`}</Fact>
                  <Fact label="Đổi hàng">{`${exchangeDays} ngày`}</Fact>
                  <SelectField label="Trả lời khách trong" options={REPLY} value={String(draft.replyHours)} onChange={(hours) => set({ replyHours: Number(hours) })} disabled={!canEdit} />
                  <Hint>Số ngày đổi trả sửa ở Cài đặt, tab Đổi trả.</Hint>
                </Panel>
              </>
            }
          />
          {closing ? <CloseDialog rules={rules} saved={saved} onClose={() => setClosing(false)} /> : null}
        </>
      )}
    </Page>
  );
}

function CloseDialog({ rules, saved, onClose }: { rules: Rules; saved: Saved; onClose: () => void }) {
  const { busy, failure, run } = useRun();
  const [now] = useState(() => new Date());
  const [day, setDay] = useState(() => showDay(new Date(now.getTime() + 86_400_000).toISOString()));
  const [hour, setHour] = useState('08:00');
  const [tried, setTried] = useState(false);
  const { data } = useRead('orders');
  const open = data?.orders.filter((o) => ['NEW', 'PACKING', 'SHIPPING'].includes(o.status)).length;
  const iso = parseDate(day);
  const at = iso ? new Date(`${iso}T${hour}:00+07:00`) : null;
  const wrong = !at || at <= now;
  function submit() {
    setTried(true);
    if (wrong) return;
    void run(async () => {
      await webAdmin.saveSettings({ ...rules, reopenAt: at.toISOString() });
      await saved('Website đã tạm đóng');
    }, onClose);
  }
  return (
    <Ask title="Tạm đóng website?" yes="Tạm đóng" danger busy={busy} failure={failure} onYes={submit} onClose={onClose}>
      <Text>{`Khách chỉ thấy trang báo tạm nghỉ kèm số điện thoại.${open ? ` ${open} đơn đang xử lý vẫn giao.` : ''}`}</Text>
      <View className="flex-row flex-wrap gap-[12px]">
        <View style={{ flexGrow: 1, flexBasis: 180 }}>
          <InputField label="Mở lại ngày" placeholder="dd/mm/yyyy" inputMode="numeric" value={day} onChangeText={(text) => setDay(formatDateTyping(text))} error={tried && wrong ? 'Chọn ngày giờ ở phía trước' : undefined} />
        </View>
        <View style={{ width: 140 }}>
          <SelectField label="Lúc" options={HOURS} value={hour} onChange={setHour} />
        </View>
      </View>
    </Ask>
  );
}
