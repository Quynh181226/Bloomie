import { useLocalSearchParams } from 'expo-router';
import type { Metadata } from 'expo-router/server';

import { PENDING } from '@/features/shop/pending';
import { MissingScreen } from '@/features/shop/screens/missing';
import { PRODUCTS } from '@/features/shop/store';
import { slugOf } from '@/lib/slug';

/** `brands/linen-nha` cũng chưa làm, dùng tên trang cha. */
const nameOf = (page: string | string[] = []) => {
  const path = [page].flat();
  return PENDING[path.join('/')] ?? (path[0] === 'brands' && path.length === 2 ? PENDING.brands : undefined);
};

export const generateStaticParams = () => [
  ...Object.keys(PENDING).map((path) => ({ page: path.split('/') })),
  ...[...new Set(PRODUCTS.map((p) => slugOf(p.brand)))].map((brand) => ({ page: ['brands', brand] })),
];

export function generateMetadata(_: unknown, { page }: Record<string, string | string[]>): Metadata {
  return { title: `${nameOf(page) ?? 'Không tìm thấy trang'} | Bloomie`, robots: { index: false } };
}

export default function PendingPage() {
  const { page } = useLocalSearchParams<{ page: string[] }>();
  return <MissingScreen name={nameOf(page)} />;
}
