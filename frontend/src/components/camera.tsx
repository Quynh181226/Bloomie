import { type CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { type Ref, useEffect, useEffectEvent, useImperativeHandle, useRef, useState } from 'react';
import { View } from 'react-native';

import { Txt } from '@/components/ui/txt';

export type CameraHandle = { take: () => Promise<string> };

type Props = {
  ref: Ref<CameraHandle>;
  facing: CameraType;
  onReady: (ready: boolean) => void;
  /** Không có camera, camera hỏng hoặc chưa cho phép dùng. */
  onFail?: () => void;
  /** Cạnh dài của ảnh gửi đi. Mức sẵn có đủ nhìn rõ kệ hàng mà mỗi ảnh chỉ vài trăm KB. */
  longSide?: number;
};

/** Khung camera dùng chung cho webcam máy quầy và điện thoại. `take` trả về ảnh JPEG dạng data URL. */
export function Camera({ ref, facing, onReady, onFail, longSide = 1280 }: Props) {
  const camera = useRef<CameraView>(null);
  const [permission, ask] = useCameraPermissions();
  const [broken, setBroken] = useState(false);
  const canAsk = permission && !permission.granted && permission.canAskAgain;

  useEffect(() => {
    // Trình duyệt chặn camera thì vẫn báo hỏi lại được, nên hỏi một lần không cho là coi như không có camera.
    if (canAsk) ask().then((r) => setBroken(!r.granted), () => setBroken(true));
  }, [canAsk, ask]);

  useImperativeHandle(ref, () => ({
    async take() {
      const { uri, width, height } = await camera.current!.takePictureAsync({ quality: 0.8 });
      const picture = ImageManipulator.manipulate(uri);
      if (Math.max(width, height) > longSide) {
        picture.resize(width > height ? { width: longSide } : { height: longSide });
      }
      const small = await (await picture.renderAsync()).saveAsync({ base64: true, compress: 0.7, format: SaveFormat.JPEG });
      return `data:image/jpeg;base64,${small.base64!.replace(/^data:[^,]*,/, '')}`;
    },
  }));

  const blocked = !!(broken || (permission && !permission.granted && !permission.canAskAgain));
  const fail = useEffectEvent(() => onFail?.());
  useEffect(() => {
    if (blocked) fail();
  }, [blocked]);
  if (blocked || !permission?.granted) {
    return (
      <View className="flex-1 items-center justify-center p-[20px]">
        <Txt role={blocked ? 'alert' : 'status'} className="text-center text-[16px] leading-[22px]">
          {blocked
            ? 'Không mở được camera. Kiểm tra camera đã cắm chưa và đã cho phép Bloomie dùng camera chưa.'
            : 'Đang mở camera…'}
        </Txt>
      </View>
    );
  }
  return (
    <CameraView
      ref={camera}
      facing={facing}
      style={{ flex: 1 }}
      onCameraReady={() => onReady(true)}
      onMountError={() => {
        onReady(false);
        setBroken(true);
      }}
    />
  );
}
