import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { generateKeyPairSync, randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

// --keep: bật cả hệ thống với dữ liệu giả để bấm thử trên app, không chạy bài kiểm tra.
const keep = process.argv.includes('--keep');
const GATEWAY_PORT = 8080, WEB_ORIGIN = 'http://localhost:3000';

const services = ['identity', 'commerce', 'workforce', 'payroll', 'notification'];
// Bảng kỹ thuật, không nằm trong 66 bảng nghiệp vụ của ERD.
const technicalTables = ['flyway_schema_history', 'refresh_token', 'outbox', 'task_photo'];
const root = join(import.meta.dirname, '..');
const project = 'bloomie-test-' + randomBytes(6).toString('hex');
const password = () => randomBytes(24).toString('hex');
const secrets = { POSTGRES_PASSWORD: password() };
for (const name of services) secrets[name.toUpperCase() + '_DB_PASSWORD'] = password();

function runCompose(args, input) {
  return execFileSync('docker', ['compose', '-p', project, '-f', 'compose.yaml', ...args], {
    cwd: join(root, 'deployment'), encoding: 'utf8', timeout: 120000, input,
    env: { ...process.env, ...secrets, DB_PORT: '0' },
  }).trim();
}
const compose = (...args) => runCompose(args);

function sql(query) {
  return runCompose(['exec', '-T', 'postgres', 'psql', '-XAt', '-v', 'ON_ERROR_STOP=1',
    '-U', 'postgres', '-d', 'bloomie'], query);
}

function checkDatabase() {
  const dbml = readFileSync(join(root, 'docs/05-system/erd.dbml'), 'utf8');
  const expected = [...dbml.matchAll(/^Table (\w+) \{/gm)].map(m => m[1]).sort();
  const schemas = services.map(name => "'" + name + "'").join(',');
  const actual = sql("SELECT tablename FROM pg_tables WHERE schemaname IN (" + schemas + ")")
    .split(/\r?\n/);
  assert.deepEqual(actual.filter(t => !technicalTables.includes(t)).sort(), expected);
  for (const name of services) {
    assert.equal(sql("SELECT count(*) FROM " + name +
      ".flyway_schema_history WHERE success AND version = '1'"), '1');
  }
  const verify = readFileSync(join(root, 'database/tests/verify.sql'), 'utf8');
  sql(verify);
  console.log(expected.length + ' ERD tables, Flyway V1 and schema isolation OK');
}

const demoPassword = keep && process.env.DEMO_PASSWORD || 'thu' + randomBytes(9).toString('hex') + '1';
const seen = []; // Bí mật đã xuất hiện trong lúc chạy, không được có trong log.

/** Hộp thư giả: nhận SMTP trong bộ nhớ, không gửi đi đâu. */
const inbox = [];
const mailServer = createServer(socket => {
  let buffer = '', inData = false;
  socket.on('error', () => {});
  socket.write('220 test\r\n');
  socket.on('data', chunk => {
    buffer += chunk;
    for (;;) {
      const end = buffer.indexOf(inData ? '\r\n.\r\n' : '\r\n');
      if (end < 0) return;
      const part = buffer.slice(0, end);
      buffer = buffer.slice(end + (inData ? 5 : 2));
      if (inData) {
        const [head, ...rest] = part.split('\r\n\r\n');
        const body = rest.join('\r\n\r\n');
        inbox.push({ to: /^To: (.*)$/mi.exec(head)?.[1],
          text: /base64/i.test(head) ? Buffer.from(body, 'base64').toString() : body.replaceAll('=\r\n', '') });
        if (keep) console.log('Email tới ' + inbox.at(-1).to + ': mã ' + /\b\d{6}\b/.exec(inbox.at(-1).text)?.[0]);
        inData = false;
        socket.write('250 ok\r\n');
      } else if (/^data/i.test(part)) {
        inData = true;
        socket.write('354 go\r\n');
      } else if (/^quit/i.test(part)) {
        socket.end('221 bye\r\n');
      } else socket.write('250 ok\r\n');
    }
  });
});

const children = [];
const ports = {};
async function reservePorts() {
  const listeners = [];
  try {
    for (const name of [...services, 'gateway']) {
      const server = createServer();
      listeners.push(server);
      await new Promise((resolve, reject) =>
        server.once('error', reject).listen(keep && name === 'gateway' ? GATEWAY_PORT : 0, '127.0.0.1', resolve));
      ports[name] = server.address().port;
    }
  } finally {
    for (const server of listeners) server.close();
  }
}

function start(name, extra) {
  const module = name === 'gateway' ? name : name + '-service';
  const java = process.env.JAVA_HOME ? join(process.env.JAVA_HOME, 'bin', 'java') : 'java';
  const child = spawn(java, ['-Xmx192m', '-XX:TieredStopAtLevel=1', '-XX:ActiveProcessorCount=2', '-jar',
    join(root, 'backend', module, 'target', module + '.jar')], {
    cwd: root, windowsHide: true,
    env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot,
      TEMP: process.env.TEMP, TMP: process.env.TMP,
      SERVER_ADDRESS: '127.0.0.1', SERVER_PORT: ports[name], ...extra },
  });
  children.push(child);
  let log = '';
  const capture = chunk => { log += chunk; };
  child.stdout.on('data', capture);
  child.stderr.on('data', capture);
  child.on('error', capture);
  child.log = () => log;
  child.diagnostics = () => module + ': ' + log.slice(-12000);
}

const url = name => 'http://127.0.0.1:' + ports[name];
async function checkHealth(name) {
  const endpoint = url('gateway') + '/api/' + name + '/health';
  for (let i = 0; i < 150; i++) {
    const failed = children.find(c => !c.pid || c.exitCode !== null || c.signalCode);
    if (failed) throw Error(failed.diagnostics());
    const res = await fetch(endpoint, { signal: AbortSignal.timeout(2500) }).catch(() => null);
    if (res?.ok && (await res.json()).status === 'UP') {
      console.log(name + ' UP via gateway');
      return;
    }
    await sleep(1000);
  }
  throw Error('Timeout: ' + endpoint + '\n' + children.map(c => c.diagnostics()).join('\n'));
}

/** Gọi API như app: luôn qua Gateway. */
async function api(method, path, { token, device, body } = {}) {
  const res = await fetch(url('gateway') + '/api/' + path, {
    method, signal: AbortSignal.timeout(10000), body: body && JSON.stringify(body),
    headers: { ...(body && { 'Content-Type': 'application/json' }), ...(token && { Authorization: 'Bearer ' + token }),
      ...(device && { 'X-Device-Token': device }) },
  });
  const text = await res.text();
  return { status: res.status, ...(text && JSON.parse(text)) };
}
const login = (name, password = demoPassword) =>
  api('POST', 'identity/v1/auth/login', { body: { login: name, password, client: 'ADMIN_WEB' } });

/** Danh mục hàng mẫu, tồn theo nơi, và Chủ, Quản lý, Nhân viên thấy khác nhau. */
async function checkCatalog(owner, manager, staff) {
  const [forOwner, forManager, forStaff] = await Promise.all(
    [owner, manager, staff].map(p => api('GET', 'commerce/v1/catalog', { token: p.token })));
  assert.deepEqual([forOwner.products.length, forOwner.categories.length, forOwner.brands.length], [9, 10, 10]);
  const linen = list => list.products.find(p => p.name === 'Áo sơ mi Linen');
  const here = staff.me.roles[0].branchId;
  assert.deepEqual(linen(forStaff).available, { [here]: 42 });
  assert.equal(Object.values(linen(forOwner).available).reduce((a, b) => a + b), 178);
  assert.equal(forOwner.categories.find(c => c.name === 'Son môi').rates[0].ratePct, 3);
  assert.equal(forManager.categories[0].rates, null);
  const { id, categoryId, minStock } = linen(forManager);
  const change = { categoryId, minStock, price: 329000 };
  assert.equal((await api('PUT', 'commerce/v1/products/' + id, { token: staff.token, body: change })).status, 403);
  assert.equal((await api('PUT', 'commerce/v1/products/' + id, { token: manager.token, body: change })).status, 204);
  const after = linen(await api('GET', 'commerce/v1/catalog', { token: staff.token }));
  assert.ok(after.variants.every(v => v.price === 329000));
}

async function checkAccess() {
  const homes = { 'ha@bloomie.example': 'W-01', '0900000002': 'W-01', '0900000003': 'W-02', '0900000004': 'W-40', '0900000005': 'W-02' };
  const people = {};
  for (const [name, home] of Object.entries(homes)) {
    const session = await login(name);
    assert.equal(session.status, 200, name);
    assert.equal(session.home, home, name);
    seen.push(session.accessToken, session.refreshToken);
    people[name] = { token: session.accessToken, me: await api('GET', 'identity/v1/me', { token: session.accessToken }) };
  }
  const owner = people['ha@bloomie.example'], manager = people['0900000002'], vy = people['0900000003'];
  assert.equal(vy.me.name, 'Phạm Thảo Vy');
  assert.deepEqual(owner.me.places.map(p => p.name), ['Cửa hàng 1', 'Cửa hàng 2', 'Cửa hàng 3', 'Kho tổng']);
  assert.deepEqual(vy.me.places.map(p => p.name), ['Cửa hàng 1']);
  const preflight = await fetch(url('gateway') + '/api/identity/v1/me', { method: 'OPTIONS',
    headers: { Origin: WEB_ORIGIN, 'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Headers': 'authorization' } });
  assert.equal(preflight.headers.get('access-control-allow-origin'), WEB_ORIGIN);
  assert.equal((await login('0900000003', 'sai')).attemptsLeft, 4);

  for (const name of services) {
    assert.equal((await api('GET', name + '/v1/chua-co')).status, 401, name + ' without token');
    // 404 chứ không phải 401: service đã kiểm được chữ ký bằng khóa công khai của identity.
    assert.equal((await api('GET', name + '/v1/chua-co', { token: vy.token })).status, 404, name + ' with token');
    assert.equal((await fetch(url(name) + '/v1/chua-co')).status, 401, name + ' called directly');
  }

  await checkCatalog(owner, manager, vy);

  const place = vy.me.roles[0].branchId, otherPlace = people['0900000005'].me.roles[0].branchId;
  const register = (token, branchId) =>
    api('POST', 'identity/v1/terminals', { token, body: { branchId, name: 'Quầy 01' } });
  assert.equal((await register(manager.token, otherPlace)).status, 403);
  const terminal = await register(manager.token, place);
  assert.equal(terminal.status, 201);
  const device = terminal.deviceToken;
  assert.equal((await api('GET', 'identity/v1/kiosk/terminal', { device })).branchName, 'Cửa hàng 1');

  const { pin } = await api('POST', 'identity/v1/me/pin', { token: vy.token, body: { password: demoPassword } });
  const enter = given => api('POST', 'identity/v1/kiosk/pin-sessions', { device: given, body: { pin, purpose: 'SELL' } });
  assert.equal((await enter(undefined)).status, 401);
  const counter = await enter(device);
  assert.equal(counter.name, 'Phạm Thảo Vy');
  const token = counter.kioskSessionToken;
  seen.push(device, token);
  assert.equal((await api('GET', 'commerce/v1/chua-co', { token, device })).status, 404);
  assert.equal((await api('GET', 'commerce/v1/catalog', { token, device })).products.length, 9, 'catalog at the counter');
  assert.equal((await api('GET', 'commerce/v1/chua-co', { token })).status, 401);
  assert.equal((await api('GET', 'payroll/v1/chua-co', { token, device })).status, 403);
  await checkTasks(owner, manager, vy, place, { device, token });
  assert.equal((await api('POST', 'identity/v1/terminals/' + terminal.terminalId + '/revoke', { token: owner.token })).status, 204);
  assert.equal((await api('GET', 'commerce/v1/chua-co', { token, device })).status, 401);

  assert.equal((await api('POST', 'identity/v1/auth/password/forgot', { body: { email: 'vy@bloomie.example' } })).status, 202);
  for (let i = 0; i < 50 && !inbox.length; i++) await sleep(100);
  assert.equal(inbox[0]?.to, 'vy@bloomie.example');
  const code = /\b\d{6}\b/.exec(inbox[0].text)[0];
  const newPassword = 'moi' + randomBytes(9).toString('hex') + '2';
  assert.equal((await api('POST', 'identity/v1/auth/password/reset', {
    body: { email: 'vy@bloomie.example', code, newPassword, client: 'ADMIN_WEB' } })).status, 200);
  assert.equal((await login('0900000003', newPassword)).status, 200);
  assert.equal((await login('0900000003')).status, 401);

  const addPerson = (role, branchId) => api('POST', 'identity/v1/employees', { token: manager.token, body: {
    fullName: 'Người Thử', phone: '0900000099', email: 'thu@bloomie.example', employmentType: 'PART_TIME',
    startDate: '2026-12-28', role, branchId } });
  assert.equal((await addPerson('MANAGER', place)).status, 403);
  assert.equal((await addPerson('STAFF', otherPlace)).status, 403);
  const added = await addPerson('STAFF', place);
  assert.equal(added.status, 201);
  assert.equal(added.employee.code, 'NV006');
  assert.equal((await addPerson('STAFF', place)).code, 'PHONE_TAKEN');
  const first = await login('0900000099', added.temporaryPassword);
  assert.equal((await api('GET', 'identity/v1/me', { token: first.accessToken })).mustSetPassword, true);
  assert.equal((await api('POST', 'identity/v1/employees/' + added.employee.id + '/leave', {
    token: manager.token, body: { lastDay: '2026-12-31' } })).status, 204);
  assert.equal((await login('0900000099', added.temporaryPassword)).code, 'ACCOUNT_DISABLED');
  seen.push(added.pin, added.temporaryPassword, first.accessToken);

  seen.push(demoPassword, newPassword, ...Object.values(secrets));
  const logs = children.map(c => c.log()).join('\n');
  for (const secret of seen) assert.ok(!logs.includes(secret), 'A secret was written to the logs');
  console.log('Login, permissions, terminal, PIN, password reset, employees, catalog and tasks OK');
}

/** Quản lý giao việc, người làm thấy trên app và tích ở máy quầy bằng PIN, Quản lý xem ảnh. */
async function checkTasks(owner, manager, vy, place, counter) {
  const day = offset => new Date(Date.now() + 7 * 3600e3 + offset * 86400e3).toISOString().slice(0, 10);
  const monday = day(-((new Date(day(0)).getUTCDay() + 6) % 7));
  const nextMonday = new Date(Date.parse(monday) + 7 * 86400e3).toISOString().slice(0, 10);
  const board = week => api('GET', 'workforce/v1/task-board?branchId=' + place + '&weekStart=' + week, { token: manager.token });
  const weeks = [await board(monday), await board(nextMonday)];
  assert.ok(weeks.every(w => w.published), 'demo schedule');
  const me = weeks[0].people.find(p => p.name === 'Phạm Thảo Vy').id;
  const shift = weeks.flatMap(w => w.shifts).find(s => s.employeeId === me && s.date > day(0));
  const body = { branchId: place, assigneeId: me, days: [shift.date], dueTime: shift.end, title: 'Việc chạy thử', photoRequired: true };
  for (const { token } of [owner, vy]) {
    assert.equal((await api('POST', 'workforce/v1/tasks', { token, body })).status, 403);
  }
  const given = await api('POST', 'workforce/v1/tasks', { token: manager.token, body });
  assert.equal(given.status, 201);
  const { id } = given.tasks[0];
  const mine = async () => (await api('GET', 'workforce/v1/me/tasks', { token: vy.token })).tasks.find(t => t.id === id);
  assert.equal((await mine()).assignerName, 'Ngô Thanh Tùng');
  assert.equal((await api('GET', 'workforce/v1/kiosk/tasks', { device: counter.device })).people.length > 0, true);
  const done = body => api('POST', 'workforce/v1/tasks/' + id + '/done', { ...counter, body });
  assert.equal((await done({})).code, 'PHOTO_REQUIRED');
  // Cỡ ảnh thật để chắc Gateway không chặn.
  const photo = 'data:image/jpeg;base64,' + 'A'.repeat(1_200_000);
  assert.equal((await done({ photo })).status, 204);
  assert.ok((await mine()).doneAt);
  assert.equal((await api('GET', 'workforce/v1/tasks/' + id + '/photo', { token: manager.token })).photo, photo);
}

/** Đứng yên tới khi bấm Enter hoặc Ctrl+C. */
async function stayUp() {
  const vy = await login('0900000003');
  const { pin } = await api('POST', 'identity/v1/me/pin', { token: vy.accessToken, body: { password: demoPassword } });
  console.log('\nMáy chủ thử: ' + url('gateway') + ', nhận app ở ' + WEB_ORIGIN +
    '\nTài khoản: 0900000001 (Chủ), 0900000002 (Quản lý), 0900000003 đến 0900000005 (Nhân viên)' +
    '\nMật khẩu chung: ' + demoPassword + '\nPIN của Phạm Thảo Vy: ' + pin +
    '\nMã quên mật khẩu hiện ở đây. Bấm Enter để dừng, dữ liệu thử sẽ xóa hết.\n');
  await new Promise(resolve => {
    process.once('SIGINT', resolve);
    process.stdin.once('data', resolve).once('end', resolve);
  });
  process.stdin.pause();
}

try {
  await new Promise(resolve => mailServer.listen(0, '127.0.0.1', resolve));
  secrets.JWT_PRIVATE_KEY = generateKeyPairSync('rsa', { modulusLength: 2048 })
    .privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64');
  secrets.PIN_HMAC_KEY = randomBytes(32).toString('base64');
  await reservePorts();
  compose('up', '-d', '--wait', 'postgres');
  const DB_PORT = compose('port', 'postgres', '5432').split(':').at(-1);
  const routes = {};
  const identityOnly = { JWT_PRIVATE_KEY: secrets.JWT_PRIVATE_KEY, PIN_HMAC_KEY: secrets.PIN_HMAC_KEY,
    SPRING_PROFILES_ACTIVE: 'demo', DEMO_PASSWORD: demoPassword,
    SMTP_HOST: '127.0.0.1', SMTP_PORT: String(mailServer.address().port) };
  for (const name of services) {
    const key = name.toUpperCase() + '_DB_PASSWORD';
    start(name, { DB_PORT, DB_HOST: '127.0.0.1', [key]: secrets[key], IDENTITY_URL: url('identity'),
      ...(name === 'identity' && identityOnly), ...(['commerce', 'workforce'].includes(name) && { SPRING_PROFILES_ACTIVE: 'demo' }) });
    routes[name.toUpperCase() + '_URL'] = url(name);
  }
  start('gateway', { ...routes, WEB_ORIGINS: WEB_ORIGIN });
  for (const name of services) await checkHealth(name);
  if (keep) await stayUp();
  else {
    checkDatabase();
    await checkAccess();
  }
} finally {
  mailServer.close();
  for (const child of children) child.kill();
  // Only the randomly named test project owns this disposable volume.
  compose('down', '--volumes');
}
