import { api } from '@/lib/backend';
import { DEMO_ACCOUNTS } from '@/mocks/accounts';
import { mockKioskService } from '@/mocks/kiosk-service';
import { createMockSettings } from '@/mocks/settings';

import { createSettingsService } from './api-service';
import type { Person, SettingsService } from './types';

const people = DEMO_ACCOUNTS.map(({ user: { id, name, roles, places } }): Person => {
  const owner = roles.includes('owner');
  const role = roles.includes('manager') ? ('manager' as const) : ('staff' as const);
  return { id, name, owner, at: owner ? {} : Object.fromEntries(places.map((p) => [p.id, role])) };
});

export const settingsService: SettingsService = api
  ? createSettingsService(api)
  : createMockSettings({ people, thisTerminal: mockKioskService.terminal.get, delay: 250 });
