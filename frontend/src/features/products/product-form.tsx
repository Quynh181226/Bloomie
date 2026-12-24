import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { SelectField } from '@/components/ui/choices';
import { type Column, DataTable } from '@/components/ui/data-table';
import { InputField, MoneyField, useMoneyInput } from '@/components/ui/input-field';
import { Page, Panel } from '@/components/ui/page';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { reasonOf } from '@/lib/api';
import { colors, fonts } from '@/theme';

import { useCatalog } from './catalog';
import {
  buildRows,
  checkProduct,
  findBarcodeConflict,
  makeVariants,
  type ProductErrors,
  rowsMatch,
  skusFor,
  variantKey,
} from './rules';
import { catalogService } from './service';
import { type BarcodeConflict, type Industry, INDUSTRY_NAMES, type VariantDraft } from './types';

const INDUSTRIES = Object.entries(INDUSTRY_NAMES).map(([value, label]) => ({ value: value as Industry, label }));
const NO_BRAND = 'none';

const conflictText = ({ barcode, usedBy }: BarcodeConflict) =>
  usedBy
    ? `Mã vạch ${barcode} đã dùng cho ${usedBy}. Hãy đổi mã khác.`
    : `Mã vạch ${barcode} bị lặp trong bảng. Hãy đổi mã khác.`;

