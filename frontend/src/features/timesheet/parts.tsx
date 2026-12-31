import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Banner } from '@/components/ui/banner';
import { Tabs } from '@/components/ui/choices';
import { FlatButton } from '@/components/ui/flat-button';
import { Icon } from '@/components/ui/icon';
import { InputField } from '@/components/ui/input-field';
import { Popup } from '@/components/ui/popup';
import { Txt } from '@/components/ui/txt';
import { PlacePicker, TextButton } from '@/features/tasks/parts';
import { useRun } from '@/lib/use-run';
import { colors } from '@/theme';

import { useTimesheet } from './provider';
import { monthLabel } from './rules';
import { timesheetService } from './service';
import type { PhotoKind, RequestStatus } from './types';

type Path = '/admin/attendance' | '/admin/attendance/requests' | '/admin/attendance/overtime';

/** Ba tab của Chấm công kèm số việc đang chờ, ô chọn nơi và nút đổi tháng. */
export function TimesheetHeader({ active }: { active: Path }) {
  const router = useRouter();
  const { place, choose, month, previous, next, adjustments, overtime } = useTimesheet();
  const waiting = (list?: { status: string }[]) => {
    const n = list?.filter((one) => one.status === 'PENDING').length;
    return n ? ` (${n})` : '';
  };
  return (
    <View className="gap-[16px]">
      <PlacePicker label="Xem công ở" place={place} choose={choose} />
      <View className="flex-row flex-wrap items-center justify-between gap-[8px]">
        <View className="max-w-full">
          <Tabs<Path>
            label="Chấm công"
            options={[
              { value: '/admin/attendance', label: 'Bảng công' },
              { value: '/admin/attendance/requests', label: `Yêu cầu chỉnh công${waiting(adjustments)}` },
              { value: '/admin/attendance/overtime', label: `Làm thêm${waiting(overtime)}` },
            ]}
            value={active}
            onChange={(tab) => router.replace(tab)}
          />
        </View>
        <View className="flex-row items-center">
          <TextButton label="Tháng trước" onPress={previous} />
          {/* Bảng công đã có tháng ở tên trang. */}
          {active === '/admin/attendance' ? null : <Txt className="text-[16px] leading-[22px] text-muted">{monthLabel(month)}</Txt>}
          <TextButton label="Tháng sau" disabled={!next} onPress={() => next?.()} />
        </View>
      </View>
    </View>
  );
}

const DECIDED: Record<RequestStatus, { label: string; kind: 'wait' | 'done' | 'bad' | 'off' }> = {
  PENDING: { label: 'Chờ duyệt', kind: 'wait' },
  APPROVED: { label: 'Đã duyệt', kind: 'done' },
  REJECTED: { label: 'Từ chối', kind: 'bad' },
  REPLACED: { label: 'Đã thay', kind: 'off' },
};
export const DecisionBadge = ({ status }: { status: RequestStatus }) => <Badge {...DECIDED[status]} />;

/** Một dòng tên bên trái, giá trị bên phải. */
export const Fact = ({ name, value, strong, bad }: { name: string; value: string; strong?: boolean; bad?: boolean }) => (
  <View className="flex-row gap-[12px]">
    <Txt className="text-[16px] leading-[22px] text-muted">{name}</Txt>
    <Txt className={`flex-1 text-right text-[16px] leading-[22px] ${bad ? 'font-semibold text-danger' : strong ? 'font-semibold' : ''}`}>
      {value}
    </Txt>
  </View>
);

type ReasonProps = {
  title: string;
  label: string;
  note?: string;
  /** Câu nói trước việc sẽ xảy ra, hiện trên ô lý do. */
  warning?: string;
  confirm: string;
  danger?: boolean;
  sheet?: boolean;
  onSubmit: (reason: string) => Promise<void>;
  onClose: () => void;
};

/** Hộp bắt buộc ghi lý do: từ chối, mở lại kỳ công, xác nhận thay. */
export function ReasonDialog({ title, label, note, warning, confirm, danger, sheet, onSubmit, onClose }: ReasonProps) {
  const { busy, failure, run } = useRun();
  const [reason, setReason] = useState('');
  const buttons = [
    <FlatButton key="back" label="Quay lại" onPress={onClose} />,
    <FlatButton
      key="ok"
      kind={danger ? 'dangerFill' : 'primary'}
      label={confirm}
      disabled={busy || !reason.trim()}
      onPress={() => void run(() => onSubmit(reason.trim()), onClose)}
    />,
  ];
  return (
    <Popup
      visible
      sheet={sheet}
      title={title}
      onClose={onClose}
      actions={sheet ? buttons.map((button) => <View key={button.key} className="flex-1">{button}</View>) : buttons}>
      <View className="gap-[16px] p-[3px]">
        {failure ? <Banner error>{failure}</Banner> : null}
        {warning ? <Txt className="text-[16px] leading-[22px]">{warning}</Txt> : null}
        <InputField label={`${label} (bắt buộc)`} maxLength={300} value={reason} onChangeText={setReason} />
        {note ? <Txt className="text-[14px] leading-[20px] text-muted">{note}</Txt> : null}
      </View>
    </Popup>
  );
}

const PHOTO_NAMES: Record<PhotoKind, string> = { IN: 'Ảnh chụp lúc vào ca', OUT: 'Ảnh chụp lúc ra ca' };

/** Ảnh webcam của một lượt chấm để đối chiếu. Ảnh chỉ tải khi mở yêu cầu. */
export function Photos({ attendanceId, kinds, height }: { attendanceId: string; kinds: PhotoKind[]; height: number }) {
  if (!kinds.length) {
    return (
      <View style={{ height }} className="items-center justify-center gap-[4px] rounded-[12px] border border-line bg-frame">
        <Icon name="camera" size={24} color={colors.muted} />
        <Txt className="text-[14px] leading-[20px] text-muted">Lượt chấm này không có ảnh</Txt>
      </View>
    );
  }
  return (
    <View className="flex-row gap-[8px]">
      {kinds.map((kind) => (
        <Photo key={`${attendanceId} ${kind}`} attendanceId={attendanceId} kind={kind} height={height} />
      ))}
    </View>
  );
}

function Photo({ attendanceId, kind, height }: { attendanceId: string; kind: PhotoKind; height: number }) {
  const [data, setData] = useState('');
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let current = true;
    timesheetService.photo(attendanceId, kind).then(
      (found) => current && setData(found),
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [attendanceId, kind]);
  return (
    <View className="flex-1 gap-[4px]">
      <View style={{ height }} className="items-center justify-center overflow-hidden rounded-[12px] border border-line bg-frame">
        {data ? (
          <Image source={{ uri: data }} accessibilityLabel={PHOTO_NAMES[kind]} resizeMode="contain" style={{ width: '100%', height: '100%' }} />
        ) : (
          <Txt className="text-[14px] leading-[20px] text-muted">{failed ? 'Chưa tải được ảnh' : 'Đang tải ảnh…'}</Txt>
        )}
      </View>
      <Txt className="text-center text-[13px] leading-[18px] text-muted">{PHOTO_NAMES[kind]}</Txt>
    </View>
  );
}
