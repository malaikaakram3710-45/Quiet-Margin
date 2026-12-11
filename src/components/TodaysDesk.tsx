import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Coffee,
  Moon,
  Plus,
  Star,
  Sun,
  Sunset,
  Timer,
  Trash2,
} from 'lucide-react';
import {
  BrainDumpItem,
  PlannerTask,
  StudySession,
  Subject,
  TimeBlock,
} from '../types/planner';
import {
  formatHoursMinutes,
  formatLongDate,
  getGreeting,
  getOffsetDateStr,
} from '../utils/dateUtils';
import { SUBJECT_TONES } from '../utils/tones';
import { FocusTimer } from './FocusTimer';

interface TodaysDeskProps {
  tasks: PlannerTask[];
  brainDump: BrainDumpItem[];
  subjects: Subject[];
  todaySessions: StudySession[];
  habitsDoneCount: number;
  habitsTotalCount: number;
  onToggleTask: (id: string) => void;
  onAddTask: (
    title: string,
    block: TimeBlock,
    options?: { isMustDo?: boolean; subjectId?: string; estimatedMinutes?: number }
  ) => void;
  onDeleteTask: (id: string) => void;
  onToggleMustDo: (id: string) => void;
  onMoveTaskBlock: (id: string, block: TimeBlock) => void;
  onMoveToTomorrow: (id: string) => void;
  onAddBrainDump: (text: string) => void;
  onSortBrainDumpToFlow: (item: BrainDumpItem) => void;
  onSortBrainDumpToNote: (item: BrainDumpItem) => void;
  onSortBrainDumpToTomorrow: (item: BrainDumpItem) => void;
  onDeleteBrainDump: (id: string) => void;
  onLogStudySession: (subjectId: string, minutes: number, taskTitle?: string) => void;
}

const BLOCK_META: Record<
  TimeBlock,
  { title: string; subtitle: string; icon: React.ComponentType<{ className?: string }> }
> = {
  morning: { title: 'Morning', subtitle: 'Quiet start & deep work', icon: Sun },
  afternoon: { title: 'Afternoon', subtitle: 'Classes, errands & steady pace', icon: Sunset },
  evening: { title: 'Evening', subtitle: 'Light review & wind-down', icon: Moon },
};

