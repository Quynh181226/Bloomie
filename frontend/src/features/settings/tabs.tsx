import { type Href, useRouter } from 'expo-router';

import { Tabs } from '@/components/ui/choices';

const OPTIONS = [
  { value: '/admin/settings', label: 'Cửa hàng và máy quầy' },
  { value: '/admin/settings/roles', label: 'Vai trò' },
  { value: '/admin/settings/holidays', label: 'Ngày lễ' },
  { value: '/admin/settings/returns', label: 'Đổi trả' },
] as const satisfies { value: Href; label: string }[];

export function SettingsTabs({ active }: { active: (typeof OPTIONS)[number]['value'] }) {
  const router = useRouter();
  return <Tabs label="Cài đặt" options={OPTIONS} value={active} onChange={(tab) => router.replace(tab)} />;
}
