import type { Terminal } from './types.ts';

/** Máy quầy hiện tại, báo cho màn hình khi thay đổi. */
export function terminalStore(value: Terminal | null) {
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set(next: Terminal | null) {
      value = next;
      listeners.forEach((changed) => changed());
    },
    subscribe(changed: () => void) {
      listeners.add(changed);
      return () => {
        listeners.delete(changed);
      };
    },
  };
}
