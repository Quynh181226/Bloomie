import { useState } from 'react';
import { View } from 'react-native';

import { CheckBox } from '@/components/ui/check-box';
import { Chips } from '@/components/ui/choices';
import { type Column, DataTable } from '@/components/ui/data-table';
import { EditButton } from '@/components/ui/edit-button';
import { InputField, MoneyField } from '@/components/ui/input-field';
import { Page } from '@/components/ui/page';
import { RaisedButton } from '@/components/ui/raised-button';
import { SwitchRow } from '@/components/ui/switch-row';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';
import { TwoLines } from '@/features/purchasing/parts';
import { formatDateTyping, parseDate } from '@/features/settings/rules';
import type { Industry } from '@/features/shop/shelf';
import { money } from '@/lib/format';
import { useRun } from '@/lib/use-run';

import { Ask, Hint, LookBadge, WebsiteTabs } from './parts';
import { type Saved, useRead } from './provider';
import { checkPromo, dayEnd, dayStart, INDUSTRY_LABELS, lastDay, PROMO_LOOK, promoGives, promoState, showDay } from './rules';
import { webAdmin } from './service';
import type { AdminPromo, PromoInput, PromoKind } from './types';

const DATE = 'dd/mm/yyyy';
const appliesTo = ({ kind, industries }: AdminPromo) => (kind === 'FREESHIP' ? 'Phí giao' : industries.length ? industries.map((i) => INDUSTRY_LABELS[i]).join(', ') : 'Tất cả hàng');

/** W-34 · Mã giảm giá và miễn phí giao (FR-WEB-13, BR-37). */
export function PromoList() {
  const { user } = useSession();
  const { data, loading, error, saved } = useRead('promos');
  const [editing, setEditing] = useState<AdminPromo | 'new' | null>(null);
  const [now] = useState(() => new Date());
  const canEdit = !!user?.roles.includes('owner');
  const badge = (p: AdminPromo) => <LookBadge look={PROMO_LOOK[promoState(p, now)]} />;
  const time = (p: AdminPromo) => `${showDay(p.startsAt)} – ${lastDay(p.endsAt)}`;
  const used = (p: AdminPromo) => (p.maxUses ? `${p.used}/${p.maxUses}` : String(p.used));
  const edit: Column<AdminPromo>[] = canEdit ? [{ key: 'edit', title: '', width: 64, align: 'center', render: (p) => <EditButton label={`Sửa mã ${p.code}`} onPress={() => setEditing(p)} /> }] : [];

  const columnsFor = (compact: boolean): Column<AdminPromo>[] =>
    compact
      ? [
          {
            key: 'code', title: 'Mã', width: 200, grow: true,
            render: (p) => (
              <View className="pb-[8px]">
                <TwoLines notes={[`${promoGives(p)}, đơn từ ${money(p.minOrder)}`, time(p), `Đã dùng ${used(p)}`]}>{p.code}</TwoLines>
                {badge(p)}
              </View>
            ),
          },
          ...edit,
        ]
      : [
          { key: 'code', title: 'Mã', width: 110, grow: true, render: (p) => <Txt className="text-[16px] leading-[22px] font-semibold">{p.code}</Txt> },
          { key: 'gives', title: 'Giảm', width: 110, render: promoGives },
          { key: 'min', title: 'Đơn từ', width: 110, align: 'right', render: (p) => money(p.minOrder) },
          { key: 'for', title: 'Áp dụng cho', width: 130, render: appliesTo },
          { key: 'time', title: 'Thời gian', width: 120, render: time },
          { key: 'used', title: 'Đã dùng', width: 84, align: 'right', render: used },
          { key: 'state', title: 'Trạng thái', width: 130, render: badge },
          ...edit,
        ];

  return (
    <Page title="Website" actions={canEdit ? <RaisedButton label="Thêm mã" height={53} paddingX={20} onPress={() => setEditing('new')} /> : null}>
      {(inner) => (
        <>
          <WebsiteTabs active="promos" />
          <DataTable label="Mã giảm giá" columns={columnsFor(inner < 870)} rows={data ?? []} rowKey={(p) => p.id} loading={loading} error={error} empty="Chưa có mã giảm giá nào." />
          <Hint>{canEdit ? 'Mỗi đơn dùng được một mã giảm giá và một mã miễn phí giao.' : 'Chỉ Chủ thêm và sửa mã giảm giá.'}</Hint>
          {editing ? <PromoDialog promo={editing === 'new' ? null : editing} others={(data ?? []).filter((p) => p !== editing)} saved={saved} onClose={() => setEditing(null)} /> : null}
        </>
      )}
    </Page>
  );
}

type By = 'amount' | 'percent';

