import { useState } from 'react';
import { View } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { type Column, DataTable } from '@/components/ui/data-table';
import { EditButton } from '@/components/ui/edit-button';
import { FlatButton } from '@/components/ui/flat-button';
import { Icon } from '@/components/ui/icon';
import { InputField } from '@/components/ui/input-field';
import { Page } from '@/components/ui/page';
import { Popup } from '@/components/ui/popup';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { showDate } from '@/features/products/rules';

import { checkHoliday, formatDateTyping, MIN_HOLIDAY_RATE, parseDate, showRange } from './rules';
import { settingsService } from './service';
import { NotReady, useSave, useSettings } from './settings';
import { SettingsTabs } from './tabs';
import type { Holiday, HolidayDraft } from './types';

const PLUS = (
  <View className="h-[28px] w-[28px] items-center justify-center rounded-full" style={{ backgroundColor: '#FFFFFF33' }}>
    <Icon name="plus" size={20} color="#FFFFFF" strokeWidth={2.4} />
  </View>
);

/** W-98 · Ngày lễ trong năm. */
export function Holidays() {
  const { data } = useSettings();
  const [open, setOpen] = useState<Holiday | 'new' | null>(null);

  return (
    <Page
      title="Ngày lễ trong năm"
      actions={
        <RaisedButton
          label="Thêm ngày lễ"
          icon={PLUS}
          height={53}
          paddingX={20}
          disabled={!data}
          onPress={() => setOpen('new')}
        />
      }>
      {(inner) => {
        const compact = inner < 700;
        const columns: Column<Holiday>[] = [
          {
            key: 'date',
            title: 'Ngày',
            width: 150,
            grow: true,
            render: (h) => (
              <View className="py-[6px]">
                <Txt className="text-[16px] leading-[22px] font-semibold">{showRange(h.from, h.to)}</Txt>
                {compact ? <Txt className="text-[14px] leading-[20px] text-muted">{h.name}</Txt> : null}
              </View>
            ),
          },
          ...(compact
            ? []
            : ([{ key: 'name', title: 'Tên', width: 429, render: (h) => h.name }] satisfies Column<Holiday>[])),
          {
            key: 'rate',
            title: compact ? 'Hệ số' : 'Hệ số lương',
            width: compact ? 70 : 140,
            align: 'right',
            render: (h) => `${h.rate}%`,
          },
          {
            key: 'edit',
            title: '',
            width: compact ? 64 : 90,
            align: 'center',
            render: (h) => <EditButton label={`Sửa ${h.name}`} onPress={() => setOpen(h)} />,
          },
        ];
        return (
          <>
            <SettingsTabs active="/admin/settings/holidays" />
            {data ? (
              <DataTable
                label="Ngày lễ trong năm"
                columns={columns}
                rows={data.holidays}
                rowKey={(h) => h.id}
                empty="Chưa có ngày lễ nào."
              />
            ) : (
              <NotReady />
            )}
            {open ? <HolidayDialog holiday={open === 'new' ? undefined : open} onClose={() => setOpen(null)} /> : null}
          </>
        );
      }}
    </Page>
  );
}

function HolidayDialog({ holiday, onClose }: { holiday?: Holiday; onClose: () => void }) {
  const { data } = useSettings();
  const { busy, failure, save } = useSave();
  const [draft, setDraft] = useState<HolidayDraft>({
    name: holiday?.name ?? '',
    from: holiday ? showDate(holiday.from) : '',
    to: holiday ? showDate(holiday.to) : '',
    rate: String(holiday?.rate ?? MIN_HOLIDAY_RATE),
  });
  const [tried, setTried] = useState(false);
  const problems = checkHoliday(draft, data?.holidays ?? [], holiday?.id);
  const errors = tried ? problems : {};
  const change = (part: Partial<HolidayDraft>) => setDraft({ ...draft, ...part });

  function submit() {
    setTried(true);
    if (Object.keys(problems).length) return;
    const ready = {
      name: draft.name.trim(),
      from: parseDate(draft.from)!,
      to: parseDate(draft.to)!,
      rate: Number(draft.rate),
    };
    const message = holiday ? 'Đã lưu ngày lễ' : 'Đã thêm ngày lễ';
    void save(settingsService.saveHoliday(ready, holiday?.id), message, onClose);
  }

  return (
    <Popup
      visible
      title={holiday ? 'Sửa ngày lễ' : 'Thêm ngày lễ'}
      onClose={onClose}
      actions={
        <>
          <FlatButton label="Hủy" onPress={onClose} />
          <FlatButton kind="primary" label="Lưu" disabled={busy} onPress={submit} />
        </>
      }>
      <View className="gap-[16px] p-[3px]">
        {failure ? <Banner error>{failure}</Banner> : null}
        <InputField
          label="Tên"
          maxLength={80}
          value={draft.name}
          error={errors.name}
          onChangeText={(name) => change({ name })}
        />
        <View className="flex-row gap-[12px]">
          <View className="min-w-0 flex-1">
            <InputField
              label="Từ ngày"
              placeholder="Ngày/tháng/năm"
              inputMode="numeric"
              value={draft.from}
              error={errors.from}
              onChangeText={(text) => change({ from: formatDateTyping(text) })}
              // Phần lớn ngày lễ chỉ một ngày nên điền sẵn ngày cuối.
              onBlur={() => {
                if (!draft.to && parseDate(draft.from)) change({ to: draft.from });
              }}
            />
          </View>
          <View className="min-w-0 flex-1">
            <InputField
              label="Đến ngày"
              placeholder="Ngày/tháng/năm"
              inputMode="numeric"
              value={draft.to}
              error={errors.to}
              onChangeText={(text) => change({ to: formatDateTyping(text) })}
            />
          </View>
        </View>
        <InputField
          label="Hệ số lương (%)"
          inputMode="numeric"
          value={draft.rate}
          error={errors.rate}
          hint={`Không thấp hơn ${MIN_HOLIDAY_RATE}%`}
          onChangeText={(text) => change({ rate: text.replace(/\D/g, '').slice(0, 4) })}
        />
      </View>
    </Popup>
  );
}
