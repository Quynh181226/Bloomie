import { useState } from 'react';
import { View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { SelectField } from '@/components/ui/choices';
import { type Column, DataTable } from '@/components/ui/data-table';
import { EditButton } from '@/components/ui/edit-button';
import { ErrorLine } from '@/components/ui/error-line';
import { FlatButton } from '@/components/ui/flat-button';
import { InputField } from '@/components/ui/input-field';
import { Page } from '@/components/ui/page';
import { Popup } from '@/components/ui/popup';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { plain, showDate } from '@/features/products/rules';
import { type Industry, INDUSTRY_NAMES } from '@/features/products/types';
import { useRun } from '@/lib/use-run';

import { PlusMark, PurchasingTabs, TwoLines } from './parts';
import { usePurchasing } from './provider';
import { checkSupplier, ordersOf } from './rules';
import { purchasingService } from './service';
import type { Supplier, SupplierInput } from './types';

const INDUSTRIES = Object.entries(INDUSTRY_NAMES).map(([value, label]) => ({ value: value as Industry, label }));

/** W-50 · Nhà cung cấp (FR-PUR-01). */
export function Suppliers() {
  const { suppliers, orders, loading, error, canOrder } = usePurchasing();
  const [text, setText] = useState('');
  const [editing, setEditing] = useState<Supplier | 'new' | null>(null);
  const [leaving, setLeaving] = useState<Supplier | null>(null);
  const wanted = plain(text);
  const digits = text.replace(/\D/g, '');
  const found = suppliers.filter(
    (s) => !wanted || plain(s.name).includes(wanted) || (digits && s.phone.replace(/\D/g, '').includes(digits)),
  );

  const columnsFor = (compact: boolean): Column<Supplier>[] => [
    {
      key: 'name',
      title: 'Tên',
      width: compact ? 180 : 200,
      grow: true,
      render: (s) => (
        <View>
          <TwoLines notes={compact ? [s.contact, s.phone, INDUSTRY_NAMES[s.industry]] : []}>{s.name}</TwoLines>
          {s.active ? null : (
            <View className="pb-[8px]">
              <Badge kind="off" label="Ngừng hợp tác" />
            </View>
          )}
        </View>
      ),
    },
    ...(compact
      ? []
      : ([
          { key: 'contact', title: 'Người liên hệ', width: 150, render: (s) => s.contact || '–' },
          { key: 'phone', title: 'SĐT', width: 130, render: (s) => s.phone || '–' },
          { key: 'industry', title: 'Ngành hàng', width: 130, render: (s) => INDUSTRY_NAMES[s.industry] },
        ] satisfies Column<Supplier>[])),
    { key: 'count', title: compact ? 'Đơn' : 'Số đơn đặt', width: compact ? 56 : 110, align: 'right', render: (s) => ordersOf({ orders }, s.id).count },
    ...(compact
      ? []
      : ([
          {
            key: 'last',
            title: 'Đặt gần nhất',
            width: 130,
            render: (s) => {
              const { last } = ordersOf({ orders }, s.id);
              return last ? showDate(last) : '–';
            },
          },
        ] satisfies Column<Supplier>[])),
    ...(canOrder
      ? ([
          { key: 'edit', title: '', width: 72, align: 'center', render: (s) => <EditButton label={`Sửa ${s.name}`} onPress={() => setEditing(s)} /> },
        ] satisfies Column<Supplier>[])
      : []),
  ];

  return (
    <Page
      title="Nhà cung cấp"
      actions={
        canOrder ? (
          <RaisedButton icon={<PlusMark />} label="Thêm nhà cung cấp" height={53} paddingX={16} onPress={() => setEditing('new')} />
        ) : null
      }>
      {(inner) => (
        <>
          <PurchasingTabs active="suppliers" />
          <InputField label="Tìm nhà cung cấp" placeholder="Tên hoặc SĐT" value={text} onChangeText={setText} />
          <DataTable
            label="Nhà cung cấp"
            columns={columnsFor(inner < 700)}
            rows={found}
            rowKey={(s) => s.id}
            loading={loading}
            error={error}
            empty={suppliers.length ? 'Không có nhà cung cấp nào khớp.' : 'Chưa có nhà cung cấp nào.'}
          />
          {editing ? (
            <SupplierDialog
              supplier={editing === 'new' ? undefined : editing}
              onClose={() => setEditing(null)}
              onLeave={(s) => {
                setEditing(null);
                setLeaving(s);
              }}
            />
          ) : null}
          {leaving ? <LeaveDialog supplier={leaving} onClose={() => setLeaving(null)} /> : null}
        </>
      )}
    </Page>
  );
}

type DialogProps = { supplier?: Supplier; onClose: () => void; onLeave: (supplier: Supplier) => void };

function SupplierDialog({ supplier, onClose, onLeave }: DialogProps) {
  const { suppliers, saved } = usePurchasing();
  const { busy, failure, run } = useRun();
  const [draft, setDraft] = useState<SupplierInput>(() => ({
    name: supplier?.name ?? '',
    contact: supplier?.contact ?? '',
    phone: supplier?.phone ?? '',
    industry: supplier?.industry ?? 'fashion',
    address: supplier?.address ?? '',
  }));
  const [tried, setTried] = useState(false);
  const errors = checkSupplier(draft, suppliers, supplier?.id);
  const change = (part: Partial<SupplierInput>) => setDraft({ ...draft, ...part });

  function submit() {
    setTried(true);
    if (errors.name) return;
    void run(async () => {
      await purchasingService.saveSupplier(draft, supplier?.id);
      await saved(supplier ? 'Đã lưu nhà cung cấp' : 'Đã thêm nhà cung cấp');
    }, onClose);
  }

  return (
    <Popup
      visible
      title={supplier ? 'Sửa nhà cung cấp' : 'Thêm nhà cung cấp'}
      onClose={onClose}
      actions={
        <>
          {supplier ? (
            <View className="mr-auto">
              <FlatButton
                kind={supplier.active ? 'danger' : 'flat'}
                label={supplier.active ? 'Ngừng hợp tác' : 'Hợp tác lại'}
                disabled={busy}
                onPress={() =>
                  supplier.active
                    ? onLeave(supplier)
                    : void run(async () => {
                        await purchasingService.setSupplierActive(supplier.id, true);
                        await saved(`Đã hợp tác lại với ${supplier.name}`);
                      }, onClose)
                }
              />
            </View>
          ) : null}
          <FlatButton label="Hủy" onPress={onClose} />
          <FlatButton kind="primary" label={supplier ? 'Lưu thay đổi' : 'Lưu nhà cung cấp'} disabled={busy} onPress={submit} />
        </>
      }>
      <View className="gap-[16px]">
        <InputField
          label="Tên nhà cung cấp"
          maxLength={160}
          value={draft.name}
          onChangeText={(name) => change({ name })}
          error={tried ? errors.name : undefined}
        />
        <View className="flex-row gap-[12px]">
          <View className="min-w-0 flex-1">
            <InputField label="Người liên hệ" maxLength={80} value={draft.contact} onChangeText={(contact) => change({ contact })} />
          </View>
          <View className="min-w-0 flex-1">
            <InputField label="SĐT hoặc Zalo" inputMode="tel" maxLength={15} value={draft.phone} onChangeText={(phone) => change({ phone })} />
          </View>
        </View>
        <SelectField label="Ngành hàng" options={INDUSTRIES} value={draft.industry} onChange={(industry) => change({ industry })} />
        <InputField label="Địa chỉ" maxLength={200} value={draft.address} onChangeText={(address) => change({ address })} />
        {failure ? <ErrorLine>{failure}</ErrorLine> : null}
      </View>
    </Popup>
  );
}

function LeaveDialog({ supplier, onClose }: { supplier: Supplier; onClose: () => void }) {
  const { saved } = usePurchasing();
  const { busy, failure, run } = useRun();
  return (
    <Popup
      visible
      title={`Ngừng hợp tác với ${supplier.name}?`}
      onClose={onClose}
      actions={
        <>
          <FlatButton label="Quay lại" onPress={onClose} />
          <FlatButton
            kind="dangerFill"
            label="Ngừng hợp tác"
            disabled={busy}
            onPress={() =>
              void run(async () => {
                await purchasingService.setSupplierActive(supplier.id, false);
                await saved(`Đã ngừng hợp tác với ${supplier.name}`);
              }, onClose)
            }
          />
        </>
      }>
      <View className="gap-[16px]">
        <Txt className="text-[16px] leading-[22px]">
          Nhà cung cấp ẩn khỏi danh sách khi tạo đơn mới. Đơn cũ và phiếu nhận vẫn giữ.
        </Txt>
        {failure ? <ErrorLine>{failure}</ErrorLine> : null}
      </View>
    </Popup>
  );
}
