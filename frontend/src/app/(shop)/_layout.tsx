import { type ErrorBoundaryProps, Redirect, Stack } from 'expo-router';
import { Platform } from 'react-native';

import { OfflineScreen } from '@/features/shop/screens/errors';
import { CartDrawer } from '@/features/shop/ui/cart-drawer';
import { Fresh, useStartShop } from '@/features/shop/ui/fresh';

/** Trang bị lỗi lúc đang mở thì hiện S-49 thay vì màn trắng. */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return <OfflineScreen onRetry={retry} />;
}

/** Website cho khách. App điện thoại chỉ dành cho người trong cửa hàng nên đi thẳng vào phần nội bộ. */
export default function ShopLayout() {
  if (Platform.OS !== 'web') return <Redirect href="/admin" />;
  return <Shop />;
}

function Shop() {
  useStartShop();
  return (
    <>
      <Stack screenOptions={{ headerShown: false, animation: 'none' }} screenLayout={({ children }) => <Fresh>{children}</Fresh>} />
      <CartDrawer />
    </>
  );
}
