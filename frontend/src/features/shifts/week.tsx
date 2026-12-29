import { useState } from 'react';
import { View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Banner } from '@/components/ui/banner';
import { Page } from '@/components/ui/page';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { TextButton } from '@/features/tasks/parts';
import { addDays, dayMonth, dayName, dayOf, timeOf, weekHours } from '@/features/tasks/rules';
import { hoursNote, WeekCell, WeekGrid } from '@/features/tasks/week-grid';
import { useRun } from '@/lib/use-run';
import { colors } from '@/theme';

import { ShiftsHeader } from './header';
import { HoursDialog } from './hours-dialog';
import { useShifts } from './provider';
import { PublishDialog } from './publish-dialog';
import { cellText, coverage, findGaps, gapSummary, registration, span, staffed } from './rules';
import { shiftsService } from './service';
import type { Person, Week } from './types';

/** W-72 · Lịch tuần. */
export function WeekSchedule() {
  const { place, monday, go, week, error, editable, today, act } = useShifts();
  const copying = useRun();
  const [publishing, setPublishing] = useState(false);
  /** Tuần đã công bố thì phải bấm Sửa lịch mới sửa được, để không chạm nhầm. */
  const [changing, setChanging] = useState<string | null>(null);
  const [cell, setCell] = useState<{ person: Person; day: string } | null>(null);
  const canChange = editable && !!week && (!week.published || changing === monday);
  const hint = [
    week?.availability.length ? 'Ô viền đứt là giờ rảnh đã đăng ký, chưa xếp ca.' : '',
    canChange ? 'Bấm vào ô để xếp giờ.' : '',
  ]
    .join(' ')
    .trim();
  const range = `${dayMonth(monday)} – ${dayMonth(addDays(monday, 6))}`;

  async function copy() {
    const { copied, skipped } = await shiftsService.copy(place.id, monday);
    if (!copied) return skipped ? 'Không chép được ca nào vì trùng giờ hoặc người đã nghỉ' : 'Các ô đã có ca hết, không chép thêm';
    return `Đã chép ${copied} ca${skipped ? `, bỏ ${skipped} ca vì trùng giờ hoặc người đã nghỉ` : ''}`;
  }

  return (
    <Page
      title={`Lịch tuần ${range}`}
      actions={
        week ? (
          <View className="flex-row flex-wrap items-center gap-[12px]">
            <View>
              {week.published ? (
                <Badge
                  kind="done"
                  label={`Đã công bố${week.publishedAt ? ` ${dayMonth(dayOf(week.publishedAt))} ${timeOf(week.publishedAt)}` : ''}`}
                />
              ) : (
                <Badge kind="draft" label="Nháp" />
              )}
            </View>
            {!editable ? null : week.published ? (
              <RaisedButton
                kind="secondary"
                height={53}
                label={canChange ? 'Sửa xong' : 'Sửa lịch'}
                onPress={() => setChanging(canChange ? null : monday)}
              />
            ) : (
              <>
                <RaisedButton
                  kind="secondary"
                  height={53}
                  label="Sao chép tuần trước"
                  disabled={copying.busy}
                  onPress={() => void copying.run(() => act(copy), () => {})}
                />
                <RaisedButton height={53} label="Công bố lịch" disabled={!week.shifts.length} onPress={() => setPublishing(true)} />
              </>
            )}
          </View>
        ) : null
      }>
      {(inner) => (
        <>
          <ShiftsHeader
            active="/admin/shifts"
            side={
              <View className="flex-row">
                <TextButton label="Tuần trước" onPress={() => go(-7)} />
                <TextButton label="Tuần sau" onPress={() => go(7)} />
              </View>
            }
          />
          {copying.failure ? <Banner error>{copying.failure}</Banner> : null}
          {week ? (
            <>
              <Grid week={week} width={inner} canChange={canChange} onOpen={(person, day) => setCell({ person, day })} />
              {hint ? <Txt className="text-[14px] leading-[20px] text-muted">{hint}</Txt> : null}
              <Notes week={week} monday={monday} today={today} />
            </>
          ) : (
            <Txt
              role={error ? 'alert' : 'status'}
              className={`text-[16px] leading-[22px] ${error ? 'text-danger' : 'text-muted'}`}>
              {error || 'Đang tải…'}
            </Txt>
          )}
          {cell && week ? <HoursDialog week={week} {...cell} onClose={() => setCell(null)} /> : null}
          {publishing && week ? <PublishDialog week={week} range={range} onClose={() => setPublishing(false)} /> : null}
        </>
      )}
    </Page>
  );
}

