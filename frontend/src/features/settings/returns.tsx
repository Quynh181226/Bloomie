import { useState } from 'react';
import { View } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { SelectField } from '@/components/ui/choices';
import { type Column, DataTable } from '@/components/ui/data-table';
import { Icon } from '@/components/ui/icon';
import { Page, Panel } from '@/components/ui/page';
import { Popup } from '@/components/ui/popup';
import { RaisedButton } from '@/components/ui/raised-button';
import { SwitchRow } from '@/components/ui/switch-row';
import { Txt } from '@/components/ui/txt';

import { changedKeys, checkReturns } from './rules';
import { settingsService } from './service';
import { NotReady, useSave, useSettings } from './settings';
import { SettingsTabs } from './tabs';
import type { ReturnPolicy } from './types';

/** Các mức chọn được là giả định, PO mới chốt mức đang dùng (BR-05). */
const DAYS = ['3', '7', '14', '30'];
const AT_STORE = [
  { value: '0', label: 'Trong ngày mua' },
  ...DAYS.map((value) => ({ value, label: `${value} ngày` })),
];
const ON_WEB = DAYS.map((value) => ({ value, label: `${value} ngày từ khi nhận` }));

/** Theo BR-05, chỉ để xem. */
type Group = { name: string; accepts: boolean; must: string };
const GROUPS: Group[] = [
  { name: 'Thời trang', accepts: true, must: 'Còn tem mác' },
  { name: 'Phụ kiện', accepts: true, must: 'Chưa dùng' },
  { name: 'Mỹ phẩm', accepts: true, must: 'Còn niêm phong' },
  { name: 'Đồ mặc sát người', accepts: false, must: 'Chỉ khi lỗi' },
  { name: 'Hàng xả kho', accepts: false, must: 'Chỉ khi lỗi' },
];

/** W-98 · Quy định đổi trả. */
export function Returns() {
  const { data, drafts, setDrafts } = useSettings();
  const { busy, failure, save } = useSave();
  const [notice, setNotice] = useState(false);
  const saved = data?.returns;
  const draft = drafts.returns ?? saved;
  const changed = saved && draft ? changedKeys(saved, draft) : [];
  const errors = draft ? checkReturns(draft) : {};
  const wrong = Object.keys(errors).length > 0;

  function submit() {
    if (!draft || wrong) return;
    const change = Object.fromEntries(changed.map((key) => [key, draft[key]]));
    void save(settingsService.saveReturns(change), 'Đã lưu. Tính cho hóa đơn bán từ bây giờ', () =>
      setDrafts({ returns: undefined }),
    );
  }

  return (
    <Page
      title="Quy định đổi trả"
      actions={
        <>
          <RaisedButton
            label="Xem trên website"
            kind="secondary"
            height={53}
            paddingX={16}
            onPress={() => setNotice(true)}
          />
          <RaisedButton
            label="Lưu thay đổi"
            height={53}
            paddingX={16}
            disabled={!changed.length || wrong}
            busy={busy}
            onPress={submit}
          />
        </>
      }>
      {(inner) => {
        const wide = inner >= 860;
        const row = wide ? ({ flexDirection: 'row', alignItems: 'flex-start' } as const) : undefined;
        const half = wide ? { flex: 1, minWidth: 0 } : undefined;
        return (
          <>
            <SettingsTabs active="/admin/settings/returns" />
            {failure ? <Banner error>{failure}</Banner> : null}
            {draft ? (
              <View className="gap-[16px]" style={row}>
                <View className="gap-[14px]" style={half}>
                  <Policy
                    draft={draft}
                    errors={errors}
                    stacked={inner < 600}
                    onChange={(change) => setDrafts({ returns: { ...draft, ...change } })}
                  />
                </View>
                <View className="gap-[14px]" style={half}>
                  <Panel title="Nhóm hàng">
                    <DataTable
                      label="Nhóm hàng nhận đổi trả"
                      columns={groupColumns(inner < 600)}
                      rows={GROUPS}
                      rowKey={(g) => g.name}
                      empty=""
                    />
                  </Panel>
                  <Panel title="Khách thấy ở đâu">
                    <Txt className="text-[15px] leading-[21px] text-muted">
                      Hạn đổi trả in sẵn ngày trên hóa đơn, có ở trang Quy định đổi trả và ở trang sản phẩm. Nhóm không
                      nhận khi đổi ý phải ghi rõ trước lúc khách trả tiền.
                    </Txt>
                    <View className="flex-row gap-[8px]">
                      <Icon name="info" size={20} />
                      <Txt className="flex-1 text-[15px] leading-[21px] font-semibold">
                        Sửa ở đây chỉ tính cho hóa đơn bán từ lúc lưu.
                      </Txt>
                    </View>
                  </Panel>
                </View>
              </View>
            ) : (
              <NotReady />
            )}
            <Popup visible={notice} title="Xem trên website" closeLabel="Đóng" onClose={() => setNotice(false)}>
              <Txt className="text-[16px] leading-[22px]">Trang Quy định đổi trả trên website chưa làm.</Txt>
            </Popup>
          </>
        );
      }}
    </Page>
  );
}

