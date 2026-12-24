import * as SecureStore from 'expo-secure-store';

import type { Vault } from './api';

const KEY = 'bloomie.session';

/** Điện thoại: refresh token nằm trong Keychain hoặc Keystore, mở lại app vẫn còn đăng nhập. */
export const sessionVault: Vault = {
  get: () => SecureStore.getItem(KEY),
  set(value) {
    if (value === null) SecureStore.deleteItemAsync(KEY).catch(() => {});
    else SecureStore.setItem(KEY, value, { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY });
  },
};

/** Điện thoại không làm máy quầy. */
export const terminalVault: Vault = { get: () => null, set() {} };
