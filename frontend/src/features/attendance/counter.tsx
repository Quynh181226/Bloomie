import { useRouter } from 'expo-router';
import { type ReactNode, type RefObject, useEffect, useEffectEvent, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { FlatButton } from '@/components/ui/flat-button';
import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/components/ui/icons';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { clock, useNow } from '@/features/auth/use-now';
import { PinEntry } from '@/features/kiosk/pin-entry';
import { kioskService } from '@/features/kiosk/service';
import type { KioskPerson, Terminal } from '@/features/kiosk/types';
import { ApiError } from '@/lib/api';
import { initials, longDate } from '@/lib/format';
import { colors } from '@/theme';

import { cardView } from './rules';
import { Snapshot, type SnapshotHandle } from './snapshot';
import type { Card, ClockAction, Press } from './types';

const RETURN_AFTER = 5000;
const ACTION_LABELS = { IN: 'Vào ca', OUT: 'Ra ca' };
const LOOKS = {
  wait: { color: colors.amber, icon: 'clock' },
  done: { color: colors['success-ink'], icon: 'clock' },
  none: { color: colors.muted, icon: 'info' },
} as const;

type Who = { person: KioskPerson; session: string };

/** W-03 · Chấm công: nhập PIN, xem thẻ của mình, bấm Vào ca hoặc Ra ca. */
export function CounterAttendance({ terminal }: { terminal: Terminal }) {
  const router = useRouter();
  const camera = useRef<SnapshotHandle>(null);
  const [who, setWho] = useState<Who | null>(null);
  const [forgot, setForgot] = useState(false);
  const takePhoto = terminal.takePhoto !== false;

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      {takePhoto ? <Snapshot ref={camera} /> : null}
      <View className="flex-1 gap-[20px] p-[20px] md:flex-row">
        {who ? (
          <Mine
            key={who.session}
            who={who}
            placeName={terminal.place.name}
            camera={camera}
            onAgain={() => setWho(null)}
            onLeave={() => router.replace('/pos')}
          />
        ) : (
          <>
            <Clock takePhoto={takePhoto} />
            <Panel center>
              {forgot ? (
                <Forgot onBack={() => setForgot(false)} />
              ) : (
                <>
                  <PinEntry
                    title="Nhập mã của bạn"
                    hint="Mã PIN gồm 6 số"
                    purpose="ATTENDANCE"
                    onDone={(person, session) => setWho({ person, session })}
                  />
                  <Pressable
                    role="button"
                    onPress={() => setForgot(true)}
                    style={{ outlineColor: colors.main }}
                    className="mt-[4px] min-h-[44px] justify-center rounded-[12px] px-[12px]">
                    <Txt className="text-[19px] leading-[27px] font-semibold text-main hover:underline">Quên mã PIN</Txt>
                  </Pressable>
                </>
              )}
            </Panel>
          </>
        )}
      </View>
    </ScrollView>
  );
}

function Panel({ center, children }: { center?: boolean; children: ReactNode }) {
  return (
    <View
      className={`min-w-0 flex-1 rounded-[20px] border border-field-off bg-surface p-[28px] ${center ? 'items-center justify-center' : 'lg:p-[36px]'}`}>
      {children}
    </View>
  );
}

function Clock({ takePhoto }: { takePhoto: boolean }) {
  const now = new Date(useNow(true));
  return (
    <Panel center>
      <Txt className="text-[96px] leading-[116px] font-bold lg:text-[110px] lg:leading-[127px]">{clock(now)}</Txt>
      <Txt className="text-center text-[25px] leading-[35px] text-muted">{longDate(now)}</Txt>
      {takePhoto ? (
        <View className="flex-row items-center gap-[12px] pt-[40px]">
          <Icon name="camera" size={26} color={colors.muted} />
          <Txt className="shrink text-[19px] leading-[27px] text-muted">Máy chụp ảnh khi bạn bấm Vào ca hoặc Ra ca</Txt>
        </View>
      ) : null}
    </Panel>
  );
}

