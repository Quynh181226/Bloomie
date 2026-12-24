import { Redirect } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { type Column, DataTable } from '@/components/ui/data-table';
import { Icon } from '@/components/ui/icon';
import { Page, Panel } from '@/components/ui/page';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';

import { useCatalog } from './catalog';
import { BrandDialog, CategoryDialog, HideCategoryDialog } from './category-dialogs';
import { currentRate, isoDate, showDate, showRate } from './rules';
import { ProductTabs } from './tabs';
import { type Brand, type Category, INDUSTRY_NAMES } from './types';

type Open = { kind: 'add' } | { kind: 'brand' } | { kind: 'edit' | 'hide'; category: Category };

/** W-32 · Nhóm hàng và thương hiệu. */
export function Categories() {
  const { products, categories, brands, loading, error, canEdit, seesCommission } = useCatalog();
  const [open, setOpen] = useState<Open | null>(null);
  if (!canEdit) return <Redirect href="/admin/products" />;

  const close = () => setOpen(null);
  const today = isoDate(new Date());
  const count = (test: (p: (typeof products)[number]) => boolean) => products.filter(test).length;

  const categoryColumns: Column<Category>[] = [
    {
      key: 'name',
      title: 'Tên',
      width: 130,
      grow: true,
      render: (c) => (
        <View className="py-[6px]">
          <Txt className="text-[16px] leading-[22px]">{c.name}</Txt>
          {c.hidden ? <Txt className="text-[14px] leading-[20px] text-muted">Đang ẩn</Txt> : null}
        </View>
      ),
    },
    { key: 'industry', title: 'Ngành', width: 110, render: (c) => INDUSTRY_NAMES[c.industry] },
    ...(seesCommission
      ? ([
          {
            key: 'rate',
            title: 'Hoa hồng',
            width: 86,
            align: 'right',
            render: (c) => {
              const now = currentRate(c.rates, today);
              return now ? showRate(now.rate) : '–';
            },
          },
          {
            key: 'from',
            title: 'Từ ngày',
            width: 116,
            align: 'right',
            render: (c) => {
              const now = currentRate(c.rates, today);
              return now ? showDate(now.from) : '–';
            },
          },
        ] satisfies Column<Category>[])
      : []),
  ];
  const brandColumns: Column<Brand>[] = [
    { key: 'name', title: 'Tên', width: 130, grow: true, render: (b) => b.name },
    { key: 'count', title: 'Sản phẩm', width: 100, align: 'right', render: (b) => count((p) => p.brandId === b.id) },
  ];

  const addButton = (label: string, kind: 'add' | 'brand') => (
    <RaisedButton
      label={label}
      kind="secondary"
      height={53}
      paddingX={20}
      icon={<Icon name="plus" size={20} />}
      onPress={() => setOpen({ kind })}
    />
  );

  return (
    <Page title="Nhóm hàng và thương hiệu">
      {(inner) => {
        const wide = inner >= 860;
        return (
          <>
            <ProductTabs active="groups" />
            <View className="gap-[16px]" style={wide ? { flexDirection: 'row', alignItems: 'flex-start' } : undefined}>
              <View style={wide ? { flex: 1, minWidth: 0 } : undefined}>
                <Panel title="Nhóm hàng" action={addButton('Thêm nhóm', 'add')}>
                  <DataTable
                    label="Nhóm hàng"
                    columns={categoryColumns}
                    rows={categories}
                    rowKey={(c) => c.id}
                    loading={loading}
                    error={error}
                    empty="Chưa có nhóm hàng"
                    onSelect={(category) => setOpen({ kind: 'edit', category })}
                    selectLabel={(c) => `Sửa nhóm ${c.name}`}
                  />
                </Panel>
              </View>
              <View style={wide ? { width: 380 } : undefined}>
                <Panel title="Thương hiệu" action={addButton('Thêm hiệu', 'brand')}>
                  <DataTable
                    label="Thương hiệu"
                    columns={brandColumns}
                    rows={brands}
                    rowKey={(b) => b.id}
                    loading={loading}
                    error={error}
                    empty="Chưa có thương hiệu"
                  />
                </Panel>
              </View>
            </View>
            {open?.kind === 'add' ? <CategoryDialog onClose={close} /> : null}
            {open?.kind === 'brand' ? <BrandDialog onClose={close} /> : null}
            {open?.kind === 'edit' ? (
              <CategoryDialog
                category={open.category}
                onClose={close}
                onHide={() => setOpen({ kind: 'hide', category: open.category })}
              />
            ) : null}
            {open?.kind === 'hide' ? (
              <HideCategoryDialog
                category={open.category}
                inUse={count((p) => p.categoryId === open.category.id) > 0}
                onClose={close}
              />
            ) : null}
          </>
        );
      }}
    </Page>
  );
}