/** W-31 · Thêm sản phẩm và sinh biến thể. */
export function ProductForm() {
  const router = useRouter();
  const { products, categories, brands, canEdit, loading, saved } = useCatalog();
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState<Industry>('fashion');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [brandId, setBrandId] = useState<string | null>(null);
  const [price, setPrice] = useState<number | null>(null);
  const [typed, setTyped] = useState({ size: '', color: '', volume: '' });
  const [rows, setRows] = useState<VariantDraft[]>([]);
  // Chỉ báo thiếu sau lần bấm Lưu đầu tiên.
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');

  if (!canEdit) return <Redirect href="/admin/products" />;

  const cosmetic = industry === 'cosmetic';
  const options = makeVariants(industry, typed);
  const used = products.flatMap((p) => p.variants);
  const skus = skusFor(name, rows, used.map((v) => v.sku));
  const conflict = findBarcodeConflict(rows, products);
  const outdated = rows.length > 0 && !rowsMatch(rows, options);
  const errors: ProductErrors = tried ? checkProduct({ name, categoryId, price, rows }) : {};
  const problem =
    (conflict && conflictText(conflict)) ||
    (outdated && 'Bạn vừa đổi loại biến thể. Bấm nút Sinh biến thể để làm lại bảng.') ||
    errors.rows ||
    failure;

  const setRow = (i: number, change: Partial<VariantDraft>) =>
    setRows((now) => now.map((row, k) => (k === i ? { ...row, ...change } : row)));

  function changeIndustry(next: Industry) {
    if (next === industry) return;
    setIndustry(next);
    setCategoryId(null);
    setRows([]);
  }

  async function save() {
    setTried(true);
    setFailure('');
    if (Object.keys(checkProduct({ name, categoryId, price, rows })).length || !categoryId || !price) return;
    setBusy(true);
    try {
      const taken = await catalogService.addProduct({
        name: name.trim(),
        categoryId,
        brandId,
        variants: rows.map((row, i) => ({
          ...row,
          sku: skus[i],
          barcode: row.barcode.trim(),
          price: row.price ?? price,
        })),
      });
      if (taken) setFailure(conflictText(taken));
      else {
        await saved('Đã thêm sản phẩm');
        router.replace('/admin/products');
      }
    } catch (e) {
      setFailure(reasonOf(e));
    }
    setBusy(false);
  }

  const columns: Column<VariantDraft>[] = [
    { key: 'sku', title: 'SKU', width: 150, grow: true, render: (row) => skus[rows.indexOf(row)] },
    ...(cosmetic
      ? [{ key: 'volume', title: 'Dung tích', width: 110, render: (row: VariantDraft) => row.volume ?? '–' }]
      : [
          { key: 'size', title: 'Size', width: 56, render: (row: VariantDraft) => row.size ?? '–' },
          { key: 'color', title: 'Màu', width: 88, render: (row: VariantDraft) => row.color ?? '–' },
        ]),
    {
      key: 'barcode',
      title: 'Mã vạch',
      width: 164,
      render: (row) => (
        <CellInput
          label={`Mã vạch ${skus[rows.indexOf(row)]}`}
          value={row.barcode}
          bad={conflict?.barcode === row.barcode.trim() || (tried && !row.barcode.trim())}
          onChangeText={(barcode) => setRow(rows.indexOf(row), { barcode: barcode.slice(0, 40) })}
        />
      ),
    },
    {
      key: 'price',
      title: 'Giá',
      width: 120,
      align: 'right',
      render: (row) => (
        <PriceCell
          label={`Giá ${skus[rows.indexOf(row)]}`}
          value={row.price ?? price}
          onChange={(value) => setRow(rows.indexOf(row), { price: value })}
        />
      ),
    },
  ];

  return (
    <Page
      title="Thêm sản phẩm"
      actions={
        <>
          <RaisedButton
            label="Hủy"
            kind="secondary"
            height={53}
            paddingX={20}
            onPress={() => router.replace('/admin/products')}
          />
          <RaisedButton
            label="Lưu sản phẩm"
            height={53}
            paddingX={20}
            disabled={loading || !!conflict || outdated}
            busy={busy}
            onPress={save}
          />
        </>
      }>
      {(inner) => {
        const wide = inner >= 900;
        const narrow = inner < 560;
        return (
          <View className="gap-[16px]" style={wide ? { flexDirection: 'row', alignItems: 'flex-start' } : undefined}>
            <View style={wide ? { width: 380 } : undefined}>
              <Panel title="Thông tin chung">
                <InputField
                  label="Tên sản phẩm"
                  value={name}
                  onChangeText={setName}
                  maxLength={160}
                  error={errors.name}
                />
                <SelectField label="Ngành" options={INDUSTRIES} value={industry} onChange={changeIndustry} />
                <SelectField
                  label="Nhóm hàng"
                  options={categories
                    .filter((c) => c.industry === industry && !c.hidden)
                    .map((c) => ({ value: c.id, label: c.name }))}
                  value={categoryId}
                  onChange={setCategoryId}
                  error={errors.categoryId}
                />
                <SelectField
                  label="Thương hiệu"
                  options={[
                    { value: NO_BRAND, label: 'Không có' },
                    ...brands.map((b) => ({ value: b.id, label: b.name })),
                  ]}
                  value={brandId ?? NO_BRAND}
                  onChange={(value) => setBrandId(value === NO_BRAND ? null : value)}
                />
                <MoneyField label="Giá bán mặc định" value={price} onChange={setPrice} error={errors.price} />
                <LotSwitch on={cosmetic} />
              </Panel>
            </View>
            <View style={wide ? { flex: 1, minWidth: 0 } : undefined}>
              <Panel title="Biến thể">
                <View className="flex-row flex-wrap items-end gap-[8px]">
                  {cosmetic ? (
                    <View className="min-w-[160px] flex-1">
                      <InputField
                        label="Dung tích"
                        placeholder="30 ml, 50 ml"
                        value={typed.volume}
                        onChangeText={(volume) => setTyped({ ...typed, volume })}
                      />
                    </View>
                  ) : (
                    <>
                      <View className="min-w-[120px] flex-1">
                        <InputField
                          label="Size"
                          placeholder="S, M, L"
                          value={typed.size}
                          onChangeText={(size) => setTyped({ ...typed, size })}
                        />
                      </View>
                      <View className="min-w-[120px] flex-1">
                        <InputField
                          label="Màu"
                          placeholder="Trắng, Be"
                          value={typed.color}
                          onChangeText={(color) => setTyped({ ...typed, color })}
                        />
                      </View>
                    </>
                  )}
                  {/* Gờ của nút thò xuống dưới ô nhập, như Figma. */}
                  <View style={{ marginBottom: -5, width: narrow ? '100%' : undefined }}>
                    <RaisedButton
                      label={`Sinh ${options.length} biến thể`}
                      kind="secondary"
                      height={53}
                      paddingX={20}
                      onPress={() => {
                        setFailure('');
                        setRows(buildRows(options, rows, used.map((v) => v.barcode)));
                      }}
                    />
                  </View>
                </View>
                {problem ? (
                  <View className="mt-[5px]">
                    <Banner error>{problem}</Banner>
                  </View>
                ) : null}
                <View className={problem ? '' : 'mt-[5px]'}>
                  <DataTable
                    label="Biến thể"
                    columns={columns}
                    rows={rows}
                    rowKey={variantKey}
                    empty={
                      cosmetic
                        ? 'Nhập các dung tích, cách nhau bằng dấu phẩy, rồi bấm nút Sinh biến thể.'
                        : 'Nhập size và màu, cách nhau bằng dấu phẩy, rồi bấm nút Sinh biến thể.'
                    }
                  />
                </View>
              </Panel>
            </View>
          </View>
        );
      }}
    </Page>
  );
}

