export type Shift = { name: string; start: string; end: string };

const two = (n: number) => String(n).padStart(2, '0');

/** Dòng chữ dưới màn chờ: đang trong ca nào, hoặc ca kế tiếp bắt đầu lúc mấy giờ. */
export function shiftNote(shifts: Shift[], now: Date): string {
  const time = `${two(now.getHours())}:${two(now.getMinutes())}`;
  const current = shifts.find((s) => s.start <= time && time < s.end);
  if (current) return `Đang trong ca ${current.name} ${current.start} – ${current.end}`;
  const next = shifts.find((s) => time < s.start) ?? shifts[0];
  return `Hiện không có ca. Ca ${next.name} bắt đầu lúc ${next.start}`;
}
