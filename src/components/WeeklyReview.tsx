import React, { useMemo } from 'react';
import { ArrowRight, CalendarDays, Check, RotateCcw, Sunrise } from 'lucide-react';
import {
  ClassEvent,
  Habit,
  PlannerTask,
  StudyDeadline,
  StudySession,
  Subject,
} from '../types/planner';
import {
  formatHoursMinutes,
  formatShortDate,
  getCurrentWeekDays,
  getOffsetDateStr,
} from '../utils/dateUtils';
import { SUBJECT_TONES } from '../utils/tones';

interface WeeklyReviewProps {
  tasks: PlannerTask[];
  subjects: Subject[];
  deadlines: StudyDeadline[];
  studySessions: StudySession[];
  habits: Habit[];
  weeklyClasses: ClassEvent[];
  onMoveToTomorrow: (taskId: string) => void;
  onMoveAllUnfinishedToTomorrow: () => void;
  onBringToToday: (taskId: string) => void;
  onToggleTask: (taskId: string) => void;
  onToggleHabitDate: (habitId: string, dateStr: string) => void;
}

export const WeeklyReview: React.FC<WeeklyReviewProps> = ({
  tasks,
  subjects,
  deadlines,
  studySessions,
  habits,
  weeklyClasses,
  onMoveToTomorrow,
  onMoveAllUnfinishedToTomorrow,
  onBringToToday,
  onToggleTask,
  onToggleHabitDate,
}) => {
  const todayStr = getOffsetDateStr(0);
  const tomorrowStr = getOffsetDateStr(1);
  const weekDays = useMemo(() => getCurrentWeekDays(), []);
  const weekDateSet = useMemo(() => new Set(weekDays.map((d) => d.dateStr)), [weekDays]);

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  // Unfinished tasks from today or earlier
  const unfinishedTasks = useMemo(
    () =>
      tasks.filter((t) => !t.completed && t.dateStr <= todayStr),
    [tasks, todayStr]
  );

  const tomorrowTasks = useMemo(
    () => tasks.filter((t) => t.dateStr === tomorrowStr),
    [tasks, tomorrowStr]
  );

  // Study balance per subject this week
  const studyBalance = useMemo(() => {
    const minsMap = new Map<string, number>();
    for (const s of studySessions) {
      if (weekDateSet.has(s.dateStr)) {
        minsMap.set(s.subjectId, (minsMap.get(s.subjectId) ?? 0) + s.minutes);
      }
    }
    return subjects.map((sub) => {
      const mins = minsMap.get(sub.id) ?? 0;
      const goalMins = sub.weeklyGoalHours * 60;
      return {
        subject: sub,
        minutes: mins,
        pct: Math.min(100, Math.round((mins / goalMins) * 100)),
      };
    });
  }, [subjects, studySessions, weekDateSet]);

  const totalWeekStudyMinutes = useMemo(
    () => studyBalance.reduce((acc, row) => acc + row.minutes, 0),
    [studyBalance]
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E6DDD0] dark:border-[#362E28]">
        <div>
          <p className="text-xs font-medium text-[#7D6B5D] dark:text-[#A99D90] mb-1">
            {formatShortDate(weekDays[0].dateStr)} – {formatShortDate(weekDays[6].dateStr)}
          </p>
          <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#3A2E28] dark:text-[#EDE6DC]">
            Weekly Review &amp; Rollover
          </h1>
        </div>
        <div className="flex items-center gap-3 text-xs text-[#6E5A4F] dark:text-[#B9ACA0] tabular-nums">
          <span>{formatHoursMinutes(totalWeekStudyMinutes)} studied</span>
          <span aria-hidden="true">·</span>
          <span>{unfinishedTasks.length} open tasks</span>
          <span aria-hidden="true">·</span>
          <span>{tomorrowTasks.length} queued tomorrow</span>
        </div>
      </header>

      {/* Guilt-Free Rollover Banner & Section */}
      <section
        aria-labelledby="rollover-heading"
        className="rounded-2xl bg-[#FFFDF9] dark:bg-[#231E1A] border border-[#E6DDD0] dark:border-[#362E28] p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EFE7DA] dark:border-[#302923]">
          <div>
            <div className="flex items-center gap-2">
              <Sunrise className="w-4 h-4 text-[#B5593B] dark:text-[#DF896A]" />
              <h2
                id="rollover-heading"
                className="text-xl font-medium text-[#3A2E28] dark:text-[#EDE6DC]"
              >
                Guilt-Free Rollover
              </h2>
            </div>
            <p className="text-xs text-[#7D6B5D] dark:text-[#A99D90] mt-1">
              Unfinished tasks aren&apos;t failures — carry forward what matters and let the rest go gently.
            </p>
          </div>

          {unfinishedTasks.length > 0 && (
            <button
              type="button"
              onClick={onMoveAllUnfinishedToTomorrow}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#C26D4E] hover:bg-[#B15E40] dark:bg-[#D68262] dark:hover:bg-[#C67253] text-white dark:text-[#191512] text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Move All Unfinished to Tomorrow</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Open Tasks */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[#3A2E28] dark:text-[#EDE6DC]">
              Still open today ({unfinishedTasks.length})
            </h3>
            <div className="divide-y divide-[#F3ECE1] dark:divide-[#2D2621]">
              {unfinishedTasks.length === 0 ? (
                <p className="py-5 text-sm text-[#5F7A61] dark:text-[#8FB292]">
                  All caught up — nothing left waiting on today&apos;s desk.
                </p>
              ) : (
                unfinishedTasks.map((task) => {
                  const sub = task.subjectId ? subjectMap.get(task.subjectId) : undefined;
                  const tone = sub ? SUBJECT_TONES[sub.tone] : null;
                  return (
                    <div
                      key={task.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <button
                          type="button"
                          onClick={() => onToggleTask(task.id)}
                          aria-label={`Complete ${task.title}`}
                          className="mt-0.5 w-5 h-5 rounded-md border border-[#C9BCAE] dark:border-[#544940] hover:border-[#5F7A61] shrink-0 cursor-pointer"
                        />
                        <div className="min-w-0">
                          <p className="text-sm text-[#3A2E28] dark:text-[#EDE6DC] truncate">
                            {task.title}
                          </p>
                          <p className="text-xs text-[#8A7767] dark:text-[#A59789]">
                            <span className="capitalize">{task.block}</span>
                            {sub && tone && (
                              <>
                                <span aria-hidden="true"> · </span>
                                <span className={tone.text}>{sub.code}</span>
                              </>
                            )}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onMoveToTomorrow(task.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#EFE7DA] dark:bg-[#312A24] hover:bg-[#E5DAC8] dark:hover:bg-[#3D342D] text-xs font-medium text-[#3A2E28] dark:text-[#EDE6DC] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Move to Tomorrow
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Tomorrow Queue */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[#3A2E28] dark:text-[#EDE6DC]">
              Tomorrow&apos;s Preview ({tomorrowTasks.length})
            </h3>
            <div className="divide-y divide-[#F3ECE1] dark:divide-[#2D2621]">
              {tomorrowTasks.length === 0 ? (
                <p className="py-5 text-xs text-[#8A7767] dark:text-[#A59789]">
                  Tomorrow is an open page. Move unfinished items over whenever you&apos;re ready to close the day.
                </p>
              ) : (
                tomorrowTasks.map((task) => {
                  const sub = task.subjectId ? subjectMap.get(task.subjectId) : undefined;
                  const tone = sub ? SUBJECT_TONES[sub.tone] : null;
                  return (
                    <div
                      key={task.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm text-[#3A2E28] dark:text-[#EDE6DC] truncate">
                          {task.title}
                        </p>
                        <p className="text-xs text-[#8A7767] dark:text-[#A59789]">
                          <span className="capitalize">{task.block}</span>
                          {sub && tone && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span className={tone.text}>{sub.code}</span>
                            </>
                          )}
                          {task.rolledOverFrom && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span>Rolled over</span>
                            </>
                          )}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onBringToToday(task.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-[#7D6B5D] dark:text-[#A99D90] hover:bg-[#F2EBE0] dark:hover:bg-[#2E2722] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Back to Today</span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Weekly Classes & Deadlines Grid */}
      <section aria-labelledby="week-overview-heading" className="space-y-3">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-[#7A5B49] dark:text-[#C4A592]" />
          <h2
            id="week-overview-heading"
            className="text-xl font-medium text-[#3A2E28] dark:text-[#EDE6DC]"
          >
            Classes &amp; Deadlines This Week
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {weekDays.map((day) => {
            const dayClasses = weeklyClasses.filter(
              (c) => c.dayOfWeek === day.dayIndex
            );
            const dayDeadlines = deadlines.filter(
              (d) => d.dueDateStr === day.dateStr
            );

            return (
              <div
                key={day.dateStr}
                className={`rounded-2xl p-3.5 border flex flex-col gap-3 min-h-[156px] ${
                  day.isToday
                    ? 'bg-[#FFFDF9] dark:bg-[#27211C] border-[#C26D4E] dark:border-[#D68262]'
                    : 'bg-[#FFFDF9] dark:bg-[#231E1A] border-[#E6DDD0] dark:border-[#362E28]'
                }`}
              >
                <div className="flex items-baseline justify-between pb-2 border-b border-[#EFE7DA] dark:border-[#302923]">
                  <span
                    className={`text-xs font-semibold ${
                      day.isToday
                        ? 'text-[#B5593B] dark:text-[#DF896A]'
                        : 'text-[#6E5A4F] dark:text-[#B9ACA0]'
                    }`}
                  >
                    {day.shortDay}
                  </span>
                  <span className="font-mono-num text-xs text-[#8A7767] dark:text-[#A59789]">
                    {day.dayNum}
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  {dayClasses.map((cls) => {
                    const sub = subjectMap.get(cls.subjectId);
                    const tone = sub ? SUBJECT_TONES[sub.tone] : null;
                    return (
                      <div key={cls.id} className="space-y-0.5">
                        <p className={`font-medium ${tone ? tone.text : ''}`}>
                          {sub?.code ?? cls.title}
                        </p>
                        <p className="text-[#7D6B5D] dark:text-[#A99D90] font-mono-num">
                          {cls.timeLabel}
                        </p>
                      </div>
                    );
                  })}

                  {dayDeadlines.map((dl) => (
                    <div
                      key={dl.id}
                      className="pt-1.5 border-t border-[#F3ECE1] dark:border-[#2D2621]"
                    >
                      <p
                        className={`font-medium leading-snug ${
                          dl.completed
                            ? 'line-through text-[#8A7767]'
                            : 'text-[#B5593B] dark:text-[#DF896A]'
                        }`}
                      >
                        Due: {dl.title}
                      </p>
                    </div>
                  ))}

                  {dayClasses.length === 0 && dayDeadlines.length === 0 && (
                    <p className="text-[#A39383] dark:text-[#786C60]">Open study day</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Study Balance + Weekly Habits Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Study Balance */}
        <section className="lg:col-span-5 rounded-2xl bg-[#FFFDF9] dark:bg-[#231E1A] border border-[#E6DDD0] dark:border-[#362E28] p-5 sm:p-6 space-y-4">
          <div className="pb-3 border-b border-[#EFE7DA] dark:border-[#302923]">
            <h2 className="text-xl font-medium text-[#3A2E28] dark:text-[#EDE6DC]">
              Study Balance
            </h2>
            <p className="text-xs text-[#7D6B5D] dark:text-[#A99D90] mt-0.5">
              Weekly focus hours compared against your gentle target per subject.
            </p>
          </div>

          <div className="space-y-4">
            {studyBalance.map(({ subject, minutes, pct }) => {
              const tone = SUBJECT_TONES[subject.tone];
              return (
                <div key={subject.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#3A2E28] dark:text-[#EDE6DC]">
                      <span className={tone.text}>{subject.code}</span> · {subject.name}
                    </span>
                    <span className="font-mono-num text-[#6E5A4F] dark:text-[#B9ACA0]">
                      {formatHoursMinutes(minutes)} / {subject.weeklyGoalHours}h
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#EFE7DA] dark:bg-[#322B25] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${tone.bar} transition-all duration-300`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Weekly Habits Grid */}
        <section className="lg:col-span-7 rounded-2xl bg-[#FFFDF9] dark:bg-[#231E1A] border border-[#E6DDD0] dark:border-[#362E28] p-5 sm:p-6 space-y-4 overflow-x-auto">
          <div className="pb-3 border-b border-[#EFE7DA] dark:border-[#302923]">
            <h2 className="text-xl font-medium text-[#3A2E28] dark:text-[#EDE6DC]">
              Habits at a Glance
            </h2>
            <p className="text-xs text-[#7D6B5D] dark:text-[#A99D90] mt-0.5">
              Tap any day cell to adjust your weekly habit record.
            </p>
          </div>

          <table className="w-full min-w-[460px] text-left border-collapse">
            <thead>
              <tr className="text-xs text-[#7D6B5D] dark:text-[#A99D90]">
                <th className="pb-3 font-medium">Habit</th>
                {weekDays.map((d) => (
                  <th
                    key={d.dateStr}
                    className={`pb-3 text-center font-medium ${
                      d.isToday ? 'text-[#B5593B] dark:text-[#DF896A]' : ''
                    }`}
                  >
                    {d.shortDay}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3ECE1] dark:divide-[#2D2621]">
              {habits.map((habit) => (
                <tr key={habit.id}>
                  <td className="py-3 pr-3 text-sm text-[#3A2E28] dark:text-[#EDE6DC]">
                    {habit.name}
                  </td>
                  {weekDays.map((day) => {
                    const checked = habit.completedDates.includes(day.dateStr);
                    return (
                      <td key={day.dateStr} className="py-2 text-center">
                        <button
                          type="button"
                          onClick={() => onToggleHabitDate(habit.id, day.dateStr)}
                          aria-label={`${habit.name} on ${day.shortDay}`}
                          className={`w-7 h-7 rounded-lg border inline-flex items-center justify-center transition-colors cursor-pointer ${
                            checked
                              ? 'bg-[#5F7A61] border-[#5F7A61] dark:bg-[#7E9E80] dark:border-[#7E9E80] text-white dark:text-[#191512]'
                              : 'border-[#DDD2C2] dark:border-[#433A32] hover:border-[#5F7A61]'
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
};
