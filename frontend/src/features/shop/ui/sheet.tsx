import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { colors } from '@/theme';

import { Title } from './parts';

type Props = { title: string; onClose: () => void; width?: number; /** Nút chính viết trước, máy tính tự xếp sang phải. */ actions: ReactNode; children: ReactNode };

/** Hộp thoại của website: máy tính ở giữa màn, điện thoại là tấm trượt sát đáy. */
export function Sheet({ title, onClose, width = 560, actions, children }: Props) {
  return (
    <Modal transparent visible animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 justify-end md:items-center md:justify-center" style={{ backgroundColor: '#373F4480' }}>
        <Pressable aria-hidden tabIndex={-1} onPress={onClose} className="absolute inset-0 cursor-default" />
        <View
          role="dialog"
          aria-modal
          aria-label={title}
          style={{ maxWidth: width }}
          className="mx-auto max-h-[92%] w-full gap-[16px] rounded-t-[20px] bg-surface p-[16px] md:rounded-[16px] md:p-[24px]">
          <View className="flex-row items-center justify-between gap-[12px]">
            <Title level={3}>{title}</Title>
            <Pressable role="button" aria-label="Đóng" onPress={onClose} style={{ outlineColor: colors.main }} className="-mr-[10px] h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[12px] hover:bg-main-soft">
              <Icon name="x" size={22} />
            </Pressable>
          </View>
          <ScrollView className="shrink grow-0" contentContainerClassName="gap-[16px]" keyboardShouldPersistTaps="handled">{children}</ScrollView>
          <View className="shrink-0 gap-[12px] md:flex-row-reverse">{actions}</View>
        </View>
      </View>
    </Modal>
  );
}
