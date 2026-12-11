import React, { useMemo, useState } from 'react';
import {
  Check,
  Droplets,
  Heart,
  NotebookPen,
  Pin,
  Plus,
  Receipt,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ExpenseCategory,
  ExpenseEntry,
  Habit,
  MoodOption,
  PersonalNote,
  WellnessEntry,
} from '../types/planner';
import { formatShortDate, getCurrentWeekDays, getOffsetDateStr } from '../utils/dateUtils';

interface LifeTrackersProps {
  habits: Habit[];
  wellness: WellnessEntry;
  expenses: ExpenseEntry[];
  notes: PersonalNote[];
  onToggleHabitDate: (habitId: string, dateStr: string) => void;
  onAddHabit: (name: string, cue: string) => void;
  onDeleteHabit: (habitId: string) => void;
  onUpdateWellness: (updater: (prev: WellnessEntry) => WellnessEntry) => void;
  onAddExpense: (item: string, amount: number, category: ExpenseCategory) => void;
  onDeleteExpense: (id: string) => void;
  onAddNote: () => string;
  onUpdateNote: (id: string, patch: Partial<PersonalNote>) => void;
  onDeleteNote: (id: string) => void;
}

const MOOD_OPTIONS: MoodOption[] = ['Calm', 'Focused', 'Cozy', 'Low Energy', 'Restless'];
const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Coffee & Tea',
  'Books & Supplies',
  'Groceries',
  'Transit',
  'Other',
];

