import { useState } from 'react';
import { View } from 'react-native';

import { Chips, SelectField } from '@/components/ui/choices';
import { TextArea } from '@/components/ui/text-area';
import { useSession } from '@/features/auth/session';
import { stockPlaceId } from '@/features/products/service';
import { money } from '@/lib/format';
import { useRun } from '@/lib/use-run';

import { Ask, Hint, Text } from './parts';
import type { Saved } from './provider';
import { DESTINATIONS, firstPlace, REASON_NAMES } from './rules';
import { webAdmin } from './service';
import type { Destination, Ticket, TicketSteps } from './types';

export type TicketDialogName = 'ask' | 'reject' | 'receive' | 'inspect';
type Props = { ticket: Ticket; saved: Saved; onClose: () => void };

function useStep({ ticket, saved, onClose }: Props) {
  const { busy, failure, run } = useRun();
  const go = <K extends keyof TicketSteps>(step: K, body: TicketSteps[K], message: string) =>
    void run(async () => {
      await webAdmin.ticketStep(ticket.id, step, body);
      await saved(message);
    }, onClose);
  return { busy, failure, go };
}

export function TicketDialog({ name, ...props }: Props & { name: TicketDialogName }) {
  if (name === 'receive') return <ReceiveDialog {...props} />;
  if (name === 'inspect') return <InspectDialog {...props} />;
  return <WriteDialog {...props} reject={name === 'reject'} />;
}

/** Hỏi thêm khách hoặc từ chối, cả hai đều gửi một câu cho khách. */
function WriteDialog({ reject, ...props }: Props & { reject: boolean }) {
  const { ticket, onClose } = props;
  const { busy, failure, go } = useStep(props);
  const [text, setText] = useState('');
  const [tried, setTried] = useState(false);
  const typed = text.trim();
  return (
    <Ask
      title={reject ? `Từ chối phiếu ${ticket.code}?` : `Hỏi thêm ${ticket.customer}`} yes={reject ? 'Từ chối' : 'Gửi cho khách'} danger={reject}
      busy={busy} failure={failure} onClose={onClose}
      onYes={() => (typed ? go(reject ? 'reject' : 'ask', { text: typed }, reject ? `Đã từ chối ${ticket.code}` : 'Đã gửi câu hỏi cho khách') : setTried(true))}>
      <Text>{reject ? 'Khách nhận email kèm lý do này. Phiếu đã từ chối thì không mở lại được.' : 'Khách nhận email và mở phiếu trên website để gửi thêm ảnh.'}</Text>
      <TextArea
        label={reject ? 'Lý do từ chối' : 'Bạn cần khách bổ sung gì?'} placeholder={reject ? 'Ví dụ: áo đã giặt, không còn tem' : 'Ví dụ: chụp rõ chỗ bị rách'}
        maxLength={300} value={text} onChangeText={setText} error={tried && !typed ? 'Ghi một câu để khách hiểu' : undefined}
      />
    </Ask>
  );
}

function ReceiveDialog(props: Props) {
  const { ticket, onClose } = props;
  const { user, place } = useSession();
  const { busy, failure, go } = useStep(props);
  const places = (user?.places ?? []).map((p) => ({ value: stockPlaceId(p)!, label: p.name }));
  const [branchId, setBranch] = useState<string | null>(stockPlaceId(place) ?? (places.length === 1 ? places[0].value : null));
  const [tried, setTried] = useState(false);
  return (
    <Ask
      title={`Đã nhận hàng của ${ticket.code}?`} yes="Đã nhận hàng" busy={busy} failure={failure} onClose={onClose}
      onYes={() => (branchId ? go('receive', { branchId }, 'Đã nhận hàng, kiểm hàng nhé') : setTried(true))}>
      <Text>{`Nhận đủ ${ticket.items.reduce((sum, l) => sum + l.qty, 0)} món: ${ticket.items.map((l) => l.name).join(', ')}.`}</Text>
      <SelectField label="Hàng đang ở" options={places} value={branchId} onChange={setBranch} error={tried && !branchId ? 'Chọn nơi đang giữ hàng' : undefined} />
    </Ask>
  );
}

function InspectDialog(props: Props) {
  const { ticket, onClose } = props;
  const { busy, failure, go } = useStep(props);
  const [right, setRight] = useState<'yes' | 'no' | null>(null);
  const [note, setNote] = useState('');
  const [where, setWhere] = useState<Record<string, Destination>>(() => Object.fromEntries(ticket.items.map((l) => [l.id, firstPlace(ticket.reason)])));
  const [tried, setTried] = useState(false);
  const bad = right === 'no';
  const missing = !right || (bad && !note.trim());
  function submit() {
    if (missing) return setTried(true);
    go(
      'inspect',
      { asDescribed: !bad, note: note.trim(), lines: ticket.items.map((l) => ({ lineId: l.id, destination: where[l.id] })) },
      bad ? `Đã từ chối ${ticket.code}` : ticket.amount > 0 ? 'Kiểm xong, chờ hoàn tiền' : 'Kiểm xong, đã đổi hàng',
    );
  }
  return (
    <Ask title={`Kiểm hàng ${ticket.code}`} yes={bad ? 'Hàng khác lời khách' : 'Kiểm xong'} danger={bad} width={560} busy={busy} failure={failure} onClose={onClose} onYes={submit}>
      <Text>{`Khách nói: ${REASON_NAMES[ticket.reason].toLowerCase()}.`}</Text>
      <Chips
        label="Hàng có đúng như khách nói không?" options={[{ value: 'yes', label: 'Đúng' }, { value: 'no', label: 'Không' }]}
        value={right} onChange={setRight} error={tried && !right ? 'Chọn Đúng hoặc Không' : undefined}
      />
      {right === 'yes' ? (
        <View className="gap-[16px]">
          {ticket.items.map((l) => (
            <Chips key={l.id} label={`Cất ${l.name} vào đâu?`} options={DESTINATIONS} value={where[l.id]} onChange={(d) => setWhere({ ...where, [l.id]: d })} />
          ))}
          <Hint>{ticket.amount > 0 ? `Kiểm xong thì phiếu chờ hoàn ${money(ticket.amount)}. Chỉ Hàng bán mới cộng lại vào kho.` : 'Chỉ Hàng bán mới cộng lại vào kho.'}</Hint>
        </View>
      ) : null}
      {bad ? <Text>Phiếu bị từ chối và trả lại hàng cho khách. Khách nhận email kèm lý do.</Text> : null}
      <TextArea
        label={bad ? 'Khác ở chỗ nào?' : 'Ghi chú (không bắt buộc)'} maxLength={300} value={note} onChangeText={setNote}
        error={tried && bad && !note.trim() ? 'Ghi rõ để khách hiểu' : undefined}
      />
    </Ask>
  );
}
