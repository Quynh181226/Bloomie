import { type Api, ApiError, type Vault } from '../../lib/api.ts';
import { toPlace } from '../auth/api-service.ts';
import { terminalStore } from './terminal-store.ts';
import { createPosService } from '../pos/api-service.ts';
import type { Card, RunningShift } from '../attendance/types.ts';
import type { CounterBoard } from '../tasks/types.ts';
import type { KioskService, Terminal } from './types.ts';

type Saved = { token: string; terminal: Terminal };
type TerminalInfo = { name: string; branchId: string; branchName: string; branchKind: 'STORE' | 'WAREHOUSE'; takePhoto: boolean };
type PinSession = { employeeId: string; employeeCode: string; name: string; role: 'STAFF' | 'MANAGER' | null; kioskSessionToken: string | null; approvalToken?: string | null };

/** Máy quầy với identity-service. Token thiết bị cất ở máy, kèm tên để mất mạng vẫn biết đây là máy nào. */
export function createKioskService(api: Api, vault: Vault): KioskService {
  let saved = read(vault);
  const store = terminalStore(saved?.terminal ?? null);

  function save(next: Saved | null) {
    saved = next;
    vault.set(next && JSON.stringify(next));
    store.set(next?.terminal ?? null);
  }

  async function asTerminal<T>(method: string, path: string, body?: object, session?: string): Promise<T> {
    const used = saved;
    try {
      return await api.send<T>(method, path, {
        body,
        headers: { 'X-Device-Token': used?.token ?? '', ...(session && { Authorization: `Bearer ${session}` }) },
      });
    } catch (e) {
      if (e instanceof ApiError && e.code === 'TERMINAL_NOT_REGISTERED' && used === saved) save(null);
      throw e;
    }
  }

  /** Server từ chối thì có câu giải thích để hiện. Server hỏng hoặc mất mạng thì ném lỗi tiếp. */
  const refusal = (e: unknown) => {
    if (e instanceof ApiError && e.status < 500) return { ok: false as const, message: e.message };
    throw e;
  };

  return {
    terminal: store,

    async check() {
      if (!saved) return;
      const { token } = saved;
      try {
        const info = await asTerminal<TerminalInfo>('GET', 'identity/v1/kiosk/terminal');
        const place = toPlace({ id: info.branchId, name: info.branchName, kind: info.branchKind });
        if (saved?.token === token) save({ token, terminal: { name: info.name, place, takePhoto: info.takePhoto } });
      } catch {
        // Máy bị thu hồi đã xử lý ở asTerminal. Lỗi khác thì lần sau hỏi lại.
      }
    },

    async register(place, name) {
      try {
        const { deviceToken } = await api.call<{ deviceToken: string }>('POST', 'identity/v1/terminals', {
          body: { branchId: place.id, name },
        });
        save({ token: deviceToken, terminal: { name, place } });
        return { ok: true };
      } catch (e) {
        return refusal(e);
      }
    },

    async enterPin(pin, purpose) {
      try {
        const { employeeId, employeeCode, name, role, kioskSessionToken, approvalToken } = await asTerminal<PinSession>(
          'POST',
          'identity/v1/kiosk/pin-sessions',
          { pin, purpose },
        );
        return { ok: true, person: { id: employeeId, code: employeeCode, name, role: role === 'MANAGER' ? 'manager' : 'staff' }, session: (approvalToken ?? kioskSessionToken)! };
      } catch (e) {
        return refusal(e);
      }
    },

    tasks: () => asTerminal<CounterBoard>('GET', 'workforce/v1/kiosk/tasks'),
    finishTask: (id, session, photo) =>
      asTerminal<void>('POST', `workforce/v1/tasks/${id}/done`, { photo }, session),
    attendance: (session) => asTerminal<Card>('GET', 'workforce/v1/kiosk/attendance', undefined, session),
    clock: (session, press) => asTerminal<Card>('POST', 'workforce/v1/kiosk/attendance', press, session),
    shifts: async () => (await asTerminal<{ shifts: RunningShift[] }>('GET', 'workforce/v1/kiosk/shifts')).shifts,
    sell: (session) => createPosService(asTerminal, session),
  };
}

function read(vault: Vault): Saved | null {
  try {
    const saved = JSON.parse(vault.get() ?? 'null');
    return saved?.token && saved.terminal?.place ? saved : null;
  } catch {
    return null;
  }
}
