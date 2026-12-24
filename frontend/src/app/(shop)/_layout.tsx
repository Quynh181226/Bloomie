import { Redirect, Stack } from 'expo-router';
import { Platform } from 'react-native';

import { CartDrawer } from '@/features/shop/ui/cart-drawer';

/** Website cho khách. App điện thoại chỉ dành cho người trong cửa hàng nên đi thẳng vào phần nội bộ. */
export default function ShopLayout() {
  if (Platform.OS !== 'web') return <Redirect href="/admin" />;
  return (
    <>
      <Stack screenOptions={{ headerShown: false, animation: 'none' }} />
      <CartDrawer />
    </>
  );
}
