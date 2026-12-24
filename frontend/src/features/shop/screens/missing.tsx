import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';

import { ShopPage } from '../ui/page';
import { Title, Wrap } from '../ui/parts';

/** Có tên là trang chưa làm, không có tên là địa chỉ sai. */
export function MissingScreen({ name }: { name?: string }) {
  const router = useRouter();
  return (
    <ShopPage title={name ?? 'Không tìm thấy trang'}>
      <Wrap className="items-center gap-[16px] py-[96px]">
        <Title level={1}>{name ?? 'Không tìm thấy trang'}</Title>
        <Txt className="text-center text-[16px] leading-[24px] text-muted">
          {name ? 'Trang này chưa làm.' : 'Địa chỉ này không có hoặc món hàng đã ngừng bán.'}
        </Txt>
        <View><RaisedButton label="Về trang chủ" onPress={() => router.push('/')} /></View>
      </Wrap>
    </ShopPage>
  );
}