function Forgot({ onBack }: { onBack: () => void }) {
  return (
    <View className="w-full max-w-[500px] gap-[24px]">
      <View className="gap-[5px]">
        <Txt role="heading" aria-level={1} className="text-center text-[31px] leading-[45px] font-bold">
          Quên mã PIN
        </Txt>
        <Txt className="text-center text-[23px] leading-[33px] text-muted">Bạn nhận mã mới, mã cũ hết dùng</Txt>
      </View>
      <Way icon="mobile" title="Lấy mã mới trên app" text="Vào Tôi, bấm Lấy mã PIN mới, xác nhận bằng mật khẩu" />
      <Way icon="user" title="Không mở được app" text="Nhờ Quản lý cấp mã mới ở trang Nhân sự" />
      <RaisedButton kind="secondary" label="Quay lại nhập mã" height={76} radius={18} fontSize={24} onPress={onBack} />
    </View>
  );
}

function Way({ icon, title, text }: { icon: IconName; title: string; text: string }) {
  return (
    <View className="flex-row items-center gap-[18px] rounded-[18px] border border-field-off bg-frame p-[20px]">
      <Icon name={icon} size={36} color={colors.main} />
      <View className="min-w-0 flex-1 gap-[3px]">
        <Txt className="text-[24px] leading-[35px] font-semibold">{title}</Txt>
        <Txt className="text-[20px] leading-[29px] text-muted">{text}</Txt>
      </View>
    </View>
  );
}

type MineProps = {
  who: Who;
  placeName: string;
  camera: RefObject<SnapshotHandle | null>;
  onAgain: () => void;
  onLeave: () => void;
};

