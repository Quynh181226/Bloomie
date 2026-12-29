import { useState } from 'react';
import { View } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { Chips } from '@/components/ui/choices';
import { FlatButton } from '@/components/ui/flat-button';
import { InputField } from '@/components/ui/input-field';
import { Popup } from '@/components/ui/popup';
import { Txt } from '@/components/ui/txt';
import { dayName, formatTimeTyping, parseTime, weekOf } from '@/features/tasks/rules';
import { DayPicker, Pair } from '@/features/tasks/task-dialogs';
import { useRun } from '@/lib/use-run';

import { useShifts } from './provider';
import { checkHours, dayNumber, duration, findGaps, firstName, offered, span, staffed, suggest } from './rules';
import { shiftsService } from './service';
import type { Person, Shift, Week } from './types';

const CUSTOM = 'custom';
const NEW = 'new';

/** W-72 · Xếp giờ cho một người trong một ngày, và sửa ca đã xếp. */
export function HoursDialog({ week, person, day, onClose }: { week: Week; person: Person; day: string; onClose: () => void }) {
  const { place, monday, today, act } = useShifts();
  const { busy, failure, run } = useRun();
  const { templates, shifts, availability, published } = week;
  const own = shifts.filter((s) => s.employeeId === person.id);
  const here = own.filter((s) => s.date === day);
  const freeOn = (date: string) => availability.find((a) => a.employeeId === person.id && a.date === date);
  const free = freeOn(day);
  const gaps = findGaps(templates, staffed(week), monday).filter((g) => g.date === day);
  const fits = offered(templates, person, free);
  const name = firstName(person.name);

  /** Giờ điền sẵn: ca đang sửa, hoặc ca lấp được chỗ thiếu. */
  function filled(shift?: Shift) {
    if (shift) {
      const template = templates.find((t) => t.id === shift.templateId && t.start === shift.start && t.end === shift.end);
      return { choice: template?.id ?? CUSTOM, start: shift.start, end: shift.end };
    }
    const template = suggest(fits, gaps);
    return template
      ? { choice: template.id, start: template.start, end: template.end }
      : { choice: CUSTOM, start: free?.start ?? '', end: free?.end ?? '' };
  }
  const [target, setTarget] = useState(here[0]?.id ?? NEW);
  const [draft, setDraft] = useState(() => filled(here[0]));
  const [days, setDays] = useState([day]);
  const [reason, setReason] = useState('');
  const [tried, setTried] = useState(false);
  const [removing, setRemoving] = useState(false);

  const shift = here.find((s) => s.id === target);
  const picked = shift ? [day] : days;
  const checks = picked.map((date) => ({
    date,
    ...checkHours({
      person,
      start: draft.start,
      end: draft.end,
      others: own.filter((s) => s.date === date && s.id !== target),
      free: freeOn(date),
      registering: availability.length > 0,
    }),
  }));
  const wrong = checks.find((c) => c.error);
  const warned = checks.find((c) => c.warning);
  const tell = (found: { date: string } | undefined, text?: string) =>
    found && text ? (picked.length > 1 ? `${dayNumber(found.date)}: ${text}` : text) : '';
  // Chưa gõ xong thì đợi bấm lưu mới báo.
  const typed = !!parseTime(draft.start) && !!parseTime(draft.end);
  const problem = typed || tried ? tell(wrong, wrong?.error) : '';
  const warning = wrong ? '' : tell(warned, warned?.warning);
  const otherDays = weekOf(monday).filter((date) => date === day || (date >= today && !own.some((s) => s.date === date)));

  // Ca đang xếp có thể theo mẫu không nằm trong giờ rảnh, vẫn phải hiện.
  const options = templates.filter((t) => fits.includes(t) || t.id === draft.choice);

  function pick(id: string) {
    setTarget(id);
    setDraft(filled(here.find((s) => s.id === id)));
  }
  function choose(choice: string) {
    const template = templates.find((t) => t.id === choice);
    setDraft(template ? { choice, start: template.start, end: template.end } : { ...draft, choice });
  }
  const type = (part: Partial<typeof draft>) => setDraft({ ...draft, ...part, choice: CUSTOM });

  function submit() {
    setTried(true);
    if (wrong) return;
    const hours =
      draft.choice === CUSTOM ? { start: parseTime(draft.start)!, end: parseTime(draft.end)! } : { templateId: draft.choice };
    const work = async () => {
      if (shift) await shiftsService.change(shift.id, hours, reason.trim());
      else await shiftsService.add(place.id, person.id, picked, hours, reason.trim());
      return shift ? `Đã sửa ca của ${name}` : `Đã xếp ca cho ${name}${picked.length > 1 ? `, ${picked.length} ngày` : ''}`;
    };
    void run(() => act(work), onClose);
  }
  function remove() {
    const work = async () => {
      await shiftsService.remove(shift!.id, reason.trim());
      return `Đã bỏ ca của ${name}`;
    };
    void run(() => act(work), onClose);
  }

  const reasonField = published ? (
    <InputField label="Lý do" placeholder="Không bắt buộc, lưu vào nhật ký" maxLength={300} value={reason} onChangeText={setReason} />
  ) : null;

  if (removing && shift) {
    return (
      <Popup
        visible
        title={`Bỏ ca ${span(shift)} của ${name}?`}
        onClose={onClose}
        actions={
          <>
            <FlatButton label="Quay lại" onPress={() => setRemoving(false)} />
            <FlatButton kind="danger" label="Bỏ ca" disabled={busy} onPress={remove} />
          </>
        }>
        <View className="gap-[16px] p-[3px]">
          {failure ? <Banner error>{failure}</Banner> : null}
          <Txt className="text-[16px] leading-[22px] text-muted">
            {published
              ? `${name} sẽ nhận thông báo. Việc đã giao trong ca này sẽ chờ người khác làm.`
              : `${dayName(day)} ${name} sẽ không có ca này.`}
          </Txt>
          {reasonField}
        </View>
      </Popup>
    );
  }

  const long = typed && !wrong ? duration(parseTime(draft.start)!, parseTime(draft.end)!) : '';
  const save = shift ? 'Lưu ca' : `${warning ? 'Vẫn xếp' : 'Xếp'}${picked.length > 1 ? ` ${picked.length} ngày` : long ? ` ${long}` : ' ca'}`;
  return (
    <Popup
      visible
      width={520}
      title={`${shift ? 'Sửa ca' : 'Xếp giờ'} · ${person.name}`}
      onClose={onClose}
      actions={
        <>
          {shift && !shift.clocked ? <FlatButton kind="danger" label="Bỏ ca" onPress={() => setRemoving(true)} /> : null}
          <FlatButton label="Hủy" onPress={onClose} />
          <FlatButton kind="primary" label={save} disabled={busy || !!shift?.clocked || !!problem} onPress={submit} />
        </>
      }>
      <View className="gap-[16px] p-[3px]">
        {failure ? <Banner error>{failure}</Banner> : null}
        <View className="gap-[4px]">
          <Fact name="Ngày" value={dayName(day)} />
          {free ? <Fact name="Giờ rảnh đã đăng ký" value={span(free)} /> : null}
          {gaps.map((g) => (
            <Fact
              key={g.templateId + g.start}
              name={`Ca ${templates.find((t) => t.id === g.templateId)!.name} đang thiếu ${g.need - g.have} người`}
              value={span(g)}
            />
          ))}
        </View>
        {here.length ? (
          <Chips
            label="Ca trong ngày"
            options={[...here.map((s) => ({ value: s.id, label: span(s) })), { value: NEW, label: 'Thêm ca khác' }]}
            value={target}
            onChange={pick}
          />
        ) : null}
        {shift?.clocked ? (
          <Banner>Ca này đã có người chấm công nên không sửa được nữa.</Banner>
        ) : (
          <>
            <Chips
              label={shift ? 'Đổi sang' : 'Chọn ca'}
              options={[...options.map((t) => ({ value: t.id, label: t.name })), { value: CUSTOM, label: 'Giờ riêng' }]}
              value={draft.choice}
              onChange={choose}
            />
            <Pair>
              <InputField
                label="Từ"
                placeholder="06:45"
                inputMode="numeric"
                value={draft.start}
                onChangeText={(text) => type({ start: formatTimeTyping(text) })}
              />
              <InputField
                label="Đến"
                placeholder="14:45"
                inputMode="numeric"
                value={draft.end}
                onChangeText={(text) => type({ end: formatTimeTyping(text) })}
              />
            </Pair>
            {problem ? <Banner error>{problem}</Banner> : null}
            {warning ? <Banner warn>{warning}</Banner> : null}
            {!shift && otherDays.length > 1 ? (
              <View className="gap-[8px]">
                <Txt aria-hidden className="text-[16px] leading-[22px] font-semibold">
                  Xếp giờ này cho những ngày
                </Txt>
                <DayPicker days={otherDays} value={days} onChange={(next) => next.length && setDays(next)} />
              </View>
            ) : null}
            {reasonField}
            {published ? (
              <Banner>{`Lịch đã công bố, nhớ hỏi ${name} trước khi đổi. Lưu xong ${name} sẽ nhận thông báo. Việc có hạn ngoài giờ mới sẽ chờ người khác làm.`}</Banner>
            ) : null}
          </>
        )}
      </View>
    </Popup>
  );
}

const Fact = ({ name, value }: { name: string; value: string }) => (
  <View className="min-h-[28px] flex-row flex-wrap items-center justify-between gap-x-[12px]">
    <Txt className="text-[16px] leading-[22px] text-muted">{name}</Txt>
    <Txt className="text-[16px] leading-[22px] font-semibold">{value}</Txt>
  </View>
);
