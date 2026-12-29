import { useRouter } from 'expo-router';
import { ScrollView } from 'react-native';

import { NotificationList } from '@/features/notifications/list';
import { AppScreen } from '@/features/staff-app/shell';

/** M-70 · Thông báo. */
export default function Notifications() {
  const router = useRouter();
  return (
    <AppScreen title="Thông báo" onBack={() => (router.canGoBack() ? router.back() : router.replace('/app/schedule'))}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 16 }}>
        <NotificationList />
      </ScrollView>
    </AppScreen>
  );
}
