import { useState } from 'react';
import { View } from 'react-native';

import { Chips, SelectField } from '@/components/ui/choices';
import { InputField } from '@/components/ui/input-field';
import { TextArea } from '@/components/ui/text-area';
import { Txt } from '@/components/ui/txt';
import { Fact } from '@/features/purchasing/parts';
import { money } from '@/lib/format';
import { useRun } from '@/lib/use-run';

import { Ask, Text } from './parts';
import type { Saved } from './provider';
import { CANCEL_REASONS, type NextStep, transferText } from './rules';
import { webAdmin } from './service';
import type { OrderSteps, WebOrder } from './types';

type Props = { order: WebOrder; saved: Saved; onClose: () => void };
const CARRIERS = ['Giao Hàng Nhanh', 'Giao Hàng Tiết Kiệm', 'Viettel Post', 'J&T Express', 'VNPost'].map((name) => ({ value: name, label: name }));

function useStep({ order, saved, onClose }: Props) {
  const { busy, failure, run } = useRun();
  const go = <K extends keyof OrderSteps>(step: K, body: OrderSteps[K], message: string) =>
    void run(async () => {
      await webAdmin.orderStep(order.id, step, body);
      await saved(message);
    }, onClose);
  return { busy, failure, go };
}

export function StepDialog({ step, ...props }: Props & { step: NextStep['step'] | 'cancel' }) {
  switch (step) {
    case 'cancel': return <CancelDialog {...props} />;
    case 'paid': return <PaidDialog {...props} />;
    case 'ship': return <ShipDialog {...props} />;
    case 'result': return <ResultDialog {...props} />;
    case 'restock': return <RestockDialog {...props} />;
    case 'refund': return <RefundDialog {...props} />;
    default: return null;
  }
}

function CancelDialog(props: Props) {
  const { order, onClose } = props;
  const { busy, failure, go } = useStep(props);
  const [reason, setReason] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [tried, setTried] = useState(false);
  return (
    <Ask
      title={`Hủy đơn ${order.code}?`} yes="Hủy đơn" no="Giữ đơn" danger busy={busy} failure={failure} onClose={onClose}
      onYes={() => (reason ? go('cancel', { reason, message: message.trim() }, `Đã hủy đơn ${order.code}`) : setTried(true))}>
      <Text>{order.paidAt ? `Hàng về lại kho. Khách đã trả ${money(order.total)} nên bạn phải chuyển trả đủ.` : 'Hàng về lại kho. Đơn đã hủy thì không mở lại được.'}</Text>
      <Chips label="Lý do" options={CANCEL_REASONS.map((value) => ({ value, label: value }))} value={reason} onChange={setReason} error={tried && !reason ? 'Chọn lý do hủy' : undefined} />
      <TextArea label="Lời nhắn cho khách (không bắt buộc)" maxLength={300} value={message} onChangeText={setMessage} />
    </Ask>
  );
}

function PaidDialog(props: Props) {
  const { order, onClose } = props;
  const { busy, failure, go } = useStep(props);
  const [reference, setReference] = useState('');
  return (
    <Ask
      title={`Đã nhận ${money(order.total)}?`} yes="Đã nhận tiền" busy={busy} failure={failure} onClose={onClose}
      onYes={() => go('paid', { reference: reference.trim() }, `Đã nhận tiền, ${order.code} sang đóng gói`)}>
      <Text>Mở app ngân hàng xem tiền đã về chưa. Bấm xong thì đơn giữ hàng và sang đóng gói.</Text>
      <Fact label="Nội dung">{transferText(order.code)}</Fact>
      <Fact strong label="Số tiền">{money(order.total)}</Fact>
      <InputField label="Mã giao dịch (không bắt buộc)" maxLength={40} value={reference} onChangeText={setReference} />
    </Ask>
  );
}

function ShipDialog(props: Props) {
  const { order, onClose } = props;
  const { busy, failure, go } = useStep(props);
  const [carrier, setCarrier] = useState<string>(CARRIERS[0].value);
  const [code, setCode] = useState('');
  const [tried, setTried] = useState(false);
  return (
    <Ask
      title="Bàn giao cho đơn vị vận chuyển" yes="Đã bàn giao" busy={busy} failure={failure} onClose={onClose}
      onYes={() => (code.trim() ? go('ship', { carrier, trackingNo: code.trim() }, `${order.code} đang giao`) : setTried(true))}>
      <SelectField label="Đơn vị vận chuyển" options={CARRIERS} value={carrier} onChange={setCarrier} />
      <InputField
        label="Mã vận đơn" autoCapitalize="characters" maxLength={40} value={code} onChangeText={setCode}
        error={tried && !code.trim() ? 'Nhập mã vận đơn, khách dùng mã này để theo dõi' : undefined}
      />
      <Text>{order.payment === 'COD' ? `Nhờ đơn vị giao thu hộ ${money(order.total)}. Giao đi rồi thì không hủy đơn được nữa.` : 'Giao đi rồi thì không hủy đơn được nữa.'}</Text>
    </Ask>
  );
}

