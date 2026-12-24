import type { Vault } from './api';

/** Lúc đóng gói HTML tĩnh chưa có trình duyệt nên chưa có kho lưu, khi đó coi như trống. */
const vault = (store: () => Storage, key: string): Vault => ({
  get: () => (typeof window === 'undefined' ? null : store().getItem(key)),
  set(value) {
    if (value === null) store().removeItem(key);
    else store().setItem(key, value);
  },
});

/** Web: phiên theo từng tab. Tải lại trang vẫn còn, đóng tab là hết, máy dùng chung không giữ phiên của ai. */
export const sessionVault = vault(() => sessionStorage, 'bloomie.session');

/** Token thiết bị ở lại máy quầy tới khi bị thu hồi. */
export const terminalVault = vault(() => localStorage, 'bloomie.terminal');
