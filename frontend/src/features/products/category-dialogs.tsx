import { useState } from 'react';
import { View } from 'react-native';

import { SelectField } from '@/components/ui/choices';
import { FlatButton } from '@/components/ui/flat-button';
import { InputField } from '@/components/ui/input-field';
import { Popup } from '@/components/ui/popup';
import { Txt } from '@/components/ui/txt';
import { reasonOf } from '@/lib/api';

import { useCatalog } from './catalog';
import { checkCategoryName, currentRate, DEFAULT_RATE, isoDate, parseRate, showDate, startDates } from './rules';
import { catalogService } from './service';
import { type Category, type Industry, INDUSTRY_NAMES } from './types';

const INDUSTRIES = Object.entries(INDUSTRY_NAMES).map(([value, label]) => ({ value: value as Industry, label }));

/** Lưu, tải lại rồi đóng hộp. Lưu không được thì giữ hộp mở để sửa rồi thử lại. */
function useSave(onClose: () => void) {
  const { saved } = useCatalog();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  async function save(work: Promise<void>, message: string) {
    setBusy(true);
    try {
      await work;
      await saved(message);
      onClose();
    } catch (e) {
      setFailure(reasonOf(e));
      setBusy(false);
    }
  }
  return { busy, failure, save };
}

const Failure = ({ children }: { children: string }) =>
  children ? (
    <Txt role="alert" className="text-[16px] leading-[22px] font-medium text-danger">
      {children}
    </Txt>
  ) : null;

type CategoryProps = { category?: Category; onClose: () => void; onHide?: () => void };

/** Thêm hoặc sửa nhóm hàng. Chỉ Chủ có hai ô hoa hồng (D-070). */
export function CategoryDialog({ category, onClose, onHide }: CategoryProps) {
  const { categories, seesCommission } = useCatalog();
  const { busy, failure, save } = useSave(onClose);
  const today = isoDate(new Date());
  const now = category ? currentRate(category.rates, today) : null;

  const [name, setName] = useState(category?.name ?? '');
  const [industry, setIndustry] = useState<Industry>(category?.industry ?? 'fashion');
  const [typedRate, setTypedRate] = useState<string | null>(null);
  const [from, setFrom] = useState(category ? startDates(today)[1] : today);
  const [tried, setTried] = useState(false);

  // Chưa gõ thì theo mức đang dùng, nhóm mới thì theo mức mặc định của ngành (BR-11).
  const shownRate = typedRate ?? String(now?.rate ?? DEFAULT_RATE[industry]).replace('.', ',');
  const rate = parseRate(shownRate);
  const nameError = checkCategoryName(name, categories, category?.id);
  const changed = rate !== null && rate !== now?.rate;

  function submit() {
    setTried(true);
    if (nameError || rate === null) return;
    const clean = name.trim();
    if (category) {
      const change = { name: clean, ...(changed && { rate: { from, rate } }) };
      void save(catalogService.updateCategory(category.id, change), 'Đã lưu nhóm hàng');
    } else {
      const input = { name: clean, industry, ...(seesCommission && { rate: { from, rate } }) };
      void save(catalogService.addCategory(input), 'Đã thêm nhóm hàng');
    }
  }

  return (
    <Popup
      visible
      title={category ? 'Sửa nhóm hàng' : 'Thêm nhóm hàng'}
      onClose={onClose}
      actions={
        <>
          {category ? (
            <View className="mr-auto">
              <FlatButton
                kind="danger"
                label={category.hidden ? 'Hiện lại' : 'Ẩn nhóm'}
                disabled={busy}
                onPress={() =>
                  category.hidden
                    ? void save(catalogService.setCategoryHidden(category.id, false), 'Đã hiện lại nhóm hàng')
                    : onHide?.()
                }
              />
            </View>
          ) : null}
          <FlatButton label="Hủy" onPress={onClose} />
          <FlatButton kind="primary" label="Lưu nhóm" disabled={busy} onPress={submit} />
        </>
      }>
      <View className="gap-[16px]">
        <InputField
          label="Tên nhóm"
          value={name}
          onChangeText={setName}
          maxLength={80}
          error={(tried && nameError) || undefined}
        />
        {/* Đổi ngành sẽ làm sai kiểu biến thể của hàng đang có, nên chỉ chọn lúc thêm. */}
        <SelectField
          label="Ngành"
          options={INDUSTRIES}
          value={industry}
          onChange={setIndustry}
          disabled={!!category}
        />
        {seesCommission ? (
          <>
            <InputField
              label="Hoa hồng (%)"
              value={shownRate}
              onChangeText={setTypedRate}
              inputMode="decimal"
              error={rate === null ? 'Nhập số từ 0 đến 100' : undefined}
            />
            {!category || changed ? (
              <SelectField
                label="Hiệu lực từ"
                options={startDates(today).map((d) => ({ value: d, label: showDate(d) }))}
                value={from}
                onChange={setFrom}
                hint="Đơn trước ngày này giữ mức hoa hồng cũ."
              />
            ) : null}
            {category?.rates
              .filter((r) => r.from > today)
              .map((r) => (
                <Txt key={r.from} className="text-[16px] leading-[22px] text-muted">
                  Đã hẹn {String(r.rate).replace('.', ',')}% từ {showDate(r.from)}
                </Txt>
              ))}
          </>
        ) : null}
        <Failure>{failure}</Failure>
      </View>
    </Popup>
  );
}

