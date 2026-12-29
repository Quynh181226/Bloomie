import { type Href, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { money } from '@/lib/format';
import { colors } from '@/theme';

import { HOTLINE, STORES } from '../info';
import { deliveryDays, SHIPPING, weightOf } from '../rules';
import { SHOE_LENGTHS, SIZE_CHARTS } from '../sizes';
import { BRANDS, findProduct, PRODUCTS, SITE, useCustomer } from '../store';
import type { Department } from '../types';
import { Art } from '../ui/art';
import { Block, FactTable, HelpPage, Para, SizeTable } from '../ui/help-page';
import { GoText, Notice } from '../ui/parts';

const cm = (value: number) => String(value).replace('.', ',');
const { tops, bottoms } = SIZE_CHARTS;

/** S-42 Hướng dẫn chọn size. */
export function SizeGuideScreen() {
  return (
    <HelpPage title="Chọn size">
      <Block title="Áo và đầm">
        <SizeTable
          label="Size áo và đầm"
          columns={tops.columns.map(({ name, desktopOnly }) => ({ name: `${name} (cm)`, short: name, desktopOnly }))}
          rows={Object.entries(tops.rows).map(([size, row]) => [size, row.map(cm)])}
        />
      </Block>
      <Block title="Quần và chân váy">
        <SizeTable
          label="Size quần và chân váy"
          columns={[...bottoms.columns.map(({ name }) => ({ name: `${name} (cm)`, short: name === 'Dài quần' ? 'Dài' : name })), { name: 'Cân nặng', desktopOnly: true }]}
          rows={Object.entries(bottoms.rows).map(([size, row]) => [size, [...row.map(cm), weightOf(size)]])}
        />
      </Block>
      <Block title="Giày">
        <SizeTable label="Size giày" columns={SHOE_LENGTHS.map(([name]) => ({ name }))} rows={[['Dài chân', SHOE_LENGTHS.map(([, length]) => cm(length))]]} />
      </Block>
      <Notice tone="info">Số đo tính bằng cm. Ở giữa hai size thì chọn size lớn hơn.</Notice>
      <Block title="Nhẫn và vòng tay">
        <Para>Quấn một sợi chỉ quanh ngón hoặc cổ tay, đo chiều dài rồi nhắn cửa hàng.</Para>
      </Block>
    </HelpPage>
  );
}

const days = (province: string) => deliveryDays(province).join(' – ');

/** S-43 Giao hàng và thanh toán. */
export function ShippingScreen() {
  return (
    <HelpPage title="Giao hàng và thanh toán">
      <Block title="Phí và thời gian giao">
        <FactTable
          label="Phí và thời gian giao"
          rows={[
            [SHIPPING.capital, `${days(SHIPPING.capital)} ngày, ${money(SHIPPING.capitalFee)}`],
            ['Tỉnh khác', SITE.nationwide ? `${days('')} ngày, ${money(SHIPPING.otherFee)}` : 'Chưa giao'],
            [`Đơn từ ${money(SHIPPING.freeFrom)}`, SITE.nationwide ? 'Miễn phí toàn quốc' : 'Miễn phí giao'],
          ]}
        />
      </Block>
      <Block title="Thanh toán">
        <FactTable
          label="Thanh toán"
          rows={[
            ...(SITE.cod ? [['Khi nhận hàng (COD)', 'Kiểm hàng rồi trả tiền mặt cho người giao'] as [string, string]] : []),
            ...(SITE.transfer ? [['Chuyển khoản', 'Quét mã QR. Bloomie nhận được tiền mới giữ hàng'] as [string, string]] : []),
          ]}
        />
      </Block>
      <Block title="Hủy đơn">
        <Para>Tự hủy trên web được tới trước khi giao đi. Đơn đã trả tiền được hoàn đủ trong 1 – 3 ngày làm việc.</Para>
      </Block>
    </HelpPage>
  );
}

/** S-44 Quy định đổi trả, theo BR-05 và BR-37. */
export function ReturnPolicyScreen() {
  const router = useRouter();
  const customer = useCustomer();
  return (
    <HelpPage title="Đổi trả">
      <FactTable
        label="Món nào đổi trả được"
        rows={[
          ['Quần áo, túi, giày', 'Nhận đổi trả khi còn tem mác, chưa dùng'],
          ['Trang sức, kính, mũ, khăn', 'Nhận đổi trả khi còn tem mác; bông tai đã đeo thì không nhận'],
          ['Mỹ phẩm chưa mở nắp', 'Nhận đổi trả khi còn niêm phong'],
          ['Mỹ phẩm đã mở nắp', 'Không nhận, trừ khi hàng lỗi'],
          ['Đồ lót, hàng xả kho', 'Chỉ nhận khi hàng lỗi'],
          ['Hàng lỗi, giao sai', 'Đổi món mới hoặc hoàn tiền, cửa hàng trả phí giao'],
        ]}
      />
      <Notice tone="info">
        {`Mua trên website: ${SITE.refundDays} ngày từ khi nhận. Mua tại cửa hàng: hoàn tiền trong ngày, đổi món ${SITE.exchangeDays} ngày. Tiền hoàn chuyển khoản, chậm nhất 3 ngày làm việc.`}
      </Notice>
      <Block title="Ba bước đổi trả">
        <Para>1. Mở đơn đã nhận, bấm Đổi trả rồi chọn món. Web tính sẵn số tiền hoàn.</Para>
        <Para>2. Chờ cửa hàng duyệt, trong {SITE.replyHours} giờ.</Para>
        <Para>3. Mang tới cửa hàng hoặc gửi qua đơn vị giao.</Para>
        <Para>Trả bớt đơn có mã giảm: phần giữ lại dưới mức của mã thì mã hết tác dụng.</Para>
      </Block>
      <View className="self-start">
        {/* Khách không có tài khoản thì tìm đơn bằng mã và số điện thoại. */}
        <RaisedButton label="Mở đơn của tôi" onPress={() => router.push(customer ? '/account' : '/orders')} />
      </View>
    </HelpPage>
  );
}

const QUESTIONS: { ask: string; answer: string; link?: [label: string, href: Href] }[] = [
  { ask: 'Mua có cần tài khoản không?', answer: 'Không. Chỉ cần tên, số điện thoại và địa chỉ. Đăng nhập thì xem lại được mọi đơn.' },
  { ask: 'Mua ở cửa hàng có xem lại trên web được không?', answer: 'Có, nếu lúc mua bạn đọc số điện thoại. Hóa đơn hiện trong Tài khoản.' },
  { ask: 'Hàng trên web và ở cửa hàng có giống nhau không?', answer: 'Không hẳn. Web bán hàng ở kho riêng, mỗi cửa hàng nhập hàng theo khách ở đó.' },
  { ask: 'Mỹ phẩm còn hạn bao lâu?', answer: 'Trang của từng món ghi hạn dùng của lô đang bán. Lô hết hạn không được bán.' },
  { ask: 'Không biết mặc size nào?', answer: 'Ở trang của món đồ, bấm Bảng size rồi nhập chiều cao, cân nặng thì web gợi ý size. Vẫn phân vân thì nhắn cửa hàng.', link: ['Xem số đo từng size', '/size-guide'] },
  { ask: 'Đổi địa chỉ sau khi đặt được không?', answer: 'Đơn chưa giao đi thì bạn hủy trên web rồi đặt lại với địa chỉ mới. Đơn đã giao đi thì không đổi được.', link: ['Tra cứu đơn', '/orders'] },
  { ask: 'Có giao trong ngày không?', answer: `Chưa có. Hà Nội giao trong ${days(SHIPPING.capital)} ngày, tỉnh khác ${days('')} ngày.` },
];

/** S-45 Câu hỏi thường gặp. Ba câu đầu mở sẵn như trên Figma. */
export function FaqScreen() {
  const router = useRouter();
  return (
    <HelpPage title="Câu hỏi thường gặp">
      <View>{QUESTIONS.map((item, i) => <Question key={item.ask} {...item} start={i < 3} />)}</View>
      <View className="self-start">
        <RaisedButton kind="secondary" icon={<Icon name="chat" size={18} strokeWidth={1.8} />} label="Hỏi cửa hàng" onPress={() => router.push('/stores')} />
      </View>
    </HelpPage>
  );
}

function Question({ ask, answer, link, start }: (typeof QUESTIONS)[number] & { start: boolean }) {
  const [open, setOpen] = useState(start);
  return (
    <View className="border-b border-card-line">
      <Pressable role="button" aria-expanded={open} onPress={() => setOpen(!open)} style={{ outlineColor: colors.main }} className="min-h-[56px] flex-row items-center justify-between gap-[16px] rounded-[8px] py-[16px]">
        <Txt className="min-w-0 shrink text-[16px] leading-[24px] font-semibold">{ask}</Txt>
        <Icon name={open ? 'minus' : 'plus'} size={20} strokeWidth={1.8} />
      </Pressable>
      {open ? (
        <View className="-mt-[8px] gap-[4px] pb-[16px]">
          <Para>{answer}</Para>
          {link ? <GoText href={link[1]}>{link[0]}</GoText> : null}
        </View>
      ) : null}
    </View>
  );
}

const GROUPS: { department: Department; name: string; art: string; tint: string }[] = [
  { department: 'fashion', name: 'thời trang', art: 'vay-hoa-midi', tint: '#ECEDF3' },
  { department: 'accessories', name: 'phụ kiện', art: 'tui-deo-cheo-ban-nguyet', tint: '#F5DCE0' },
  { department: 'beauty', name: 'mỹ phẩm', art: 'serum-vitamin-c', tint: '#F5F0E6' },
];

/** S-46 Về cửa hàng. */
export function AboutScreen() {
  const router = useRouter();
  return (
    <HelpPage title="Về Bloomie">
      <Txt className="text-[16px] leading-[24px] md:text-[18px] md:leading-[28px]">
        Bloomie bán quần áo, phụ kiện và mỹ phẩm của {BRANDS.length} nhãn hàng, có {STORES.length} cửa hàng ở Hà Nội. Mua ở cửa hàng hay trên web đều một giá.
      </Txt>
      <View className="flex-row flex-wrap gap-[16px]">
        {GROUPS.map(({ department, name, art, tint }) => (
          <View key={department} className="w-[47%] gap-[8px] md:w-auto md:flex-1">
            <View className="h-[130px] items-center justify-center rounded-[12px] md:h-[240px]" style={{ backgroundColor: tint }}>
              <View className="aspect-[236/283] h-[84%]"><Art product={findProduct(art) ?? PRODUCTS.find((p) => p.department === department)} /></View>
            </View>
            <Txt className="text-[14px] leading-[20px] font-semibold">{PRODUCTS.filter((p) => p.department === department).length} sản phẩm {name}</Txt>
          </View>
        ))}
      </View>
      <Block title="Chọn hàng thế nào">
        <Para>Mỹ phẩm chỉ nhận lô còn hạn, ghi số lô và hạn dùng. Quần áo, phụ kiện kiểm từng món trước khi lên kệ.</Para>
      </Block>
      <View className="flex-row flex-wrap gap-[12px]">
        <RaisedButton label="Ghé cửa hàng" onPress={() => router.push('/stores')} />
        <RaisedButton kind="secondary" label="Xem nhãn hàng" onPress={() => router.push('/brands')} />
      </View>
    </HelpPage>
  );
}

/** S-48 Bảo mật và điều khoản. */
export function TermsScreen() {
  return (
    <HelpPage title="Bảo mật và điều khoản">
      <Block title="Cửa hàng lưu gì"><Para>Tên, số điện thoại, địa chỉ giao, đơn đã mua, size và loại da nếu bạn điền.</Para></Block>
      <Block title="Dùng để làm gì"><Para>Giao hàng, đổi trả, báo khi có hàng. Tin khuyến mãi chỉ gửi khi bạn đồng ý.</Para></Block>
      <Block title="Ai xem được"><Para>Nhân viên xử lý đơn và đơn vị giao hàng. Không bán cho bên khác.</Para></Block>
      <Block title="Quyền của bạn"><Para>Xem, sửa hoặc xóa trong Hồ sơ, hoặc gọi {HOTLINE}.</Para></Block>
      <Block title="Mua hàng"><Para>Giá đã gồm thuế. Trả khi nhận thì giữ hàng ngay khi đặt. Chuyển khoản thì nhận được tiền mới giữ hàng; hết hàng thì hoàn đủ.</Para></Block>
    </HelpPage>
  );
}
