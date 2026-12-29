import { type Ref, useImperativeHandle, useRef, useState } from 'react';
import { View } from 'react-native';

import { Camera, type CameraHandle } from '@/components/camera';

/** `take` trả về null khi webcam lỗi, không ném lỗi: lượt chấm công vẫn phải ghi được. */
export type SnapshotHandle = { take: () => Promise<string | null> };

const PATIENCE = 4000;
const within = <T,>(work: Promise<T>) =>
  Promise.race([work, new Promise<null>((done) => setTimeout(() => done(null), PATIENCE))]);

function opening() {
  let settle!: (ready: boolean) => void;
  const ready = new Promise<boolean>((done) => (settle = done));
  return { ready, settle };
}

/** Webcam chạy ngầm khi mở màn chấm công, để lúc bấm Vào ca là chụp được ngay. Không hiện khung hình (W-03). */
export function Snapshot({ ref }: { ref: Ref<SnapshotHandle> }) {
  const camera = useRef<CameraHandle>(null);
  const [{ ready, settle }] = useState(opening);
  useImperativeHandle(ref, () => ({
    async take() {
      try {
        return (await within(ready)) ? await within(camera.current!.take()) : null;
      } catch {
        return null;
      }
    },
  }));
  return (
    <View aria-hidden pointerEvents="none" style={{ position: 'absolute', width: 320, height: 240, opacity: 0 }}>
      <Camera ref={camera} facing="front" longSide={640} onReady={(ok) => ok && settle(true)} onFail={() => settle(false)} />
    </View>
  );
}
