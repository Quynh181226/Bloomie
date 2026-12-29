import type { Href } from 'expo-router';
import { View } from 'react-native';

import { Logo } from '@/components/brand/logo';
import { Txt } from '@/components/ui/txt';

import { HOTLINE, OPEN_HOURS, STORES } from '../info';
import { GoText, Wrap } from './parts';

const COLUMNS: [title: string, links: [label: string, href: Href][]][] = [
  ['Mua hàng', [['Thời trang', '/fashion'], ['Phụ kiện', '/accessories'], ['Mỹ phẩm', '/beauty'], ['Thương hiệu', '/brands'], ['Khuyến mãi', '/sale']]],
  ['Dịch vụ', [['Tất cả dịch vụ', '/services'], ['Đặt lịch tư vấn', '/services/booking'], ['Chọn size', '/size-guide'], ['Cửa hàng và liên hệ', '/stores']]],
  ['Hỗ trợ', [['Tra cứu đơn', '/orders'], ['Giao hàng và thanh toán', '/shipping'], ['Đổi trả', '/returns'], ['Câu hỏi thường gặp', '/faq']]],
  ['Bloomie', [['Về cửa hàng', '/about'], ['Bảo mật và điều khoản', '/terms']]],
];

export function Footer() {
  return (
    <View role="contentinfo" className="bg-ink">
      <Wrap className="gap-[32px] py-[32px] lg:flex-row lg:justify-between lg:py-[48px]">
        <View className="gap-[12px]">
          <Logo width={135} light />
          <Txt className="text-[14px] leading-[20px] text-white">{STORES.length} cửa hàng ở Hà Nội</Txt>
          <Txt className="text-[14px] leading-[20px] text-white">Mở cửa {OPEN_HOURS}, cả tuần</Txt>
          <Txt className="text-[14px] leading-[20px] text-white">{HOTLINE} · Zalo Bloomie</Txt>
        </View>
        <View className="flex-row flex-wrap gap-y-[24px] lg:gap-x-[72px]">
          {COLUMNS.map(([title, links]) => (
            <View key={title} className="w-1/2 gap-[12px] pr-[8px] lg:w-auto lg:pr-0">
              <Txt className="text-[16px] leading-[24px] font-semibold text-white">{title}</Txt>
              {links.map(([label, href]) => (
                <GoText key={label} href={href} className="text-[14px] leading-[20px] text-white">{label}</GoText>
              ))}
            </View>
          ))}
        </View>
      </Wrap>
      <View className="border-t border-main">
        <Wrap className="py-[16px]">
          <Txt className="text-[13px] leading-[19px] text-white">
            Hộ kinh doanh Bloomie · Mã số thuế 0000000000 · Dữ liệu trên trang là giả lập
          </Txt>
        </Wrap>
      </View>
    </View>
  );
}