export const LifeTrackers: React.FC<LifeTrackersProps> = ({
  habits,
  wellness,
  expenses,
  notes,
  onToggleHabitDate,
  onAddHabit,
  onDeleteHabit,
  onUpdateWellness,
  onAddExpense,
  onDeleteExpense,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
}) => {
  const todayStr = getOffsetDateStr(0);
  const weekDateSet = useMemo(
    () => new Set(getCurrentWeekDays().map((d) => d.dateStr)),
    []
  );

  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitCue, setNewHabitCue] = useState('');

  const [expItem, setExpItem] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expCategory, setExpCategory] = useState<ExpenseCategory>('Coffee & Tea');

  const sortedNotes = useMemo(
    () =>
      notes.slice().sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.updatedAt.localeCompare(a.updatedAt);
      }),
    [notes]
  );

  const [activeNoteId, setActiveNoteId] = useState<string>(sortedNotes[0]?.id ?? '');
  const activeNote =
    sortedNotes.find((n) => n.id === activeNoteId) ?? sortedNotes[0] ?? null;

  const habitsCompletedToday = habits.filter((h) =>
    h.completedDates.includes(todayStr)
  ).length;
  const habitPct = habits.length > 0 ? habitsCompletedToday / habits.length : 0;

  const ringRadius = 36;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - habitPct);

  const todayExpensesTotal = useMemo(
    () =>
      expenses
        .filter((e) => e.dateStr === todayStr)
        .reduce((acc, e) => acc + e.amount, 0),
    [expenses, todayStr]
  );

  const weekExpensesTotal = useMemo(
    () =>
      expenses
        .filter((e) => weekDateSet.has(e.dateStr))
        .reduce((acc, e) => acc + e.amount, 0),
    [expenses, weekDateSet]
  );

  const handleCreateHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;
    onAddHabit(newHabitName.trim(), newHabitCue.trim() || 'Daily rhythm');
    setNewHabitName('');
    setNewHabitCue('');
  };

  const handleCreateExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(expAmount);
    if (!expItem.trim() || Number.isNaN(amt) || amt <= 0) return;
    onAddExpense(expItem.trim(), amt, expCategory);
    setExpItem('');
    setExpAmount('');
  };

  const handleCreateNewNote = () => {
    const newId = onAddNote();
    setActiveNoteId(newId);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E6DDD0] dark:border-[#362E28]">
        <div>
          <p className="text-xs font-medium text-[#7D6B5D] dark:text-[#A99D90] mb-1">
            Daily habits, mood check-in, spending &amp; notebook
          </p>
          <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#3A2E28] dark:text-[#EDE6DC]">
            Cozy Life &amp; Habits
          </h1>
        </div>
        <div className="flex items-center gap-3 text-xs text-[#6E5A4F] dark:text-[#B9ACA0] tabular-nums">
          <span>
            Habits {habitsCompletedToday}/{habits.length}
          </span>
          <span aria-hidden="true">·</span>
          <span>Water {wellness.waterCups}/8 cups</span>
          <span aria-hidden="true">·</span>
          <span>Mood: {wellness.mood}</span>
        </div>
      </header>

      {/* Top Grid: Daily Habits + Wellness Check-In */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Daily Habits */}
        <section
          aria-labelledby="habits-heading"
          className="lg:col-span-5 rounded-2xl bg-[#FFFDF9] dark:bg-[#231E1A] border border-[#E6DDD0] dark:border-[#362E28] p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EFE7DA] dark:border-[#302923]">
            <div>
              <h2
                id="habits-heading"
                className="text-xl font-medium text-[#3A2E28] dark:text-[#EDE6DC]"
              >
                Daily Habits
              </h2>
              <p className="text-xs text-[#7D6B5D] dark:text-[#A99D90] mt-0.5">
                One gentle tap to mark today&apos;s anchor rituals.
              </p>
            </div>

            {/* Gentle Progress Ring */}
            <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 88 88" aria-hidden="true">
                <circle
                  cx="44"
                  cy="44"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5.5"
                  className="text-[#EDE4D6] dark:text-[#332B25]"
                />
                <circle
                  cx="44"
                  cy="44"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                  className="text-[#5F7A61] dark:text-[#7E9E80] transition-[stroke-dashoffset] duration-300"
                />
              </svg>
              <span className="absolute font-mono-num text-sm font-semibold text-[#3A2E28] dark:text-[#EDE6DC]">
                {habitsCompletedToday}/{habits.length}
              </span>
            </div>
          </div>

          <div className="divide-y divide-[#F3ECE1] dark:divide-[#2D2621]">
            {habits.map((habit) => {
              const doneToday = habit.completedDates.includes(todayStr);
              const weekCount = habit.completedDates.filter((d) =>
                weekDateSet.has(d)
              ).length;

              return (
                <div
                  key={habit.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onToggleHabitDate(habit.id, todayStr)}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer min-h-[40px]"
                  >
                    <span
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                        doneToday
                          ? 'bg-[#5F7A61] border-[#5F7A61] dark:bg-[#7E9E80] dark:border-[#7E9E80] text-white dark:text-[#191512]'
                          : 'border-[#C9BCAE] dark:border-[#544940] hover:border-[#5F7A61]'
                      }`}
                    >
                      {doneToday && <Check className="w-4 h-4 stroke-[2.5]" />}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium truncate ${
                          doneToday
                            ? 'text-[#5F7A61] dark:text-[#8FB292]'
                            : 'text-[#3A2E28] dark:text-[#EDE6DC]'
                        }`}
                      >
                        {habit.name}
                      </p>
                      <p className="text-xs text-[#8A7767] dark:text-[#A59789] truncate">
                        {habit.cue} · <span className="font-mono-num">{weekCount}d this week</span>
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteHabit(habit.id)}
                    aria-label={`Remove ${habit.name}`}
                    className="p-1.5 rounded-lg text-[#9C8B7C] hover:text-[#B94A3E] cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={handleCreateHabit}
            className="mt-4 pt-3 border-t border-[#F3ECE1] dark:border-[#2D2621] space-y-2"
          >
            <div className="flex gap-2">
              <input
                type="text"
                value={newHabitName}
                onChange={(e) => setNewHabitName(e.target.value)}
                placeholder="New habit..."
                className="flex-1 min-w-0 px-3 py-2 text-sm rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28]"
              />
              <input
                type="text"
                value={newHabitCue}
                onChange={(e) => setNewHabitCue(e.target.value)}
                placeholder="Cue (e.g. After tea)"
                className="w-32 sm:w-36 px-3 py-2 text-xs rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28]"
              />
              <button
                type="submit"
                disabled={!newHabitName.trim()}
                aria-label="Add habit"
                className="min-h-[38px] px-3 rounded-xl bg-[#EFE7DA] dark:bg-[#312A24] text-xs font-medium disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </form>
        </section>

        {/* Wellness & Mood Check-In */}
        <section
          aria-labelledby="wellness-heading"
          className="lg:col-span-7 rounded-2xl bg-[#FFFDF9] dark:bg-[#231E1A] border border-[#E6DDD0] dark:border-[#362E28] p-5 sm:p-6 space-y-6"
        >
          <div className="flex items-center gap-2 pb-3 border-b border-[#EFE7DA] dark:border-[#302923]">
            <Heart className="w-4 h-4 text-[#B5593B] dark:text-[#DF896A]" />
            <h2
              id="wellness-heading"
              className="text-xl font-medium text-[#3A2E28] dark:text-[#EDE6DC]"
            >
              Wellness &amp; Mood Check-In
            </h2>
          </div>

          {/* Water & Mood Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Water Cups Counter */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#6E5A4F] dark:text-[#B9ACA0] flex items-center gap-1.5">
                  <Droplets className="w-3.5 h-3.5 text-[#5F7A61] dark:text-[#8FB292]" />
                  <span>Water cups today</span>
                </span>
                <span className="font-mono-num text-xs text-[#3A2E28] dark:text-[#EDE6DC]">
                  {wellness.waterCups} / 8
                </span>
              </div>
              <div className="grid grid-cols-8 gap-1.5">
                {Array.from({ length: 8 }).map((_, idx) => {
                  const filled = idx < wellness.waterCups;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        onUpdateWellness((prev) => ({
                          ...prev,
                          waterCups: prev.waterCups === idx + 1 ? idx : idx + 1,
                        }))
                      }
                      aria-label={`Set water intake to ${idx + 1} cups`}
                      className={`h-10 rounded-xl border transition-colors flex items-end justify-center p-1 cursor-pointer ${
                        filled
                          ? 'bg-[#5F7A61]/20 dark:bg-[#7E9E80]/25 border-[#5F7A61] dark:border-[#7E9E80]'
                          : 'bg-[#FAF7F2] dark:bg-[#191512] border-[#E6DDD0] dark:border-[#362E28] hover:border-[#B6C5B7]'
                      }`}
                    >
                      <span
                        className={`w-full rounded-md transition-all ${
                          filled
                            ? 'h-5 bg-[#5F7A61] dark:bg-[#7E9E80]'
                            : 'h-1.5 bg-[#E6DDD0] dark:bg-[#362E28]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Energy Level */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#6E5A4F] dark:text-[#B9ACA0]">
                  Energy level
                </span>
                <span className="font-mono-num text-xs text-[#3A2E28] dark:text-[#EDE6DC]">
                  {wellness.energy} / 5
                </span>
              </div>
              <div
                role="group"
                aria-label="Energy level"
                className="grid grid-cols-5 gap-1.5 p-1 rounded-xl bg-[#F2EBE0] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28]"
              >
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() =>
                      onUpdateWellness((prev) => ({ ...prev, energy: lvl }))
                    }
                    className={`min-h-[34px] rounded-lg text-xs font-mono-num font-medium transition-colors cursor-pointer ${
                      wellness.energy === lvl
                        ? 'bg-[#FFFDF9] dark:bg-[#2E2722] text-[#3A2E28] dark:text-[#EDE6DC] shadow-xs'
                        : 'text-[#7D6B5D] dark:text-[#A99D90] hover:text-[#3A2E28] dark:hover:text-[#EDE6DC]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Mood Selector */}
          <div className="space-y-2">
            <span className="block text-xs font-medium text-[#6E5A4F] dark:text-[#B9ACA0]">
              Current mood
            </span>
            <div
              role="group"
              aria-label="Mood selector"
              className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#F2EBE0] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28]"
            >
              {MOOD_OPTIONS.map((mood) => (
                <button
                  key={mood}
                  type="button"
                  onClick={() => onUpdateWellness((prev) => ({ ...prev, mood }))}
                  className={`flex-1 min-w-[84px] min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    wellness.mood === mood
                      ? 'bg-[#FFFDF9] dark:bg-[#2E2722] text-[#B5593B] dark:text-[#DF896A] shadow-xs'
                      : 'text-[#7D6B5D] dark:text-[#A99D90] hover:text-[#3A2E28] dark:hover:text-[#EDE6DC]'
                  }`}
                >
                  {mood}
                </button>
              ))}
            </div>
          </div>

          {/* 3-Line Daily Gratitude */}
          <div className="space-y-2.5 pt-2 border-t border-[#EFE7DA] dark:border-[#302923]">
            <span className="block text-xs font-medium text-[#6E5A4F] dark:text-[#B9ACA0]">
              Three small things I&apos;m grateful for today
            </span>
            <div className="space-y-2">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="flex items-center gap-2.5">
                  <span className="font-mono-num text-xs text-[#8A7767] dark:text-[#A59789] w-4">
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    value={wellness.gratitude[idx] ?? ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdateWellness((prev) => {
                        const next: [string, string, string] = [...prev.gratitude] as [
                          string,
                          string,
                          string
                        ];
                        next[idx] = val;
                        return { ...prev, gratitude: next };
                      });
                    }}
                    placeholder="Write one quiet gratitude..."
                    className="flex-1 px-3 py-2 text-sm rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28] text-[#3A2E28] dark:text-[#EDE6DC] focus:outline-none focus:ring-2 focus:ring-[#C26D4E]/35"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Small Win of the Day */}
          <div className="space-y-2">
            <label
              htmlFor="small-win-input"
              className="flex items-center gap-1.5 text-xs font-medium text-[#6E5A4F] dark:text-[#B9ACA0]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#B5863C] dark:text-[#D5AC6B]" />
              <span>Small win of the day</span>
            </label>
            <input
              id="small-win-input"
              type="text"
              value={wellness.smallWin}
              onChange={(e) =>
                onUpdateWellness((prev) => ({ ...prev, smallWin: e.target.value }))
              }
              placeholder="What felt steady or encouraging today?"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28] text-[#3A2E28] dark:text-[#EDE6DC] focus:outline-none focus:ring-2 focus:ring-[#C26D4E]/35"
            />
          </div>
        </section>
      </div>

      {/* Bottom Grid: Lightweight Expenses + Personal Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Lightweight Daily Expenses */}
        <section
          aria-labelledby="expenses-heading"
          className="lg:col-span-5 rounded-2xl bg-[#FFFDF9] dark:bg-[#231E1A] border border-[#E6DDD0] dark:border-[#362E28] p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-baseline justify-between gap-3 pb-3 border-b border-[#EFE7DA] dark:border-[#302923]">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#7A5B49] dark:text-[#C4A592]" />
              <h2
                id="expenses-heading"
                className="text-xl font-medium text-[#3A2E28] dark:text-[#EDE6DC]"
              >
                Spending Log
              </h2>
            </div>
            <div className="text-xs font-mono-num text-[#6E5A4F] dark:text-[#B9ACA0]">
              Today ${todayExpensesTotal.toFixed(2)} · Week ${weekExpensesTotal.toFixed(2)}
            </div>
          </div>

          <form onSubmit={handleCreateExpense} className="grid grid-cols-12 gap-2">
            <input
              type="text"
              value={expItem}
              onChange={(e) => setExpItem(e.target.value)}
              placeholder="Coffee, book, transit..."
              className="col-span-6 px-3 py-2 text-sm rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28]"
            />
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={expAmount}
              onChange={(e) => setExpAmount(e.target.value)}
              placeholder="$0.00"
              className="col-span-3 px-2.5 py-2 text-sm font-mono-num rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28]"
            />
            <button
              type="submit"
              disabled={!expItem.trim() || !expAmount}
              className="col-span-3 py-2 rounded-xl bg-[#4A3B32] dark:bg-[#EDE6DC] text-[#FAF7F2] dark:text-[#191512] text-xs font-medium disabled:opacity-40 cursor-pointer"
            >
              Log
            </button>
            <select
              aria-label="Expense category"
              value={expCategory}
              onChange={(e) => setExpCategory(e.target.value as ExpenseCategory)}
              className="col-span-12 px-3 py-1.5 text-xs rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28] text-[#6E5A4F] dark:text-[#B9ACA0]"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </form>

          <div className="divide-y divide-[#F3ECE1] dark:divide-[#2D2621] max-h-72 overflow-y-auto pr-1">
            {expenses.length === 0 ? (
              <p className="py-5 text-xs text-[#8A7767] dark:text-[#A59789]">
                No expenses logged yet.
              </p>
            ) : (
              expenses.map((exp) => (
                <div
                  key={exp.id}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm text-[#3A2E28] dark:text-[#EDE6DC] truncate">
                      {exp.item}
                    </p>
                    <p className="text-xs text-[#8A7767] dark:text-[#A59789]">
                      {exp.category} · <span className="font-mono-num">{formatShortDate(exp.dateStr)}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono-num text-sm font-medium text-[#3A2E28] dark:text-[#EDE6DC]">
                      ${exp.amount.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteExpense(exp.id)}
                      aria-label={`Delete ${exp.item}`}
                      className="p-1 text-[#9C8B7C] hover:text-[#B94A3E] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Personal Notes Notebook */}
        <section
          aria-labelledby="notes-heading"
          className="lg:col-span-7 rounded-2xl bg-[#FFFDF9] dark:bg-[#231E1A] border border-[#E6DDD0] dark:border-[#362E28] p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EFE7DA] dark:border-[#302923] mb-4">
            <div className="flex items-center gap-2">
              <NotebookPen className="w-4 h-4 text-[#5F7A61] dark:text-[#8FB292]" />
              <h2
                id="notes-heading"
                className="text-xl font-medium text-[#3A2E28] dark:text-[#EDE6DC]"
              >
                Personal Notes
              </h2>
            </div>
            <button
              type="button"
              onClick={handleCreateNewNote}
              className="px-3 py-1.5 rounded-lg bg-[#EFE7DA] dark:bg-[#312A24] text-xs font-medium text-[#3A2E28] dark:text-[#EDE6DC] hover:bg-[#E5DAC8] dark:hover:bg-[#3D342D] transition-colors cursor-pointer"
            >
              + New Note
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Notes List */}
            <div className="md:col-span-5 divide-y divide-[#F3ECE1] dark:divide-[#2D2621] max-h-80 overflow-y-auto pr-1">
              {sortedNotes.length === 0 ? (
                <p className="py-4 text-xs text-[#8A7767] dark:text-[#A59789]">
                  Create your first notebook page.
                </p>
              ) : (
                sortedNotes.map((note) => {
                  const isActive = activeNote?.id === note.id;
                  return (
                    <button
                      key={note.id}
                      type="button"
                      onClick={() => setActiveNoteId(note.id)}
                      className={`w-full text-left py-3 px-2.5 rounded-xl transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#F3ECE0] dark:bg-[#2D2621]'
                          : 'hover:bg-[#FAF7F2] dark:hover:bg-[#1E1A16]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-[#3A2E28] dark:text-[#EDE6DC] truncate">
                          {note.title || 'Untitled note'}
                        </p>
                        {note.pinned && (
                          <Pin className="w-3 h-3 text-[#B5593B] dark:text-[#DF896A] shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-[#8A7767] dark:text-[#A59789] truncate mt-0.5">
                        {formatShortDate(note.updatedAt)} · {note.content.slice(0, 48) || 'Empty page'}
                      </p>
                    </button>
                  );
                })
              )}
            </div>

            {/* Active Note Editor */}
            <div className="md:col-span-7">
              {activeNote ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={activeNote.title}
                      onChange={(e) =>
                        onUpdateNote(activeNote.id, { title: e.target.value })
                      }
                      placeholder="Note title..."
                      className="flex-1 px-3 py-2 text-base font-display font-medium rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28] text-[#3A2E28] dark:text-[#EDE6DC]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateNote(activeNote.id, { pinned: !activeNote.pinned })
                      }
                      aria-label={activeNote.pinned ? 'Unpin note' : 'Pin note'}
                      className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                        activeNote.pinned
                          ? 'bg-[#C26D4E]/15 border-[#C26D4E] text-[#B5593B] dark:text-[#DF896A]'
                          : 'border-[#E6DDD0] dark:border-[#362E28] text-[#8A7767]'
                      }`}
                    >
                      <Pin className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(activeNote.id)}
                      aria-label="Delete note"
                      className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-[#E6DDD0] dark:border-[#362E28] text-[#9C8B7C] hover:text-[#B94A3E] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    rows={10}
                    value={activeNote.content}
                    onChange={(e) =>
                      onUpdateNote(activeNote.id, { content: e.target.value })
                    }
                    placeholder="Write freely..."
                    className="w-full px-3.5 py-3 text-sm leading-relaxed rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28] text-[#3A2E28] dark:text-[#EDE6DC] resize-y focus:outline-none focus:ring-2 focus:ring-[#C26D4E]/35"
                  />
                </div>
              ) : (
                <div className="py-12 text-center text-sm text-[#8A7767] dark:text-[#A59789]">
                  Select a note or start a fresh page.
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
