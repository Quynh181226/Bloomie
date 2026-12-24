import { Redirect, useRouter } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { CellInput } from '@/components/ui/cell-input';
import { SelectField } from '@/components/ui/choices';
import { type Column, DataTable } from '@/components/ui/data-table';
import { RemoveButton } from '@/components/ui/edit-button';
import { InputField, MoneyField, useMoneyInput } from '@/components/ui/input-field';
import { Page, Panel } from '@/components/ui/page';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { showDate } from '@/features/products/rules';
import { formatDateTyping, parseDate } from '@/features/settings/rules';
import { reasonOf } from '@/lib/api';
import { money } from '@/lib/format';
import { colors } from '@/theme';

import { useStock } from './provider';
import { checkLine, itemName, type LineErrors, openable, searchItems } from './rules';
import { stockService } from './service';
import type { OpeningDraft, StockItem } from './types';

const SHOWN = 6;
const DATE_HINT = 'Ngày/tháng/năm';

type Row = { line: OpeningDraft; item: StockItem; errors: LineErrors };

const digits = (text: string, max: number) => {
  const only = text.replace(/\D/g, '').slice(0, max);
  return only ? Number(only) : null;
};
const total = ({ quantity, unitCost }: OpeningDraft) => (quantity ?? 0) * (unitCost ?? 0);

