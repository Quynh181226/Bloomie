import { useState } from 'react';
import { View } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { SelectField } from '@/components/ui/choices';
import { type Column, DataTable } from '@/components/ui/data-table';
import { EditButton } from '@/components/ui/edit-button';
import { FlatButton } from '@/components/ui/flat-button';
import { Page } from '@/components/ui/page';
import { Popup } from '@/components/ui/popup';
import { SwitchRow } from '@/components/ui/switch-row';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';

import { checkRoles, roleLines } from './rules';
import { settingsService } from './service';
import { NotReady, useSave, useSettings, useSettingsPlaces } from './settings';
import { SettingsTabs } from './tabs';
import type { Person, RoleSet } from './types';

/** W-99 · Ai giữ vai trò gì ở nơi nào. Mỗi vai trò làm được gì thì cố định, không chỉnh ở đây (D-087). */
export function Roles() {
  const { data } = useSettings();
  const { all } = useSettingsPlaces();
  const [editing, setEditing] = useState<Person | null>(null);

  const lines = (p: Person) =>
    roleLines(p, all).map((line) => (
      <Txt key={line} className="text-[16px] leading-[22px]">
        {line}
      </Txt>
    ));
  /** Màn hẹp thì vai trò nằm ngay dưới tên. */
  const peopleColumns = (compact: boolean): Column<Person>[] => [
    {
      key: 'name',
      title: compact ? 'Họ tên và vai trò' : 'Họ tên',
      width: 140,
      grow: true,
      render: (p) => (
        <View className="py-[6px]">
          <Txt className="text-[16px] leading-[22px] font-semibold">{p.name}</Txt>
          {compact ? lines(p) : null}
        </View>
      ),
    },
    ...(compact
      ? []
      : ([
          {
            key: 'roles',
            title: 'Vai trò',
            width: 170,
            grow: true,
            render: (p) => <View className="py-[6px]">{lines(p)}</View>,
          },
        ] satisfies Column<Person>[])),
    {
      key: 'edit',
      title: '',
      width: 64,
      align: 'center',
      render: (p) => <EditButton label={`Đổi vai trò của ${p.name}`} onPress={() => setEditing(p)} />,
    },
  ];

  return (
    <Page title="Vai trò của từng người">
      {(inner) => (
        <>
          <SettingsTabs active="/admin/settings/roles" />
          {data ? (
            <>
              <DataTable
                label="Vai trò của từng người"
                columns={peopleColumns(inner < 600)}
                rows={data.people}
                rowKey={(p) => p.id}
                empty="Chưa có ai"
              />
              <Txt className="text-[14px] leading-[20px] text-muted">
                Một người có thể giữ vai trò khác nhau ở từng nơi.
              </Txt>
            </>
          ) : (
            <NotReady />
          )}
          {editing ? <RolesDialog person={editing} onClose={() => setEditing(null)} /> : null}
        </>
      )}
    </Page>
  );
}

const CHOICES = [
  { value: 'none', label: 'Không làm ở đây' },
  { value: 'staff', label: 'Nhân viên' },
  { value: 'manager', label: 'Quản lý' },
] as const;

function RolesDialog({ person, onClose }: { person: Person; onClose: () => void }) {
  const { user } = useSession();
  const { all } = useSettingsPlaces();
  const { busy, failure, save } = useSave();
  const [roles, setRoles] = useState<RoleSet>({ owner: person.owner, at: person.at });
  const [tried, setTried] = useState(false);
  const problem = checkRoles(roles, person.id === user?.id);

  function choose(placeId: string, role: (typeof CHOICES)[number]['value']) {
    const { [placeId]: _, ...rest } = roles.at;
    setRoles({ ...roles, at: role === 'none' ? rest : { ...rest, [placeId]: role } });
  }

  function submit() {
    setTried(true);
    if (!problem) void save(settingsService.saveRoles(person.id, roles), `Đã đổi vai trò của ${person.name}`, onClose);
  }

  return (
    <Popup
      visible
      title={`Vai trò của ${person.name}`}
      onClose={onClose}
      actions={
        <>
          <FlatButton label="Hủy" onPress={onClose} />
          <FlatButton kind="primary" label="Lưu vai trò" disabled={busy} onPress={submit} />
        </>
      }>
      <View className="gap-[16px] p-[3px]">
        {failure || (tried && problem) ? <Banner error>{failure || problem}</Banner> : null}
        <SwitchRow
          label="Là Chủ"
          hint="Thấy mọi nơi, cả lương và cài đặt"
          value={roles.owner}
          onChange={(owner) => setRoles({ ...roles, owner })}
        />
        {all.map((p) => (
          <SelectField
            key={p.id}
            label={p.name}
            options={CHOICES}
            value={roles.at[p.id] ?? 'none'}
            onChange={(role) => choose(p.id, role)}
          />
        ))}
        <Txt className="text-[14px] leading-[20px] text-muted">
          Người này phải đăng nhập lại, chậm nhất sau 15 phút.
        </Txt>
      </View>
    </Popup>
  );
}
