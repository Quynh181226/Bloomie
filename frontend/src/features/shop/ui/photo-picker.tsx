import { useState } from 'react';
import { Image, Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Txt } from '@/components/ui/txt';
import { colors } from '@/theme';

/** Thu nhỏ rồi lưu lại thành JPEG, nhờ vậy cũng bỏ luôn vị trí chụp ghi trong ảnh. */
async function shrink(file: File, longSide: number) {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, longSide / Math.max(picture.width, picture.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  canvas.getContext('2d')!.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  return canvas.toDataURL('image/jpeg', 0.7);
}

const chooseFiles = () =>
  new Promise<File[]>((done) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    input.onchange = () => done([...(input.files ?? [])]);
    input.click();
  });

const TILE = 'h-[84px] w-[72px] rounded-[10px]';

export function Photos({ photos, label, onRemove }: { photos: string[]; label: string; onRemove?: (index: number) => void }) {
  return photos.map((uri, i) => (
    <View key={i} className={TILE}>
      <Image source={{ uri }} accessibilityLabel={`${label} ${i + 1}`} resizeMode="cover" style={{ width: 72, height: 84, borderRadius: 10 }} />
      {onRemove ? (
        <Pressable role="button" aria-label={`Bỏ ảnh ${i + 1}`} onPress={() => onRemove(i)} style={{ outlineColor: colors.main }} className="absolute -right-[8px] -top-[8px] h-[28px] w-[28px] items-center justify-center rounded-full border border-steel bg-surface hover:border-main">
          <Icon name="x" size={14} strokeWidth={2.4} />
        </Pressable>
      ) : null}
    </View>
  ));
}

type Props = {
  photos: string[];
  onChange: (photos: string[]) => void;
  label?: string;
  max?: number;
  /** Cạnh dài của ảnh gửi đi. */
  longSide?: number;
  /** Địa chỉ của ảnh đã lưu, khi `photos` có cả mã ảnh. */
  urlOf?: (photo: string) => string;
};

/** Chọn ảnh từ máy, điện thoại thì chụp luôn được. */
export function PhotoPicker({ photos, onChange, label = 'Thêm ảnh', max = 3, longSide = 640, urlOf = (photo) => photo }: Props) {
  const [error, setError] = useState('');
  const add = async () => {
    const files = await chooseFiles();
    const read = await Promise.all(files.slice(0, max - photos.length).map((file) => shrink(file, longSide).catch(() => null)));
    const good = read.filter((photo) => photo !== null);
    setError(good.length < read.length ? 'Có tệp không phải ảnh nên không thêm được.' : files.length > read.length ? `Mỗi món tối đa ${max} ảnh.` : '');
    onChange([...photos, ...good]);
  };
  return (
    <View className="gap-[8px]">
      <View className="flex-row flex-wrap gap-[12px]">
        <Photos photos={photos.map(urlOf)} label="Ảnh đã chọn" onRemove={(index) => onChange(photos.filter((_, i) => i !== index))} />
        {photos.length < max ? (
          <Pressable role="button" aria-label={label} onPress={add} style={{ outlineColor: colors.main }} className={`${TILE} items-center justify-center gap-[4px] border border-dashed border-muted bg-surface hover:bg-main-soft`}>
            <Icon name="camera" size={20} strokeWidth={1.8} />
            <Txt className="text-[13px] leading-[19px] text-muted">{label}</Txt>
          </Pressable>
        ) : null}
      </View>
      {error ? <Txt role="alert" className="text-[14px] leading-[20px] font-medium text-danger">{error}</Txt> : null}
    </View>
  );
}
