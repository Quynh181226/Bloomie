import { Redirect } from 'expo-router';

import { useTerminal } from '@/features/kiosk/terminal';
import { CounterTasks } from '@/features/tasks/counter';

export default function CounterTasksScreen() {
  return useTerminal() ? <CounterTasks /> : <Redirect href="/pos" />;
}
