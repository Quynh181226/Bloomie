import { View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/components/ui/icons';
import { Txt } from '@/components/ui/txt';
import { colors } from '@/theme';

import { awaitsMoney, statusName } from '../orders';
import { returnedState, ticketStatus } from '../returns';
import { useOrderReturns } from '../store';
import type { Order, ReturnStatus, ReturnTicket } from '../types';

type Look = { icon: IconName; color: string };
const LOOK = {
  info: { icon: 'info', color: colors.main },
  wait: { icon: 'clock', color: colors.amber },
  good: { icon: 'check', color: colors['success-ink'] },
  bad: { icon: 'alert', color: colors.danger },
  off: { icon: 'x', color: colors.ink },
} satisfies Record<string, Look>;

/** Nhãn trạng thái: nền trắng, viền và chữ cùng màu, luôn có hình (D-060). */
function Tag({ look: { icon, color }, children }: { look: Look; children: string }) {
  return (
    <View className="h-[28px] shrink-0 flex-row items-center gap-[6px] rounded-full bg-surface px-[12px]" style={{ borderWidth: 1.5, borderColor: color }}>
      <Icon name={icon} size={14} color={color} />
      <Txt className="text-[13px] leading-[19px] font-semibold" style={{ color }}>{children}</Txt>
    </View>
  );
}

const ORDER: Record<Order['status'], Look> = {
  new: LOOK.info,
  packing: { ...LOOK.wait, icon: 'box' },
  shipping: { ...LOOK.wait, icon: 'truck' },
  completed: LOOK.good,
  returned: LOOK.bad,
  cancelled: LOOK.off,
};
/** Đơn đã hoàn tiền thì nhãn nói luôn trả một phần hay trả hết. */
export function StatusTag({ order }: { order: Order }) {
  const back = returnedState(order, useOrderReturns(order.code));
  if (back) return <Tag look={LOOK.off}>{back.all ? 'Đã trả hết' : 'Trả một phần'}</Tag>;
  return <Tag look={awaitsMoney(order) ? LOOK.wait : ORDER[order.status]}>{statusName(order)}</Tag>;
}
/** Hóa đơn tại cửa hàng luôn đã xong. */
export const DoneTag = () => <Tag look={LOOK.good}>Hoàn thành</Tag>;

/** Lịch hẹn đặt xong là được giữ chỗ ngay. */
export const BookedTag = () => <Tag look={LOOK.good}>Đã xác nhận</Tag>;

const TICKET: Record<ReturnStatus, Look> = {
  pending: LOOK.wait, info: LOOK.bad, waiting: LOOK.info, checking: LOOK.info, paying: LOOK.wait, done: LOOK.good, rejected: LOOK.bad, cancelled: LOOK.off,
};
export const TicketTag = ({ ticket }: { ticket: ReturnTicket }) => (
  <Tag look={ticket.status === 'waiting' && ticket.kind === 'exchange' ? LOOK.good : TICKET[ticket.status]}>{ticketStatus(ticket)}</Tag>
);