function ResultDialog(props: Props) {
  const { order, onClose } = props;
  const { busy, failure, go } = useStep(props);
  const [result, setResult] = useState<'complete' | 'fail' | null>(null);
  const [tried, setTried] = useState(false);
  return (
    <Ask
      title={`Đơn ${order.code} giao tới đâu rồi?`} yes="Lưu" busy={busy} failure={failure} onClose={onClose}
      onYes={() => (result ? go(result, undefined, result === 'complete' ? `${order.code} đã hoàn thành` : `${order.code} chuyển sang hoàn hàng`) : setTried(true))}>
      <Chips
        label="Kết quả" options={[{ value: 'complete', label: 'Khách đã nhận' }, { value: 'fail', label: 'Không giao được' }]}
        value={result} onChange={setResult} error={tried && !result ? 'Chọn kết quả giao' : undefined}
      />
      {result === 'complete' ? <Text>{order.payment === 'COD' ? `Khách đã trả ${money(order.total)} cho đơn vị giao. Từ hôm nay tính hạn đổi trả.` : 'Từ hôm nay tính hạn đổi trả.'}</Text> : null}
      {result === 'fail' ? <Text>Hàng đang trên đường về kho. Về tới nơi thì đếm rồi bấm Nhập hoàn.</Text> : null}
    </Ask>
  );
}

function RestockDialog(props: Props) {
  const { order, onClose } = props;
  const { busy, failure, go } = useStep(props);
  const [good, setGood] = useState<Record<string, string>>(() => Object.fromEntries(order.items.map((l) => [l.id, String(l.qty)])));
  const [note, setNote] = useState('');
  const [tried, setTried] = useState(false);
  const wrong = order.items.some((l) => good[l.id] === '' || Number(good[l.id]) > l.qty);
  const lost = order.items.some((l) => Number(good[l.id]) < l.qty);
  const noNote = lost && !note.trim();
  return (
    <Ask
      title={`Nhập hàng hoàn ${order.code}`} yes="Nhập hoàn" width={560} busy={busy} failure={failure} onClose={onClose}
      onYes={() => (wrong || noNote ? setTried(true) : go('restock', { lines: order.items.map((l) => ({ lineId: l.id, good: Number(good[l.id]) })), note: note.trim() }, 'Đã nhập hàng hoàn về kho'))}>
      <Text>Đếm hàng thật rồi ghi số còn bán được. Phần còn lại tính là hỏng hoặc thiếu, không cộng vào kho.</Text>
      {order.items.map((l) => {
        const count = Number(good[l.id]);
        return (
          <View key={l.id} className="flex-row flex-wrap items-end gap-[12px]">
            <View style={{ flexGrow: 1, flexBasis: 200 }}>
              <Txt className="text-[16px] leading-[22px] font-semibold">{l.name}</Txt>
              <Txt className="text-[14px] leading-[20px] text-muted">{[l.variant, `gửi đi ${l.qty}`].filter(Boolean).join(' · ')}</Txt>
            </View>
            <View style={{ width: 130 }}>
              <InputField
                label="Còn bán được" accessibilityLabel={`Còn bán được, ${l.name}`} inputMode="numeric" value={good[l.id]}
                onChangeText={(text) => setGood({ ...good, [l.id]: text.replace(/\D/g, '').slice(0, 4) })}
                error={tried && (good[l.id] === '' || count > l.qty) ? `Từ 0 đến ${l.qty}` : undefined}
              />
            </View>
            <View style={{ width: 110 }} className="pb-[12px]">
              <Txt className="text-[16px] leading-[22px] text-muted">{`Hỏng, thiếu ${Math.max(0, l.qty - count)}`}</Txt>
            </View>
          </View>
        );
      })}
      <TextArea
        label={lost ? 'Ghi chú' : 'Ghi chú (không bắt buộc)'} maxLength={300} value={note} onChangeText={setNote}
        error={tried && noNote ? 'Ghi rõ món nào hỏng hoặc thiếu' : undefined}
      />
    </Ask>
  );
}

function RefundDialog(props: Props) {
  const { order, onClose } = props;
  const { busy, failure, go } = useStep(props);
  const [reference, setReference] = useState('');
  const [tried, setTried] = useState(false);
  return (
    <Ask
      title={`Đã hoàn ${money(order.total)}?`} yes="Đã hoàn tiền" busy={busy} failure={failure} onClose={onClose}
      onYes={() => (reference.trim() ? go('refund', { reference: reference.trim() }, `Đã ghi hoàn tiền ${order.code}`) : setTried(true))}>
      <Text>{`Chuyển trả ${order.receiver.name} xong thì ghi mã giao dịch vào đây. Khách thấy mã này trong đơn.`}</Text>
      <InputField label="Mã giao dịch" maxLength={40} value={reference} onChangeText={setReference} error={tried && !reference.trim() ? 'Nhập mã giao dịch của ngân hàng' : undefined} />
    </Ask>
  );
}