function Notes({ week, monday, today }: { week: Week; monday: string; today: string }) {
  const gaps = findGaps(week.templates, staffed(week), monday);
  const register = registration(week.people.filter((p) => p.working), week.availability, monday, today);
  if (!week.templates.some((t) => t.kind === 'MAIN')) {
    return <Banner>Chưa có ca chính nào nên máy chưa biết mỗi ca cần mấy người. Bạn thêm ở tab Ca mẫu.</Banner>;
  }
  if (!week.shifts.length) return <Banner>Tuần này chưa xếp ca nào. Chép lịch tuần trước rồi sửa lại sẽ nhanh hơn.</Banner>;
  return (
    <>
      {register && !week.published ? <Banner>{register}</Banner> : null}
      {gaps.length ? (
        <Banner warn>
          {week.published
            ? `${gapSummary(gaps)}.${week.understaffReason ? ` Lý do: ${week.understaffReason}.` : ''}`
            : `${gapSummary(gaps)}. Vẫn công bố được nhưng phải ghi lý do.`}
        </Banner>
      ) : null}
    </>
  );
}

type GridProps = { week: Week; width: number; canChange: boolean; onOpen: (person: Person, day: string) => void };

function Grid({ week, width, canChange, onOpen }: GridProps) {
  const { monday, today } = useShifts();
  const { shifts, templates, availability } = week;
  // Người đã nghỉ chỉ hiện nếu tuần đó còn ca.
  const people = week.people.filter((p) => p.working || shifts.some((s) => s.employeeId === p.id));

  function cell(p: Person, day: string) {
    const own = shifts.filter((s) => s.employeeId === p.id && s.date === day);
    const free = availability.find((a) => a.employeeId === p.id && a.date === day);
    const label =
      own.length > 1
        ? `${own.length} ca · ${String(weekHours(own, p.id)).replace('.', ',')} giờ`
        : own.length
          ? cellText(own[0], templates)
          : free
            ? span(free)
            : '–';
    const said = own.length ? own.map((s) => cellText(s, templates)).join(' và ') : free ? `rảnh ${span(free)}, chưa xếp ca` : 'chưa xếp ca';
    const open = canChange && p.working && (own.length > 0 || day >= today);
    return (
      <WeekCell
        label={label}
        look={own.length ? 'filled' : free ? 'dashed' : 'plain'}
        accessibleLabel={`${p.name}, ${dayName(day)}: ${said}`}
        onPress={open ? () => onOpen(p, day) : undefined}
      />
    );
  }

  return (
    <WeekGrid
      label="Lịch tuần"
      monday={monday}
      today={today}
      width={width}
      minCell={116}
      people={people}
      note={(p) => `${hoursNote(p, shifts)}${p.homePlace ? `\nNơi chính: ${p.homePlace}` : ''}`}
      cell={cell}
      totals={templates
        .filter((t) => t.kind === 'MAIN')
        .map((t) => ({ name: `Ca ${t.name.toLowerCase()}`, cell: (day) => <Coverage {...coverage(t, staffed(week), day)} /> }))}
    />
  );
}

function Coverage({ label, enough }: { label: string; enough: boolean }) {
  return (
    <View
      style={{ borderWidth: 1, borderColor: enough ? 'transparent' : colors.danger, backgroundColor: enough ? undefined : '#F6EAEC' }}
      className="h-[36px] items-center justify-center rounded-[6px]">
      <Txt numberOfLines={1} className={`text-[14px] leading-[20px] font-semibold ${enough ? 'text-success-ink' : 'text-danger'}`}>
        {label}
      </Txt>
    </View>
  );
}
