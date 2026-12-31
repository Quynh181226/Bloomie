import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Banner } from '@/components/ui/banner';
import { Chips, SelectField } from '@/components/ui/choices';
import { FlatButton } from '@/components/ui/flat-button';
import { Icon } from '@/components/ui/icon';
import { InputField } from '@/components/ui/input-field';
import { Popup } from '@/components/ui/popup';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';
import { Arrow, Loading, ScheduleScreen } from '@/features/shifts/mine';
import { hasShifts } from '@/features/shifts/rules';
import { Empty } from '@/features/tasks/parts';
import { formatTimeTyping, parseTime, timeOf } from '@/features/tasks/rules';
import { useRun } from '@/lib/use-run';
import { colors } from '@/theme';

import { DecisionBadge, Fact } from './parts';
import { addMonths, canAsk, checkAsk, dayChip, FIELDS, hoursText, howCounted, isMissing, isMonth, isPending, monthLabel, monthOf, shiftText, totalNotes, whenText } from './rules';
import { timesheetService } from './service';
import type { Field, Mine, OwnPeriod, WorkDay } from './types';

const clock = (at: string | null) => (at ? timeOf(at) : '–');

/** M-12 · Chấm công của tôi. Mở từ thông báo thì tới đúng tháng. */
export function MyAttendance() {
  const { month } = useLocalSearchParams<{ month?: string }>();
  const start = isMonth(month) ? month : null;
  return <MyMonths key={start} start={start} />;
}

function MyMonths({ start }: { start: string | null }) {
  const { user } = useSession();
  const works = hasShifts(user?.roles ?? []);
  const [now] = useState(() => Date.now());
  const [month, setMonth] = useState(start ?? monthOf(now));
  const [months, setMonths] = useState<Record<string, Mine>>({});
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);
  const [asking, setAsking] = useState<WorkDay | null>(null);
  const [opened, setOpened] = useState<WorkDay | null>(null);
  const [sent, setSent] = useState(false);
  useEffect(() => {
    if (!works) return;
    let current = true;
    timesheetService.mine(month).then(
      (mine) => {
        setMonths((old) => ({ ...old, [month]: mine }));
        if (current) setFailed(false);
      },
      () => {
        if (current) setFailed(true);
      },
    );
    return () => {
      current = false;
    };
  }, [works, month, version]);
  const reload = () => setVersion((n) => n + 1);
  function go(n: number) {
    setMonth(addMonths(month, n));
    setSent(false);
  }

  const mine = months[month];
  const days = (mine?.days ?? []).filter((d) => d.state !== 'UPCOMING').toReversed();
  const open = days.filter((d) => canAsk(d, mine!.periods, now));
  const first = open.find((d) => isMissing(d) && !isPending(d)) ?? open.find((d) => !isPending(d)) ?? open[0];
  const places = user?.places ?? [];
  const placeName = (id: string) => (places.length > 1 ? places.find((p) => p.id === id)?.name : undefined);
  return (
    <ScheduleScreen
      tab="attendance"
      title="Chấm công của tôi"
      footer={
        works ? <RaisedButton label="Gửi yêu cầu chỉnh công" height={53} disabled={!first} onPress={() => setAsking(first)} /> : undefined
      }>
      <View className="h-[44px] flex-row items-center">
        <Arrow icon="chevron-left" label="Tháng trước" onPress={() => go(-1)} />
        <Txt className="flex-1 text-center text-[16px] leading-[22px] font-semibold">{monthLabel(month)}</Txt>
        {month < monthOf(now) ? <Arrow icon="chevron-right" label="Tháng sau" onPress={() => go(1)} /> : <View className="w-[44px]" />}
      </View>
      {failed ? <Banner error>Chưa tải được giờ công. Kiểm tra mạng rồi mở lại màn này.</Banner> : null}
      {sent ? <Banner done>Đã gửi yêu cầu. Có kết quả bạn sẽ nhận thông báo.</Banner> : null}
      {!mine && !failed ? <Loading /> : null}
      {mine && !days.length ? (
        <Empty icon="clock" title="Chưa có ngày công nào" note="Bạn chấm công ở máy quầy, giờ công của từng ca hiện ở đây." />
      ) : null}
      {mine && days.length ? (
        <>
          <Summary mine={mine} />
          {mine.periods.map((p) => (
            <Confirm key={p.branchId} period={p} month={month} place={placeName(p.branchId)} onDone={reload} />
          ))}
          {days.map((d) => (
            <DayCard
              key={d.shiftId}
              day={d}
              place={placeName(d.branchId)}
              onPress={() => (isMissing(d) && !isPending(d) && open.includes(d) ? setAsking(d) : setOpened(d))}
            />
          ))}
        </>
      ) : null}
      {opened ? (
        <DaySheet
          day={opened}
          onAsk={open.includes(opened) ? () => { setAsking(opened); setOpened(null); } : undefined}
          onClose={() => setOpened(null)}
        />
      ) : null}
      {asking ? (
        <AskSheet
          first={asking}
          days={open}
          now={now}
          onClose={() => setAsking(null)}
          onSent={() => {
            setAsking(null);
            setSent(true);
            reload();
          }}
        />
      ) : null}
    </ScheduleScreen>
  );
}

