import { createApi } from './api';
import { sessionVault } from './vaults';

// Bản đóng gói không khai địa chỉ thì gọi cùng địa chỉ với trang web, không bao giờ dùng dữ liệu giả.
const url = process.env.EXPO_PUBLIC_API_URL ?? (__DEV__ ? null : '');

/** null khi chạy thử không có server, lúc đó app dùng dữ liệu giả trong `src/mocks`. */
export const api = url === null ? null : createApi(url.replace(/\/$/, ''), sessionVault);
