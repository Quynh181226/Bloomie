import { useState } from 'react';
import { View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Banner } from '@/components/ui/banner';
import { SelectField, Tabs } from '@/components/ui/choices';
import { type Column, DataTable } from '@/components/ui/data-table';
import { EditButton, RemoveButton } from '@/components/ui/edit-button';
import { FlatButton } from '@/components/ui/flat-button';
import { InputField } from '@/components/ui/input-field';
import { Page } from '@/components/ui/page';
import { Popup } from '@/components/ui/popup';
import { SwitchRow } from '@/components/ui/switch-row';
import { Txt } from '@/components/ui/txt';

import { AddButton, TasksHeader } from './parts';
import { useAct, useTasks } from './provider';
import { tasksService } from './service';
import type { Part, Template, TemplateDraft } from './types';

const PARTS = [
  { value: 'START', label: 'Đầu ca' },
  { value: 'DURING', label: 'Trong ca' },
  { value: 'END', label: 'Cuối ca' },
] as const satisfies { value: Part; label: string }[];
const partName = (part: Part) => PARTS.find((p) => p.value === part)!.label;

/** W-80 · Việc mẫu để giao nhanh. */
export function TaskTemplates() {
  const { templates, version, error, editable } = useTasks();
  const [tab, setTab] = useState<Part | 'all'>('all');
  const [open, setOpen] = useState<{ remove?: boolean; template?: Template } | null>(null);
  const count = (part: Part) => templates.filter((t) => t.part === part).length;
  const close = () => setOpen(null);

  return (
    <Page
      title="Việc mẫu"
      actions={editable ? <AddButton label="Thêm việc" disabled={!version} onPress={() => setOpen({})} /> : null}>
      {(inner) => {
        const small = inner < 600;
        const columns: Column<Template>[] = [
          { key: 'part', title: 'Nên làm', width: small ? 84 : 140, render: (t) => partName(t.part) },
          {
            key: 'content',
            title: 'Việc',
            width: small ? 150 : 260,
            grow: true,
            render: (t) => <Txt className="py-[8px] text-[16px] leading-[22px] font-semibold">{t.content}</Txt>,
          },
          {
            key: 'photo',
            title: 'Cần ảnh',
            width: 130,
            render: (t) =>
              t.photoRequired ? <Badge kind="info" label="Cần ảnh" /> : <Txt className="text-[16px] text-muted">Không</Txt>,
          },
          ...(editable
            ? ([
                {
                  key: 'actions',
                  title: '',
                  width: 130,
                  align: 'center',
                  render: (template) => (
                    <View className="flex-row gap-[8px]">
                      <EditButton label={`Sửa ${template.content}`} onPress={() => setOpen({ template })} />
                      <RemoveButton label={`Xóa ${template.content}`} onPress={() => setOpen({ template, remove: true })} />
                    </View>
                  ),
                },
              ] satisfies Column<Template>[])
            : []),
        ];
        return (
          <>
            <TasksHeader active="/admin/tasks/templates" />
            <Tabs
              label="Nên làm lúc nào"
              options={[
                { value: 'all' as const, label: `Tất cả (${templates.length})` },
                ...PARTS.map((p) => ({ value: p.value, label: `${p.label} (${count(p.value)})` })),
              ]}
              value={tab}
              onChange={setTab}
            />
            <DataTable
              label="Việc mẫu"
              columns={columns}
              rows={templates.filter((t) => tab === 'all' || t.part === tab)}
              rowKey={(t) => t.id}
              loading={!version && !error}
              error={version ? undefined : error}
              empty="Chưa có việc mẫu nào."
            />
            <Txt className="text-[14px] leading-[20px] text-muted">
              Việc mẫu giúp giao nhanh, hệ thống không tự giao cho ai. Sửa mẫu không đổi việc đã giao.
            </Txt>
            {open?.remove ? <RemoveDialog template={open.template!} onClose={close} /> : null}
            {open && !open.remove ? <TemplateDialog template={open.template} onClose={close} /> : null}
          </>
        );
      }}
    </Page>
  );
}

function TemplateDialog({ template, onClose }: { template?: Template; onClose: () => void }) {
  const { place } = useTasks();
  const { busy, failure, run } = useAct();
  const [draft, setDraft] = useState<TemplateDraft>({
    content: template?.content ?? '',
    part: template?.part ?? 'START',
    photoRequired: template?.photoRequired ?? false,
  });
  const [tried, setTried] = useState(false);
  const wrong = draft.content.trim() ? undefined : 'Hãy nhập nội dung việc';

  function submit() {
    setTried(true);
    if (wrong) return;
    const ready = { ...draft, content: draft.content.trim() };
    void run(() => tasksService.saveTemplate(place.id, ready, template?.id), 'Đã lưu việc mẫu', onClose);
  }

  return (
    <Popup
      visible
      title={template ? 'Sửa việc mẫu' : 'Thêm việc mẫu'}
      onClose={onClose}
      actions={
        <>
          <FlatButton label="Hủy" onPress={onClose} />
          <FlatButton kind="primary" label="Lưu việc" disabled={busy} onPress={submit} />
        </>
      }>
      <View className="gap-[16px] p-[3px]">
        {failure ? <Banner error>{failure}</Banner> : null}
        <InputField
          label="Nội dung việc"
          maxLength={160}
          value={draft.content}
          error={tried ? wrong : undefined}
          onChangeText={(content) => setDraft({ ...draft, content })}
        />
        <SelectField label="Nên làm" options={PARTS} value={draft.part} onChange={(part) => setDraft({ ...draft, part })} />
        <SwitchRow
          label="Cần ảnh xác nhận"
          hint="Điền sẵn khi giao, lúc giao vẫn đổi được"
          value={draft.photoRequired}
          onChange={(photoRequired) => setDraft({ ...draft, photoRequired })}
        />
      </View>
    </Popup>
  );
}

function RemoveDialog({ template, onClose }: { template: Template; onClose: () => void }) {
  const { busy, failure, run } = useAct();
  return (
    <Popup
      visible
      title={`Xóa việc mẫu “${template.content}”?`}
      onClose={onClose}
      actions={
        <>
          <FlatButton label="Quay lại" onPress={onClose} />
          <FlatButton
            kind="danger"
            label="Xóa việc mẫu"
            disabled={busy}
            onPress={() => void run(() => tasksService.removeTemplate(template.id), 'Đã xóa việc mẫu', onClose)}
          />
        </>
      }>
      <View className="gap-[16px] p-[3px]">
        {failure ? <Banner error>{failure}</Banner> : null}
        <Txt className="text-[16px] leading-[22px] text-muted">Việc đã giao từ mẫu này vẫn giữ nguyên.</Txt>
      </View>
    </Popup>
  );
}
