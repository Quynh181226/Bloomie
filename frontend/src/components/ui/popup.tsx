import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/theme';

import { Txt } from './txt';

type Props = {
  visible: boolean;
  title: string;
  onClose: () => void;
  /** Nhãn ngang hàng tiêu đề. */
  badge?: ReactNode;
  /** Chữ trên nút phẳng ở đáy hộp. */
  closeLabel?: string;
  /** Hàng nút riêng của hộp, thay cho nút phẳng ở đáy. */
  actions?: ReactNode;
  width?: number;
  /** Tấm nằm sát đáy màn, cho app điện thoại. */
  sheet?: boolean;
  children: ReactNode;
};

/** Hộp thoại giữa màn hoặc sát đáy, nút phẳng ở đáy (D-060). */
export function Popup({ visible, title, onClose, badge, closeLabel = 'Hủy', actions, width = 480, sheet = false, children }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Modal transparent visible={visible} onRequestClose={onClose} animationType="fade">
      <KeyboardAvoidingView
        behavior="padding"
        enabled={sheet}
        className={`flex-1 items-center ${sheet ? 'justify-end' : 'justify-center p-[20px]'}`}
        style={{ backgroundColor: '#262B3D8C', paddingTop: sheet ? insets.top : undefined }}>
        <View
          role="dialog"
          aria-modal
          aria-label={title}
          style={{ maxWidth: width, paddingBottom: sheet ? insets.bottom + 24 : undefined }}
          className={`max-h-full w-full gap-[16px] bg-surface ${sheet ? 'rounded-t-[12px] px-[16px] pt-[24px]' : 'rounded-[16px] p-[24px]'}`}>
          <View className="flex-row items-center gap-[12px]">
            <Txt role="heading" aria-level={2} className="flex-1 text-[24px] leading-[33px] font-bold">
              {title}
            </Txt>
            {badge}
          </View>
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
      </KeyboardAvoidingView>
    </Modal>
  );
}
