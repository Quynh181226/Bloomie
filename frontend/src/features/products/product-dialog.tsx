import { Children, type ReactNode, useState } from 'react';
import { View } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { SelectField } from '@/components/ui/choices';
import { FlatButton } from '@/components/ui/flat-button';
import { InputField, MoneyField } from '@/components/ui/input-field';
import { Popup } from '@/components/ui/popup';
import { reasonOf } from '@/lib/api';

import { useCatalog } from './catalog';
import { priceLabel } from './rules';
import { catalogService } from './service';
import type { Product } from './types';

/** Hai ô cạnh nhau, màn hẹp thì xuống dòng. */
function Pair({ children }: { children: ReactNode }) {
  return (
    <View className="flex-row flex-wrap gap-[12px]">
      {Children.map(children, (field) => (
        <View className="min-w-[180px] flex-1">{field}</View>
      ))}
    </View>
  );
}

/** W-31 · Hộp sửa giá, nhóm và mức tồn tối thiểu của một sản phẩm. */
export function ProductDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  const { categories, saved } = useCatalog();
  const [price, setPrice] = useState<number | null>(null);
  const [categoryId, setCategoryId] = useState(product.categoryId);
  const [minStock, setMinStock] = useState(String(product.minStock));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Chỉ chuyển trong cùng ngành, vì mỗi ngành có kiểu biến thể riêng (BR-01, BR-02).
  const industry = categories.find((c) => c.id === product.categoryId)?.industry;
  const options = categories
    .filter((c) => c.industry === industry && (!c.hidden || c.id === product.categoryId))
    .map((c) => ({ value: c.id, label: c.name }));

  async function run(work: Promise<void>, message: string) {
    setBusy(true);
    try {
      await work;
      await saved(message);
      onClose();
    } catch (e) {
      setError(reasonOf(e));
      setBusy(false);
    }
  }

  const save = () =>
    run(
      catalogService.updateProduct(product.id, {
        categoryId,
        minStock: Number(minStock || 0),
        price: price ?? undefined,
      }),
      'Đã lưu thay đổi',
    );

  return (
    <Popup
      visible
      width={560}
      title={product.name}
      onClose={onClose}
      actions={
        <>
          <View className="mr-auto">
            <FlatButton
              kind="danger"
              label={product.hidden ? 'Hiện lại' : 'Ẩn sản phẩm'}
              disabled={busy}
              onPress={() =>
                run(
                  catalogService.setProductHidden(product.id, !product.hidden),
                  product.hidden ? 'Đã hiện lại sản phẩm' : 'Đã ẩn sản phẩm',
                )
              }
            />
          </View>
          <FlatButton label="Hủy" onPress={onClose} />
          <FlatButton kind="primary" label="Lưu thay đổi" disabled={busy || price === 0} onPress={save} />
        </>
      }>
      <View className="gap-[16px]">
        <Pair>
          <InputField label="Giá bán hiện tại" value={priceLabel(product)} readOnly />
          <MoneyField
            label="Giá bán mới"
            autoFocus
            placeholder="Giữ giá cũ"
            value={price}
            onChange={setPrice}
            error={price === 0 ? 'Giá bán phải lớn hơn 0đ' : undefined}
          />
        </Pair>
        <Pair>
          <SelectField label="Nhóm hàng" options={options} value={categoryId} onChange={setCategoryId} />
          <InputField
            label="Mức tồn tối thiểu"
            value={minStock}
            onChangeText={(t) => setMinStock(t.replace(/\D/g, '').slice(0, 5))}
            inputMode="numeric"
          />
        </Pair>
        <Banner error={!!error}>
          {error || 'Đơn đã bán giữ giá cũ. Lần đổi giá này được ghi nhật ký.'}
        </Banner>
      </View>
    </Popup>
  );
}