function Summary({ mine: { total } }: { mine: Mine }) {
  return (
    <View className="gap-[8px] rounded-[12px] border border-card-line bg-surface p-[12px]">
      <Fact name="Giờ công" value={`${hoursText(total.workedMin)} giờ, ${total.workDays} ngày`} strong />
      {total.overtimeMin ? <Fact name="Làm thêm đã duyệt" value={`${hoursText(total.overtimeMin)} giờ`} strong /> : null}
      {totalNotes(total).map((note) => (
        <Txt key={note} className="text-[14px] leading-[20px] text-muted">
          {note}
        </Txt>
      ))}
    </View>
  );
}

/** Bảng công Quản lý đã gửi của một nơi: xem số giờ rồi xác nhận (BR-44). */
function Confirm({ period, month, place, onDone }: { period: OwnPeriod; month: string; place?: string; onDone: () => void }) {
  const { busy, failure, run } = useRun();
  const { id, status, confirmation, workedMin, overtimeMin, confirmedByOther } = period;
  const name = `công ${monthLabel(month).toLowerCase()}${place ? ` ở ${place}` : ''}`;
  if (confirmation === 'CONFIRMED') {
    const who = confirmedByOther ? 'Quản lý đã xác nhận thay bạn' : 'Bạn đã xác nhận';
    return <Banner done>{`${who} ${name}.${status === 'CLOSED' ? ' Công đã chốt.' : ''}`}</Banner>;
  }
  if (!id || status === 'CLOSED' || confirmation === 'NOT_SENT') return null;
  // Giờ vừa đổi thì tải lại để thấy số mới, không xác nhận hộ số chưa xem.
  const confirm = () => timesheetService.confirm(id, { workedMin, overtimeMin }).finally(onDone);
  return (
    <View className="gap-[12px] rounded-[12px] border bg-surface p-[12px]" style={{ borderColor: colors.amber }}>
      <Txt className="text-[16px] leading-[22px] font-semibold">{`Xác nhận ${name}`}</Txt>
      <Txt className="text-[16px] leading-[22px]">
        {`${hoursText(workedMin)} giờ công${overtimeMin ? `, ${hoursText(overtimeMin)} giờ làm thêm` : ''}. Thấy sai thì gửi yêu cầu chỉnh công trước.`}
      </Txt>
      {failure ? <Banner error>{failure}</Banner> : null}
      <RaisedButton label="Xác nhận công" height={53} busy={busy} onPress={() => void run(confirm, () => {})} />
    </View>
  );
}

function DayCard({ day, place, onPress }: { day: WorkDay; place?: string; onPress: () => void }) {
  const chip = dayChip(day);
  const times = `Vào ${clock(day.checkInAt)} · Ra ${clock(day.checkOutAt)}`;
  return (
    <Pressable
      role="button"
      aria-label={`${shiftText(day)}, ${times}, ${chip?.label ?? 'đủ giờ'}`}
      onPress={onPress}
      style={{ outlineColor: colors.main, borderColor: isMissing(day) ? colors.amber : undefined }}
      className="flex-row items-center gap-[8px] rounded-[12px] border border-card-line bg-surface p-[12px] hover:bg-main-soft active:bg-main-soft">
      <View className="min-w-0 flex-1 gap-[4px]">
        <Txt className="text-[16px] leading-[22px] font-semibold">{shiftText(day)}</Txt>
        <Txt className="text-[16px] leading-[22px] text-muted">{times}</Txt>
        {place ? <Txt className="text-[14px] leading-[20px] text-muted">{place}</Txt> : null}
      </View>
      {chip ? (
        <View>
          <Badge {...chip} />
        </View>
      ) : (
        <Icon name="check" size={20} color={colors['success-ink']} />
      )}
    </Pressable>
  );
}

