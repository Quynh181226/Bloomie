import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { Logo } from '@/components/brand/logo';
import { Icon } from '@/components/ui/icon';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { colors } from '@/theme';

import { HOTLINE } from '../info';
import { useReady } from '../store';
import { ShopPage, useTitle } from '../ui/page';
import { Title, Wrap } from '../ui/parts';

/** Hai chiếc giày cùng bên chân trái, lấy từ Figma S-49. */
const SHOE = `<path d="M4 5.1C11.9 8.5 19.3 6.8 26.1 0l23.8 22.1c17 2.3 30 6.8 39.1 13.6 3.4 3.4 4.5 7.4 3.4 11.9H4C1.7 32.9 1.7 18.7 4 5.1z" fill="#DCDFE5"/>
<path d="M4 5.1C11.9 8.5 19.3 6.8 26.1 0l6.8 6.8C23.8 15.9 13.9 19.8 3.1 18.7L4 5.1z" fill="#C8C9CB"/><path d="M68.6 27.2c11.3 2.3 18.7 6.2 22.1 11.9 1.1 3.4 1.4 6.2.8 8.5h-28c-1.1-7.9.6-14.7 5.1-20.4z" fill="#F3F3F5"/>
<rect x=".6" y="45.9" width="93.5" height="10.2" rx="5.1" fill="white" stroke="#C9CDD6" stroke-width="1.2"/><path d="m34.6 11.9 10.2 8.5M39.7 8.5l10.2 10.2M29.5 15.3l10.2 8.5" stroke="white" stroke-width="2.55"/><path d="M14.2 37.4c13.6 0 24.9-3.4 34-10.2" stroke="#A3A4A5" stroke-width="2.55"/>`;
const SHOES = `<svg viewBox="0 0 114 125" fill="none" stroke-linecap="round">${SHOE}<g transform="translate(19 68)">${SHOE}</g></svg>`;

function Message({ art, title, note, children }: { art: ReactNode; title: string; note: string; children?: ReactNode }) {
  return (
    <Wrap className="items-center gap-[24px] py-[64px] md:py-[104px]">
      {art}
      <Title level={1}>{title}</Title>
      <Txt className="text-center text-[16px] leading-[24px] text-muted">{note}</Txt>
      {children}
    </Wrap>
  );
}

/** S-49 Không có trang này: địa chỉ sai hoặc món đã gỡ. */
export function MissingScreen() {
  const router = useRouter();
  return (
    <ShopPage title="Không có trang này">
      <Message art={<SvgXml aria-hidden width={114} height={125} xml={SHOES} />} title="Không có trang này" note="Đường dẫn sai hoặc sản phẩm đã ngừng bán.">
        <View className="gap-[12px] md:flex-row">
          <RaisedButton label="Về trang chủ" onPress={() => router.push('/')} />
          <RaisedButton kind="secondary" label="Tìm sản phẩm" onPress={() => router.push('/search')} />
        </View>
      </Message>
    </ShopPage>
  );
}

/** Món hoặc nhãn chưa có trong trang: có thể vừa đăng, nên chờ hỏi xong server rồi mới báo không có. */
export const UnknownScreen = () => (useReady() ? <MissingScreen /> : <LoadingScreen />);
export const LoadingScreen = () => <ShopPage><View className="h-[640px]" aria-busy /></ShopPage>;

/** S-49 Mất kết nối, cũng hiện khi một trang bị lỗi lúc đang mở. */
export function OfflineScreen({ onRetry }: { onRetry?: () => void }) {
  return (
    <ShopPage title="Chưa tải được trang">
      <Message art={<Icon name="alert" size={72} color={colors.amber} strokeWidth={1.4} />} title="Chưa tải được trang" note="Kiểm tra mạng rồi thử lại. Giỏ hàng vẫn còn.">
        <RaisedButton label="Thử lại" onPress={onRetry ?? (() => window.location.reload())} />
      </Message>
    </ShopPage>
  );
}

/** S-49 Đang tạm nghỉ, hiện khi Chủ bấm Tạm đóng website ở W-36. */
export function ClosedScreen({ until = '06:00' }: { until?: string }) {
  useTitle('Web tạm nghỉ');
  return (
    <View role="main" className="min-h-screen flex-1 items-center gap-[24px] bg-login px-[16px] pt-[216px]">
      <Logo width={130} />
      <Title level={1}>Web tạm nghỉ đến {until}</Title>
      <Txt className="text-center text-[16px] leading-[24px]">Cần hỏi về đơn đã đặt, gọi {HOTLINE}.</Txt>
    </View>
  );
}
