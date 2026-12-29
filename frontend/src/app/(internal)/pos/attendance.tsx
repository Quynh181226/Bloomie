import { Redirect } from 'expo-router';

import { CounterAttendance } from '@/features/attendance/counter';
import { useTerminal } from '@/features/kiosk/terminal';

export default function CounterAttendanceScreen() {
  const terminal = useTerminal();
  return terminal ? <CounterAttendance terminal={terminal} /> : <Redirect href="/pos" />;
}