/** Cách tính công của một ngày và các yêu cầu đã gửi (FR-ATT-08). */
function DaySheet({ day, onAsk, onClose }: { day: WorkDay; onAsk?: () => void; onClose: () => void }) {
  return (
    <Popup
      visible
      sheet
      title={shiftText(day)}
      onClose={onClose}
      actions={
        <>
          <View className="flex-1">
            <FlatButton label="Đóng" onPress={onClose} />
          </View>
          {onAsk ? (
            <View className="flex-1">
              <FlatButton kind="primary" label="Xin chỉnh công" onPress={onAsk} />
            </View>
          ) : null}
        </>
      }>
      <View className="gap-[10px]">
        <Fact name="Ca" value={`${day.start} – ${day.end}`} />
        <Fact name="Đã chấm" value={`Vào ${clock(day.checkInAt)} · Ra ${clock(day.checkOutAt)}`} />
        {howCounted(day).map(([name, value]) => (
          <Fact key={name} name={name} value={value} strong={name === 'Giờ công'} />
        ))}
        {day.overtimeStatus === 'REJECTED' && day.overtimeNote ? <Fact name="Lý do không duyệt" value={day.overtimeNote} /> : null}
        {day.requests.map((r) => (
          <View key={r.requestedAt} className="gap-[6px] border-t border-line pt-[10px]">
            <View className="flex-row items-center justify-between gap-[8px]">
              <Txt className="text-[16px] leading-[22px] font-semibold">{`Xin ${FIELDS[r.field].toLowerCase()} ${timeOf(r.time)}`}</Txt>
              <DecisionBadge status={r.status} />
            </View>
            <Fact name="Gửi lúc" value={whenText(r.requestedAt)} />
            <Fact name="Lý do" value={r.reason} />
            {r.reviewNote ? <Fact name="Trả lời" value={r.reviewNote} /> : null}
          </View>
        ))}
      </View>
    </Popup>
  );
}

type AskProps = { first: WorkDay; days: WorkDay[]; now: number; onClose: () => void; onSent: () => void };

function AskSheet({ first, days, now, onClose, onSent }: AskProps) {
  const { busy, failure, run } = useRun();
  const [shiftId, setShiftId] = useState(first.shiftId);
  const day = days.find((d) => d.shiftId === shiftId) ?? null;
  const [field, setField] = useState<Field>(first.checkInAt && first.state !== 'MISSING_IN' ? 'CHECK_OUT' : 'CHECK_IN');
  const [time, setTime] = useState('');
  const [reason, setReason] = useState('');
  const [tried, setTried] = useState(false);
  const { error, warning } = checkAsk({ day, field, time, reason }, now);
  const replaces = day?.requests.some((r) => r.status === 'PENDING' && r.field === field);

  function send() {
    setTried(true);
    if (error) return;
    void run(() => timesheetService.ask({ shiftId, field, time: parseTime(time)!, reason: reason.trim() }), onSent);
  }
  return (
    <Popup
      visible
      sheet
      title="Yêu cầu chỉnh công"
      onClose={onClose}
      actions={
        <>
          <View className="flex-1">
            <FlatButton label="Hủy" onPress={onClose} />
          </View>
          <View className="flex-1">
            <FlatButton kind="primary" label="Gửi yêu cầu" disabled={busy} onPress={send} />
          </View>
        </>
      }>
      <View className="gap-[16px] p-[3px]">
        <SelectField
          label="Ca"
          options={days.map((d) => ({ value: d.shiftId, label: shiftText(d) }))}
          value={shiftId}
          onChange={setShiftId}
        />
        <Chips<Field>
          bare
          label="Giờ cần chỉnh"
          options={[
            { value: 'CHECK_IN', label: 'Giờ vào' },
            { value: 'CHECK_OUT', label: 'Giờ ra' },
          ]}
          value={field}
          onChange={setField}
        />
        <InputField
          label="Giờ đề nghị"
          placeholder={`Ví dụ ${(field === 'CHECK_IN' ? day?.start : day?.end) ?? '14:45'}`}
          inputMode="numeric"
          value={time}
          onChangeText={(text) => setTime(formatTimeTyping(text))}
        />
        <InputField label="Lý do" placeholder="Ví dụ: quên chấm khi ra ca" maxLength={300} value={reason} onChangeText={setReason} />
        {failure || (tried && error) ? <Banner error>{failure || error}</Banner> : null}
        {warning ? <Banner warn>{warning}</Banner> : null}
        {replaces ? <Banner>Ca này đang có yêu cầu chờ duyệt. Gửi lại thì yêu cầu mới thay yêu cầu cũ.</Banner> : null}
      </View>
    </Popup>
  );
}
