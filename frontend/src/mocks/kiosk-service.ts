import { terminalStore } from '@/features/kiosk/terminal-store';
import type { KioskService } from '@/features/kiosk/types';
import { mockCatalog } from '@/features/products/service';
import { mockStock } from '@/features/stock/service';

import { findByPin, TERMINAL_NAME } from './kiosk';
import { PLACES } from './places';
import { createMockPos } from './pos';
import { createMockAttendance } from './attendance';
import { mockShifts, mockTasks } from './tasks-service';

const wait = () => new Promise((done) => setTimeout(done, 350));
const mockAttendance = createMockAttendance(mockShifts.published);
const mockPos = createMockPos(mockCatalog, mockStock, 250);
let approvals = 0;
const registered = process.env.EXPO_PUBLIC_DEMO_TERMINAL === '1';
const terminal = terminalStore(registered ? { name: TERMINAL_NAME, place: PLACES[0] } : null);

export const mockKioskService: KioskService = {
  terminal,
  async check() {},
  async register(place, name) {
    await wait();
    terminal.set({ name, place });
    return { ok: true };
  },
  async enterPin(pin, purpose) {
    await wait();
    const person = findByPin(pin);
    if (person && purpose === 'MANAGER_APPROVAL') {
      if (person.role !== 'manager') return { ok: false, message: 'Bạn không có quyền làm việc này.' };
      return { ok: true, person, session: `duyet:${person.id}:${++approvals}` };
    }
    return person ? { ok: true, person, session: person.id } : { ok: false, message: 'Mã chưa đúng, bạn nhập lại nhé.' };
  },
  tasks: () => mockTasks.counter(terminal.get()!.place.id),
  finishTask: (id, session, photo) => mockTasks.finish(id, session, photo),
  attendance: (session) => mockAttendance.card(session, terminal.get()!.place.id),
  async clock(session, press) {
    await wait();
    return mockAttendance.press(session, terminal.get()!.place.id, press);
  },
  shifts: () => mockAttendance.today(terminal.get()!.place.id),
  sell: (session) => mockPos.open(session, terminal.get()!.place.id),
};
