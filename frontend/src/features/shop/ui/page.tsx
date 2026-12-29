import { useFocusEffect } from 'expo-router';
import { type ReactNode, useCallback } from 'react';
import { ScrollView, View } from 'react-native';

import { Footer } from './footer';
import { Header, TopBar } from './header';

/** Tên trên thẻ trình duyệt. */
export const pageTitle = (title: string) => `${title} | Bloomie`;
export const HOME_TITLE = 'Bloomie | Thời trang, phụ kiện và mỹ phẩm';

/** `generateMetadata` chỉ ghi tên vào HTML tĩnh, nên chuyển trang trong web thì đặt lại tên ở đây. */
export function useTitle(title?: string) {
  useFocusEffect(
    useCallback(() => {
      document.title = title ? pageTitle(title) : HOME_TITLE;
    }, [title]),
  );
}

/** Khung của mọi trang cho khách: thanh trên, đầu trang dính, nội dung, chân trang. */
export function ShopPage({ title, children }: { title?: string; children: ReactNode }) {
  useTitle(title);
  return (
    <ScrollView stickyHeaderIndices={[1]} className="flex-1 bg-login" contentContainerClassName="min-h-full">
      <TopBar />
      <Header />
      <View role="main" className="grow pb-[24px] md:pb-[40px]">{children}</View>
      <Footer />
    </ScrollView>
  );
}
