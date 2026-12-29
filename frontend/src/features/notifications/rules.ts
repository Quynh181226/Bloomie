import type { IconName } from '../../components/ui/icons.ts';
import { dayMonth, dayOf, timeOf } from '../tasks/rules.ts';
import type { Notification } from './types.ts';

export const iconOf = (type: string): IconName => (type.startsWith('Task') ? 'check' : 'calendar');

/** "Hôm nay 08:10 · Chưa đọc", hôm khác thì "20/12, 18:20" */
export function timeLabel({ createdAt, readAt }: Pick<Notification, 'createdAt' | 'readAt'>, now: number) {
  const day = dayOf(createdAt);
  const at = day === dayOf(now) ? `Hôm nay ${timeOf(createdAt)}` : `${dayMonth(day)}, ${timeOf(createdAt)}`;
  return readAt ? at : `${at} · Chưa đọc`;
}

export const badge = (unread: number) => (unread > 99 ? '99+' : String(unread));
