import { useState } from 'react';
import { View } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { Chips } from '@/components/ui/choices';
import { type Column, DataTable } from '@/components/ui/data-table';
import { EditButton } from '@/components/ui/edit-button';
import { FlatButton } from '@/components/ui/flat-button';
import { InputField } from '@/components/ui/input-field';
import { Page } from '@/components/ui/page';
import { Popup } from '@/components/ui/popup';
import { Txt } from '@/components/ui/txt';
import { AddButton } from '@/features/tasks/parts';
import { formatTimeTyping, parseTime } from '@/features/tasks/rules';
import { Pair } from '@/features/tasks/task-dialogs';
import { useRun } from '@/lib/use-run';

import { ShiftsHeader } from './header';
import { useShifts } from './provider';
import { checkTemplate, duration, type TemplateForm } from './rules';
import { shiftsService } from './service';
import type { Kind, ShiftTemplate } from './types';

const KINDS = [
  { value: 'MAIN', label: 'Ca chính' },
  { value: 'SHORT', label: 'Ca ngắn' },
] as const satisfies { value: Kind; label: string }[];

/** W-71 · Ca mẫu và định mức. */
export function ShiftTemplates() {
  const { week, error, editable } = useShifts();
  const [open, setOpen] = useState<{ template?: ShiftTemplate } | null>(null);
  const columns: Column<ShiftTemplate>[] = [
    {
      key: 'name',
      title: 'Tên ca',
      width: 170,
      grow: true,
      render: (t) => <Txt className="text-[16px] leading-[22px] font-semibold">{t.name}</Txt>,
    },
    {
      key: 'kind',
      title: 'Loại ca',
      width: 184,
      render: (t) => `${KINDS.find((k) => k.value === t.kind)!.label} · ${duration(t.start, t.end)}`,
    },
    { key: 'start', title: 'Bắt đầu', width: 104, render: (t) => t.start },
    { key: 'end', title: 'Kết thúc', width: 104, render: (t) => t.end },
    { key: 'weekday', title: 'Ngày thường (người)', width: 176, align: 'right', render: (t) => t.weekday ?? '–' },
    { key: 'weekend', title: 'Cuối tuần (người)', width: 164, align: 'right', render: (t) => t.weekend ?? '–' },
    ...(editable
      ? ([
          {
            key: 'edit',
            title: '',
            width: 76,
            align: 'center',
            render: (template) => <EditButton label={`Sửa ca ${template.name}`} onPress={() => setOpen({ template })} />,
          },
        ] satisfies Column<ShiftTemplate>[])
      : []),
  ];

  return (
    <Page
      title="Ca mẫu và định mức"
      actions={editable ? <AddButton label="Thêm ca mẫu" disabled={!week} onPress={() => setOpen({})} /> : null}>
      {() => (
        <>
          <ShiftsHeader active="/admin/shifts/templates" />
          <DataTable
            label="Ca mẫu"
            columns={columns}
            rows={week?.templates ?? []}
            rowKey={(t) => t.id}
            loading={!week && !error}
            error={week ? undefined : error}
            empty="Chưa có ca mẫu nào. Thêm ca Sáng và ca Chiều trước, rồi xếp lịch tuần."
          />
          <Txt className="text-[14px] leading-[20px] text-muted">
            Định mức đặt ở ca chính và tính theo từng khung giờ. Ca ngắn dành cho nhân viên bán thời gian, dài 4 đến 8 tiếng.
          </Txt>
          {open ? <TemplateDialog template={open.template} onClose={() => setOpen(null)} /> : null}
        </>
      )}
    </Page>
  );
}

const digits = (text: string) => text.replace(/\D/g, '').slice(0, 2);

