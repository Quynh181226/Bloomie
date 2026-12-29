import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { SelectField } from '@/components/ui/choices';
import { type Column, DataTable } from '@/components/ui/data-table';
import { RemoveButton } from '@/components/ui/edit-button';
import { ErrorLine } from '@/components/ui/error-line';
import { InputField, MoneyField } from '@/components/ui/input-field';
import { Page, Panel } from '@/components/ui/page';
import { RaisedButton } from '@/components/ui/raised-button';
import { SwitchRow } from '@/components/ui/switch-row';
import { TextArea } from '@/components/ui/text-area';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';
import { Fact, SideBySide, TextLink } from '@/features/purchasing/parts';
import { sectionOf } from '@/features/shop/sections';
import { DEPARTMENTS } from '@/features/shop/shelf';
import { PhotoPicker, Photos } from '@/features/shop/ui/photo-picker';
import { money } from '@/lib/format';
import { useRun } from '@/lib/use-run';

import { Ask, Hint, LookBadge, ProductPicture, Text, Waiting, WebsiteTabs } from './parts';
import { ProductPicker } from './product-picker';
import { type Saved, useRead } from './provider';
import { hasPicture, INDUSTRY_LABELS, isBoss, matches, PRODUCT_LOOK, productState, shownName, SPEC_NAMES } from './rules';
import { webAdmin } from './service';
import type { WebProduct } from './types';

const TITLE = 'Website';
const ALL = 'ALL';
const INDUSTRIES = [{ value: ALL, label: 'Tất cả' }, ...Object.entries(INDUSTRY_LABELS).map(([value, label]) => ({ value, label }))];
const STATES = [{ value: ALL, label: 'Tất cả' }, ...Object.entries(PRODUCT_LOOK).map(([value, { label }]) => ({ value, label }))];
const MAX_PHOTOS = 8;
const productHref = (id: string) => `/admin/website/product?id=${id}` as Href;

/** W-33 · Hàng đang bán trên website (FR-WEB-12). */
export function WebProductList() {
  const router = useRouter();
  const { user } = useSession();
  const { data, loading, error } = useRead('products');
  const [text, setText] = useState('');
  const [industry, setIndustry] = useState<string>(ALL);
  const [state, setState] = useState<string>(ALL);
  const [picking, setPicking] = useState(false);
  const products = data ?? [];
  const boss = isBoss(user?.roles ?? []);
  const found = products.filter(
    (p) => matches(text, p.name, p.webName, p.category) && (industry === ALL || p.industry === industry) && (state === ALL || productState(p) === state),
  );
  const link = (p: WebProduct) => <TextLink label={shownName(p)} name={`${boss ? 'Sửa' : 'Xem'} ${shownName(p)}`} onPress={() => router.push(productHref(p.id))} />;
  const badge = (p: WebProduct) => <LookBadge look={PRODUCT_LOOK[productState(p)]} />;
  const picture = (p: WebProduct) => (
    <View className="py-[4px]">
      <ProductPicture product={p} />
    </View>
  );

  const columnsFor = (compact: boolean): Column<WebProduct>[] =>
    compact
      ? [
          { key: 'picture', title: 'Ảnh', width: 62, render: picture },
          {
            key: 'name', title: 'Sản phẩm', width: 200, grow: true,
            render: (p) => (
              <View className="pb-[8px]">
                {link(p)}
                <Txt className="pb-[6px] text-[14px] leading-[20px] text-muted">{`${money(p.price)} · còn ${p.available}`}</Txt>
                {badge(p)}
              </View>
            ),
          },
        ]
      : [
          { key: 'picture', title: 'Ảnh', width: 62, render: picture },
          { key: 'name', title: 'Tên', width: 220, grow: true, render: link },
          { key: 'category', title: 'Nhóm', width: 130, render: (p) => p.category },
          { key: 'price', title: 'Giá', width: 120, align: 'right', render: (p) => money(p.price) },
          { key: 'available', title: 'Khả dụng', width: 90, align: 'right', render: (p) => p.available },
          { key: 'photos', title: 'Số ảnh', width: 76, align: 'right', render: (p) => p.photos.length },
          { key: 'state', title: 'Trạng thái', width: 140, render: badge },
        ];

  return (
    <Page
      title={TITLE}
      actions={boss ? <RaisedButton label="Đăng sản phẩm" height={53} paddingX={20} onPress={() => setPicking(true)} /> : null}>
      {(inner) => (
        <>
          <WebsiteTabs active="products" />
          <View className="flex-row flex-wrap items-end gap-[12px]">
            <View style={{ flexGrow: 1, flexBasis: inner < 700 ? '100%' : 240 }}>
              <InputField label="Tìm sản phẩm" placeholder="Tên hoặc nhóm hàng" autoCapitalize="none" value={text} onChangeText={setText} />
            </View>
            <View style={{ width: 170 }}>
              <SelectField label="Ngành" options={INDUSTRIES} value={industry} onChange={setIndustry} />
            </View>
            <View style={{ width: 170 }}>
              <SelectField label="Trạng thái" options={STATES} value={state} onChange={setState} />
            </View>
          </View>
          <DataTable
            label="Hàng trên website" columns={columnsFor(inner < 845)} rows={found} rowKey={(p) => p.id} loading={loading} error={error}
            empty={products.length ? 'Không có sản phẩm nào khớp.' : 'Chưa có hàng hóa nào. Thêm ở mục Hàng hóa trước.'}
          />
          <Hint>Số khả dụng là hàng ở Kho tổng. Giá bán lấy từ mục Hàng hóa.</Hint>
          {picking ? (
            <ProductPicker
              title="Đăng món nào?" products={products.filter((p) => !p.online && !p.hidden)} empty="Mọi món đang bán đều đã có trên website. Thêm hàng mới ở mục Hàng hóa."
              onPick={(p) => router.push(productHref(p.id))} onClose={() => setPicking(false)}
            />
          ) : null}
        </>
      )}
    </Page>
  );
}

