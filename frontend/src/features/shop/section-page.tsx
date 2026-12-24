import type { Metadata } from 'expo-router/server';

import { ListScreen } from './screens/list';
import { MissingScreen } from './screens/missing';
import { sectionOf } from './sections';
import { PRODUCTS } from './store';
import type { Department } from './types';
import { pageTitle } from './ui/page';

const NOTES: Partial<Record<Department, string>> = { beauty: 'Mỗi sản phẩm ghi rõ hạn dùng của lô đang bán.' };

/** Trang của một ngành hoặc một nhóm trong ngành. Đổi nhóm thì dựng lại để bỏ trạng thái của nhóm cũ. */
export function SectionPage({ department, group }: { department: Department; group?: string }) {
  const section = sectionOf(department);
  const current = section.groups.find((g) => g.slug === group);
  if (group && !current) return <MissingScreen />;
  return (
    <ListScreen
      key={group}
      title={current?.name ?? section.name}
      note={NOTES[department]}
      section={section}
      group={group}
      products={PRODUCTS.filter((p) => p.department === department && (!group || p.group === group))}
    />
  );
}

export const groupParams = (department: Department) => sectionOf(department).groups.map((g) => ({ group: g.slug }));

export function sectionMetadata(department: Department, group?: string | string[]): Metadata {
  const section = sectionOf(department);
  const current = section.groups.find((g) => g.slug === group);
  const kinds = current ? current.kinds : section.groups.map((g) => g.name);
  return { title: pageTitle(current?.name ?? section.name), description: `${kinds.join(', ')} ở Bloomie, giao tận nhà trên toàn quốc.` };
}
