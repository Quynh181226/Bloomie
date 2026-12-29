import { useIsFocused, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Popup } from '@/components/ui/popup';
import { RaisedButton } from '@/components/ui/raised-button';
import { Txt } from '@/components/ui/txt';
import { isLead } from '@/features/admin/menu';
import { useSession } from '@/features/auth/session';
import { useNow } from '@/features/auth/use-now';
import { counterNote } from '@/features/attendance/rules';
import type { RunningShift } from '@/features/attendance/types';
import { NetworkBadge } from '@/features/kiosk/network-badge';
import { PinLogin } from '@/features/kiosk/pin-login';
import { RegisterDialog } from '@/features/kiosk/register-dialog';
import { kioskService } from '@/features/kiosk/service';
import { useTerminal } from '@/features/kiosk/terminal';
import type { Terminal } from '@/features/kiosk/types';
import { colors } from '@/theme';

type Action = {
  icon: 'clock' | 'cart' | 'checklist' | 'settings';
  title: string;
  hint: string;
  onPress: () => void;
  primary?: boolean;
};

const REFRESH = 60_000;

/** W-02 · Màn chờ máy quầy. */
export default function TerminalScreen() {
  const terminal = useTerminal();
  return terminal ? <Idle terminal={terminal} /> : <Unregistered />;
}

function Idle({ terminal }: { terminal: Terminal }) {
  const router = useRouter();
  const focused = useIsFocused();
  const { user, signOut, pending, reset } = useSession();
  const now = useNow(focused);
  const [pinOpen, setPinOpen] = useState(false);
  const [notice, setNotice] = useState<{ title: string; text: string } | null>(null);
  useEffect(() => {
    if (focused && (user || pending || reset)) signOut();
  }, [focused, user, signOut, pending, reset]);
  const [shifts, setShifts] = useState<RunningShift[] | null>(null);
  useEffect(() => {
    if (!focused) return;
    kioskService.check();
    // Mất mạng thì giữ danh sách cũ, lần sau hỏi lại.
    const load = () => kioskService.shifts().then(setShifts, () => {});
    void load();
    const tick = setInterval(load, REFRESH);
    return () => clearInterval(tick);
  }, [focused]);

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 32, gap: 24 }}>
      <View className="grow gap-[24px] md:flex-row">
        <Tile
          primary
          icon="clock"
          title="Chấm công"
          hint="Vào ca hoặc ra ca bằng mã PIN"
          onPress={() => router.push('/pos/attendance')}
        />
        {terminal.place.kind === 'store' ? (
          <Tile icon="cart" title="Bán hàng" hint="Nhập mã PIN để bắt đầu" onPress={() => setPinOpen(true)} />
        ) : null}
      </View>
      <View className="grow gap-[24px] md:flex-row">
        <Tile
          icon="checklist"
          title="Việc của ca"
          hint="Việc giao cho từng người"
          onPress={() => router.push('/pos/tasks')}
        />
        <Tile
          icon="settings"
          title="Quản trị"
          hint="Đăng nhập bằng mật khẩu"
          onPress={() => router.push('/admin/login')}
        />
      </View>
      <View className="flex-row items-center gap-[12px]">
        <Icon name="info" size={24} color={colors.muted} />
        <Txt className="flex-1 text-[18px] leading-[25px] text-muted">{shifts ? counterNote(shifts, now) : ''}</Txt>
        <NetworkBadge />
      </View>

      <PinLogin
        visible={pinOpen}
        title="Bán hàng"
        onClose={() => setPinOpen(false)}
        onDone={(person) =>
          setNotice({ title: 'Bán hàng', text: `${person.name}, ${person.code}. Màn bán hàng (W-10) chưa làm.` })
        }
      />
      <Popup visible={!!notice} title={notice?.title ?? ''} closeLabel="Đóng" onClose={() => setNotice(null)}>
        <Txt className="text-[18px] leading-[25px] text-muted">{notice?.text}</Txt>
      </Popup>
    </ScrollView>
  );
}

function Tile({ icon, title, hint, onPress, primary }: Action) {
  return (
    <Pressable
      role="button"
      aria-label={`${title}. ${hint}`}
      onPress={onPress}
      style={{ outlineColor: colors.main }}
      className={`min-h-[200px] grow justify-center gap-[12px] rounded-[12px] border p-[32px] md:basis-0 ${
        primary
          ? 'border-main bg-main hover:bg-main-edge active:bg-main-edge'
          : 'border-steel bg-surface hover:bg-frame active:bg-main-soft'
      }`}>
      <Icon name={icon} size={48} strokeWidth={1} color={primary ? colors.surface : colors.ink} />
      <Txt className={`text-[32px] leading-[44px] font-bold ${primary ? 'text-white' : 'text-ink'}`}>{title}</Txt>
      <Txt className={`text-[18px] leading-[25px] ${primary ? 'text-white' : 'text-muted'}`}>{hint}</Txt>
    </Pressable>
  );
}

/** W-02 · Máy chưa đăng ký. */
function Unregistered() {
  const router = useRouter();
  const { user, signOut } = useSession();
  const [open, setOpen] = useState(false);

  function start() {
    if (user && isLead(user)) return setOpen(true);
    if (user) signOut();
    router.replace('/admin/login?from=pos');
  }

  return (
    <View className="flex-1 items-center justify-center gap-[16px] px-[24px]">
      <Icon name="lock" size={48} strokeWidth={1} />
      <Txt role="heading" aria-level={1} className="text-center text-[32px] leading-[44px] font-bold">
        Máy này chưa đăng ký
      </Txt>
      <Txt className="max-w-[640px] text-center text-[18px] leading-[25px] text-muted">
        Chủ hoặc Quản lý đăng nhập để đăng ký máy quầy. Chưa đăng ký thì không bán hàng và không chấm công được.
      </Txt>
      <RaisedButton
        label="Đăng ký máy này"
        height={61}
        radius={18}
        paddingX={24}
        fontSize={18}
        onPress={start}
      />
      {user ? <RegisterDialog visible={open} places={user.places} onClose={() => setOpen(false)} /> : null}
    </View>
  );
}
