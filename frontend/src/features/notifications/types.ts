/** `type` là tên sự kiện của server, `deepLink` là đường dẫn trong app mở khi bấm. */
export type Notification = {
  id: string;
  type: string;
  title: string;
  deepLink: string | null;
  readAt: string | null;
  createdAt: string;
};
export type Inbox = { unread: number; notifications: Notification[] };

/** Hai bản: gọi API (`api-service.ts`) và dữ liệu giả (`src/mocks/notifications.ts`). Luôn của người đang đăng nhập. */
export type NotificationsService = {
  mine(): Promise<Inbox>;
  read(id: string): Promise<void>;
};