function PromoDialog({ promo, others, saved, onClose }: { promo: AdminPromo | null; others: AdminPromo[]; saved: Saved; onClose: () => void }) {
  const { busy, failure, run } = useRun();
  const [code, setCode] = useState(promo?.code ?? '');
  const [kind, setKind] = useState<PromoKind>(promo?.kind ?? 'DISCOUNT');
  const [by, setBy] = useState<By>(promo?.percent ? 'percent' : 'amount');
  const [amount, setAmount] = useState(promo?.amount ?? null);
  const [percent, setPercent] = useState(promo?.percent ? String(promo.percent).replace('.', ',') : '');
  const [minOrder, setMin] = useState<number | null>(promo?.minOrder ?? null);
  const [industries, setIndustries] = useState<Industry[]>(promo?.industries ?? []);
  const [from, setFrom] = useState(promo ? showDay(promo.startsAt) : '');
  const [to, setTo] = useState(promo ? lastDay(promo.endsAt) : '');
  const [maxUses, setMaxUses] = useState(promo?.maxUses ? String(promo.maxUses) : '');
  const [active, setActive] = useState(promo?.active ?? true);
  const [tried, setTried] = useState(false);

  const discount = kind === 'DISCOUNT';
  const input = {
    code: code.trim().toUpperCase(), kind, percent: discount && by === 'percent' && percent ? Number(percent.replace(',', '.')) : null, amount: discount && by === 'amount' ? amount : null,
    minOrder: minOrder ?? 0, industries: discount ? industries : [], startsAt: dayStart(parseDate(from)), endsAt: dayEnd(parseDate(to)), maxUses: maxUses ? Number(maxUses) : null,
  };
  const wrong = checkPromo(input, others);
  const errors = tried ? wrong : {};

  function submit() {
    setTried(true);
    if (Object.keys(wrong).length) return;
    void run(async () => {
      await webAdmin.savePromo(input as PromoInput, promo?.id);
      if (promo && active !== promo.active) await webAdmin.setPromoActive(promo.id, active);
      await saved(`Đã lưu mã ${input.code}`);
    }, onClose);
  }

  return (
    <Ask title={promo ? `Sửa mã ${promo.code}` : 'Thêm mã giảm giá'} yes="Lưu" width={560} busy={busy} failure={failure} onYes={submit} onClose={onClose}>
      <InputField label="Mã" placeholder="Ví dụ: TET2027" autoCapitalize="characters" maxLength={20} value={code} onChangeText={(text) => setCode(text.toUpperCase())} error={errors.code} />
      <Chips label="Loại" options={[{ value: 'DISCOUNT', label: 'Giảm tiền hàng' }, { value: 'FREESHIP', label: 'Miễn phí giao' }]} value={kind} onChange={setKind} />
      {discount ? (
        <View className="flex-row flex-wrap items-end gap-[12px]">
          <Chips label="Giảm theo" options={[{ value: 'amount', label: 'Số tiền' }, { value: 'percent', label: 'Phần trăm' }]} value={by} onChange={setBy} />
          <View style={{ flexGrow: 1, flexBasis: 160 }}>
            {by === 'amount' ? (
              <MoneyField label="Giảm bao nhiêu" value={amount} onChange={setAmount} error={errors.value} />
            ) : (
              <InputField label="Giảm mấy %" inputMode="decimal" value={percent} onChangeText={(text) => setPercent(text.replace(/[^\d.,]/g, '').slice(0, 5))} error={errors.value} />
            )}
          </View>
        </View>
      ) : null}
      <MoneyField label="Đơn từ (để trống là mọi đơn)" value={minOrder} onChange={setMin} />
      {discount ? (
        <View role="group" aria-label="Áp dụng cho">
          <Txt className="text-[16px] leading-[22px] font-semibold">Áp dụng cho</Txt>
          <View className="flex-row flex-wrap gap-x-[20px]">
            {(Object.keys(INDUSTRY_LABELS) as Industry[]).map((i) => (
              <CheckBox key={i} label={INDUSTRY_LABELS[i]} value={industries.includes(i)} onChange={(on) => setIndustries(on ? [...industries, i] : industries.filter((one) => one !== i))} />
            ))}
          </View>
          <Hint>Không chọn ngành nào thì áp dụng cho tất cả hàng.</Hint>
        </View>
      ) : null}
      <View className="flex-row flex-wrap gap-[12px]">
        <View style={{ flexGrow: 1, flexBasis: 160 }}>
          <InputField label="Từ ngày" placeholder={DATE} inputMode="numeric" value={from} onChangeText={(text) => setFrom(formatDateTyping(text))} error={errors.startsAt} />
        </View>
        <View style={{ flexGrow: 1, flexBasis: 160 }}>
          <InputField label="Đến hết ngày" placeholder={DATE} inputMode="numeric" value={to} onChangeText={(text) => setTo(formatDateTyping(text))} error={errors.endsAt} />
        </View>
      </View>
      <InputField label="Số lượt dùng (để trống là không giới hạn)" inputMode="numeric" value={maxUses} onChangeText={(text) => setMaxUses(text.replace(/\D/g, '').slice(0, 6))} error={errors.maxUses} />
      {promo ? <SwitchRow label="Cho khách dùng mã này" hint="Tắt là dừng ngay, đơn đã đặt vẫn được giảm" value={active} onChange={setActive} /> : null}
    </Ask>
  );
}
