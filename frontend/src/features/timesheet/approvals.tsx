import { useCallback, useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { FlatButton } from '@/components/ui/flat-button';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { useSession } from '@/features/auth/session';
import { Loading } from '@/features/shifts/mine';
import { AppScreen } from '@/features/staff-app/shell';
import { Empty } from '@/features/tasks/parts';
import { dayOf, timeOf } from '@/features/tasks/rules';
import { ApiError } from '@/lib/api';
import { useRun } from '@/lib/use-run';

import { Fact, Photos, ReasonDialog } from './parts';
import { FIELDS, shiftText, whenText } from './rules';
import { timesheetService } from './service';
import type { Adjustment } from './types';

/** M-40 · Duyệt nhanh trên điện thoại: Quản lý duyệt cho nhân viên, Chủ duyệt cho Quản lý (D-070). */
export function QuickApprovals() {
  const { user } = useSession();
  const roles = user?.roles ?? [];
  const isOwner = roles.includes('owner');
  const allowed = isOwner || roles.includes('manager');
  const [list, setList] = useState<Adjustment[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState('');
  const load = useCallback(
    () =>
      timesheetService.waiting().then(
        (found) => {
          setList(found);
          setFailed(false);
        },
        () => setFailed(true),
      ),
    [],
  );
  useEffect(() => {
    if (allowed) void load();
  }, [allowed, load]);
  const drop = (id: string) => setList((old) => old?.filter((q) => q.id !== id) ?? null);
  const places = user?.places ?? [];

  return (
    <AppScreen title={isOwner ? 'Duyệt' : 'Duyệt nhanh'}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 16, gap: 12 }}>
        {!allowed ? <Empty icon="lock" title="Bạn không có việc duyệt" note="Phần này dành cho Quản lý và Chủ." /> : null}
        {failed ? <Banner error>Chưa tải được yêu cầu. Kiểm tra mạng rồi mở lại màn này.</Banner> : null}
        {done ? <Banner done>{done}</Banner> : null}
        {allowed && !list && !failed ? <Loading /> : null}
        {list?.length === 0 ? (
          <Empty icon="check" title="Không còn yêu cầu nào" note="Có yêu cầu chỉnh công mới thì hiện ở đây." />
        ) : null}
        {list?.map((q) => (
          <RequestCard
            key={q.id}
            asked={q}
            place={places.length > 1 ? places.find((p) => p.id === q.branchId)?.name : undefined}
            onDone={(message) => {
              drop(q.id);
              setDone(message);
            }}
            onHide={() => drop(q.id)}
          />
        ))}
        {isOwner && list?.length ? (
          <Txt className="text-[14px] leading-[20px] text-muted">
            Quản lý không tự duyệt yêu cầu của mình nên yêu cầu này chuyển cho Chủ.
          </Txt>
        ) : null}
      </ScrollView>
    </AppScreen>
  );
}

/** Câu "Đã có người xử lý", khi người khác vừa duyệt trước mình. */
function handledText({ status, decidedBy, decidedAt }: { status?: string; decidedBy?: string; decidedAt?: string }) {
  const verb = status === 'REJECTED' ? 'từ chối' : 'duyệt';
  const when = decidedAt ? ` lúc ${dayOf(decidedAt) === dayOf(Date.now()) ? timeOf(decidedAt) : whenText(decidedAt)}` : '';
  return `Đã có người xử lý. ${decidedBy ?? 'Người khác'} ${verb}${when}. Bạn không cần làm gì thêm.`;
}

type CardProps = { asked: Adjustment; place?: string; onDone: (message: string) => void; onHide: () => void };

function RequestCard({ asked, place, onDone, onHide }: CardProps) {
  const { busy, failure, run } = useRun();
  const [rejecting, setRejecting] = useState(false);
  const [handled, setHandled] = useState('');
  /** false khi người khác đã xử lý trước. */
  async function decide(approve: boolean, note?: string) {
    try {
      await timesheetService.decide(asked.id, approve, note);
    } catch (e) {
      if (!(e instanceof ApiError) || e.code !== 'ALREADY_DECIDED') throw e;
      setHandled(handledText(e.body));
      return;
    }
    onDone(`Đã ${approve ? 'duyệt' : 'từ chối'} yêu cầu của ${asked.name}.`);
  }
  return (
    <View className="gap-[8px] rounded-[12px] border border-card-line bg-surface p-[16px]">
      <Txt role="heading" aria-level={2} className="text-[18px] leading-[25px] font-semibold">
        {asked.name}
      </Txt>
      <Fact name="Ca" value={shiftText(asked)} />
      {place ? <Fact name="Nơi làm" value={place} /> : null}
      <Fact name="Đã chấm" value={`Vào ${asked.checkInAt ? timeOf(asked.checkInAt) : '–'} · Ra ${asked.checkOutAt ? timeOf(asked.checkOutAt) : '–'}`} />
      <Fact name="Đề nghị" value={`${FIELDS[asked.field]} ${timeOf(asked.newValue)}`} strong />
      <Fact name="Lý do" value={asked.reason} />
      <Photos attendanceId={asked.attendanceId} kinds={asked.photos} height={120} />
      {failure ? <Banner error>{failure}</Banner> : null}
      {handled ? (
        <>
          <Banner>{handled}</Banner>
          <FlatButton label="Ẩn khỏi danh sách" onPress={onHide} />
        </>
      ) : (
        <View className="flex-row gap-[12px] pb-[5px]">
          <View className="flex-1">
            <RaisedButton kind="danger" height={53} label="Từ chối" accessibleLabel={`Từ chối yêu cầu của ${asked.name}`} disabled={busy} onPress={() => setRejecting(true)} />
          </View>
          <View className="flex-1">
            <RaisedButton height={53} label="Duyệt" accessibleLabel={`Duyệt yêu cầu của ${asked.name}`} busy={busy} onPress={() => void run(() => decide(true), () => {})} />
          </View>
        </View>
      )}
      {rejecting ? (
        <ReasonDialog
          sheet
          danger
          title="Từ chối yêu cầu?"
          label="Lý do từ chối"
          note={`${asked.name} nhận thông báo kèm lý do này.`}
          confirm="Từ chối"
          onSubmit={(reason) => decide(false, reason)}
          onClose={() => setRejecting(false)}
        />
      ) : null}
    </View>
  );
}
