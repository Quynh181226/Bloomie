import type { User } from '@/features/auth/types';

import { PLACES } from './places';

/** DỮ LIỆU GIẢ để chạy thử. Người, số điện thoại, email đều không có thật. Bỏ file này khi có API. */
export const DEMO_PASSWORD = 'bloomie123';
export const DEMO_CODE = '246810';

const [store1, store2, , warehouse] = PLACES;

export const DEMO_ACCOUNTS: { phone: string; email: string; user: User }[] = [
  {
    phone: '0900000001',
    email: 'ha@bloomie.example',
    user: { id: 'u1', name: 'Lê Thị Hà', roles: ['owner'], places: PLACES },
  },
  {
    phone: '0900000002',
    email: 'tung@bloomie.example',
    user: { id: 'u2', name: 'Ngô Thanh Tùng', roles: ['manager'], places: [store1] },
  },
  {
    phone: '0900000003',
    email: 'vy@bloomie.example',
    user: { id: 'u3', name: 'Phạm Thảo Vy', roles: ['staff'], places: [store1] },
  },
  {
    phone: '0900000004',
    email: 'quan@bloomie.example',
    user: { id: 'u4', name: 'Đỗ Minh Quân', roles: ['staff'], places: [warehouse] },
  },
  {
    phone: '0900000005',
    email: 'thao@bloomie.example',
    user: { id: 'u5', name: 'Nguyễn Thảo', roles: ['staff'], places: [store2], mustSetUp: true },
  },
];