/** W-40 · Nhập tồn đầu kỳ (FR-PRD-07). */
export function OpeningStock() {
  const router = useRouter();
  const { data, places, loading, error, canOpen, today, reload, saved } = useStock();
  const [picked, setPicked] = useState<string | null>(null);
  const [start, setStart] = useState(() => showDate(today));
  const [lines, setLines] = useState<OpeningDraft[]>([]);
  const [text, setText] = useState('');
  // Chỉ báo thiếu sau lần bấm Xác nhận đầu tiên.
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');

  if (!canOpen) return <Redirect href="/admin/inventory" />;

  const placeId = places.length === 1 ? places[0].id : picked;
  const startDate = parseDate(start);
  const startError = !startDate ? 'Hãy nhập đủ ngày, tháng, năm' : startDate > today ? 'Không được sau hôm nay' : undefined;
  const free = placeId ? openable(data, placeId) : [];
  const itemOf = new Map(data.items.map((item) => [item.id, item]));
  const rows: Row[] = lines.map((line) => {
    const item = itemOf.get(line.itemId)!;
    return { line, item, errors: checkLine(line, item, lines.filter((l) => l !== line), today) };
  });
  const wrong = rows.find((r) => Object.keys(r.errors).length);
  const problem =
    failure ||
    (tried && !lines.length ? 'Chưa có món nào. Tìm món ở ô Thêm hàng trước.' : '') ||
    (tried && wrong ? `${itemName(wrong.item)}: ${Object.values(wrong.errors)[0]}.` : '');

  // Mỹ phẩm nhập được nhiều lô nên vẫn chọn lại được, món khác chỉ một dòng.
  const canAdd = (item: StockItem) => item.industry === 'cosmetic' || !lines.some((l) => l.itemId === item.id);
  const matched = searchItems(free, text);
  const found = matched.filter(canAdd);

  function add(item: StockItem) {
    const last = lines.findLast((l) => l.itemId === item.id);
    const key = Math.max(0, ...lines.map((l) => l.key)) + 1;
    setLines([...lines, { key, itemId: item.id, lotNo: '', expiry: '', quantity: null, unitCost: last?.unitCost ?? null }]);
    setText('');
    setFailure('');
  }

  function change(key: number, part: Partial<OpeningDraft>) {
    setLines((now) => now.map((l) => (l.key === key ? { ...l, ...part } : l)));
    setFailure('');
  }

  async function save() {
    setTried(true);
    setFailure('');
    if (!placeId || startError || !lines.length || wrong) return;
    setBusy(true);
    try {
      await stockService.open({
        placeId,
        startDate: startDate!,
        lines: rows.map(({ line, item }) => ({
          itemId: line.itemId,
          ...(item.industry === 'cosmetic' && { lotNo: line.lotNo.trim(), expiry: parseDate(line.expiry)! }),
          quantity: line.quantity!,
          unitCost: line.unitCost!,
        })),
      });
      await saved('Đã nhập tồn đầu kỳ');
      router.replace('/admin/inventory');
    } catch (e) {
      setFailure(reasonOf(e));
      // Người khác có thể vừa nhập món này, tải lại để danh sách chọn đúng.
      void reload();
    }
    setBusy(false);
  }

  const remove = ({ line, item }: Row) => (
    <RemoveButton
      label={`Bỏ ${itemName(item)}`}
      onPress={() => {
        setLines(lines.filter((l) => l !== line));
        setFailure('');
      }}
    />
  );

  const columns: Column<Row>[] = [
    {
      key: 'item',
      title: 'Hàng',
      width: 190,
      grow: true,
      render: ({ item }) => <Txt className="py-[8px] text-[16px] leading-[22px] font-semibold">{itemName(item)}</Txt>,
    },
    {
      key: 'lot',
      title: 'Lô',
      width: 116,
      render: ({ line, item, errors }) =>
        item.industry === 'cosmetic' ? (
          <CellInput
            boxed
            label={`Số lô ${itemName(item)}`}
            autoCapitalize="characters"
            maxLength={40}
            bad={tried && !!errors.lotNo}
            value={line.lotNo}
            onChangeText={(lotNo) => change(line.key, { lotNo })}
          />
        ) : (
          '–'
        ),
    },
    {
      key: 'expiry',
      title: 'Hạn dùng',
      width: 146,
      render: ({ line, item, errors }) =>
        item.industry === 'cosmetic' ? (
          <CellInput
            boxed
            label={`Hạn dùng ${itemName(item)}`}
            placeholder={DATE_HINT}
            inputMode="numeric"
            bad={tried && !!errors.expiry}
            value={line.expiry}
            onChangeText={(typed) => change(line.key, { expiry: formatDateTyping(typed) })}
          />
        ) : (
          '–'
        ),
    },
    {
      key: 'quantity',
      title: 'Số lượng',
      width: 100,
      align: 'right',
      render: ({ line, item, errors }) => (
        <CellInput
          boxed
          right
          label={`Số lượng ${itemName(item)}`}
          inputMode="numeric"
          bad={tried && !!errors.quantity}
          value={String(line.quantity ?? '')}
          onChangeText={(typed) => change(line.key, { quantity: digits(typed, 5) })}
        />
      ),
    },
    {
      key: 'cost',
      title: 'Giá vốn',
      width: 126,
      align: 'right',
      render: ({ line, item, errors }) => (
        <CostCell
          label={`Giá vốn ${itemName(item)}`}
          bad={tried && !!errors.unitCost}
          value={line.unitCost}
          onChange={(unitCost) => change(line.key, { unitCost })}
        />
      ),
    },
    { key: 'total', title: 'Thành tiền', width: 140, align: 'right', render: ({ line }) => money(total(line)) },
    { key: 'remove', title: '', width: 66, align: 'center', render: remove },
  ];

  return (
    <Page
      title="Nhập tồn đầu kỳ"
      actions={
        <>
          <RaisedButton
            label="Hủy"
            kind="secondary"
            height={53}
            paddingX={20}
            onPress={() => router.replace('/admin/inventory')}
          />
          <RaisedButton
            label="Xác nhận tồn đầu kỳ"
            height={53}
            paddingX={20}
            disabled={loading || !!error}
            busy={busy}
            onPress={save}
          />
        </>
      }>
      {(inner) => (
        <>
          <Banner warn>
            Mỗi món chỉ nhập một lần ở mỗi nơi. Xác nhận xong, tồn chỉ đổi qua bán hàng, nhận hàng và kiểm kê.
          </Banner>
          {error || problem ? <Banner error>{error || problem}</Banner> : null}
          <View className="gap-[12px]" style={inner < 700 ? undefined : { flexDirection: 'row' }}>
            {places.length > 1 ? (
              <View style={inner < 700 ? undefined : { flex: 1 }}>
                <SelectField
                  label="Nơi có hàng"
                  options={places.map((p) => ({ value: p.id, label: p.place.name }))}
                  value={picked}
                  // Món nào nhập được là tùy từng nơi, nên đổi nơi thì làm lại bảng.
                  onChange={(next) => {
                    if (next !== picked) setLines([]);
                    setPicked(next);
                  }}
                  error={tried && !placeId ? 'Hãy chọn nơi' : undefined}
                />
              </View>
            ) : null}
            <View style={inner < 700 ? undefined : { flex: 2 }}>
              <InputField
                label="Thêm hàng"
                placeholder="Tên, SKU hoặc mã vạch"
                readOnly={!placeId}
                hint={placeId ? undefined : 'Chọn nơi có hàng trước'}
                autoCapitalize="none"
                value={text}
                onChangeText={setText}
                // Máy quét mã vạch gõ xong mã thì bấm Enter.
                onSubmitEditing={() => {
                  const exact = found.find((i) => [i.barcode, i.sku.toLowerCase()].includes(text.trim().toLowerCase()));
                  const only = exact ?? (found.length === 1 ? found[0] : null);
                  if (only) add(only);
                }}
                submitBehavior="submit"
              />
            </View>
            <View style={inner < 700 ? undefined : { flex: 1 }}>
              <InputField
                label="Ngày bắt đầu"
                placeholder={DATE_HINT}
                inputMode="numeric"
                value={start}
                onChangeText={(typed) => setStart(formatDateTyping(typed))}
                error={tried ? startError : undefined}
              />
            </View>
          </View>
          {text.trim() && placeId ? (
            <Found
              items={found}
              empty={
                matched.length
                  ? 'Món này đã có trong bảng.'
                  : searchItems(data.items, text).length
                    ? 'Món này đã có tồn ở đây nên không nhập đầu kỳ được nữa.'
                    : 'Không có món nào khớp. Hàng mới thì thêm ở màn Hàng hóa trước.'
              }
              onPick={add}
            />
          ) : null}
          {inner < 700 && rows.length ? (
            rows.map((row) => (
              <LineCard key={row.line.key} row={row} tried={tried} action={remove(row)} onChange={(part) => change(row.line.key, part)} />
            ))
          ) : (
            <DataTable
              label="Tồn đầu kỳ"
              columns={columns}
              rows={rows}
              rowKey={(row) => String(row.line.key)}
              loading={loading}
              empty="Chưa có món nào. Tìm món ở ô Thêm hàng, rồi điền số đang có trên kệ và giá đã nhập."
            />
          )}
          {rows.length ? (
            <View className="flex-row flex-wrap items-center justify-between gap-[8px]">
              <Txt className="text-[16px] leading-[22px] text-muted">Tổng giá trị tồn đầu kỳ</Txt>
              <Txt className="text-[24px] leading-[33px] font-bold">
                {money(lines.reduce((sum, line) => sum + total(line), 0))}
              </Txt>
            </View>
          ) : null}
        </>
      )}
    </Page>
  );
}