type HideProps = { category: Category; inUse: boolean; onClose: () => void };

export function HideCategoryDialog({ category, inUse, onClose }: HideProps) {
  const { busy, failure, save } = useSave(onClose);
  return (
    <Popup
      visible
      title={`Ẩn nhóm hàng ${category.name}?`}
      onClose={onClose}
      actions={
        <>
          <FlatButton label="Quay lại" onPress={onClose} />
          <FlatButton
            kind="primary"
            label="Ẩn nhóm"
            disabled={busy}
            onPress={() => save(catalogService.setCategoryHidden(category.id, true), 'Đã ẩn nhóm hàng')}
          />
        </>
      }>
      <View className="gap-[16px]">
        <Txt className="text-[16px] leading-[22px]">
          {inUse
            ? 'Nhóm này đang có sản phẩm nên không xóa được, chỉ ẩn được.'
            : 'Nhóm này sẽ không còn trong ô chọn nhóm khi thêm sản phẩm.'}
        </Txt>
        <Txt className="text-[16px] leading-[22px] text-muted">
          Sản phẩm và hóa đơn cũ vẫn giữ nguyên. Có thể hiện lại bất cứ lúc nào.
        </Txt>
        <Failure>{failure}</Failure>
      </View>
    </Popup>
  );
}

export function BrandDialog({ onClose }: { onClose: () => void }) {
  const { brands } = useCatalog();
  const { busy, failure, save } = useSave(onClose);
  const [name, setName] = useState('');
  const [tried, setTried] = useState(false);
  const error = checkCategoryName(name, brands);

  function submit() {
    setTried(true);
    if (!error) void save(catalogService.addBrand(name.trim()), 'Đã thêm thương hiệu');
  }

  return (
    <Popup
      visible
      title="Thêm thương hiệu"
      onClose={onClose}
      actions={
        <>
          <FlatButton label="Hủy" onPress={onClose} />
          <FlatButton kind="primary" label="Lưu thương hiệu" disabled={busy} onPress={submit} />
        </>
      }>
      <View className="gap-[16px]">
        <InputField
          label="Tên thương hiệu"
          value={name}
          onChangeText={setName}
          onSubmitEditing={submit}
          maxLength={80}
          error={(tried && error) || undefined}
        />
        <Failure>{failure}</Failure>
      </View>
    </Popup>
  );
}
