export type NavTab = 'desk' | 'study' | 'life' | 'review';

export type TimeBlock = 'morning' | 'afternoon' | 'evening';

export type SubjectTone = 'terracotta' | 'sage' | 'coffee' | 'ochre';

export interface PlannerTask {
  id: string;
  title: string;
  block: TimeBlock;
  dateStr: string; // YYYY-MM-DD
  completed: boolean;
  isMustDo: boolean;
  subjectId?: string;
  estimatedMinutes?: number;
  rolledOverFrom?: string;
  createdAt: string;
}

export interface BrainDumpItem {
  id: string;
  text: string;
  createdAt: string;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  instructor: string;
  schedule: string;
  tone: SubjectTone;
  weeklyGoalHours: number;
}

export type DeadlineKind = 'exam' | 'assignment' | 'reading' | 'lab';

export interface StudyDeadline {
  id: string;
  subjectId: string;
  title: string;
  dueDateStr: string; // YYYY-MM-DD
  kind: DeadlineKind;
  completed: boolean;
}

export interface RevisionTopic {
  id: string;
  subjectId: string;
  title: string;
  mastered: boolean;
}

export interface StudySession {
  id: string;
  subjectId: string;
  taskTitle?: string;
  minutes: number;
  dateStr: string; // YYYY-MM-DD
  notes?: string;
  createdAt: string;
}

export interface Habit {
  id: string;
  name: string;
  cue: string;
  completedDates: string[]; // YYYY-MM-DD[]
}

export type MoodOption = 'Calm' | 'Focused' | 'Cozy' | 'Low Energy' | 'Restless';

export interface WellnessEntry {
  dateStr: string;
  waterCups: number;
  mood: MoodOption;
  energy: number; // 1 to 5
  gratitude: [string, string, string];
  smallWin: string;
}

export type ExpenseCategory = 'Coffee & Tea' | 'Books & Supplies' | 'Groceries' | 'Transit' | 'Other';

export interface ExpenseEntry {
  id: string;
  item: string;
  amount: number;
  category: ExpenseCategory;
  dateStr: string;
}

export interface PersonalNote {
  id: string;
  title: string;
  content: string;
  pinned: boolean;
  updatedAt: string;
}

export interface ClassEvent {
  id: string;
  subjectId: string;
  title: string;
  dayOfWeek: number; // 0 = Mon ... 6 = Sun
  timeLabel: string;
  location: string;
}

export interface PlannerState {
  version: number;
  eveningMode: boolean;
  tasks: PlannerTask[];
  brainDump: BrainDumpItem[];
  subjects: Subject[];
  deadlines: StudyDeadline[];
  revisionTopics: RevisionTopic[];
  studySessions: StudySession[];
  habits: Habit[];
  wellnessByDate: Record<string, WellnessEntry>;
  expenses: ExpenseEntry[];
  notes: PersonalNote[];
  weeklyClasses: ClassEvent[];
}
