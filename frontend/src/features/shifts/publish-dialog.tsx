import { useState } from 'react';
import { View } from 'react-native';

import { Banner } from '@/components/ui/banner';
import { FlatButton } from '@/components/ui/flat-button';
import { InputField } from '@/components/ui/input-field';
import { Popup } from '@/components/ui/popup';
import { Txt } from '@/components/ui/txt';
import { useRun } from '@/lib/use-run';

import { useShifts } from './provider';
import { findGaps, gapSummary, staffed } from './rules';
import { shiftsService } from './service';
import type { Week } from './types';

/** W-72 · Công bố lịch tuần. Còn khung giờ thiếu người thì bắt buộc ghi lý do (BR-30). */
export function PublishDialog({ week, range, onClose }: { week: Week; range: string; onClose: () => void }) {
  const { place, monday, act } = useShifts();
  const { busy, failure, run } = useRun();
  const [reason, setReason] = useState('');
  const gaps = findGaps(week.templates, staffed(week), monday);
  const people = new Set(week.shifts.map((s) => s.employeeId)).size;

  const publish = async () => {
    await shiftsService.publish(place.id, monday, reason.trim());
    return `Đã công bố lịch tuần ${range}`;
  };

  return (
    <Popup
      visible
      width={560}
      title={`Công bố lịch tuần ${range}?`}
      onClose={onClose}
      actions={
        <>
          <FlatButton label="Quay lại" onPress={onClose} />
          <FlatButton
            kind="primary"
            label="Công bố"
            disabled={busy || (gaps.length > 0 && !reason.trim())}
            onPress={() => void run(() => act(publish), onClose)}
          />
        </>
      }>
      <View className="gap-[16px] p-[3px]">
        {failure ? <Banner error>{failure}</Banner> : null}
        {gaps.length ? (
          <>
            <Banner warn>{`${gapSummary(gaps)}.`}</Banner>
            <InputField
              label="Lý do công bố khi còn thiếu"
              placeholder="Bắt buộc ghi lý do"
              maxLength={300}
              value={reason}
              onChangeText={setReason}
            />
          </>
        ) : null}
        <Txt className="text-[16px] leading-[22px] text-muted">
          {people} nhân viên có ca sẽ nhận thông báo. Công bố xong là giao việc được theo lịch này.
        </Txt>
      </View>
    </Popup>
  );
}
