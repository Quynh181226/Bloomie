import { useLocalSearchParams, useRouter } from 'expo-router';
import { createContext, type ReactNode, use, useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Banner } from '@/components/ui/banner';
import { Chips, Tabs } from '@/components/ui/choices';
import { FlatButton } from '@/components/ui/flat-button';
import { Icon } from '@/components/ui/icon';
import { InputField } from '@/components/ui/input-field';
import { Popup } from '@/components/ui/popup';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';
import { AppScreen } from '@/features/staff-app/shell';
import { Empty } from '@/features/tasks/parts';
import { addDays, dayMonth, dayName, dayOf, formatTimeTyping, isDay, mondayOf, parseTime, shortDay, timeOf, weekOf } from '@/features/tasks/rules';
import { ApiError } from '@/lib/api';
import { useRun } from '@/lib/use-run';
import { colors } from '@/theme';

import { beforeText, checkFree, dayNumber, duration, freeChoice, freeChoices, freeText, hasShifts, OWN_HOURS, ownHours, ownText, sendLabel, setDay } from './rules';
import { shiftsService } from './service';
import type { FreeChoice, FreeDay, OwnShift, OwnWeek, Registration, ShiftChange } from './types';

const weekLabel = (monday: string) => `${dayMonth(monday)} – ${dayMonth(addDays(monday, 6))}`;
export const Loading = () => (
  <Txt role="status" className="text-[16px] leading-[22px] text-muted">
    Đang tải…
  </Txt>
);

type Tab = 'schedule' | 'register' | 'attendance';

const PATHS = { schedule: '/app/schedule', register: '/app/schedule/register', attendance: '/app/schedule/attendance' } as const;

/** Khung chung của ba màn trong tab Lịch. */
export function ScheduleScreen({ tab, title, footer, children }: { tab: Tab; title: string; footer?: ReactNode; children: ReactNode }) {
  const router = useRouter();
  const { user } = useSession();
  const works = hasShifts(user?.roles ?? []);
  return (
    <AppScreen title={title} footer={footer}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 16, gap: 12 }}>
        {works ? (
          <>
            <Tabs<Tab>
              label="Lịch"
              options={[
                { value: 'schedule', label: 'Lịch' },
                { value: 'register', label: 'Đăng ký' },
                { value: 'attendance', label: 'Chấm công' },
              ]}
              value={tab}
              onChange={(next) => router.replace(PATHS[next])}
            />
            {children}
          </>
        ) : (
          <Empty icon="calendar" title="Chủ không có ca làm" note="Xem lịch của từng nơi ở trang quản trị, mục Ca làm." />
        )}
      </ScrollView>
    </AppScreen>
  );
}

// ───── M-10 ─────

/** M-10 · Lịch của tôi. Mở từ thông báo thì tới đúng tuần, ngày đó vừa bị đổi ca thì mở luôn tấm so sánh. */
export function MySchedule() {
  const { day } = useLocalSearchParams<{ day?: string }>();
  const start = isDay(day) ? day : null;
  return <MyWeeks key={start} start={start} />;
}

