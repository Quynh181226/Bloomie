import { useState } from 'react';
import { View } from 'react-native';

import { SelectField } from '@/components/ui/choices';
import { ErrorLine } from '@/components/ui/error-line';
import { FlatButton } from '@/components/ui/flat-button';
import { InputField } from '@/components/ui/input-field';
import { Popup } from '@/components/ui/popup';
import type { Place } from '@/features/auth/types';

import { kioskService } from './service';

type Props = { visible: boolean; places: Place[]; onClose: () => void };

/** Đăng ký máy đang dùng làm máy quầy (FR-SYS-10). Xong thì màn chờ tự hiện. */
export function RegisterDialog({ visible, places, onClose }: Props) {
  const [placeId, setPlaceId] = useState(places.length === 1 ? places[0].id : null);
  const [name, setName] = useState('');
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const place = places.find((p) => p.id === placeId);

  async function submit() {
    setTried(true);
    if (!place || !name.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const result = await kioskService.register(place, name.trim());
      if (!result.ok) setError(result.message);
    } catch {
      setError('Chưa kết nối được máy chủ. Kiểm tra mạng rồi thử lại.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Popup
      visible={visible}
      title="Đăng ký máy này"
      onClose={onClose}
      actions={
        <>
          <FlatButton label="Hủy" onPress={onClose} />
          <FlatButton kind="primary" label={busy ? 'Đang đăng ký…' : 'Đăng ký'} disabled={busy} onPress={submit} />
        </>
      }>
      <View className="gap-[16px] p-[3px]">
        {error ? <ErrorLine>{error}</ErrorLine> : null}
        <SelectField
          label="Máy đặt ở đâu"
          options={places.map((p) => ({ value: p.id, label: p.name }))}
          value={placeId}
          onChange={setPlaceId}
          error={tried && !place ? 'Chọn nơi đặt máy' : undefined}
        />
        <InputField
          label="Tên máy"
          placeholder="Ví dụ: Quầy 01"
          maxLength={60}
          value={name}
          onChangeText={setName}
          onSubmitEditing={submit}
          error={tried && !name.trim() ? 'Nhập tên máy' : undefined}
        />
      </View>
    </Popup>
  );
}
