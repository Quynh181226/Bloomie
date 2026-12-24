import type { Api } from '../../lib/api.ts';
import type { General, Holiday, Person, ReturnPolicy, SettingsService } from './types.ts';

type Values = Record<string, number | boolean>;
type ServerSettings = {
  values: Values;
  shopName: string;
  addresses: Record<string, string>;
  holidays: Holiday[];
};
type ServerTerminal = { id: string; name: string; branchId: string; registeredAt: string };
type ServerRole = { role: 'OWNER' | 'MANAGER' | 'STAFF'; branchId: string };
type Holder = { userId: string; name: string; roles: ServerRole[] };

/** Server để chung một chỗ với ngưỡng, app tách riêng vì là tab Đổi trả. */
const RETURN_KEYS = [
  'storeRefund',
  'storeExchange',
  'webRefund',
  'webExchange',
  'dropCodeBelowLevel',
  'chargeKeptGift',
  'refundCheaperSwap',
  'chargeFirstDelivery',
] satisfies (keyof ReturnPolicy)[];

/** Ngày theo giờ Việt Nam, dạng 2026-12-24. */
const vietnamDate = (instant: string) => new Date(Date.parse(instant) + 7 * 3_600_000).toISOString().slice(0, 10);

function toPerson({ userId, name, roles }: Holder): Person {
  const at: Person['at'] = {};
  for (const { role, branchId } of roles) {
    if (role === 'MANAGER') at[branchId] = 'manager';
    else if (role === 'STAFF') at[branchId] ??= 'staff';
  }
  return { id: userId, name, owner: roles.some((r) => r.role === 'OWNER'), at };
}

/** Cài đặt với identity-service (T034, T036). */
export function createSettingsService(api: Api): SettingsService {
  const path = 'identity/v1/settings';
  /** Vai trò Chủ trên server cũng gắn với một nơi. Nhớ lại để sửa vai trò khác không đổi mất nơi đó. */
  let ownerAt: Record<string, string> = {};
  let firstPlace = '';

  const patch = (body: object) => api.call<void>('PATCH', path, { body });

  return {
    async load() {
      const [settings, terminals, holders] = await Promise.all([
        api.call<ServerSettings>('GET', path),
        api.call<ServerTerminal[]>('GET', 'identity/v1/terminals'),
        api.call<Holder[]>('GET', 'identity/v1/role-assignments'),
      ]);
      const { values, shopName, addresses, holidays } = settings;
      firstPlace = Object.keys(addresses)[0];
      ownerAt = Object.fromEntries(
        holders.flatMap(({ userId, roles }) =>
          roles.filter((r) => r.role === 'OWNER').map((r) => [userId, r.branchId] as const),
        ),
      );
      const isReturn = (key: string) => (RETURN_KEYS as string[]).includes(key);
      const pick = (wanted: boolean) => Object.entries(values).filter(([key]) => isReturn(key) === wanted);
      return {
        general: { ...Object.fromEntries(pick(false)), shopName, addresses } as General,
        returns: Object.fromEntries(
          pick(true).map(([key, value]) => [key, typeof value === 'number' ? String(value) : value]),
        ) as ReturnPolicy,
        holidays,
        terminals: terminals.map((t) => ({
          id: t.id,
          name: t.name,
          placeId: t.branchId,
          registeredOn: vietnamDate(t.registeredAt),
        })),
        people: holders.map(toPerson),
      };
    },
    saveGeneral: ({ shopName, addresses, ...values }) =>
      patch({ ...(Object.keys(values).length && { values }), shopName, addresses }),
    saveReturns: (change) =>
      patch({
        values: Object.fromEntries(
          Object.entries(change).map(([key, value]) => [key, typeof value === 'string' ? Number(value) : value]),
        ),
      }),
    async revokeTerminal(id) {
      await api.call('POST', `identity/v1/terminals/${id}/revoke`);
    },
    async saveRoles(personId, { owner, at }) {
      const roles = Object.entries(at).map(([branchId, role]) => ({ role: role.toUpperCase(), branchId }));
      if (owner) roles.unshift({ role: 'OWNER', branchId: ownerAt[personId] ?? firstPlace });
      await api.call('PUT', `identity/v1/users/${personId}/roles`, { body: { roles } });
    },
    async saveHoliday(holiday, id) {
      await api.call(id ? 'PUT' : 'POST', `${path}/holidays${id ? `/${id}` : ''}`, { body: holiday });
    },
  };
}
