import { useRouter } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Txt } from '@/components/ui/txt';
import { hrefOf } from '@/features/admin/menu';
import { useSession } from '@/features/auth/session';
import { longDate, money, shortMoney } from '@/lib/format';
import { dashboardOf } from '@/mocks/dashboard';
import { mockPlaceId } from '@/mocks/places';
import { colors } from '@/theme';

const GAP = 16;

type Data = ReturnType<typeof dashboardOf>;

/** W-01 · Tổng quan của Chủ và Quản lý. */
export function Dashboard() {
  // Đo phần nội dung, vì thanh cuộn trên web lấy mất một ít bề ngang.
  const [inner, setInner] = useState(0);
  const pad = useWindowDimensions().width < 600 ? 16 : 24;
  const wide = inner >= 880;
  const perRow = inner >= 880 ? 4 : inner >= 340 ? 2 : 1;

  const { place } = useSession();
  const data = dashboardOf(mockPlaceId(place));
  const { revenue, orders } = data;
  const stats = [
    { label: 'Doanh thu', value: money(revenue), note: 'Đã trừ giảm giá' },
    {
      label: 'Số đơn',
      value: String(orders),
      note: `Trung bình ${money(Math.round(revenue / orders / 1000) * 1000)} một đơn`,
    },
    place?.kind === 'warehouse'
      ? { label: 'Đơn chờ đóng gói', value: String(data.toPack), note: 'Đơn đặt trên website' }
      : {
          label: 'Ca thu ngân đang mở',
          value: String(data.tills.length),
          note: data.tills.join(', ') || 'Chưa mở ca nào',
        },
    {
      label: 'Cảnh báo kho',
      value: String(data.low + data.expiring),
      note: `${data.low} sắp hết, ${data.expiring} cận hạn`,
    },
  ];
  // Số tiền không được cắt bớt, nên chữ tự nhỏ lại cho vừa thẻ (34 là lề và viền của thẻ).
  const room = (inner - GAP * (perRow - 1)) / perRow - 34;
  const valueSize = Math.floor(Math.min(32, ...stats.map((s) => room / (s.value.length * 0.6))));
  const rows = Array.from({ length: Math.ceil(stats.length / perRow) }, (_, k) =>
    stats.slice(k * perRow, (k + 1) * perRow),
  );

  return (
    <ScrollView className="flex-1" contentContainerStyle={{ padding: pad, paddingTop: 24, paddingBottom: 32 }}>
      <View onLayout={(e) => setInner(e.nativeEvent.layout.width)} style={{ gap: GAP }}>
        {inner ? (
          <>
            <View className="flex-row flex-wrap items-center justify-between gap-x-[16px] gap-y-[4px]">
              <Txt role="heading" aria-level={1} className="text-[24px] leading-[33px] font-bold">
                Tổng quan hôm nay
              </Txt>
              <Txt className="text-[16px] leading-[22px] text-main">
                {place?.name ?? 'Tất cả nơi'} · {longDate(new Date())} · Dữ liệu mẫu
              </Txt>
            </View>

            {rows.map((row) => (
              <View key={row[0].label} className="flex-row" style={{ gap: GAP }}>
                {row.map((s) => (
                  <Card key={s.label} style={{ flex: 1, minWidth: 0 }}>
                    <Txt className="text-[16px] leading-[22px] text-main">{s.label}</Txt>
                    <Txt
                      className="font-bold"
                      style={{ fontSize: valueSize, lineHeight: Math.round(valueSize * 1.375), marginVertical: 4 }}>
                      {s.value}
                    </Txt>
                    <Txt className="text-[14px] leading-[20px] text-main">{s.note}</Txt>
                  </Card>
                ))}
              </View>
            ))}

            <View
              style={{ flexDirection: wide ? 'row' : 'column', gap: GAP, alignItems: wide ? 'flex-start' : 'stretch' }}>
              <View style={{ flex: wide ? 1 : undefined, minWidth: 0, gap: GAP }}>
                <RevenueByHour hours={data.hours} narrow={inner < 560} />
                <BestSellers best={data.best} narrow={inner < 560} />
              </View>
              <View style={{ width: wide ? Math.min(360, inner * 0.36) : undefined, gap: GAP }}>
                <Todos todos={data.todos} showPlace={!place} />
                {place ? null : <Sources sources={data.sources} total={revenue} />}
              </View>
            </View>
          </>
        ) : null}
      </View>
    </ScrollView>
  );
}

function Card({ children, style }: { children: ReactNode; style?: object }) {
  return (
    <View className="rounded-[12px] border border-card-line bg-surface p-[16px]" style={style}>
      {children}
    </View>
  );
}

function CardTitle({ children }: { children: string }) {
  return (
    <Txt role="heading" aria-level={2} className="text-[18px] leading-[25px] font-semibold">
      {children}
    </Txt>
  );
}

function RevenueByHour({ hours, narrow }: { hours: Data['hours']; narrow: boolean }) {
  const top = Math.max(...hours.map((h) => h.amount));
  const peak = hours.find((h) => h.amount === top)!.hour;
  const [picked, setPicked] = useState<number | null>(null);
  const shown = picked ?? peak;
  const height = narrow ? 200 : 300;

  return (
    <Card>
      <CardTitle>Doanh thu theo giờ</CardTitle>
      <View className="mt-[10px] flex-row" style={{ gap: narrow ? 3 : 8 }}>
        {hours.map((h) => (
          <Pressable
            key={h.hour}
            role="img"
            aria-label={`${h.hour} giờ, ${money(h.amount)}`}
            onHoverIn={() => setPicked(h.hour)}
            onHoverOut={() => setPicked(null)}
            onPress={() => setPicked(h.hour)}
            style={{ flex: 1, height, justifyContent: 'flex-end', alignItems: 'center' }}>
            {h.hour === shown ? (
              <Txt className="mb-[4px] w-[64px] text-center text-[13px] leading-[18px]">{shortMoney(h.amount)}</Txt>
            ) : null}
            <View
              style={{
                width: '100%',
                height: Math.max(4, ((height - 48) * h.amount) / top),
                borderRadius: narrow ? 4 : 6,
                backgroundColor: colors.main,
                opacity: picked === null || picked === h.hour ? 1 : 0.55,
              }}
            />
            <Txt className="mt-[4px] leading-[18px] text-main" style={{ fontSize: narrow ? 11 : 13 }}>
              {String(h.hour).padStart(2, '0')}
            </Txt>
          </Pressable>
        ))}
      </View>
    </Card>
  );
}

