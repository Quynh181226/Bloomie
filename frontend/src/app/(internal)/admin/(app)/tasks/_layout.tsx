import { Slot } from 'expo-router';

import { TasksProvider } from '@/features/tasks/provider';

export default function TasksLayout() {
  return (
    <TasksProvider>
      <Slot />
    </TasksProvider>
  );
}