function MyWeeks({ start }: { start: string | null }) {
  const { user } = useSession();
  const [today] = useState(() => dayOf(Date.now()));
  const [monday, setMonday] = useState(() => mondayOf(start ?? today));
  /** Ngày đang mở tấm "Vừa đổi", không kèm nơi khi mở từ thông báo. */
  const [opened, setOpened] = useState<{ date: string; branchId?: string } | null>(start ? { date: start } : null);
  const [weeks, setWeeks] = useState<Record<string, OwnWeek>>({});
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let current = true;
    shiftsService.mine(monday).then(
      (week) => {
        setWeeks((old) => ({ ...old, [monday]: week }));
        if (current) setFailed(false);
      },
      () => {
        if (current) setFailed(true);
      },
    );
    return () => {
      current = false;
    };
  }, [monday, version]);

  const week = weeks[monday];
  const places = user?.places ?? [];
  const waiting = places.filter((p) => !week?.published.includes(p.id));
  const change = week?.changes.find((c) => c.date === opened?.date && (!opened.branchId || c.branchId === opened.branchId));
  return (
    <ScheduleScreen tab="schedule" title="Lịch của tôi">
      <View className="h-[44px] flex-row items-center">
        <Arrow icon="chevron-left" label="Tuần trước" onPress={() => setMonday(addDays(monday, -7))} />
        <Txt className="flex-1 text-center text-[16px] leading-[22px] font-semibold">{weekLabel(monday)}</Txt>
        <Arrow icon="chevron-right" label="Tuần sau" onPress={() => setMonday(addDays(monday, 7))} />
      </View>
      {failed ? <Banner error>Chưa tải được lịch. Kiểm tra mạng rồi mở lại màn này.</Banner> : null}
      {!week && !failed ? <Loading /> : null}
      {week && !week.published.length ? (
        <Empty icon="calendar" title="Chưa có lịch tuần này" note="Quản lý công bố lịch thì ca của bạn hiện ở đây." />
      ) : null}
      {week?.published.length ? (
        <>
          {weekOf(monday).map((day) => {
            const own = week.shifts.filter((s) => s.date === day);
            const changed = week.changes.filter((c) => c.date === day);
            return (
              <Pressable
                key={day}
                role={changed.length ? 'button' : undefined}
                disabled={!changed.length}
                onPress={() => setOpened(changed[0])}
                style={{ outlineColor: colors.main }}
                className={`min-h-[56px] flex-row items-center gap-[6px] rounded-[12px] border px-[12px] py-[8px] ${own.length ? 'bg-surface' : ''} ${day === today ? 'border-ink' : 'border-card-line'}`}>
                <Txt className="w-[56px] text-[16px] leading-[22px] font-semibold">{dayNumber(day)}</Txt>
                <View className="min-w-0 flex-1 gap-[4px]">
                  {own.map((s) => (
                    <View key={s.id}>
                      <Txt className="text-[16px] leading-[22px]">{ownText(s)}</Txt>
                      {places.length > 1 ? (
                        <Txt className="text-[14px] leading-[20px] text-muted">{places.find((p) => p.id === s.branchId)?.name}</Txt>
                      ) : null}
                    </View>
                  ))}
                  {own.length ? null : <Txt className="text-[16px] leading-[22px] text-muted">Nghỉ</Txt>}
                  {changed.map((c) => (
                    <Txt key={c.branchId} className="text-[14px] leading-[20px] text-muted">{`Trước: ${beforeText(c.before)}`}</Txt>
                  ))}
                </View>
                <View className="gap-[4px]">
                  {day === today ? <Badge kind="info" label="Hôm nay" /> : null}
                  {changed.map((c) => (
                    <ChangeBadge key={c.branchId} change={c} />
                  ))}
                </View>
                {/* Đã xem rồi vẫn mở lại được để báo bận. */}
                {changed.some((c) => c.seen && !c.declined) ? <Icon name="chevron-right" size={20} color={colors.muted} /> : null}
              </Pressable>
            );
          })}
          <Txt className="text-[14px] leading-[20px] text-muted">
            {[
              `Tuần này bạn làm ${ownHours(week.shifts)} giờ.`,
              ...waiting.map((p) => `${p.name} chưa công bố lịch.`),
            ].join(' ')}
          </Txt>
        </>
      ) : null}
      {change ? (
        <ChangeSheet
          change={change}
          now={week!.shifts.filter((s) => s.date === change.date && s.branchId === change.branchId)}
          onAnswered={() => setVersion((n) => n + 1)}
          onClose={() => setOpened(null)}
        />
      ) : null}
    </ScheduleScreen>
  );
}

const ChangeBadge = ({ change }: { change: ShiftChange }) =>
  change.declined ? <Badge kind="wait" label="Đã báo bận" /> : change.seen ? null : <Badge kind="wait" label="Vừa đổi" />;

type ChangeProps = { change: ShiftChange; now: OwnShift[]; onAnswered: () => void; onClose: () => void };

/** Ca trước và ca bây giờ của một ngày. Báo bận xong ca vẫn giữ tới khi Quản lý sửa lịch (D-092). */
function ChangeSheet({ change, now, onAnswered, onClose }: ChangeProps) {
  const { busy, failure, run } = useRun();
  const { branchId, date, declined, seen, canDecline } = change;
  const answer = (kind: 'seen' | 'decline') => () => shiftsService.answerChange(branchId, date, kind).then(onAnswered);
  const facts = [
    ['Trước', beforeText(change.before)],
    ['Bây giờ', beforeText(now)],
    ['Người đổi', change.changedBy],
    ['Lúc', `${timeOf(change.changedAt)}, ${dayMonth(dayOf(change.changedAt))}`],
    ...(change.reason ? [['Lý do', change.reason]] : []),
  ];
  return (
    <Popup
      visible
      sheet
      title={dayName(date)}
      badge={
        <View>
          <ChangeBadge change={change} />
        </View>
      }
      onClose={onClose}
      actions={
        <View className="w-full gap-[12px]">
          <RaisedButton
            label={seen ? 'Đóng' : 'Đã xem'}
            height={53}
            disabled={busy}
            onPress={() => (seen ? onClose() : void run(answer('seen'), onClose))}
          />
          {canDecline ? (
            <RaisedButton
              kind="secondary"
              label="Mình không đổi được"
              height={53}
              disabled={busy}
              onPress={() => void run(answer('decline'), () => {})}
            />
          ) : null}
        </View>
      }>
      <View className="gap-[10px]">
        {failure ? <Banner error>{failure}</Banner> : null}
        {facts.map(([name, value]) => (
          <View key={name} className="flex-row justify-between gap-[16px]">
            <Txt className="text-[16px] leading-[22px] text-muted">{name}</Txt>
            <Txt className="flex-1 text-right text-[16px] leading-[22px] font-semibold">{value}</Txt>
          </View>
        ))}
        {declined ? <Banner>{`Đã báo ${change.changedBy}. Ca này vẫn là của bạn tới khi lịch được sửa.`}</Banner> : null}
      </View>
    </Popup>
  );
}