function TemplateDialog({ template, onClose }: { template?: ShiftTemplate; onClose: () => void }) {
  const { place, week, act } = useShifts();
  const { busy, failure, run } = useRun();
  const [form, setForm] = useState<TemplateForm>({
    name: template?.name ?? '',
    kind: template?.kind ?? 'MAIN',
    start: template?.start ?? '',
    end: template?.end ?? '',
    weekday: String(template?.weekday ?? ''),
    weekend: String(template?.weekend ?? ''),
  });
  const [tried, setTried] = useState(false);
  const [removing, setRemoving] = useState(false);
  const change = (part: Partial<TemplateForm>) => setForm({ ...form, ...part });
  const all = checkTemplate(form, (week?.templates ?? []).filter((t) => t.id !== template?.id).map((t) => t.name));
  const errors = tried ? all : {};
  const [start, end] = [parseTime(form.start), parseTime(form.end)];

  function submit() {
    setTried(true);
    if (Object.keys(all).length || !start || !end) return;
    const main = form.kind === 'MAIN';
    const saved = {
      name: form.name.trim(),
      kind: form.kind,
      start,
      end,
      weekday: main ? Number(form.weekday) : null,
      weekend: main ? Number(form.weekend) : null,
    };
    const work = async () => {
      await shiftsService.saveTemplate(place.id, saved, template?.id);
      return 'Đã lưu ca mẫu';
    };
    void run(() => act(work), onClose);
  }

  if (removing && template) {
    const work = async () => {
      await shiftsService.removeTemplate(template.id);
      return 'Đã bỏ ca mẫu';
    };
    return (
      <Popup
        visible
        title={`Bỏ ca mẫu “${template.name}”?`}
        onClose={onClose}
        actions={
          <>
            <FlatButton label="Quay lại" onPress={() => setRemoving(false)} />
            <FlatButton kind="danger" label="Bỏ ca mẫu" disabled={busy} onPress={() => void run(() => act(work), onClose)} />
          </>
        }>
        <View className="gap-[16px] p-[3px]">
          {failure ? <Banner error>{failure}</Banner> : null}
          <Txt className="text-[16px] leading-[22px] text-muted">
            Những ca đã xếp vẫn giữ nguyên.{template.kind === 'MAIN' ? ' Lịch sẽ không còn báo thiếu người theo ca này.' : ''}
          </Txt>
        </View>
      </Popup>
    );
  }

  return (
    <Popup
      visible
      title={template ? 'Sửa ca mẫu' : 'Thêm ca mẫu'}
      onClose={onClose}
      actions={
        <>
          {template ? <FlatButton kind="danger" label="Bỏ ca mẫu" onPress={() => setRemoving(true)} /> : null}
          <FlatButton label="Hủy" onPress={onClose} />
          <FlatButton kind="primary" label="Lưu ca mẫu" disabled={busy} onPress={submit} />
        </>
      }>
      <View className="gap-[16px] p-[3px]">
        {failure ? <Banner error>{failure}</Banner> : null}
        <Chips label="Loại ca" options={KINDS} value={form.kind} onChange={(kind) => change({ kind })} />
        <InputField
          label="Tên ca"
          placeholder={form.kind === 'MAIN' ? 'Ví dụ: Sáng' : 'Ví dụ: Chiều tối'}
          maxLength={30}
          value={form.name}
          error={errors.name}
          onChangeText={(name) => change({ name })}
        />
        <Pair>
          <InputField
            label="Bắt đầu"
            placeholder="06:45"
            inputMode="numeric"
            value={form.start}
            error={errors.start}
            onChangeText={(text) => change({ start: formatTimeTyping(text) })}
          />
          <InputField
            label="Kết thúc"
            placeholder="14:45"
            inputMode="numeric"
            value={form.end}
            error={errors.end}
            onChangeText={(text) => change({ end: formatTimeTyping(text) })}
          />
        </Pair>
        {form.kind === 'MAIN' ? (
          <Pair>
            <InputField
              label="Ngày thường cần (người)"
              inputMode="numeric"
              value={form.weekday}
              error={errors.weekday}
              onChangeText={(text) => change({ weekday: digits(text) })}
            />
            <InputField
              label="Cuối tuần cần (người)"
              inputMode="numeric"
              value={form.weekend}
              error={errors.weekend}
              onChangeText={(text) => change({ weekend: digits(text) })}
            />
          </Pair>
        ) : (
          <Banner>
            {`${start && end && start < end ? `${duration(start, end)}. ` : ''}Ca ngắn không có định mức riêng, giờ làm tính vào định mức của ca chính.`}
          </Banner>
        )}
        {template ? (
          <Txt className="text-[14px] leading-[20px] text-muted">Sửa mẫu không đổi những ca đã xếp.</Txt>
        ) : null}
      </View>
    </Popup>
  );
}
