import type { Employment } from '../staff/types.ts';

export type Worker = { id: string; userId: string; name: string; employment: Employment; working: boolean };

/** Một ca của một người trong lịch đã công bố. `name` là tên ca mẫu, null khi giờ đặt riêng. */
export type WorkShift = { id: string; employeeId: string; date: string; name: string | null; start: string; end: string };

/** Phần máy quầy được thấy. */
export type CounterTask = {
  id: string;
  assigneeId: string;
  title: string;
  note: string;
  dueAt: string;
  /** null khi người làm không còn ca đó nữa: việc chưa có người làm (FR-TSK-06). */
  shiftEndsAt: string | null;
  photoRequired: boolean;
  hasPhoto: boolean;
  doneAt: string | null;
};
export type Task = CounterTask & { date: string; returnNote: string | null };

/** Một tuần của một nơi. `leftover` là việc dở của mọi ngày trước. */
export type Board = {
  published: boolean;
  publishedAt: string | null;
  people: Worker[];
  shifts: WorkShift[];
  tasks: Task[];
  leftover: Task[];
};

/** Ca hôm nay của nơi đặt máy quầy. */
export type CounterBoard = { people: { id: string; name: string }[]; shifts: WorkShift[]; tasks: CounterTask[] };

export type OwnTask = Omit<Task, 'assigneeId' | 'shiftEndsAt'> & { assignerName: string };

export type Content = { title: string; note: string; photoRequired: boolean };
export type NewTask = Content & { assigneeId: string; days: string[]; dueTime: string };
export type TaskChange = Content & { assigneeId: string; date: string; dueTime: string };

/** Nên làm đầu, trong hay cuối ca. */
export type Part = 'START' | 'DURING' | 'END';
export type TemplateDraft = { content: string; part: Part; photoRequired: boolean };
export type Template = TemplateDraft & { id: string };

/** Hai bản: gọi API (`api-service.ts`) và dữ liệu giả (`src/mocks/tasks.ts`). Ảnh là data URL. */
export type TasksService = {
  board(placeId: string, monday: string): Promise<Board>;
  all(placeId: string): Promise<{ people: Worker[]; tasks: Task[] }>;
  add(placeId: string, task: NewTask): Promise<void>;
  change(id: string, change: TaskChange): Promise<void>;
  cancel(id: string): Promise<void>;
  giveBack(id: string, back: { reason: string; date: string; dueTime: string }): Promise<void>;
  photo(id: string): Promise<string>;
  templates(placeId: string): Promise<Template[]>;
  saveTemplate(placeId: string, draft: TemplateDraft, id?: string): Promise<void>;
  removeTemplate(id: string): Promise<void>;
  /** Việc của người đang đăng nhập. */
  mine(): Promise<OwnTask[]>;
  finish(id: string, photo?: string): Promise<void>;
};
