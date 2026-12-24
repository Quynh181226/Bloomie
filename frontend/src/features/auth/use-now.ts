import { useEffect, useState } from 'react';

/** Giờ hiện tại, cập nhật mỗi giây khi `active`. */
export function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);
  return now;
}

const two = (n: number) => String(n).padStart(2, '0');

/** 09:20 */
export const clock = (d: Date) => `${two(d.getHours())}:${two(d.getMinutes())}`;

/** 04:59 */
export function countdown(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${two(Math.floor(s / 60))}:${two(s % 60)}`;
}
