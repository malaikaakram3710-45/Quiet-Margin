/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarRange,
  Download,
  Feather,
  HeartHandshake,
  LayoutDashboard,
  Moon,
  Sun,
} from 'lucide-react';
import { BackupModal } from './components/BackupModal';
import { LifeTrackers } from './components/LifeTrackers';
import { StudyHub } from './components/StudyHub';
import { TodaysDesk } from './components/TodaysDesk';
import { WeeklyReview } from './components/WeeklyReview';
import { createInitialSampleData } from './data/sampleData';
import {
  BrainDumpItem,
  ExpenseCategory,
  NavTab,
  PersonalNote,
  PlannerState,
  StudyDeadline,
  Subject,
  TimeBlock,
  WellnessEntry,
} from './types/planner';
import { getOffsetDateStr } from './utils/dateUtils';
import {
  createEmptyWellness,
  loadPlannerState,
  savePlannerState,
} from './utils/storage';

const NAV_ITEMS: {
  id: NavTab;
  label: string;
  mobileLabel: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'desk', label: "Today's Desk", mobileLabel: 'Desk', icon: LayoutDashboard },
  { id: 'study', label: 'Study Hub', mobileLabel: 'Study', icon: BookOpen },
  { id: 'life', label: 'Life & Habits', mobileLabel: 'Life', icon: HeartHandshake },
  { id: 'review', label: 'Weekly Review', mobileLabel: 'Review', icon: CalendarRange },
];

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const [state, setState] = useState<PlannerState>(() => loadPlannerState());
  const [activeTab, setActiveTab] = useState<NavTab>('desk');
  const [backupOpen, setBackupOpen] = useState(false);

  const todayStr = getOffsetDateStr(0);
  const tomorrowStr = getOffsetDateStr(1);

  useEffect(() => {
    savePlannerState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.eveningMode);
  }, [state.eveningMode]);

  const toggleEveningMode = () => {
    setState((prev) => ({ ...prev, eveningMode: !prev.eveningMode }));
  };

  // --- Task Handlers ---
  const handleToggleTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      ),
    }));
  }, []);

  const handleAddTask = useCallback(
    (
      title: string,
      block: TimeBlock,
      options?: { isMustDo?: boolean; subjectId?: string; estimatedMinutes?: number }
    ) => {
      setState((prev) => ({
        ...prev,
        tasks: [
          ...prev.tasks,
          {
            id: makeId('task'),
            title,
            block,
            dateStr: todayStr,
            completed: false,
            isMustDo: Boolean(options?.isMustDo),
            subjectId: options?.subjectId,
            estimatedMinutes: options?.estimatedMinutes,
            createdAt: new Date().toISOString(),
          },
        ],
      }));
    },
    [todayStr]
  );

  const handleDeleteTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  }, []);

  const handleToggleMustDo = useCallback(
    (id: string) => {
      setState((prev) => {
        const currentMustDos = prev.tasks.filter(
          (t) => t.dateStr === todayStr && t.isMustDo
        ).length;
        return {
          ...prev,
          tasks: prev.tasks.map((t) => {
            if (t.id !== id) return t;
            if (!t.isMustDo && currentMustDos >= 3) return t;
            return { ...t, isMustDo: !t.isMustDo };
          }),
        };
      });
    },
    [todayStr]
  );

  const handleMoveTaskBlock = useCallback((id: string, block: TimeBlock) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, block } : t)),
    }));
  }, []);

  const handleMoveToTomorrow = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === id
            ? {
                ...t,
                dateStr: tomorrowStr,
                isMustDo: false,
                rolledOverFrom: t.dateStr,
              }
            : t
        ),
      }));
    },
    [tomorrowStr]
  );

  const handleMoveAllUnfinishedToTomorrow = useCallback(() => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        !t.completed && t.dateStr <= todayStr
          ? {
              ...t,
              dateStr: tomorrowStr,
              isMustDo: false,
              rolledOverFrom: t.dateStr,
            }
          : t
      ),
    }));
  }, [todayStr, tomorrowStr]);

  const handleBringToToday = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === id ? { ...t, dateStr: todayStr } : t
        ),
      }));
    },
    [todayStr]
  );

  // --- Brain Dump Handlers ---
  const handleAddBrainDump = useCallback((text: string) => {
    setState((prev) => ({
      ...prev,
      brainDump: [
        { id: makeId('bd'), text, createdAt: new Date().toISOString() },
        ...prev.brainDump,
      ],
    }));
  }, []);

  const handleDeleteBrainDump = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      brainDump: prev.brainDump.filter((b) => b.id !== id),
    }));
  }, []);

  const handleSortBrainDumpToFlow = useCallback(
    (item: BrainDumpItem) => {
      setState((prev) => ({
        ...prev,
        brainDump: prev.brainDump.filter((b) => b.id !== item.id),
        tasks: [
          ...prev.tasks,
          {
            id: makeId('task'),
            title: item.text,
            block: 'afternoon',
            dateStr: todayStr,
            completed: false,
            isMustDo: false,
            createdAt: new Date().toISOString(),
          },
        ],
      }));
    },
    [todayStr]
  );

  const handleSortBrainDumpToTomorrow = useCallback(
    (item: BrainDumpItem) => {
      setState((prev) => ({
        ...prev,
        brainDump: prev.brainDump.filter((b) => b.id !== item.id),
        tasks: [
          ...prev.tasks,
          {
            id: makeId('task'),
            title: item.text,
            block: 'morning',
            dateStr: tomorrowStr,
            completed: false,
            isMustDo: false,
            createdAt: new Date().toISOString(),
          },
        ],
      }));
    },
    [tomorrowStr]
  );

  const handleSortBrainDumpToNote = useCallback(
    (item: BrainDumpItem) => {
      setState((prev) => ({
        ...prev,
        brainDump: prev.brainDump.filter((b) => b.id !== item.id),
        notes: [
          {
            id: makeId('note'),
            title: item.text.slice(0, 48),
            content: item.text,
            pinned: false,
            updatedAt: todayStr,
          },
          ...prev.notes,
        ],
      }));
    },
    [todayStr]
  );

  // --- Study Hub Handlers ---
  const handleLogStudySession = useCallback(
    (subjectId: string, minutes: number, taskTitle?: string) => {
      setState((prev) => ({
        ...prev,
        studySessions: [
          {
            id: makeId('ss'),
            subjectId,
            minutes,
            taskTitle,
            dateStr: todayStr,
            createdAt: new Date().toISOString(),
          },
          ...prev.studySessions,
        ],
      }));
    },
    [todayStr]
  );

  const handleDeleteStudySession = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      studySessions: prev.studySessions.filter((s) => s.id !== id),
    }));
  }, []);

  const handleAddSubject = useCallback((subject: Omit<Subject, 'id'>) => {
    setState((prev) => ({
      ...prev,
      subjects: [...prev.subjects, { ...subject, id: makeId('subj') }],
    }));
  }, []);

  const handleDeleteSubject = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== id),
      deadlines: prev.deadlines.filter((d) => d.subjectId !== id),
      revisionTopics: prev.revisionTopics.filter((r) => r.subjectId !== id),
    }));
  }, []);

  const handleAddDeadline = useCallback(
    (deadline: Omit<StudyDeadline, 'id' | 'completed'>) => {
      setState((prev) => ({
        ...prev,
        deadlines: [
          ...prev.deadlines,
          { ...deadline, id: makeId('dl'), completed: false },
        ],
      }));
    },
    []
  );

  const handleToggleDeadline = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      deadlines: prev.deadlines.map((d) =>
        d.id === id ? { ...d, completed: !d.completed } : d
      ),
    }));
  }, []);

  const handleDeleteDeadline = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      deadlines: prev.deadlines.filter((d) => d.id !== id),
    }));
  }, []);

  const handleAddRevisionTopic = useCallback((subjectId: string, title: string) => {
    setState((prev) => ({
      ...prev,
      revisionTopics: [
        ...prev.revisionTopics,
        { id: makeId('rt'), subjectId, title, mastered: false },
      ],
    }));
  }, []);

  const handleToggleRevisionTopic = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      revisionTopics: prev.revisionTopics.map((r) =>
        r.id === id ? { ...r, mastered: !r.mastered } : r
      ),
    }));
  }, []);

  const handleDeleteRevisionTopic = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      revisionTopics: prev.revisionTopics.filter((r) => r.id !== id),
    }));
  }, []);

  // --- Habits, Wellness, Expenses, Notes ---
  const handleToggleHabitDate = useCallback((habitId: string, dateStr: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const exists = h.completedDates.includes(dateStr);
        return {
          ...h,
          completedDates: exists
            ? h.completedDates.filter((d) => d !== dateStr)
            : [...h.completedDates, dateStr],
        };
      }),
    }));
  }, []);

  const handleAddHabit = useCallback((name: string, cue: string) => {
    setState((prev) => ({
      ...prev,
      habits: [
        ...prev.habits,
        { id: makeId('hab'), name, cue, completedDates: [] },
      ],
    }));
  }, []);

  const handleDeleteHabit = useCallback((habitId: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== habitId),
    }));
  }, []);

  const todayWellness = useMemo(
    () => state.wellnessByDate[todayStr] ?? createEmptyWellness(todayStr),
    [state.wellnessByDate, todayStr]
  );

  const handleUpdateWellness = useCallback(
    (updater: (prev: WellnessEntry) => WellnessEntry) => {
      setState((prev) => {
        const current = prev.wellnessByDate[todayStr] ?? createEmptyWellness(todayStr);
        return {
          ...prev,
          wellnessByDate: {
            ...prev.wellnessByDate,
            [todayStr]: updater(current),
          },
        };
      });
    },
    [todayStr]
  );

  const handleAddExpense = useCallback(
    (item: string, amount: number, category: ExpenseCategory) => {
      setState((prev) => ({
        ...prev,
        expenses: [
          {
            id: makeId('exp'),
            item,
            amount,
            category,
            dateStr: todayStr,
          },
          ...prev.expenses,
        ],
      }));
    },
    [todayStr]
  );

  const handleDeleteExpense = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
  }, []);

  const handleAddNote = useCallback((): string => {
    const id = makeId('note');
    setState((prev) => ({
      ...prev,
      notes: [
        {
          id,
          title: 'Untitled note',
          content: '',
          pinned: false,
          updatedAt: todayStr,
        },
        ...prev.notes,
      ],
    }));
    return id;
  }, [todayStr]);

  const handleUpdateNote = useCallback(
    (id: string, patch: Partial<PersonalNote>) => {
      setState((prev) => ({
        ...prev,
        notes: prev.notes.map((n) =>
          n.id === id ? { ...n, ...patch, updatedAt: todayStr } : n
        ),
      }));
    },
    [todayStr]
  );

  const handleDeleteNote = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  }, []);

  const todaySessions = useMemo(
    () => state.studySessions.filter((s) => s.dateStr === todayStr),
    [state.studySessions, todayStr]
  );

  const habitsDoneToday = useMemo(
    () => state.habits.filter((h) => h.completedDates.includes(todayStr)).length,
    [state.habits, todayStr]
  );

  return (
    <div className="min-h-screen bg-[#FAF7F2] dark:bg-[#191512] text-[#3A2E28] dark:text-[#EDE6DC] flex flex-col lg:flex-row transition-colors duration-200">
      {/* Desktop Warm Notebook Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-[#F4EFE6] dark:bg-[#1E1916] border-r border-[#E6DDD0] dark:border-[#302923] px-5 py-7 justify-between">
        <div className="space-y-8">
          <div className="flex items-center gap-2.5 px-2">
            <Feather className="w-5 h-5 text-[#B5593B] dark:text-[#DF896A]" />
            <span className="font-display text-xl font-semibold tracking-tight text-[#3A2E28] dark:text-[#EDE6DC] whitespace-nowrap">
              Quiet Margin
            </span>
          </div>

          <nav aria-label="Primary Navigation" className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#FFFDF9] dark:bg-[#2A231E] text-[#B5593B] dark:text-[#DF896A] shadow-[0_1px_4px_rgba(74,59,50,0.06)] border border-[#E6DDD0] dark:border-[#38302A]'
                      : 'text-[#6E5A4F] dark:text-[#B9ACA0] hover:bg-[#ECE4D7] dark:hover:bg-[#26201B] hover:text-[#3A2E28] dark:hover:text-[#EDE6DC]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Utilities: Evening Mode + Backup */}
        <div className="space-y-2 pt-5 border-t border-[#E6DDD0] dark:border-[#302923]">
          <button
            type="button"
            onClick={toggleEveningMode}
            className="w-full min-h-[42px] px-3.5 py-2 rounded-xl flex items-center justify-between text-xs font-medium text-[#5C4B41] dark:text-[#CFC3B6] hover:bg-[#ECE4D7] dark:hover:bg-[#26201B] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              {state.eveningMode ? (
                <Sun className="w-4 h-4 text-[#D5AC6B]" />
              ) : (
                <Moon className="w-4 h-4 text-[#7A5B49]" />
              )}
              <span>{state.eveningMode ? 'Daylight Paper' : 'Evening Mode'}</span>
            </span>
            <span className="text-[11px] text-[#8A7767] dark:text-[#A59789]">
              {state.eveningMode ? 'On' : 'Off'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setBackupOpen(true)}
            className="w-full min-h-[42px] px-3.5 py-2 rounded-xl flex items-center gap-2.5 text-xs font-medium text-[#5C4B41] dark:text-[#CFC3B6] hover:bg-[#ECE4D7] dark:hover:bg-[#26201B] transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#5F7A61] dark:text-[#8FB292]" />
            <span>Backup &amp; Export</span>
          </button>
        </div>
      </aside>

      {/* Mobile Compact Top Header (52px) */}
      <header className="lg:hidden sticky top-0 z-30 h-13 px-4 bg-[#FAF7F2]/95 dark:bg-[#191512]/95 backdrop-blur-md border-b border-[#E6DDD0] dark:border-[#302923] flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Feather className="w-4 h-4 text-[#B5593B] dark:text-[#DF896A]" />
          <span className="font-display text-lg font-semibold text-[#3A2E28] dark:text-[#EDE6DC] whitespace-nowrap">
            Quiet Margin
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggleEveningMode}
            aria-label={state.eveningMode ? 'Switch to Daylight Paper' : 'Switch to Evening Mode'}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6E5A4F] dark:text-[#CFC3B6] hover:bg-[#EFE7DA] dark:hover:bg-[#26201B] cursor-pointer"
          >
            {state.eveningMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setBackupOpen(true)}
            aria-label="Open Backup and Export"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6E5A4F] dark:text-[#CFC3B6] hover:bg-[#EFE7DA] dark:hover:bg-[#26201B] cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-64 pb-24 lg:pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-10">
          {activeTab === 'desk' && (
            <TodaysDesk
              tasks={state.tasks}
              brainDump={state.brainDump}
              subjects={state.subjects}
              todaySessions={todaySessions}
              habitsDoneCount={habitsDoneToday}
              habitsTotalCount={state.habits.length}
              onToggleTask={handleToggleTask}
              onAddTask={handleAddTask}
              onDeleteTask={handleDeleteTask}
              onToggleMustDo={handleToggleMustDo}
              onMoveTaskBlock={handleMoveTaskBlock}
              onMoveToTomorrow={handleMoveToTomorrow}
              onAddBrainDump={handleAddBrainDump}
              onSortBrainDumpToFlow={handleSortBrainDumpToFlow}
              onSortBrainDumpToNote={handleSortBrainDumpToNote}
              onSortBrainDumpToTomorrow={handleSortBrainDumpToTomorrow}
              onDeleteBrainDump={handleDeleteBrainDump}
              onLogStudySession={handleLogStudySession}
            />
          )}

          {activeTab === 'study' && (
            <StudyHub
              subjects={state.subjects}
              deadlines={state.deadlines}
              revisionTopics={state.revisionTopics}
              studySessions={state.studySessions}
              onAddSubject={handleAddSubject}
              onDeleteSubject={handleDeleteSubject}
              onAddDeadline={handleAddDeadline}
              onToggleDeadline={handleToggleDeadline}
              onDeleteDeadline={handleDeleteDeadline}
              onAddRevisionTopic={handleAddRevisionTopic}
              onToggleRevisionTopic={handleToggleRevisionTopic}
              onDeleteRevisionTopic={handleDeleteRevisionTopic}
              onLogStudySession={handleLogStudySession}
              onDeleteStudySession={handleDeleteStudySession}
            />
          )}

          {activeTab === 'life' && (
            <LifeTrackers
              habits={state.habits}
              wellness={todayWellness}
              expenses={state.expenses}
              notes={state.notes}
              onToggleHabitDate={handleToggleHabitDate}
              onAddHabit={handleAddHabit}
              onDeleteHabit={handleDeleteHabit}
              onUpdateWellness={handleUpdateWellness}
              onAddExpense={handleAddExpense}
              onDeleteExpense={handleDeleteExpense}
              onAddNote={handleAddNote}
              onUpdateNote={handleUpdateNote}
              onDeleteNote={handleDeleteNote}
            />
          )}

          {activeTab === 'review' && (
            <WeeklyReview
              tasks={state.tasks}
              subjects={state.subjects}
              deadlines={state.deadlines}
              studySessions={state.studySessions}
              habits={state.habits}
              weeklyClasses={state.weeklyClasses}
              onMoveToTomorrow={handleMoveToTomorrow}
              onMoveAllUnfinishedToTomorrow={handleMoveAllUnfinishedToTomorrow}
              onBringToToday={handleBringToToday}
              onToggleTask={handleToggleTask}
              onToggleHabitDate={handleToggleHabitDate}
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom Tab Bar (4 tabs, 60px height) */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-15 bg-[#FAF7F2]/95 dark:bg-[#1E1916]/95 backdrop-blur-md border-t border-[#E6DDD0] dark:border-[#302923] grid grid-cols-4 items-center px-2"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#B5593B] dark:text-[#DF896A]'
                  : 'text-[#7D6B5D] dark:text-[#A99D90]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-medium whitespace-nowrap">
                {item.mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Backup & Restore Modal */}
      <BackupModal
        isOpen={backupOpen}
        onClose={() => setBackupOpen(false)}
        state={state}
        onImportState={(nextState) => setState(nextState)}
        onResetSampleData={() => setState(createInitialSampleData())}
      />
    </div>
  );
}
