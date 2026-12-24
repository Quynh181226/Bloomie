import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { SelectField } from '@/components/ui/choices';
import { type Column, DataTable } from '@/components/ui/data-table';
import { EditButton } from '@/components/ui/edit-button';
import { Icon } from '@/components/ui/icon';
import { InputField } from '@/components/ui/input-field';
import { Page } from '@/components/ui/page';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';
import { colors } from '@/theme';

import { useCatalog } from './catalog';
import { ProductPicture } from './picture';
import { ProductDialog } from './product-dialog';
import { availableAt, priceLabel, searchProducts } from './rules';
import { stockPlaceId } from './service';
import { ProductTabs } from './tabs';
import { type Industry, INDUSTRY_NAMES, type Product } from './types';

const ALL = { value: 'all', label: 'Tất cả' };
const INDUSTRIES = Object.entries(INDUSTRY_NAMES).map(([value, label]) => ({ value, label }));

/** W-30 · Danh sách sản phẩm. */
export function ProductList() {
  const router = useRouter();
  const { place } = useSession();
  const { products, categories, loading, error, canEdit } = useCatalog();
  const [text, setText] = useState('');
  const [industry, setIndustry] = useState<Industry | null>(null);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Product | null>(null);

  // Nhân viên chỉ thấy hàng đang bán. Người sửa được thấy cả hàng đã ẩn, để còn mở lại.
  const visible = products.filter((p) => canEdit || !p.hidden);
  const found = searchProducts(visible, categories, { text, industry, categoryId });
  const categoryOf = new Map(categories.map((c) => [c.id, c]));

  function clear() {
    setText('');
    setIndustry(null);
    setCategoryId(null);
  }

  function stock(product: Product) {
    const count = availableAt(product, stockPlaceId(place));
    return count ? (
      count.toLocaleString('vi-VN')
    ) : (
      <Txt className="text-right text-[16px] leading-[22px] font-semibold text-danger">Hết hàng</Txt>
    );
  }

  function columnsFor(compact: boolean): Column<Product>[] {
    const name: Column<Product> = {
      key: 'name',
      title: 'Tên',
      width: compact ? 110 : 200,
      grow: true,
      render: (p) => (
        <View className="py-[6px]">
          <Txt className="text-[16px] leading-[22px] font-semibold">{p.name}</Txt>
          {compact ? <Txt className="text-[14px] leading-[20px]">{priceLabel(p)}</Txt> : null}
          {p.hidden ? <Txt className="text-[14px] leading-[20px] text-muted">Đang ẩn</Txt> : null}
        </View>
      ),
    };
    return [
      {
        key: 'picture',
        title: '',
        width: compact ? 53 : 60,
        align: 'center',
        render: (p) => <ProductPicture name={categoryOf.get(p.categoryId)?.picture} />,
      },
      name,
      ...(compact
        ? []
        : ([
            { key: 'category', title: 'Nhóm', width: 150, render: (p) => categoryOf.get(p.categoryId)?.name },
            { key: 'variants', title: 'Biến thể', width: 90, align: 'right', render: (p) => p.variants.length },
            { key: 'price', title: 'Giá', width: 130, align: 'right', render: priceLabel },
          ] satisfies Column<Product>[])),
      { key: 'stock', title: 'Khả dụng', width: compact ? 92 : 130, align: 'right', render: stock },
      ...(canEdit
        ? ([
            {
              key: 'edit',
              title: '',
              width: compact ? 64 : 90,
              align: 'center',
              render: (p) => <EditButton label={`Sửa ${p.name}`} onPress={() => setEditing(p)} />,
            },
          ] satisfies Column<Product>[])
        : []),
    ];
  }

  return (
    <Page
      title="Sản phẩm"
      actions={
        canEdit ? (
          <RaisedButton
            label="Thêm sản phẩm"
            height={53}
            paddingX={20}
            icon={
              <View className="h-[28px] w-[28px] items-center justify-center rounded-full" style={{ backgroundColor: '#FFFFFF33' }}>
                <Icon name="plus" size={20} color="#FFFFFF" strokeWidth={3} />
              </View>
            }
            onPress={() => router.push('/admin/products/new')}
          />
        ) : null
      }>
      {(inner) => (
        <>
          <ProductTabs active="products" />
          <View className="flex-row flex-wrap gap-[12px]">
            <View style={{ flexGrow: 1, flexBasis: inner < 700 ? '100%' : 260 }}>
              <InputField
                label="Tìm sản phẩm"
                placeholder="Tên, SKU hoặc mã vạch"
                value={text}
                onChangeText={setText}
                autoCapitalize="none"
              />
            </View>
            <View style={inner < 700 ? { flex: 1 } : { width: 180 }}>
              <SelectField
                label="Ngành"
                options={[ALL, ...INDUSTRIES]}
                value={industry ?? ALL.value}
                onChange={(value) => {
                  setIndustry(value === ALL.value ? null : (value as Industry));
                  setCategoryId(null);
                }}
              />
            </View>
            <View style={inner < 700 ? { flex: 1 } : { width: 180 }}>
              <SelectField
                label="Nhóm"
                options={[
                  ALL,
                  ...categories
                    .filter((c) => !industry || c.industry === industry)
                    .map((c) => ({ value: c.id, label: c.name })),
                ]}
                value={categoryId ?? ALL.value}
                onChange={(value) => setCategoryId(value === ALL.value ? null : value)}
              />
            </View>
          </View>
          {loading || error || found.length ? (
            <DataTable
              label="Sản phẩm"
              columns={columnsFor(inner < 700)}
              rows={found}
              rowKey={(p) => p.id}
              loading={loading}
              error={error}
              empty=""
            />
          ) : (
            <NothingFound text={text.trim()} onClear={clear} />
          )}
          {editing ? <ProductDialog product={editing} onClose={() => setEditing(null)} /> : null}
        </>
      )}
    </Page>
  );
}

function NothingFound({ text, onClear }: { text: string; onClear: () => void }) {
  return (
    <View className="flex-grow items-center justify-center py-[24px]">
      <View
        role="status"
        className="w-full max-w-[440px] items-center gap-[10px] rounded-[12px] border border-field-off bg-surface px-[20px] py-[30px]">
        <Icon name="search" size={34} color={colors.muted} strokeWidth={1.6} />
        <Txt className="text-center text-[18px] leading-[25px] font-semibold">
          {text ? `Không có sản phẩm “${text}”` : 'Không có sản phẩm nào khớp bộ lọc'}
        </Txt>
        <Txt className="text-center text-[16px] leading-[22px] text-muted">Kiểm tra lại tên hoặc bỏ bộ lọc.</Txt>
        <RaisedButton label="Bỏ bộ lọc" kind="secondary" height={49} paddingX={20} onPress={onClear} />
      </View>
    </View>
  );
}
