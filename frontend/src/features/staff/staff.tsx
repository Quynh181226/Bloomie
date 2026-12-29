import { useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { SelectField, Tabs } from '@/components/ui/choices';
import { type Column, DataTable } from '@/components/ui/data-table';
import { EditButton } from '@/components/ui/edit-button';
import { ErrorLine } from '@/components/ui/error-line';
import { Icon } from '@/components/ui/icon';
import { InputField } from '@/components/ui/input-field';
import { Page } from '@/components/ui/page';
import { RaisedButton } from '@/components/ui/raised-button';
import { Toast } from '@/components/ui/toast';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';
import { showDate } from '@/features/products/rules';

import { canEditStaff, filterStaff, staffGroups, type StaffStatus, type StaffTab, staffTabs } from './rules';
import { staffService } from './service';
import { LeaveDialog, RenewDialog, type Secret, SecretDialog, StaffDialog } from './staff-dialogs';
import { type Employee, EMPLOYMENT_NAMES } from './types';

type Open =
  | { kind: 'add' }
  | { kind: 'edit' | 'leave' | 'pin' | 'password'; person: Employee }
  | { kind: 'secret'; secret: Secret };

const TOAST_TIME = 3000;
const STATUSES = [
  { value: 'working', label: 'Đang làm' },
  { value: 'left', label: 'Đã nghỉ' },
  { value: 'all', label: 'Tất cả' },
] as const;

const showPhone = (phone: string) => phone.replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3');
const placeName = (e: Employee) => (e.role === 'owner' ? 'Tất cả nơi' : e.place.name);
const status = (e: Employee) =>
  e.working ? <Badge kind="done" label="Đang làm" /> : <Badge kind="off" label="Đã nghỉ" />;

/** W-70 · Nhân sự, chia theo chức vụ (D-079). */
export function Staff() {
  const { user } = useSession();
  const [people, setPeople] = useState<Employee[] | null>(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [text, setText] = useState('');
  const [wanted, setWanted] = useState<StaffStatus>('working');
  const [tab, setTab] = useState<StaffTab>('all');
  const [open, setOpen] = useState<Open | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const load = useCallback(
    () =>
      staffService.load().then(
        (next) => {
          setPeople(next);
          setError('');
        },
        () => setError('Chưa tải được danh sách. Kiểm tra mạng rồi mở lại trang.'),
      ),
    [],
  );
  useEffect(() => {
    void load();
    return () => clearTimeout(timer.current);
  }, [load]);

  function done(message: string) {
    setOpen(null);
    void load();
    clearTimeout(timer.current);
    setToast(message);
    timer.current = setTimeout(() => setToast(''), TOAST_TIME);
  }

  const roles = user?.roles ?? [];
  const found = filterStaff(people ?? [], text, wanted);
  const groups = staffGroups(tab === 'all' ? found : found.filter((e) => e.role === tab), user?.places ?? []);
  // Quản lý không thấy Chủ trong danh sách, hiện tab "Chủ (0)" sẽ dễ hiểu nhầm.
  const tabs = staffTabs(found).filter((t) => t.value !== 'owner' || roles.includes('owner'));
  const close = () => setOpen(null);

  const edit: Column<Employee> = {
    key: 'edit',
    title: '',
    width: 80,
    align: 'center',
    render: (e) =>
      canEditStaff(roles, e) ? (
        <EditButton label={`Sửa ${e.name}`} onPress={() => setOpen({ kind: 'edit', person: e })} />
      ) : null,
  };
  const wide: Column<Employee>[] = [
    { key: 'code', title: 'Mã NV', width: 110, render: (e) => e.code },
    {
      key: 'name',
      title: 'Họ tên',
      width: 180,
      grow: true,
      render: (e) => <Txt className="py-[6px] text-[16px] leading-[22px] font-semibold">{e.name}</Txt>,
    },
    { key: 'phone', title: 'SĐT', width: 150, render: (e) => showPhone(e.phone) },
    { key: 'place', title: 'Nơi làm', width: 180, render: placeName },
    { key: 'type', title: 'Loại hình', width: 160, render: (e) => EMPLOYMENT_NAMES[e.employment] },
    {
      key: 'status',
      title: 'Trạng thái',
      width: 150,
      render: (e) =>
        e.endDate ? (
          <View className="gap-[2px] py-[6px]">
            {status(e)}
            <Txt className="text-[14px] leading-[20px] text-muted">từ {showDate(e.endDate)}</Txt>
          </View>
        ) : (
          status(e)
        ),
    },
    edit,
  ];
  const compact: Column<Employee>[] = [
    {
      key: 'name',
      title: 'Họ tên',
      width: 180,
      grow: true,
      render: (e) => (
        <View className="gap-[2px] py-[8px]">
          <Txt className="text-[16px] leading-[22px] font-semibold">{e.name}</Txt>
          <Txt className="text-[14px] leading-[20px]">
            {e.code} · {showPhone(e.phone)}
          </Txt>
          <Txt className="text-[14px] leading-[20px] text-muted">
            {placeName(e)} · {EMPLOYMENT_NAMES[e.employment]}
          </Txt>
          {e.working ? null : status(e)}
        </View>
      ),
    },
    { ...edit, width: 64 },
  ];

  return (
    <View className="flex-1">
      <Page
        title="Nhân sự"
        actions={
          <RaisedButton
            label="Thêm nhân sự"
            height={53}
            paddingX={20}
            disabled={!people}
            icon={
              <View className="h-[28px] w-[28px] items-center justify-center rounded-full" style={{ backgroundColor: '#FFFFFF33' }}>
                <Icon name="plus" size={20} color="#FFFFFF" strokeWidth={3} />
              </View>
            }
            onPress={() => setOpen({ kind: 'add' })}
          />
        }>
        {(inner) => (
          <>
            <Tabs label="Chức vụ" options={tabs} value={tab} onChange={setTab} />
            <View className="flex-row flex-wrap gap-[12px]">
              <View style={{ flexGrow: 1, flexBasis: inner < 700 ? '100%' : 260 }}>
                <InputField
                  label="Tìm nhân sự"
                  placeholder="Tên, mã NV hoặc SĐT"
                  autoCapitalize="none"
                  value={text}
                  onChangeText={setText}
                />
              </View>
              <View style={inner < 700 ? { flex: 1 } : { width: 180 }}>
                <SelectField label="Trạng thái" options={STATUSES} value={wanted} onChange={setWanted} />
              </View>
            </View>
            {error ? <ErrorLine>{error}</ErrorLine> : null}
            {groups.map((group) => (
              <View key={group.title} className="gap-[12px]">
                <View className="flex-row flex-wrap items-center gap-x-[10px]">
                  <Txt role="heading" aria-level={2} className="text-[18px] leading-[25px] font-semibold">
                    {group.title}
                  </Txt>
                  <Txt className="text-[14px] leading-[20px] text-muted">{group.note}</Txt>
                </View>
                <DataTable
                  label={group.title}
                  columns={inner < 700 ? compact : wide}
                  rows={group.people}
                  rowKey={(e) => e.id}
                  empty=""
                />
              </View>
            ))}
            {!groups.length && !error ? (
              <Txt role="status" className="text-[16px] leading-[22px] text-muted">
                {people ? 'Không có ai khớp. Kiểm tra lại chữ tìm, tab hoặc trạng thái.' : 'Đang tải…'}
              </Txt>
            ) : null}
          </>
        )}
      </Page>

      {open?.kind === 'add' ? (
        <StaffDialog
          people={people ?? []}
          onClose={close}
          onAdded={({ employee, pin, password }) => {
            void load();
            setOpen({
              kind: 'secret',
              secret: { title: `Đã thêm ${employee.name} · ${employee.code}`, name: employee.name, pin, password },
            });
          }}
        />
      ) : null}
      {open?.kind === 'edit' ? (
        <StaffDialog
          people={people ?? []}
          person={open.person}
          onClose={close}
          onSaved={(name) => done(`Đã lưu ${name}`)}
          onOpen={(kind) => setOpen({ kind, person: open.person })}
        />
      ) : null}
      {open?.kind === 'leave' ? (
        <LeaveDialog
          person={open.person}
          onBack={() => setOpen({ kind: 'edit', person: open.person })}
          onDone={(shiftsCleared) =>
            done(`Đã cho ${open.person.name} nghỉ việc${shiftsCleared ? '' : ', nhưng chưa gỡ được ca sắp tới. Bạn gỡ ở màn Ca làm nhé'}`)
          }
        />
      ) : null}
      {open?.kind === 'pin' || open?.kind === 'password' ? (
        <RenewDialog
          kind={open.kind}
          person={open.person}
          onBack={() => setOpen({ kind: 'edit', person: open.person })}
          onDone={(secret) =>
            setOpen({
              kind: 'secret',
              secret: {
                title: `${open.kind === 'pin' ? 'Mã PIN mới' : 'Mật khẩu tạm'} của ${open.person.name}`,
                name: open.person.name,
                [open.kind]: secret,
              },
            })
          }
        />
      ) : null}
      {open?.kind === 'secret' ? <SecretDialog secret={open.secret} onClose={close} /> : null}
      {toast ? <Toast title={toast} /> : null}
    </View>
  );
}