/** W-33 · Ảnh, chữ và bật tắt của một sản phẩm trên website. */
export function WebProductPage() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { user } = useSession();
  const { data, loading, error, saved } = useRead('products');
  const product = data?.find((p) => p.id === id);
  if (!product) return <Waiting title={TITLE} loading={loading} error={error} missing="Không tìm thấy sản phẩm này. Mở lại từ danh sách nhé." />;
  // Lưu xong ảnh có mã mới, dựng lại biểu mẫu để không gửi lại ảnh cũ.
  return <ProductForm key={product.id + product.photos.join()} product={product} canEdit={isBoss(user?.roles ?? [])} saved={saved} />;
}

type Spec = { key: number; name: string; value: string };
const specsOf = (product: WebProduct): Spec[] => {
  const now = product.details.specs ?? [];
  const names = [...new Set([...now.map(([name]) => name), ...SPEC_NAMES[product.industry]])];
  return names.map((name, key) => ({ key, name, value: now.find(([n]) => n === name)?.[1] ?? '' }));
};

function ProductForm({ product, canEdit, saved }: { product: WebProduct; canEdit: boolean; saved: Saved }) {
  const { busy, failure, run } = useRun();
  const [name, setName] = useState(product.webName ?? '');
  const [description, setDescription] = useState(product.description);
  const [photos, setPhotos] = useState(product.photos);
  const [kind, setKind] = useState(product.details.kind ?? null);
  const [specs, setSpecs] = useState(() => specsOf(product));
  const [was, setWas] = useState(product.was);
  const [isNew, setNew] = useState(product.isNew);
  const [reviewsOn, setReviews] = useState(product.reviewsOn);
  const [online, setOnline] = useState(product.online);
  const [hiding, setHiding] = useState(false);
  const [tried, setTried] = useState(false);
  const kinds = sectionOf(DEPARTMENTS[product.industry]).groups.flatMap((g) => g.kinds.map((value) => ({ value, label: `${g.name} · ${value}` })));
  const noPhoto = !hasPicture({ photos, details: product.details });
  const cheap = was !== null && was <= product.price;
  const setSpec = (key: number, next: Partial<Spec>) => setSpecs(specs.map((s) => (s.key === key ? { ...s, ...next } : s)));

  function save(show: boolean) {
    setTried(true);
    if (cheap || (show && (noPhoto || !kind))) return;
    void run(async () => {
      const filled = specs.filter((s) => s.name.trim() && s.value.trim()).map((s): [string, string] => [s.name.trim(), s.value.trim()]);
      const material = filled.find(([n]) => n === 'Chất liệu')?.[1];
      await webAdmin.saveProduct(product.id, {
        webName: name.trim() || null, description: description.trim(), was, isNew, reviewsOn, online: show, photos,
        details: { ...product.details, ...(kind && { kind }), specs: filled, ...(material && !product.details.material && { material }) },
      });
      await saved(show ? 'Đã lưu, khách thấy ngay trên website' : 'Đã lưu nháp, khách chưa thấy');
    }, () => {
      setOnline(show);
      setTried(false);
    });
  }

  const state = productState(product);
  return (
    <Page
      title={shownName(product)}
      actions={
        <View className="flex-row flex-wrap items-center gap-[12px]">
          <LookBadge look={PRODUCT_LOOK[state]} />
          {canEdit && product.online ? <RaisedButton label="Ẩn khỏi website" kind="danger" height={53} paddingX={20} onPress={() => setHiding(true)} /> : null}
          {canEdit && !online ? <RaisedButton label="Lưu nháp" kind="secondary" height={53} paddingX={20} busy={busy} onPress={() => save(false)} /> : null}
          {canEdit ? <RaisedButton label={product.online ? 'Lưu' : 'Đăng lên website'} height={53} paddingX={20} busy={busy} onPress={() => save(true)} /> : null}
        </View>
      }>
      {(inner) => (
        <>
          {failure ? <ErrorLine>{failure}</ErrorLine> : null}
          <SideBySide
            inner={inner}
            main={
              <>
                <Panel title={`Ảnh (${photos.length}/${MAX_PHOTOS})`}>
                  {canEdit ? (
                    <PhotoPicker photos={photos} onChange={setPhotos} max={MAX_PHOTOS} longSide={1200} urlOf={webAdmin.photoUrl} />
                  ) : (
                    <View className="flex-row flex-wrap gap-[12px]">
                      <Photos photos={photos.map(webAdmin.photoUrl)} label="Ảnh sản phẩm" />
                    </View>
                  )}
                  {tried && noPhoto ? <ErrorLine>Cần ít nhất một ảnh mới đăng được. Bạn thêm ảnh hoặc bấm Lưu nháp.</ErrorLine> : null}
                  <Hint>Ảnh đầu tiên là ảnh đại diện ở danh mục và giỏ hàng.</Hint>
                </Panel>
                <Panel title="Chữ trên website">
                  <InputField label="Tên hiện trên website" placeholder={product.name} readOnly={!canEdit} maxLength={160} value={name} onChangeText={setName} hint="Để trống thì dùng tên ở Hàng hóa" />
                  <SelectField label="Nhóm trên website" options={kinds} value={kind} onChange={setKind} disabled={!canEdit} error={tried && !kind ? 'Chọn nhóm để khách tìm thấy món này' : undefined} />
                  <TextArea label="Mô tả" readOnly={!canEdit} maxLength={4000} value={description} onChangeText={setDescription} />
                </Panel>
                <Panel title="Thông tin sản phẩm" action={canEdit ? <TextLink label="Thêm dòng" onPress={() => setSpecs([...specs, { key: Math.max(-1, ...specs.map((s) => s.key)) + 1, name: '', value: '' }])} /> : null}>
                  {specs.map((s) => (
                    <View key={s.key} className="flex-row items-end gap-[8px]">
                      <View style={{ width: inner < 700 ? 120 : 190 }}>
                        <InputField label="Mục" readOnly={!canEdit} maxLength={40} value={s.name} onChangeText={(next) => setSpec(s.key, { name: next })} />
                      </View>
                      <View className="flex-1">
                        <InputField label="Nội dung" accessibilityLabel={`Nội dung, ${s.name || 'dòng mới'}`} readOnly={!canEdit} maxLength={300} value={s.value} onChangeText={(value) => setSpec(s.key, { value })} />
                      </View>
                      {canEdit ? <RemoveButton label={`Bỏ dòng ${s.name || 'mới'}`} onPress={() => setSpecs(specs.filter((one) => one.key !== s.key))} /> : null}
                    </View>
                  ))}
                  <Hint>Dòng để trống không hiện cho khách.</Hint>
                </Panel>
              </>
            }
            side={
              <>
                <Panel title="Hiển thị">
                  {canEdit ? (
                    <>
                      <SwitchRow label="Gắn nhãn Mới" hint="Hiện ở trang Hàng mới" value={isNew} onChange={setNew} />
                      <SwitchRow label="Cho khách đánh giá" value={reviewsOn} onChange={setReviews} />
                      <MoneyField
                        label="Giá trước khi giảm (không bắt buộc)" value={was} onChange={setWas} hint="Có giá này thì website hiện giá gạch và nhãn giảm"
                        error={tried && cheap ? `Phải cao hơn giá bán ${money(product.price)}` : undefined}
                      />
                    </>
                  ) : (
                    <>
                      <Fact label="Nhãn Mới">{isNew ? 'Có' : 'Không'}</Fact>
                      <Fact label="Đánh giá">{reviewsOn ? 'Đang mở' : 'Đang tắt'}</Fact>
                    </>
                  )}
                </Panel>
                <Panel title="Lấy từ Hàng hóa">
                  <Fact label="Tên">{product.name}</Fact>
                  <Fact label="Nhóm">{product.category}</Fact>
                  <Fact label="Giá bán">{money(product.price)}</Fact>
                  <Fact label="Khả dụng">{product.available}</Fact>
                  {product.slug ? <Fact label="Địa chỉ">{`/products/${product.slug}`}</Fact> : null}
                </Panel>
              </>
            }
          />
          {hiding ? <HideDialog product={product} saved={saved} onClose={() => setHiding(false)} onHidden={() => setOnline(false)} /> : null}
        </>
      )}
    </Page>
  );
}

function HideDialog({ product, saved, onClose, onHidden }: { product: WebProduct; saved: Saved; onClose: () => void; onHidden: () => void }) {
  const { busy, failure, run } = useRun();
  const hide = () =>
    void run(async () => {
      await webAdmin.hideProduct(product.id);
      await saved(`Đã ẩn ${shownName(product)}`);
    }, () => {
      onHidden();
      onClose();
    });
  return (
    <Ask title={`Ẩn ${shownName(product)} khỏi website?`} yes="Ẩn" danger busy={busy} failure={failure} onYes={hide} onClose={onClose}>
      <Text>Khách không tìm và không đặt được món này nữa. Đơn đã đặt vẫn giao. Ở quầy vẫn bán bình thường.</Text>
    </Ask>
  );
}