function Found({ items, empty, onPick }: { items: StockItem[]; empty: string; onPick: (item: StockItem) => void }) {
  if (!items.length)
    return (
      <Txt role="status" className="text-[16px] leading-[22px] text-muted">
        {empty}
      </Txt>
    );
  return (
    <View role="list" aria-label="Món tìm thấy" className="overflow-hidden rounded-[12px] border border-steel bg-surface">
      {items.slice(0, SHOWN).map((item) => (
        <Pressable
          key={item.id}
          role="button"
          aria-label={`Thêm ${itemName(item)}`}
          onPress={() => onPick(item)}
          style={{ outlineColor: colors.main }}
          className="min-h-[48px] flex-row flex-wrap items-center justify-between gap-x-[12px] px-[12px] py-[8px] hover:bg-main-soft active:bg-main-soft">
          <Txt className="text-[16px] leading-[22px] font-semibold">{itemName(item)}</Txt>
          <Txt className="text-[14px] leading-[20px] text-muted">{item.sku}</Txt>
        </Pressable>
      ))}
      {items.length > SHOWN ? (
        <Txt className="px-[12px] py-[8px] text-[14px] leading-[20px] text-muted">
          Còn {items.length - SHOWN} món nữa, gõ thêm để tìm.
        </Txt>
      ) : null}
    </View>
  );
}

type CostProps = { label: string; bad: boolean; value: number | null; onChange: (value: number | null) => void };

const CostCell = ({ label, bad, value, onChange }: CostProps) => (
  <CellInput boxed right label={label} bad={bad} {...useMoneyInput(value, onChange)} />
);

type CardProps = { row: Row; tried: boolean; action: ReactNode; onChange: (part: Partial<OpeningDraft>) => void };

/** Ở điện thoại mỗi món là một thẻ, vì bảng nhập phải cuộn ngang mới thấy hết ô. */
function LineCard({ row: { line, item, errors: all }, tried, action, onChange }: CardProps) {
  const errors = tried ? all : {};
  return (
    <Panel title={itemName(item)} action={action}>
      {item.industry === 'cosmetic' ? (
        <View className="flex-row gap-[12px]">
          <View className="min-w-0 flex-1">
            <InputField
              label="Lô"
              autoCapitalize="characters"
              maxLength={40}
              value={line.lotNo}
              error={errors.lotNo}
              onChangeText={(lotNo) => onChange({ lotNo })}
            />
          </View>
          <View className="min-w-0 flex-1">
            <InputField
              label="Hạn dùng"
              placeholder={DATE_HINT}
              inputMode="numeric"
              value={line.expiry}
              error={errors.expiry}
              onChangeText={(typed) => onChange({ expiry: formatDateTyping(typed) })}
            />
          </View>
        </View>
      ) : null}
      <View className="flex-row gap-[12px]">
        <View className="min-w-0 flex-1">
          <InputField
            label="Số lượng"
            inputMode="numeric"
            value={String(line.quantity ?? '')}
            error={errors.quantity}
            onChangeText={(typed) => onChange({ quantity: digits(typed, 5) })}
          />
        </View>
        <View className="min-w-0 flex-1">
          <MoneyField
            label="Giá vốn"
            value={line.unitCost}
            error={errors.unitCost}
            onChange={(unitCost) => onChange({ unitCost })}
          />
        </View>
      </View>
      <View className="flex-row justify-between">
        <Txt className="text-[16px] leading-[22px] text-muted">Thành tiền</Txt>
        <Txt className="text-[16px] leading-[22px] font-semibold">{money(total(line))}</Txt>
      </View>
    </Panel>
  );
}
