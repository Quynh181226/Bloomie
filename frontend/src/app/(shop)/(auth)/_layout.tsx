import { type Href, Redirect, Slot, useGlobalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AuthScene } from '@/features/auth/scene';
import { safeNext } from '@/features/shop/account';
import { useCustomer, useReady } from '@/features/shop/store';

/** Đăng nhập, đăng ký của khách. Cùng khung mái hiên với nhân viên nhưng là tài khoản khác. */
export default function CustomerAuthLayout() {
  const ready = useReady();
  const customer = useCustomer();
  const { next } = useGlobalSearchParams<{ next?: string }>();
  // Địa chỉ đổi trước khi màn này đóng, nên chỉ đọc `next` lúc chưa đăng nhập.
  const [back, setBack] = useState(next);
  if (!customer && back !== next) setBack(next);
  // Khung cảnh tính theo cỡ màn thật nên chờ trình duyệt chạy, HTML tĩnh chỉ có nền.
  if (!ready) return <View className="flex-1 bg-login" aria-busy />;
  if (customer) return <Redirect href={safeNext(back) as Href} />;
  return (
    <AuthScene>
      <Slot />
    </AuthScene>
  );
}