function BestSellers({ best, narrow }: { best: Data['best']; narrow: boolean }) {
  const cols = narrow ? { sold: 52, amount: 112 } : { sold: 100, amount: 140 };
  const cell = 'justify-center px-[12px]';
  const line = { borderLeftWidth: 1, borderLeftColor: '#DCDFE5' };
  return (
    <View
      role="table"
      aria-label="Bán chạy hôm nay"
      className="overflow-hidden rounded-[12px] border border-card-line bg-surface">
      <View role="row" className="h-[50px] flex-row bg-band">
        <View role="columnheader" className={`flex-1 ${cell}`}>
          <Txt className="text-[14px] leading-[20px] font-semibold text-white">Bán chạy hôm nay</Txt>
        </View>
        <View role="columnheader" className={cell} style={[line, { width: cols.sold }]}>
          <Txt className="text-right text-[14px] leading-[20px] font-semibold text-white">
            {narrow ? 'SL' : 'Số lượng'}
          </Txt>
        </View>
        <View role="columnheader" className={cell} style={[line, { width: cols.amount }]}>
          <Txt className="text-right text-[14px] leading-[20px] font-semibold text-white">Doanh thu</Txt>
        </View>
      </View>
      {best.map((p, k) => (
        <View
          key={p.name}
          role="row"
          className={`h-[50px] flex-row ${k % 2 ? 'bg-surface' : 'bg-frame'}`}
          style={{ borderTopWidth: k ? 1 : 0, borderTopColor: colors['card-line'] }}>
          <View role="cell" className={`min-w-0 flex-1 ${cell}`}>
            <Txt numberOfLines={1} className="text-[16px] leading-[22px]">
              {p.name}
            </Txt>
          </View>
          <View role="cell" className={cell} style={[line, { width: cols.sold }]}>
            <Txt className="text-right text-[16px] leading-[22px]">{p.sold}</Txt>
          </View>
          <View role="cell" className={cell} style={[line, { width: cols.amount }]}>
            <Txt className="text-right text-[16px] leading-[22px]">{money(p.amount)}</Txt>
          </View>
        </View>
      ))}
    </View>
  );
}

function Todos({ todos, showPlace }: { todos: Data['todos']; showPlace: boolean }) {
  const router = useRouter();
  return (
    <Card>
      <CardTitle>Việc chờ bạn</CardTitle>
      {todos.length ? null : (
        <Txt className="mt-[8px] text-[16px] leading-[22px] text-muted">Không có việc nào chờ.</Txt>
      )}
      <View className="mt-[4px] gap-[4px]">
        {todos.map((t) => (
          <Pressable
            key={t.title}
            role="link"
            onPress={() => router.navigate(hrefOf(t.slug))}
            className="min-h-[56px] flex-row items-center gap-[12px] rounded-[8px] px-[8px] py-[6px] hover:bg-frame">
            <Icon name={t.icon} size={24} color={colors.amber} />
            <View className="min-w-0 flex-1">
              <Txt className="text-[16px] leading-[22px] font-semibold">{t.title}</Txt>
              <Txt className="text-[14px] leading-[20px] text-main">
                {showPlace && t.slug !== 'orders' ? `${t.place.source} · ${t.note}` : t.note}
              </Txt>
            </View>
            <Icon name="chevron-right" size={20} color={colors.main} />
          </Pressable>
        ))}
      </View>
    </Card>
  );
}

function Sources({ sources, total }: { sources: Data['sources']; total: number }) {
  const router = useRouter();
  return (
    <Card>
      <CardTitle>Doanh thu theo nơi bán</CardTitle>
      <View className="mt-[8px] gap-[4px]">
        {sources.map((c) => {
          const share = Math.round((c.amount / total) * 100);
          return (
            <Pressable
              key={c.name}
              role="link"
              aria-label={`${c.name}, ${c.orders} đơn, ${money(c.amount)}, ${share}%`}
              onPress={() => router.navigate(hrefOf(c.slug))}
              className="gap-[6px] rounded-[8px] py-[6px] hover:bg-frame">
              <View className="flex-row items-baseline gap-[8px]">
                <Txt className="text-[16px] leading-[20px] font-semibold">{c.name}</Txt>
                <Txt className="flex-1 text-[14px] leading-[18px] text-muted">{c.orders} đơn</Txt>
                <Txt className="text-[16px] leading-[20px] font-semibold">{money(c.amount)}</Txt>
                <Txt className="w-[36px] text-right text-[14px] leading-[18px] text-muted">{share}%</Txt>
              </View>
              <View className="h-[8px] overflow-hidden rounded-[4px] bg-card-line">
                <View className="h-full rounded-[4px] bg-main" style={{ width: `${share}%` }} />
              </View>
            </Pressable>
          );
        })}
      </View>
      <Txt className="mt-[6px] text-[14px] leading-[18px] text-muted">Bấm vào một dòng để xem các đơn.</Txt>
    </Card>
  );
}
