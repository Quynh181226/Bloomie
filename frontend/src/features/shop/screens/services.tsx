import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';

import { SERVICES } from '../booking';
import { bookingHref } from '../hrefs';
import { findProduct } from '../store';
import { Art } from '../ui/art';
import { ShopPage } from '../ui/page';
import { Crumbs, Title, Wrap } from '../ui/parts';

/** S-40 Dịch vụ. */
export function ServicesScreen() {
  const router = useRouter();
  return (
    <ShopPage title="Dịch vụ">
      <Wrap className="gap-[16px] pt-[16px] md:gap-[24px] md:pt-[20px]">
        <View className="gap-[16px]">
          <Crumbs items={[]} current="Dịch vụ" />
          <Title level={1}>Dịch vụ tại Bloomie</Title>
        </View>
        <View className="gap-[24px] md:flex-row">
          {SERVICES.map(({ kind, name, about, art, tint }) => (
            <View key={kind} style={{ backgroundColor: tint }} className="flex-row items-start justify-between gap-[16px] rounded-[16px] p-[24px] md:flex-1">
              <View className="min-w-0 flex-1 gap-[8px] md:max-w-[438px]">
                <Title level={2}>{name}</Title>
                <Txt className="text-[16px] leading-[24px]">{about}</Txt>
                <Txt className="text-[16px] leading-[24px] font-semibold">Miễn phí</Txt>
                <View className="mt-[8px] self-start">
                  <RaisedButton kind="secondary" height={44} paddingX={18} label="Đặt lịch" accessibleLabel={`Đặt lịch ${name}`} onPress={() => router.push(bookingHref(kind))} />
                </View>
              </View>
              <View className="h-[96px] w-[80px] shrink-0 md:h-[132px] md:w-[110px]"><Art product={findProduct(art)} /></View>
            </View>
          ))}
        </View>
      </Wrap>
    </ShopPage>
  );
}
