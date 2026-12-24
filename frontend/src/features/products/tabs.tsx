import { useRouter } from 'expo-router';

import { Tabs } from '@/components/ui/choices';

import { useCatalog } from './catalog';

const OPTIONS = [
  { value: 'products', label: 'Sản phẩm' },
  { value: 'groups', label: 'Nhóm và thương hiệu' },
] as const;

/** Hai tab đầu trang Hàng hóa. Nhân viên không có màn nhóm hàng nên không có tab. */
export function ProductTabs({ active }: { active: 'products' | 'groups' }) {
  const router = useRouter();
  if (!useCatalog().canEdit) return null;
  return (
    <Tabs
      label="Hàng hóa"
      options={OPTIONS}
      value={active}
      onChange={(tab) => router.replace(tab === 'products' ? '/admin/products' : '/admin/products/categories')}
    />
  );
}