export const Arrow = ({ icon, label, onPress }: { icon: 'chevron-left' | 'chevron-right'; label: string; onPress: () => void }) => (
  <Pressable
    role="button"
    aria-label={label}
    onPress={onPress}
    style={{ outlineColor: colors.main }}
    className="h-[44px] w-[44px] items-center justify-center rounded-[12px] hover:bg-main-soft active:bg-main-soft">
    <Icon name={icon} size={24} />
  </Pressable>
);

// ───── M-11 ─────

type RegistrationState = {
  sent: Registration | null;
  failed: boolean;
  /** Giờ đang chọn, chưa sửa gì thì bằng bản đã gửi. */
  days: FreeDay[];
  edit: (days: FreeDay[]) => void;
  reload: () => Promise<void>;
  send: () => Promise<void>;
};
const RegistrationContext = createContext<RegistrationState | null>(null);

/** Giữ giờ đang chọn khi qua lại giữa hai tab Lịch và Đăng ký. */
export function RegistrationProvider({ children }: { children: ReactNode }) {
  const [sent, setSent] = useState<Registration | null>(null);
  const [draft, setDraft] = useState<{ weekStart: string; days: FreeDay[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const reload = useCallback(
    () =>
      shiftsService.registration().then(
        (next) => {
          setSent(next);
          setFailed(false);
        },
        () => setFailed(true),
      ),
    [],
  );
  // Qua tuần khác hoặc hết hạn thì bỏ phần đang chọn dở.
  const days = sent?.open && draft?.weekStart === sent.weekStart ? draft.days : (sent?.days ?? []);

  async function send() {
    try {
      await shiftsService.register(sent!.weekStart, days);
    } catch (e) {
      if (e instanceof ApiError && e.code === 'REGISTRATION_CLOSED') await reload();
      throw e;
    }
    setSent({ ...sent!, days });
    setDraft(null);
  }

  return (
    <RegistrationContext
      value={{ sent, failed, days, edit: (next) => setDraft({ weekStart: sent!.weekStart, days: next }), reload, send }}>
      {children}
    </RegistrationContext>
  );
}

/** M-11 · Đăng ký ca rảnh cho tuần sau. */
export function Register() {
  const state = use(RegistrationContext);
  if (!state) throw new Error('Register phải nằm trong RegistrationProvider');
  const { sent, failed, days, edit, reload, send } = state;
  const { user } = useSession();
  const works = hasShifts(user?.roles ?? []);
  const [picking, setPicking] = useState<string | null>(null);
  const { busy, failure, run } = useRun();
  useEffect(() => {
    if (works) void reload();
  }, [works, reload]);

  const button = sendLabel(days, sent?.days ?? []);
  const deadline = sent ? `hết ${shortDay(sent.lastDay)} ${dayMonth(sent.lastDay)}` : '';
  const untouched = !!sent?.days.length && !button.ready;
  return (
    <ScheduleScreen
      tab="register"
      title="Đăng ký ca rảnh"
      footer={
        sent?.open ? (
          <RaisedButton label={button.label} height={53} disabled={!button.ready} busy={busy} onPress={() => void run(send, () => {})} />
        ) : undefined
      }>
      {failed ? <Banner error>Chưa tải được đăng ký. Kiểm tra mạng rồi mở lại màn này.</Banner> : null}
      {!sent && !failed ? <Loading /> : null}
      {sent ? (
        <>
          {!sent.open ? (
            <Banner warn>{`Đã hết hạn đăng ký (${deadline}). Cần đổi ca, hãy nhắn Quản lý.`}</Banner>
          ) : failure ? (
            <Banner error>{failure}</Banner>
          ) : untouched ? (
            <Banner done>{`Đã gửi. Sửa được tới ${deadline}.`}</Banner>
          ) : null}
          {sent.open && !untouched ? (
            <Txt className="text-[16px] leading-[22px] text-muted">{`Tuần ${weekLabel(sent.weekStart)} · Hạn: ${deadline}`}</Txt>
          ) : null}
          {weekOf(sent.weekStart).map((date) => {
            const free = days.find((d) => d.date === date);
            const text = free ? freeText(free) : sent.open ? 'Thêm giờ rảnh' : 'Không đăng ký';
            return (
              <View key={date} className={`h-[44px] flex-row items-center gap-[8px] ${sent.open ? '' : 'opacity-50'}`}>
                <Txt aria-hidden className="w-[76px] text-[16px] leading-[22px] font-semibold">
                  {dayNumber(date)}
                </Txt>
                <Pressable
                  role="button"
                  aria-label={`${dayNumber(date)}, ${text}`}
                  disabled={!sent.open || busy}
                  onPress={() => setPicking(date)}
                  style={{ outlineColor: colors.main }}
                  className={`h-[44px] flex-1 items-center justify-center rounded-full border px-[12px] ${free ? 'border-ink bg-main-soft' : 'border-steel bg-surface hover:border-main'}`}>
                  <Txt numberOfLines={1} className={`text-[16px] leading-[22px] ${free ? 'font-semibold' : ''}`}>
                    {text}
                  </Txt>
                </Pressable>
              </View>
            );
          })}
          <Txt className="text-[14px] leading-[20px] text-muted">
            Ai cũng đăng ký, kể cả toàn thời gian. Quản lý cân đối giờ rồi công bố lịch cuối vào Chủ nhật.
          </Txt>
        </>
      ) : null}
      {picking && sent ? (
        <FreeSheet
          date={picking}
          free={days.find((d) => d.date === picking)}
          choices={freeChoices(sent.templates)}
          onClose={() => setPicking(null)}
          onDone={(next) => {
            edit(setDay(days, picking, next));
            setPicking(null);
          }}
        />
      ) : null}
    </ScheduleScreen>
  );
}

type SheetProps = {
  date: string;
  free?: FreeDay;
  choices: FreeChoice[];
  onClose: () => void;
  onDone: (free: FreeDay | null) => void;
};

/** Chọn ca có sẵn hoặc nhập giờ riêng cho một ngày. */
function FreeSheet({ date, free, choices, onClose, onDone }: SheetProps) {
  // Ngày chưa chọn thì đưa sẵn ca mẫu đầu tiên, thường là ca Sáng.
  const [draft, setDraft] = useState(() => {
    const { start, end } = free ?? choices[1] ?? choices[0];
    return { start, end, choice: freeChoice(choices, { start, end }) };
  });
  const [tried, setTried] = useState(false);
  const problem = checkFree(draft.start, draft.end);
  const typed = !!parseTime(draft.start) && !!parseTime(draft.end);
  const shown = typed || tried ? problem : '';
  const type = (part: Partial<typeof draft>) => setDraft({ ...draft, ...part, choice: OWN_HOURS });

  function choose(choice: string) {
    const found = choices.find((c) => c.name === choice);
    setDraft(found ? { choice, start: found.start, end: found.end } : { ...draft, choice });
  }
  function finish() {
    setTried(true);
    if (!problem) onDone({ date, start: parseTime(draft.start)!, end: parseTime(draft.end)! });
  }

  return (
    <Popup
      visible
      sheet
      title={`Giờ rảnh ${shortDay(date)} ${dayMonth(date)}`}
      onClose={onClose}
      actions={
        <>
          <View className="flex-1">
            <FlatButton label={free ? 'Bỏ ngày này' : 'Hủy'} onPress={free ? () => onDone(null) : onClose} />
          </View>
          <View className="flex-1">
            <FlatButton kind="primary" label="Xong" disabled={!!shown} onPress={finish} />
          </View>
        </>
      }>
      <View className="gap-[16px] p-[3px]">
        <Chips
          bare
          label="Chọn ca"
          options={[...choices.map((c) => c.name), OWN_HOURS].map((name) => ({ value: name, label: name }))}
          value={draft.choice}
          onChange={choose}
        />
        <View className="flex-row gap-[12px]">
          <View className="flex-1">
            <InputField
              label="Từ"
              placeholder="13:00"
              inputMode="numeric"
              value={draft.start}
              onChangeText={(text) => type({ start: formatTimeTyping(text) })}
            />
          </View>
          <View className="flex-1">
            <InputField
              label="Đến"
              placeholder="19:00"
              inputMode="numeric"
              value={draft.end}
              onChangeText={(text) => type({ end: formatTimeTyping(text) })}
            />
          </View>
        </View>
        {shown ? <Banner error>{shown}</Banner> : null}
        {!problem ? (
          <Banner>{`${duration(parseTime(draft.start)!, parseTime(draft.end)!)}. Quản lý xếp từ 4 đến 8 tiếng trong khung này.`}</Banner>
        ) : null}
      </View>
    </Popup>
  );
}
