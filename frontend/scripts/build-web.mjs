// Đóng gói website. Có EXPO_PUBLIC_API_URL thì lấy hàng đang bán từ server ghi sẵn vào trang HTML,
// nhờ vậy khách và máy tìm kiếm thấy nội dung ngay. Trang đang mở vẫn tự hỏi server bản mới nhất.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const file = `${root}src/features/shop/snapshot.json`;
const before = readFileSync(file, 'utf8');
/** Lúc đóng gói, server có thể ở địa chỉ khác địa chỉ khách dùng. */
const server = (process.env.SHOP_SNAPSHOT_URL ?? process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');

async function read(path) {
  const reply = await fetch(`${server}/api/commerce/v1/shop/${path}`, { signal: AbortSignal.timeout(20_000) });
  if (!reply.ok) throw new Error(`${path}: HTTP ${reply.status}`);
  return reply.json();
}

try {
  if (server) {
    const [site, products] = await Promise.all([read('site'), read('products')]);
    if (!products.length) throw new Error('chưa có món nào đang bán');
    writeFileSync(file, JSON.stringify({ site, products }));
    console.log(`Đã lấy ${products.length} món từ ${server}.`);
  } else {
    console.warn('Chưa khai EXPO_PUBLIC_API_URL: trang sản phẩm không có sẵn nội dung, mở ra mới tải.');
  }
  const cli = `${root}node_modules/expo/bin/cli`;
  const { status } = spawnSync(process.execPath, ['--stack-size=4000', cli, 'export', '--platform', 'web', ...process.argv.slice(2)], { cwd: root, stdio: 'inherit' });
  process.exitCode = status ?? 1;
} catch (error) {
  console.error(`Chưa đóng gói được: ${error.message}`);
  process.exitCode = 1;
} finally {
  writeFileSync(file, before);
}