function Mine({ who: { person, session }, placeName, camera, onAgain, onLeave }: MineProps) {
  const [card, setCard] = useState<Card | null>(null);
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState('');
  /** Mất mạng: `press` là lượt chưa gửi được, null khi chưa tải được thẻ. */
  const [offline, setOffline] = useState<{ press: Press | null } | null>(null);
  const [saved, setSaved] = useState<Press | null>(null);

  function fail(e: unknown, press: Press | null) {
    if (!(e instanceof ApiError) || e.status >= 500) return setOffline({ press });
    // Phiên của mã PIN chỉ vài phút, hết thì nhập lại mã.
    if (e.status === 401) return onAgain();
    setRefusal(e.message);
  }
  const load = () => kioskService.attendance(session).then(setCard, (e) => fail(e, null));
  const start = useEffectEvent(() => void load());
  useEffect(() => start(), []);
  const leave = useEffectEvent(onLeave);
  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => leave(), RETURN_AFTER);
    return () => clearTimeout(timer);
  }, [saved]);

  async function send(press: Press) {
    setBusy(true);
    setRefusal('');
    try {
      setCard(await kioskService.clock(session, press));
      setSaved(press);
    } catch (e) {
      fail(e, press);
    }
    setBusy(false);
  }
  async function press(action: ClockAction) {
    if (!card?.shiftId) return;
    setBusy(true);
    const photo = card.takePhoto ? ((await camera.current?.take()) ?? null) : null;
    await send({ shiftId: card.shiftId, action, photo });
  }
  function retry() {
    const missed = offline?.press;
    setOffline(null);
    void (missed ? send(missed) : load());
  }

  const view = card && cardView(card);
  const look = view && LOOKS[view.look];
  const lines = [
    ['Mã nhân viên', person.code],
    ['Chức vụ', person.role === 'manager' ? 'Quản lý' : 'Nhân viên'],
    ['Nơi làm', placeName],
    ['Ngày', view?.day ?? ''],
    ['Ca hôm nay', view?.shift ?? ''],
  ];

  return (
    <>
      <Panel>
        <View className="h-[108px] w-[108px] items-center justify-center rounded-full bg-bg">
          <Txt className="text-[37px] leading-[52px] font-bold">{initials(person.name)}</Txt>
        </View>
        <Txt role="heading" aria-level={1} className="pt-[20px] pb-[26px] text-[36px] leading-[50px] font-bold">
          {person.name}
        </Txt>
        {lines.map(([label, value]) => (
          <View key={label} className="flex-row items-center justify-between gap-[16px] border-t border-field-off py-[15px]">
            <Txt className="text-[21px] leading-[29px] text-muted">{label}</Txt>
            <Txt className="shrink text-right text-[21px] leading-[29px] font-semibold">{value}</Txt>
          </View>
        ))}
      </Panel>
      {offline ? (
        <Panel center>
          <View className="w-full max-w-[500px] gap-[23px]">
            <View className="items-center">
              <Icon name="wifi-off" size={56} color={colors.amber} />
            </View>
            <View role="alert" className="gap-[5px]">
              <Txt className="text-center text-[31px] leading-[45px] font-bold">
                {offline.press ? 'Chưa ghi được' : 'Chưa xem được ca'}
              </Txt>
              <Txt className="text-center text-[23px] leading-[33px] text-muted">
                {offline.press ? 'Máy đang mất mạng. Lượt này chưa được tính.' : 'Máy đang mất mạng.'}
              </Txt>
            </View>
            <RaisedButton label="Thử lại" height={76} radius={18} fontSize={25} onPress={retry} />
            <RaisedButton kind="secondary" label="Về màn chờ" height={76} radius={18} fontSize={25} onPress={onLeave} />
          </View>
        </Panel>
      ) : (
        <Panel>
          {view && look ? (
            <>
              <View
                role="status"
                className="flex-row items-center gap-[8px] self-start rounded-full bg-surface px-[17px] py-[6px]"
                style={{ borderWidth: 2, borderColor: look.color }}>
                <Icon name={card.state === 'DONE' ? 'check' : look.icon} size={21} color={look.color} />
                <Txt className="text-[19px] leading-[27px] font-semibold" style={{ color: look.color }}>
                  {view.status}
                </Txt>
              </View>
              <View className="flex-row gap-[17px] pt-[23px]">
                <Time label="Giờ vào" {...view.checkIn} />
                <Time label="Giờ ra" {...view.checkOut} />
              </View>
              {view.note ? (
                <Txt className={`pt-[20px] text-[21px] leading-[29px] ${card.workedMin === null ? '' : 'font-semibold'}`}>{view.note}</Txt>
              ) : null}
              {saved && card.takePhoto && !saved.photo ? (
                <Txt role="alert" className="pt-[20px] text-[21px] leading-[29px] font-semibold text-amber">
                  Webcam lỗi nên thiếu ảnh. Giờ {saved.action === 'IN' ? 'vào' : 'ra'} vẫn được ghi, Quản lý sẽ xem lại.
                </Txt>
              ) : null}
            </>
          ) : refusal ? null : (
            <Txt role="status" className="text-[21px] leading-[29px] text-muted">
              Đang tải ca của bạn…
            </Txt>
          )}
          {refusal ? (
            <Txt role="alert" className="pt-[20px] text-[21px] leading-[29px] font-semibold text-danger">
              {refusal}
            </Txt>
          ) : null}
          <View className="min-h-[24px] flex-1" />
          <View className="gap-[13px]">
            {saved ? (
              <Txt role="status" className="text-center text-[19px] leading-[27px] text-muted">
                Đã ghi. Tự về màn chờ sau 5 giây
              </Txt>
            ) : null}
            {view?.action && !saved ? (
              <>
                <RaisedButton
                  label={busy ? 'Đang ghi…' : ACTION_LABELS[view.action]}
                  busy={busy}
                  height={80}
                  radius={18}
                  fontSize={26}
                  onPress={() => void press(view.action!)}
                />
                <FlatButton tall label="Không phải tôi" disabled={busy} onPress={onAgain} />
              </>
            ) : view || refusal ? (
              <FlatButton tall label="Xong" onPress={onLeave} />
            ) : null}
          </View>
        </Panel>
      )}
    </>
  );
}

function Time({ label, time, note, good }: { label: string; time: string; note: string; good: boolean }) {
  return (
    <View className="min-w-0 flex-1 rounded-[17px] border border-field-off px-[23px] py-[18px]">
      <Txt className="text-[19px] leading-[27px] text-muted">{label}</Txt>
      <Txt className="text-[46px] leading-[66px] font-bold lg:text-[55px]">{time}</Txt>
      <Txt className={`min-h-[25px] text-[18px] leading-[25px] font-semibold ${good ? 'text-success-ink' : 'text-amber'}`}>{note}</Txt>
    </View>
  );
}