type PolicyProps = {
  draft: ReturnPolicy;
  errors: Partial<Record<keyof ReturnPolicy, string>>;
  /** Màn hẹp thì mỗi ô một dòng để đọc đủ chữ. */
  stacked: boolean;
  onChange: (change: Partial<ReturnPolicy>) => void;
};

function Policy({ draft, errors, stacked, onChange }: PolicyProps) {
  const pick = (
    key: 'storeRefund' | 'storeExchange' | 'webRefund' | 'webExchange',
    label: string,
    options: typeof AT_STORE,
  ) => (
    <View style={stacked ? undefined : { flex: 1, minWidth: 0 }}>
      <SelectField
        label={label}
        options={options}
        value={draft[key]}
        error={errors[key]}
        onChange={(value) => onChange({ [key]: value })}
      />
    </View>
  );
  const toggle = (
    key: 'dropCodeBelowLevel' | 'chargeKeptGift' | 'refundCheaperSwap' | 'chargeFirstDelivery',
    label: string,
    hint: string,
  ) => <SwitchRow label={label} hint={hint} value={draft[key]} onChange={(value) => onChange({ [key]: value })} />;

  return (
    <>
      <Panel title="Khách đổi ý thì được bao lâu">
        <View className="gap-[14px]" style={{ flexDirection: stacked ? 'column' : 'row' }}>
          {pick('storeRefund', 'Quầy: hoàn tiền', AT_STORE)}
          {pick('storeExchange', 'Quầy: đổi món', AT_STORE)}
        </View>
        <View className="gap-[14px]" style={{ flexDirection: stacked ? 'column' : 'row' }}>
          {pick('webRefund', 'Website: hoàn tiền', ON_WEB)}
          {pick('webExchange', 'Website: đổi món', ON_WEB)}
        </View>
        <Txt className="text-[14px] leading-[20px] text-muted">
          Hàng lỗi, giao nhầm: 7 ngày, trễ hơn thì Quản lý xem.
        </Txt>
      </Panel>
      <Panel title="Tính tiền hoàn">
        {toggle(
          'dropCodeBelowLevel',
          'Phần giữ lại tụt dưới mức thì tính giá thường',
          'Chỉ khi khách đổi ý. Hàng lỗi thì luôn giữ mã.',
        )}
        {toggle('chargeKeptGift', 'Khách giữ quà thì trừ giá quà', 'Trả lại quà thì không trừ')}
        {toggle(
          'refundCheaperSwap',
          'Đổi sang món rẻ hơn thì hoàn phần chênh',
          'Tắt thì chỉ cho đổi món bằng hoặc đắt hơn',
        )}
        {toggle('chargeFirstDelivery', 'Thu lại phí giao lần đầu', 'Đơn được miễn phí giao rồi trả bớt hàng')}
      </Panel>
    </>
  );
}

const groupColumns = (compact: boolean): Column<Group>[] => [
  {
    key: 'name',
    title: 'Nhóm',
    width: compact ? 100 : 110,
    grow: true,
    render: (g) => <Txt className="text-[16px] leading-[22px] font-semibold">{g.name}</Txt>,
  },
  {
    key: 'accepts',
    title: 'Nhận khi đổi ý',
    width: compact ? 84 : 116,
    render: (g) => (
      <Txt className={`text-[16px] leading-[22px] font-semibold ${g.accepts ? 'text-success-ink' : 'text-danger'}`}>
        {g.accepts ? 'Có' : 'Không'}
      </Txt>
    ),
  },
  { key: 'must', title: 'Hàng phải', width: 104, grow: true, render: (g) => g.must },
];
