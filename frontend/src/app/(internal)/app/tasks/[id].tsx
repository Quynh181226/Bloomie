import { useLocalSearchParams } from 'expo-router';

import { MyTask } from '@/features/tasks/mine';

export default function MyTaskScreen() {
  return <MyTask id={useLocalSearchParams<{ id: string }>().id} />;
}
