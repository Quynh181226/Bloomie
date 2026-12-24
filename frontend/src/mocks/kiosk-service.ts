import { terminalStore } from '@/features/kiosk/terminal-store';
import type { KioskService } from '@/features/kiosk/types';

import { findByPin, TERMINAL_NAME } from './kiosk';
import { PLACES } from './places';
import { mockTasks } from './tasks-service';

const wait = () => new Promise((done) => setTimeout(done, 350));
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
  async enterPin(pin) {
    await wait();
    const person = findByPin(pin);
    return person ? { ok: true, person, session: person.id } : { ok: false, message: 'Mã chưa đúng, bạn nhập lại nhé.' };
  },
  tasks: () => mockTasks.counter(terminal.get()!.place.id),
  finishTask: (id, session, photo) => mockTasks.finish(id, session, photo),
};
