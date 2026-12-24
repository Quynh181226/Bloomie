import { useSyncExternalStore } from 'react';

import { kioskService } from './service';

const { get, subscribe } = kioskService.terminal;

/** Máy quầy đang dùng, null khi máy này chưa đăng ký. */
export const useTerminal = () => useSyncExternalStore(subscribe, get, get);
