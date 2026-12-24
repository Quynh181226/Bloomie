import { type ReactNode, useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';

import { Txt } from './txt';

type Props = {
  title: string;
  /** Nút ở góc phải đầu trang. */
  actions?: ReactNode;
  /** Nhận bề ngang phần nội dung, đã trừ menu, lề và thanh cuộn. */
  children: (inner: number) => ReactNode;
};

/** Khung một trang quản trị: tên trang, nút chính và phần nội dung cuộn dọc. */
export function Page({ title, actions, children }: Props) {
  const [inner, setInner] = useState(0);
  const pad = useWindowDimensions().width < 600 ? 16 : 24;
  return (
    <ScrollView
      className="flex-1"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ flexGrow: 1, padding: pad, paddingTop: 22 }}>
      <View className="flex-grow gap-[16px]" onLayout={(e) => setInner(e.nativeEvent.layout.width)}>
        <View className="flex-row flex-wrap items-center justify-between gap-x-[16px] gap-y-[8px]">
          <Txt role="heading" aria-level={1} className="shrink text-[24px] leading-[33px] font-bold">
            {title}
          </Txt>
          <View className="min-h-[48px] flex-row gap-[12px]">{actions}</View>
        </View>
        {inner ? children(inner) : null}
      </View>
    </ScrollView>
  );
}

/** Khung trắng chứa một phần của trang. */
export function Panel({ title, action, children, grow }: { title: string; action?: ReactNode; children: ReactNode; grow?: boolean }) {
  return (
    <View
      style={{ flex: grow ? 1 : undefined, minWidth: 0 }}
      className="gap-[12px] rounded-[12px] border border-field-off bg-surface p-[16px]">
      <View className="flex-row flex-wrap items-center justify-between gap-[8px]">
        <Txt role="heading" aria-level={2} className="text-[18px] leading-[25px] font-semibold">
          {title}
        </Txt>
        {action}
      </View>
      {children}
    </View>
  );
}
