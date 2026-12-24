import { api } from '@/lib/backend';
import { terminalVault } from '@/lib/vaults';
import { mockKioskService } from '@/mocks/kiosk-service';

import { createKioskService } from './api-service';
import type { KioskService } from './types';

export const kioskService: KioskService = api ? createKioskService(api, terminalVault) : mockKioskService;