/** Hàng mỹ phẩm bắt buộc theo lô và hạn dùng (BR-02), nên công tắc đi theo ngành, không gạt tay. */
function LotSwitch({ on }: { on: boolean }) {
  return (
    <View className="flex-row items-center justify-between gap-[12px]">
      <View className="shrink">
        <Txt className="text-[16px] leading-[22px] font-semibold">Theo lô và hạn dùng</Txt>
        <Txt className="text-[13px] leading-[18px] text-muted">Tự bật khi chọn Mỹ phẩm</Txt>
      </View>
      <View
        role="switch"
        aria-label="Theo lô và hạn dùng"
        aria-checked={on}
        aria-disabled
        className={`h-[28px] w-[48px] justify-center rounded-full px-[4px] ${on ? 'items-end bg-main' : 'items-start bg-steel'}`}>
        <View className="h-[20px] w-[20px] rounded-full bg-surface" />
      </View>
    </View>
  );
}

type CellProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  bad?: boolean;
  right?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  inputMode?: 'numeric';
};

/** Ô sửa ngay trong bảng: nhìn như chữ thường, bấm vào mới hiện viền. */
function CellInput({ label, bad, right, onFocus, onBlur, ...input }: CellProps) {
  const [focus, setFocus] = useState(false);
  return (
    <TextInput
      aria-label={label}
      aria-invalid={bad}
      autoCorrect={false}
      onFocus={() => {
        setFocus(true);
        onFocus?.();
      }}
      onBlur={() => {
        setFocus(false);
        onBlur?.();
      }}
      {...input}
      style={{
        height: 40,
        minWidth: 0,
        marginHorizontal: -6,
        paddingHorizontal: 5,
        paddingVertical: 0,
        borderWidth: 1,
        borderRadius: 8,
        borderColor: focus ? (bad ? colors.danger : colors.main) : 'transparent',
        backgroundColor: focus ? colors.surface : 'transparent',
        fontFamily: bad ? fonts.semibold : fonts.regular,
        fontSize: 16,
        color: bad ? colors.danger : colors.ink,
        textAlign: right ? 'right' : 'left',
        outlineStyle: 'solid',
        outlineWidth: 0,
      }}
    />
  );
}

function PriceCell({ label, value, onChange }: { label: string; value: number | null; onChange: (v: number | null) => void }) {
  return <CellInput label={label} right bad={value === 0} {...useMoneyInput(value, onChange)} />;
}
