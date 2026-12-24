import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';

import { colors } from '@/theme';

import { Txt } from './txt';

type Props = {
  visible: boolean;
  title: string;
  onClose: () => void;
  /** Chữ trên nút phẳng ở đáy hộp. */
  closeLabel?: string;
  /** Hàng nút riêng của hộp, thay cho nút phẳng ở đáy. */
  actions?: ReactNode;
  width?: number;
  children: ReactNode;
};

/** Hộp thoại giữa màn, nút phẳng ở đáy (D-060). */
export function Popup({ visible, title, onClose, closeLabel = 'Hủy', actions, width = 480, children }: Props) {
  return (
    <Modal transparent visible={visible} onRequestClose={onClose} animationType="fade">
      <View className="flex-1 items-center justify-center p-[20px]" style={{ backgroundColor: '#262B3D8C' }}>
        <View
          role="dialog"
          aria-modal
          aria-label={title}
          style={{ maxWidth: width }}
          className="max-h-full w-full gap-[16px] rounded-[16px] bg-surface p-[24px]">
          <Txt role="heading" aria-level={2} className="text-[24px] leading-[33px] font-bold">
            {title}
          </Txt>
          <ScrollView className="shrink grow-0" keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
          {actions ? (
            <View className="shrink-0 flex-row flex-wrap items-center justify-end gap-[12px]">{actions}</View>
          ) : (
            <Pressable
              role="button"
              onPress={onClose}
              style={{ outlineColor: colors.main }}
              className="h-[56px] shrink-0 items-center justify-center rounded-[16px] border border-flat-line bg-flat hover:bg-main-soft active:bg-main-soft">
              <Txt className="text-[16px] leading-[22px] font-semibold">{closeLabel}</Txt>
            </Pressable>
          )}
        </View>
      </View>
    </Modal>
  );
}
