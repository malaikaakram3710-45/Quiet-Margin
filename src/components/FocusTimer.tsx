import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { PlannerTask, Subject } from '../types/planner';
import { playGentleChime } from '../utils/chime';

interface FocusTimerProps {
  subjects: Subject[];
  todayTasks: PlannerTask[];
  linkedTaskId: string;
  onSelectLinkedTask: (taskId: string) => void;
  onLogStudySession: (subjectId: string, minutes: number, taskTitle?: string) => void;
}

type Preset = '25/5' | '50/10';
type Phase = 'focus' | 'break';

export const FocusTimer: React.FC<FocusTimerProps> = ({
  subjects,
  todayTasks,
  linkedTaskId,
  onSelectLinkedTask,
  onLogStudySession,
}) => {
  const [preset, setPreset] = useState<Preset>('25/5');
  const [phase, setPhase] = useState<Phase>('focus');
  const [isRunning, setIsRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [customSubjectId, setCustomSubjectId] = useState<string>(subjects[0]?.id ?? '');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const focusMinutes = preset === '25/5' ? 25 : 50;
  const breakMinutes = preset === '25/5' ? 5 : 10;
  const totalSeconds = (phase === 'focus' ? focusMinutes : breakMinutes) * 60;

  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const intervalRef = useRef<number | null>(null);

  const linkedTask = useMemo(
    () => todayTasks.find((t) => t.id === linkedTaskId) ?? null,
    [todayTasks, linkedTaskId]
  );

  const activeSubjectId = linkedTask?.subjectId || customSubjectId || subjects[0]?.id || '';
  const activeSubject = subjects.find((s) => s.id === activeSubjectId);

  useEffect(() => {
    setIsRunning(false);
    setSecondsLeft((phase === 'focus' ? focusMinutes : breakMinutes) * 60);
  }, [preset, phase, focusMinutes, breakMinutes]);

  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          if (soundEnabled) playGentleChime();
          if (phase === 'focus' && activeSubjectId) {
            onLogStudySession(
              activeSubjectId,
              focusMinutes,
              linkedTask ? linkedTask.title : 'Focus Timer Session'
            );
            setStatusNotice(`Logged ${focusMinutes}m to ${activeSubject?.code ?? 'Study Log'}`);
            setPhase('break');
          } else {
            setStatusNotice('Break complete — ready when you are.');
            setPhase('focus');
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning, phase, soundEnabled, activeSubjectId, focusMinutes, linkedTask, activeSubject?.code, onLogStudySession]);

  useEffect(() => {
    if (!statusNotice) return;
    const t = window.setTimeout(() => setStatusNotice(null), 4000);
    return () => window.clearTimeout(t);
  }, [statusNotice]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const progress = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - progress);

  const handleLogEarly = () => {
    if (!activeSubjectId) return;
    const elapsedSeconds = totalSeconds - secondsLeft;
    const loggedMinutes = Math.max(5, Math.round(elapsedSeconds / 60) || focusMinutes);
    onLogStudySession(
      activeSubjectId,
      loggedMinutes,
      linkedTask ? linkedTask.title : 'Focus Session'
    );
    setIsRunning(false);
    setSecondsLeft(totalSeconds);
    setStatusNotice(`Logged ${loggedMinutes}m to ${activeSubject?.code ?? 'Study Log'}`);
  };

  return (
    <section
      aria-label="Focus Timer"
      className="rounded-2xl bg-[#FFFDF9] dark:bg-[#231E1A] border border-[#E6DDD0] dark:border-[#362E28] p-5 sm:p-6 shadow-[0_2px_10px_rgba(74,59,50,0.03)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-xl font-medium text-[#3A2E28] dark:text-[#EDE6DC]">
            Focus Timer
          </h2>
          <p className="text-xs text-[#7D6B5D] dark:text-[#A99D90] mt-0.5">
            {phase === 'focus' ? 'Uninterrupted study block' : 'Rest eyes & stretch'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Timer preset"
            className="flex items-center p-1 rounded-lg bg-[#F2EBE0] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28]"
          >
            <button
              type="button"
              onClick={() => setPreset('25/5')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                preset === '25/5'
                  ? 'bg-[#FFFDF9] dark:bg-[#2E2722] text-[#3A2E28] dark:text-[#EDE6DC] shadow-xs'
                  : 'text-[#7D6B5D] dark:text-[#A99D90] hover:text-[#3A2E28] dark:hover:text-[#EDE6DC]'
              }`}
            >
              25 / 5
            </button>
            <button
              type="button"
              onClick={() => setPreset('50/10')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                preset === '50/10'
                  ? 'bg-[#FFFDF9] dark:bg-[#2E2722] text-[#3A2E28] dark:text-[#EDE6DC] shadow-xs'
                  : 'text-[#7D6B5D] dark:text-[#A99D90] hover:text-[#3A2E28] dark:hover:text-[#EDE6DC]'
              }`}
            >
              50 / 10
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            aria-label={soundEnabled ? 'Mute chime' : 'Enable chime'}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#7D6B5D] dark:text-[#A99D90] hover:bg-[#F2EBE0] dark:hover:bg-[#2E2722] transition-colors cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Ring + Time */}
      <div className="flex flex-col items-center py-2">
        <div className="relative w-36 h-36 flex items-center justify-center">
          <svg className="w-36 h-36 -rotate-90" viewBox="0 0 128 128" aria-hidden="true">
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              className="text-[#EDE4D6] dark:text-[#332B25]"
            />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeOffset}
              className={`transition-[stroke-dashoffset] duration-300 ${
                phase === 'focus'
                  ? 'text-[#C26D4E] dark:text-[#D68262]'
                  : 'text-[#5F7A61] dark:text-[#7E9E80]'
              }`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono-num text-3xl font-medium tracking-tight text-[#3A2E28] dark:text-[#EDE6DC]">
              {formattedTime}
            </span>
            <span className="text-xs text-[#7D6B5D] dark:text-[#A99D90] mt-0.5">
              {phase === 'focus' ? 'Focus' : 'Break'}
            </span>
          </div>
        </div>

        {/* Phase switcher */}
        <div className="flex items-center gap-4 mt-3 text-xs">
          <button
            type="button"
            onClick={() => setPhase('focus')}
            className={`pb-0.5 transition-colors cursor-pointer whitespace-nowrap ${
              phase === 'focus'
                ? 'text-[#B5593B] dark:text-[#DF896A] font-semibold border-b border-[#B5593B] dark:border-[#DF896A]'
                : 'text-[#7D6B5D] dark:text-[#A99D90] hover:text-[#3A2E28] dark:hover:text-[#EDE6DC]'
            }`}
          >
            Focus ({focusMinutes}m)
          </button>
          <button
            type="button"
            onClick={() => setPhase('break')}
            className={`pb-0.5 transition-colors cursor-pointer whitespace-nowrap ${
              phase === 'break'
                ? 'text-[#4D6A50] dark:text-[#8FB292] font-semibold border-b border-[#4D6A50] dark:border-[#8FB292]'
                : 'text-[#7D6B5D] dark:text-[#A99D90] hover:text-[#3A2E28] dark:hover:text-[#EDE6DC]'
            }`}
          >
            Break ({breakMinutes}m)
          </button>
        </div>

        {/* Main controls */}
        <div className="flex items-center gap-2.5 mt-4 w-full">
          <button
            type="button"
            onClick={() => setIsRunning((r) => !r)}
            className="flex-1 min-h-[42px] px-4 py-2 rounded-xl bg-[#C26D4E] hover:bg-[#B15E40] dark:bg-[#D68262] dark:hover:bg-[#C67253] text-white dark:text-[#1B1512] font-medium text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isRunning ? 'Pause' : 'Start Focus'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIsRunning(false);
              setSecondsLeft(totalSeconds);
            }}
            aria-label="Reset timer"
            className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border border-[#E6DDD0] dark:border-[#362E28] text-[#6E5A4F] dark:text-[#B9ACA0] hover:bg-[#F2EBE0] dark:hover:bg-[#2E2722] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Task & Subject Linking */}
      <div className="mt-5 pt-4 border-t border-[#EFE7DA] dark:border-[#302923] space-y-3">
        <div>
          <label
            htmlFor="focus-task-select"
            className="block text-xs font-medium text-[#6E5A4F] dark:text-[#B9ACA0] mb-1.5"
          >
            Linked study task
          </label>
          <select
            id="focus-task-select"
            value={linkedTaskId}
            onChange={(e) => onSelectLinkedTask(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28] text-[#3A2E28] dark:text-[#EDE6DC] focus:outline-none focus:ring-2 focus:ring-[#C26D4E]/35"
          >
            <option value="">General study session</option>
            {todayTasks.map((task) => (
              <option key={task.id} value={task.id}>
                {task.completed ? '✓ ' : ''}
                {task.title}
              </option>
            ))}
          </select>
        </div>

        {!linkedTask?.subjectId && subjects.length > 0 && (
          <div>
            <label
              htmlFor="focus-subject-select"
              className="block text-xs font-medium text-[#6E5A4F] dark:text-[#B9ACA0] mb-1.5"
            >
              Log hours toward subject
            </label>
            <select
              id="focus-subject-select"
              value={customSubjectId}
              onChange={(e) => setCustomSubjectId(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28] text-[#3A2E28] dark:text-[#EDE6DC] focus:outline-none focus:ring-2 focus:ring-[#C26D4E]/35"
            >
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.code} — {sub.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {phase === 'focus' && activeSubject && (
          <button
            type="button"
            onClick={handleLogEarly}
            className="w-full min-h-[38px] px-3 py-2 rounded-xl border border-[#D8CEBE] dark:border-[#3D342D] text-xs font-medium text-[#5C4B41] dark:text-[#CFC3B6] hover:bg-[#F2EBE0] dark:hover:bg-[#2E2722] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Check className="w-3.5 h-3.5 text-[#5F7A61] dark:text-[#8FB292]" />
            <span>Complete &amp; log to {activeSubject.code}</span>
          </button>
        )}

        {statusNotice && (
          <p className="text-xs text-[#4D6A50] dark:text-[#8FB292] text-center font-medium">
            {statusNotice}
          </p>
        )}
      </div>
    </section>
  );
};
