/** Dữ liệu nhỏ giữ trong trình duyệt. Lúc đóng gói HTML tĩnh chưa có trình duyệt thì dùng giá trị ban đầu. */
export type Saved<T> = {
  get: () => T;
  initial: () => T;
  set: (next: T) => void;
  /** Bỏ giá trị đang nhớ để đọc lại, dùng khi tab khác vừa sửa. */
  reload: () => void;
  subscribe: (listener: () => void) => () => void;
};

type Box = Pick<Storage, 'getItem' | 'setItem'>;

export function createSaved<T>(key: string, start: T, box: () => Box | null): Saved<T> {
  const listeners = new Set<() => void>();
  let value: T | undefined;
  return {
    initial: () => start,
    get() {
      if (value === undefined) {
        try {
          const raw = box()?.getItem(key);
          value = raw ? (JSON.parse(raw) as T) : start;
        } catch {
          // Trình duyệt chặn lưu hoặc dữ liệu cũ bị hỏng thì bắt đầu lại từ đầu.
          value = start;
        }
      }
      return value;
    },
    set(next) {
      value = next;
      try {
        box()?.setItem(key, JSON.stringify(next));
      } catch {
        // Không lưu được thì vẫn dùng trong lần mở này.
      }
      listeners.forEach((notify) => notify());
    },
    reload() {
      value = undefined;
      listeners.forEach((notify) => notify());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
