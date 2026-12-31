import { Slot } from 'expo-router';

import { TimesheetProvider } from '@/features/timesheet/provider';

export default function AttendanceLayout() {
  return (
    <TimesheetProvider>
      <Slot />
    </TimesheetProvider>
  );
}