export const TodaysDesk: React.FC<TodaysDeskProps> = ({
  tasks,
  brainDump,
  subjects,
  todaySessions,
  habitsDoneCount,
  habitsTotalCount,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onToggleMustDo,
  onMoveTaskBlock,
  onMoveToTomorrow,
  onAddBrainDump,
  onSortBrainDumpToFlow,
  onSortBrainDumpToNote,
  onSortBrainDumpToTomorrow,
  onDeleteBrainDump,
  onLogStudySession,
}) => {
  const todayStr = getOffsetDateStr(0);
  const todayTasks = useMemo(
    () => tasks.filter((t) => t.dateStr === todayStr),
    [tasks, todayStr]
  );

  const mustDos = useMemo(
    () => todayTasks.filter((t) => t.isMustDo).slice(0, 3),
    [todayTasks]
  );

  const totalFocusMinutesToday = useMemo(
    () => todaySessions.reduce((acc, s) => acc + s.minutes, 0),
    [todaySessions]
  );

  const [linkedTaskId, setLinkedTaskId] = useState<string>(
    () => todayTasks.find((t) => !t.completed)?.id ?? ''
  );

  const [mustDoInput, setMustDoInput] = useState('');
  const [mustDoSubject, setMustDoSubject] = useState('');
  const [blockDrafts, setBlockDrafts] = useState<Record<TimeBlock, string>>({
    morning: '',
    afternoon: '',
    evening: '',
  });
  const [blockSubjects, setBlockSubjects] = useState<Record<TimeBlock, string>>({
    morning: '',
    afternoon: '',
    evening: '',
  });
  const [dumpInput, setDumpInput] = useState('');
  const [sortNotice, setSortNotice] = useState<string | null>(null);

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  const handleAddMustDo = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = mustDoInput.trim();
    if (!trimmed || mustDos.length >= 3) return;
    onAddTask(trimmed, 'morning', {
      isMustDo: true,
      subjectId: mustDoSubject || undefined,
      estimatedMinutes: 45,
    });
    setMustDoInput('');
  };

  const handleAddBlockTask = (block: TimeBlock, e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = blockDrafts[block].trim();
    if (!trimmed) return;
    onAddTask(trimmed, block, {
      isMustDo: false,
      subjectId: blockSubjects[block] || undefined,
    });
    setBlockDrafts((prev) => ({ ...prev, [block]: '' }));
  };

  const handleBrainDumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = dumpInput.trim();
    if (!trimmed) return;
    onAddBrainDump(trimmed);
    setDumpInput('');
  };

  const triggerSortNotice = (msg: string) => {
    setSortNotice(msg);
    window.setTimeout(() => setSortNotice(null), 2800);
  };

  const completedMustDos = mustDos.filter((m) => m.completed).length;

  return (
    <div className="space-y-8">
      {/* Editorial Greeting Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E6DDD0] dark:border-[#362E28]">
        <div>
          <p className="text-xs font-medium text-[#7D6B5D] dark:text-[#A99D90] mb-1">
            {formatLongDate(todayStr)}
          </p>
          <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#3A2E28] dark:text-[#EDE6DC] text-balance">
            {getGreeting()}, welcome to your desk.
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6E5A4F] dark:text-[#B9ACA0] tabular-nums">
          <span>
            Must-dos {completedMustDos}/{mustDos.length}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Habits {habitsDoneCount}/{habitsTotalCount}
          </span>
          <span aria-hidden="true">·</span>
          <span>Focused {formatHoursMinutes(totalFocusMinutesToday)}</span>
        </div>
      </header>

      {/* Main 2-column Desk Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start">
        {/* Left Primary Column: Top 3 Must-Dos + Flexible Daily Flow */}
        <div className="xl:col-span-8 space-y-8">
          {/* Top 3 Daily Must-Dos */}
          <section aria-labelledby="must-dos-heading">
            <div className="flex items-baseline justify-between gap-4 mb-3.5">
              <div>
                <h2
                  id="must-dos-heading"
                  className="text-xl font-medium text-[#3A2E28] dark:text-[#EDE6DC]"
                >
                  Top 3 Daily Must-Dos
                </h2>
                <p className="text-xs text-[#7D6B5D] dark:text-[#A99D90] mt-0.5">
                  If only these three things move forward today, the day is a quiet win.
                </p>
              </div>
              <span className="text-xs font-mono-num text-[#7D6B5D] dark:text-[#A99D90] shrink-0">
                {mustDos.length}/3 chosen
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {mustDos.map((task, idx) => {
                const subject = task.subjectId ? subjectMap.get(task.subjectId) : undefined;
                const tone = subject ? SUBJECT_TONES[subject.tone] : null;
                return (
                  <div
                    key={task.id}
                    className={`rounded-2xl p-4 border transition-colors flex flex-col justify-between gap-3 ${
                      task.completed
                        ? 'bg-[#F4EFE6] dark:bg-[#1F1B17] border-[#E6DDD0] dark:border-[#302923] opacity-80'
                        : 'bg-[#FFFDF9] dark:bg-[#231E1A] border-[#E2D7C6] dark:border-[#3A312A] shadow-[0_2px_10px_rgba(74,59,50,0.04)]'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono-num text-[#8A7767] dark:text-[#A59789]">
                          0{idx + 1}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setLinkedTaskId(task.id)}
                            title="Link to Focus Timer"
                            aria-label={`Focus on ${task.title}`}
                            className={`min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                              linkedTaskId === task.id
                                ? 'text-[#B5593B] dark:text-[#DF896A] bg-[#C26D4E]/10'
                                : 'text-[#8A7767] dark:text-[#A59789] hover:bg-[#F2EBE0] dark:hover:bg-[#2E2722]'
                            }`}
                          >
                            <Timer className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleMustDo(task.id)}
                            title="Remove from Top 3 (keeps in daily flow)"
                            aria-label={`Unpin ${task.title} from Top 3`}
                            className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-[#C26D4E] dark:text-[#D68262] hover:bg-[#F2EBE0] dark:hover:bg-[#2E2722] transition-colors cursor-pointer"
                          >
                            <Star className="w-3.5 h-3.5 fill-current" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <button
                          type="button"
                          onClick={() => onToggleTask(task.id)}
                          aria-label={
                            task.completed ? `Mark ${task.title} incomplete` : `Complete ${task.title}`
                          }
                          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                            task.completed
                              ? 'bg-[#5F7A61] border-[#5F7A61] dark:bg-[#7E9E80] dark:border-[#7E9E80] text-white dark:text-[#191512]'
                              : 'border-[#C9BCAE] dark:border-[#544940] hover:border-[#C26D4E]'
                          }`}
                        >
                          {task.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                        </button>
                        <p
                          className={`text-sm font-medium leading-snug ${
                            task.completed
                              ? 'line-through text-[#8A7767] dark:text-[#8E8174]'
                              : 'text-[#3A2E28] dark:text-[#EDE6DC]'
                          }`}
                        >
                          {task.title}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EFE7DA] dark:border-[#302923] text-xs">
                      <div className="flex items-center gap-1.5 truncate text-[#7D6B5D] dark:text-[#A99D90]">
                        {subject && tone ? (
                          <span className={`font-medium ${tone.text}`}>{subject.code}</span>
                        ) : (
                          <span>Personal</span>
                        )}
                        {task.estimatedMinutes && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-num">{task.estimatedMinutes}m</span>
                          </>
                        )}
                      </div>

                      {!task.completed && (
                        <button
                          type="button"
                          onClick={() => onMoveToTomorrow(task.id)}
                          className="text-[#7D6B5D] dark:text-[#A99D90] hover:text-[#B5593B] dark:hover:text-[#DF896A] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Tomorrow
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {mustDos.length < 3 && (
                <form
                  onSubmit={handleAddMustDo}
                  className="rounded-2xl p-4 border border-dashed border-[#D6C9B6] dark:border-[#423830] bg-[#FAF7F2] dark:bg-[#1D1916] flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <span className="text-xs font-medium text-[#7D6B5D] dark:text-[#A99D90]">
                      Add Must-Do #{mustDos.length + 1}
                    </span>
                    <input
                      type="text"
                      value={mustDoInput}
                      onChange={(e) => setMustDoInput(e.target.value)}
                      placeholder="Write one priority..."
                      className="w-full px-3 py-2 text-sm rounded-xl bg-[#FFFDF9] dark:bg-[#231E1A] border border-[#E6DDD0] dark:border-[#362E28] text-[#3A2E28] dark:text-[#EDE6DC] placeholder:text-[#A39383] focus:outline-none focus:ring-2 focus:ring-[#C26D4E]/35"
                    />
                    <select
                      value={mustDoSubject}
                      onChange={(e) => setMustDoSubject(e.target.value)}
                      aria-label="Subject for new must-do"
                      className="w-full px-3 py-1.5 text-xs rounded-lg bg-[#FFFDF9] dark:bg-[#231E1A] border border-[#E6DDD0] dark:border-[#362E28] text-[#6E5A4F] dark:text-[#B9ACA0]"
                    >
                      <option value="">No subject</option>
                      {subjects.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.code} — {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    disabled={!mustDoInput.trim()}
                    className="w-full py-2 px-3 rounded-xl bg-[#4A3B32] dark:bg-[#EDE6DC] text-[#FAF7F2] dark:text-[#191512] text-xs font-medium disabled:opacity-40 hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    Pin to Must-Dos
                  </button>
                </form>
              )}
            </div>
          </section>

          {/* Flexible Daily Flow: Morning / Afternoon / Evening */}
          <section aria-labelledby="daily-flow-heading" className="space-y-4">
            <div>
              <h2
                id="daily-flow-heading"
                className="text-xl font-medium text-[#3A2E28] dark:text-[#EDE6DC]"
              >
                Flexible Daily Flow
              </h2>
              <p className="text-xs text-[#7D6B5D] dark:text-[#A99D90] mt-0.5">
                Gentle rhythm blocks instead of rigid minute-by-minute scheduling.
              </p>
            </div>

            <div className="space-y-4">
              {(['morning', 'afternoon', 'evening'] as TimeBlock[]).map((block) => {
                const meta = BLOCK_META[block];
                const Icon = meta.icon;
                const blockTasks = todayTasks.filter((t) => t.block === block);
                const doneCount = blockTasks.filter((t) => t.completed).length;

                return (
                  <div
                    key={block}
                    className="rounded-2xl bg-[#FFFDF9] dark:bg-[#231E1A] border border-[#E6DDD0] dark:border-[#362E28] p-5"
                  >
                    <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EFE7DA] dark:border-[#302923]">
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 text-[#B5593B] dark:text-[#DF896A]" />
                        <h3 className="text-base font-semibold text-[#3A2E28] dark:text-[#EDE6DC]">
                          {meta.title}
                        </h3>
                        <span className="hidden sm:inline text-xs text-[#8A7767] dark:text-[#A59789]">
                          · {meta.subtitle}
                        </span>
                      </div>
                      <span className="text-xs font-mono-num text-[#7D6B5D] dark:text-[#A99D90]">
                        {doneCount}/{blockTasks.length}
                      </span>
                    </div>

                    <div className="divide-y divide-[#F3ECE1] dark:divide-[#2D2621]">
                      {blockTasks.length === 0 ? (
                        <p className="py-4 text-xs text-[#8A7767] dark:text-[#A59789]">
                          Nothing planned in this block yet — keep space open or add an item below.
                        </p>
                      ) : (
                        blockTasks.map((task) => {
                          const subject = task.subjectId
                            ? subjectMap.get(task.subjectId)
                            : undefined;
                          const tone = subject ? SUBJECT_TONES[subject.tone] : null;
                          return (
                            <div
                              key={task.id}
                              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 group"
                            >
                              <div className="flex items-start gap-3 min-w-0">
                                <button
                                  type="button"
                                  onClick={() => onToggleTask(task.id)}
                                  aria-label={
                                    task.completed
                                      ? `Mark ${task.title} incomplete`
                                      : `Complete ${task.title}`
                                  }
                                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                                    task.completed
                                      ? 'bg-[#5F7A61] border-[#5F7A61] dark:bg-[#7E9E80] dark:border-[#7E9E80] text-white dark:text-[#191512]'
                                      : 'border-[#C9BCAE] dark:border-[#544940] hover:border-[#C26D4E]'
                                  }`}
                                >
                                  {task.completed && (
                                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                  )}
                                </button>
                                <div className="min-w-0">
                                  <p
                                    className={`text-sm leading-snug ${
                                      task.completed
                                        ? 'line-through text-[#8A7767] dark:text-[#8E8174]'
                                        : 'text-[#3A2E28] dark:text-[#EDE6DC]'
                                    }`}
                                  >
                                    {task.title}
                                  </p>
                                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#8A7767] dark:text-[#A59789] mt-0.5">
                                    {subject && tone && (
                                      <span className={tone.text}>{subject.code}</span>
                                    )}
                                    {task.isMustDo && (
                                      <>
                                        {subject && <span aria-hidden="true">·</span>}
                                        <span className="text-[#B5593B] dark:text-[#DF896A]">
                                          Must-Do
                                        </span>
                                      </>
                                    )}
                                    {task.estimatedMinutes && (
                                      <>
                                        {(subject || task.isMustDo) && (
                                          <span aria-hidden="true">·</span>
                                        )}
                                        <span className="font-mono-num">
                                          {task.estimatedMinutes}m
                                        </span>
                                      </>
                                    )}
                                    {task.rolledOverFrom && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span>Carried forward</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1 pl-8 sm:pl-0 shrink-0">
                                <select
                                  aria-label={`Move ${task.title} to time block`}
                                  value={task.block}
                                  onChange={(e) =>
                                    onMoveTaskBlock(task.id, e.target.value as TimeBlock)
                                  }
                                  className="px-2 py-1 text-xs rounded-lg bg-transparent hover:bg-[#F2EBE0] dark:hover:bg-[#2E2722] text-[#7D6B5D] dark:text-[#A99D90] cursor-pointer focus:outline-none"
                                >
                                  <option value="morning">Morning</option>
                                  <option value="afternoon">Afternoon</option>
                                  <option value="evening">Evening</option>
                                </select>

                                <button
                                  type="button"
                                  onClick={() => setLinkedTaskId(task.id)}
                                  title="Focus on this task"
                                  aria-label={`Link ${task.title} to focus timer`}
                                  className={`min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                                    linkedTaskId === task.id
                                      ? 'text-[#B5593B] dark:text-[#DF896A] bg-[#C26D4E]/10'
                                      : 'text-[#8A7767] dark:text-[#A59789] hover:bg-[#F2EBE0] dark:hover:bg-[#2E2722]'
                                  }`}
                                >
                                  <Timer className="w-3.5 h-3.5" />
                                </button>

                                {(task.isMustDo || mustDos.length < 3) && (
                                  <button
                                    type="button"
                                    onClick={() => onToggleMustDo(task.id)}
                                    title={
                                      task.isMustDo
                                        ? 'Unpin from Top 3'
                                        : 'Promote to Top 3 Must-Dos'
                                    }
                                    aria-label={
                                      task.isMustDo
                                        ? `Unpin ${task.title} from Top 3`
                                        : `Promote ${task.title} to Top 3`
                                    }
                                    className={`min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                                      task.isMustDo
                                        ? 'text-[#C26D4E] dark:text-[#D68262]'
                                        : 'text-[#8A7767] dark:text-[#A59789] hover:bg-[#F2EBE0] dark:hover:bg-[#2E2722]'
                                    }`}
                                  >
                                    <Star
                                      className={`w-3.5 h-3.5 ${
                                        task.isMustDo ? 'fill-current' : ''
                                      }`}
                                    />
                                  </button>
                                )}

                                {!task.completed && (
                                  <button
                                    type="button"
                                    onClick={() => onMoveToTomorrow(task.id)}
                                    title="Move to Tomorrow"
                                    className="px-2 py-1 rounded-lg text-xs text-[#7D6B5D] dark:text-[#A99D90] hover:text-[#B5593B] dark:hover:text-[#DF896A] hover:bg-[#F2EBE0] dark:hover:bg-[#2E2722] transition-colors cursor-pointer whitespace-nowrap"
                                  >
                                    Tomorrow
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => onDeleteTask(task.id)}
                                  aria-label={`Delete ${task.title}`}
                                  className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#9C8B7C] dark:text-[#84776B] hover:text-[#B94A3E] dark:hover:text-[#E27B6F] hover:bg-[#F2EBE0] dark:hover:bg-[#2E2722] transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Inline quick add */}
                    <form
                      onSubmit={(e) => handleAddBlockTask(block, e)}
                      className="mt-3 pt-3 border-t border-[#F3ECE1] dark:border-[#2D2621] flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
                    >
                      <input
                        type="text"
                        value={blockDrafts[block]}
                        onChange={(e) =>
                          setBlockDrafts((prev) => ({ ...prev, [block]: e.target.value }))
                        }
                        placeholder={`Add to ${meta.title.toLowerCase()}...`}
                        className="flex-1 px-3 py-2 text-sm rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28] text-[#3A2E28] dark:text-[#EDE6DC] placeholder:text-[#A39383] focus:outline-none focus:ring-2 focus:ring-[#C26D4E]/35"
                      />
                      <select
                        aria-label={`Subject for ${meta.title} task`}
                        value={blockSubjects[block]}
                        onChange={(e) =>
                          setBlockSubjects((prev) => ({ ...prev, [block]: e.target.value }))
                        }
                        className="px-3 py-2 text-xs rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28] text-[#6E5A4F] dark:text-[#B9ACA0]"
                      >
                        <option value="">General</option>
                        {subjects.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.code}
                          </option>
                        ))}
                      </select>
                      <button
                        type="submit"
                        disabled={!blockDrafts[block].trim()}
                        className="min-h-[38px] px-4 py-2 rounded-xl bg-[#EFE7DA] dark:bg-[#312A24] hover:bg-[#E5DAC8] dark:hover:bg-[#3D342D] text-[#3A2E28] dark:text-[#EDE6DC] text-xs font-medium disabled:opacity-45 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </form>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Companion Column: Focus Timer + Quick Brain Dump */}
        <div className="xl:col-span-4 space-y-6">
          <FocusTimer
            subjects={subjects}
            todayTasks={todayTasks}
            linkedTaskId={linkedTaskId}
            onSelectLinkedTask={setLinkedTaskId}
            onLogStudySession={onLogStudySession}
          />

          {/* Quick Brain Dump */}
          <section
            aria-labelledby="brain-dump-heading"
            className="rounded-2xl bg-[#FFFDF9] dark:bg-[#231E1A] border border-[#E6DDD0] dark:border-[#362E28] p-5 sm:p-6 shadow-[0_2px_10px_rgba(74,59,50,0.03)]"
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-2">
                <Coffee className="w-4 h-4 text-[#7A5B49] dark:text-[#C4A592]" />
                <h2
                  id="brain-dump-heading"
                  className="text-xl font-medium text-[#3A2E28] dark:text-[#EDE6DC]"
                >
                  Quick Brain Dump
                </h2>
              </div>
              <span className="text-xs font-mono-num text-[#8A7767] dark:text-[#A59789]">
                {brainDump.length}
              </span>
            </div>
            <p className="text-xs text-[#7D6B5D] dark:text-[#A99D90] mb-4">
              Park stray thoughts while studying and sort them once you surface.
            </p>

            <form onSubmit={handleBrainDumpSubmit} className="flex gap-2 mb-4">
              <input
                type="text"
                value={dumpInput}
                onChange={(e) => setDumpInput(e.target.value)}
                placeholder="Jot down a stray thought..."
                className="flex-1 min-w-0 px-3 py-2 text-sm rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28] text-[#3A2E28] dark:text-[#EDE6DC] placeholder:text-[#A39383] focus:outline-none focus:ring-2 focus:ring-[#C26D4E]/35"
              />
              <button
                type="submit"
                disabled={!dumpInput.trim()}
                className="px-3.5 py-2 rounded-xl bg-[#4A3B32] dark:bg-[#EDE6DC] text-[#FAF7F2] dark:text-[#191512] text-xs font-medium disabled:opacity-40 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
              >
                Jot
              </button>
            </form>

            {sortNotice && (
              <p className="text-xs text-[#4D6A50] dark:text-[#8FB292] mb-3 font-medium">
                {sortNotice}
              </p>
            )}

            <div className="divide-y divide-[#F3ECE1] dark:divide-[#2D2621]">
              {brainDump.length === 0 ? (
                <p className="py-4 text-xs text-[#8A7767] dark:text-[#A59789]">
                  Scratchpad clear. Keep your mind light.
                </p>
              ) : (
                brainDump.map((item) => (
                  <div key={item.id} className="py-3 space-y-2">
                    <p className="text-sm text-[#3A2E28] dark:text-[#EDE6DC] leading-relaxed">
                      {item.text}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          onSortBrainDumpToFlow(item);
                          triggerSortNotice('Moved to Afternoon Flow');
                        }}
                        className="inline-flex items-center gap-1 text-[#B5593B] dark:text-[#DF896A] hover:underline cursor-pointer"
                      >
                        <ArrowRight className="w-3 h-3" />
                        <span>To Flow</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSortBrainDumpToNote(item);
                          triggerSortNotice('Saved to Personal Notes');
                        }}
                        className="inline-flex items-center gap-1 text-[#4D6A50] dark:text-[#8FB292] hover:underline cursor-pointer"
                      >
                        <BookOpen className="w-3 h-3" />
                        <span>To Notes</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSortBrainDumpToTomorrow(item);
                          triggerSortNotice('Moved to Tomorrow');
                        }}
                        className="text-[#7D6B5D] dark:text-[#A99D90] hover:underline cursor-pointer"
                      >
                        Tomorrow
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteBrainDump(item.id)}
                        className="ml-auto text-[#9C8B7C] dark:text-[#84776B] hover:text-[#B94A3E] dark:hover:text-[#E27B6F] cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
