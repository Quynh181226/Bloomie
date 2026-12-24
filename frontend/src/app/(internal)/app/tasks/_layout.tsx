import { Stack } from 'expo-router';

import { MyTasksProvider } from '@/features/tasks/mine';

export default function MyTasksLayout() {
  return (
    <MyTasksProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </MyTasksProvider>
  );
}
