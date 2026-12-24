import type { Href } from 'expo-router';

import type { IconName } from '@/components/ui/icons';
import type { Role, User } from '@/features/auth/types';

export type MenuItem = {
  slug: string;
  label: string;
  icon: IconName;
  roles: Role[];
  /** Chỉ có ở cửa hàng: kho tổng không có quầy thu ngân (D-065). */
  storeOnly?: boolean;
};

const ALL: Role[] = ['owner', 'manager', 'staff'];
const LEADS: Role[] = ['owner', 'manager'];

/** Menu quản trị, vai trò theo sitemap.md mục 2. Server vẫn kiểm quyền mỗi lần gọi (Q1). */
export const MENU: MenuItem[] = [
  { slug: 'dashboard', label: 'Tổng quan', icon: 'home', roles: LEADS },
  { slug: 'sales', label: 'Bán hàng', icon: 'cart', roles: ALL, storeOnly: true },
  { slug: 'orders', label: 'Đơn website', icon: 'chat', roles: ALL },
  { slug: 'website', label: 'Website', icon: 'globe', roles: ALL },
  { slug: 'customers', label: 'Khách hàng', icon: 'user', roles: ALL },
  { slug: 'products', label: 'Hàng hóa', icon: 'tag', roles: ALL },
  { slug: 'inventory', label: 'Kho', icon: 'box', roles: ALL },
  { slug: 'purchasing', label: 'Mua hàng', icon: 'truck', roles: ALL },
  { slug: 'staff', label: 'Nhân sự', icon: 'users', roles: LEADS },
  { slug: 'shifts', label: 'Ca làm', icon: 'calendar', roles: LEADS },
  { slug: 'attendance', label: 'Chấm công', icon: 'clock', roles: LEADS },
  { slug: 'tasks', label: 'Công việc', icon: 'checklist', roles: LEADS },
  { slug: 'payroll', label: 'Lương', icon: 'wallet', roles: ['owner'] },
  { slug: 'reports', label: 'Báo cáo', icon: 'chart', roles: LEADS },
  { slug: 'settings', label: 'Cài đặt', icon: 'settings', roles: ['owner'] },
];

type Who = Pick<User, 'roles' | 'places'>;

const onlyWarehouse = ({ places }: Who) => places.length > 0 && places.every((p) => p.kind === 'warehouse');

export const isLead = ({ roles }: Pick<User, 'roles'>) => LEADS.some((role) => roles.includes(role));

/** Người có nhiều vai trò thấy gộp các mục (Q3). */
export const canOpen = (user: Who, item: MenuItem) =>
  item.roles.some((role) => user.roles.includes(role)) && !(item.storeOnly && onlyWarehouse(user));

export const menuOf = (user: Who) => MENU.filter((item) => canOpen(user, item));

export const hrefOf = (slug: string) => `/admin/${slug}` as Href;

/** Trang đầu tiên. Nhân viên cửa hàng sẽ về màn chờ máy quầy W-02 khi màn đó code xong (N1). */
export const homeItem = (user: Who) => {
  const items = menuOf(user);
  return (onlyWarehouse(user) && !user.roles.includes('manager') && items.find((m) => m.slug === 'inventory')) || items[0];
};

export const homeOf = (user: Who) => hrefOf(homeItem(user).slug);
