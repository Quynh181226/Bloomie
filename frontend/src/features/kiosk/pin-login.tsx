import { Popup } from '@/components/ui/popup';

import { PinEntry } from './pin-entry';
import type { KioskPerson } from './types';

type Props = {
  visible: boolean;
  title: string;
  onClose: () => void;
  onDone: (person: KioskPerson, session: string) => void;
};

/** Vào việc ở máy quầy: chỉ nhập PIN, máy tự biết là ai. Sai thì nhập lại, không khóa (D-078). */
export function PinLogin({ visible, title, onClose, onDone }: Props) {
  return (
    <Popup visible={visible} title={title} closeLabel="Hủy" onClose={onClose}>
      <PinEntry
        hint="Nhập mã của bạn."
        onDone={(person, session) => {
          onDone(person, session);
          onClose();
        }}
      />
    </Popup>
  );
}
