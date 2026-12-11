import React, { useMemo, useState } from 'react';
import { BookMarked, Calendar, Check, Clock, Folder, Plus, Trash2 } from 'lucide-react';
import {
  DeadlineKind,
  RevisionTopic,
  StudyDeadline,
  StudySession,
  Subject,
  SubjectTone,
} from '../types/planner';
import {
  formatGentleCountdown,
  formatHoursMinutes,
  formatShortDate,
  getCurrentWeekDays,
  getDaysDifference,
  getOffsetDateStr,
} from '../utils/dateUtils';
import { SUBJECT_TONES } from '../utils/tones';

interface StudyHubProps {
  subjects: Subject[];
  deadlines: StudyDeadline[];
  revisionTopics: RevisionTopic[];
  studySessions: StudySession[];
  onAddSubject: (subject: Omit<Subject, 'id'>) => void;
  onDeleteSubject: (id: string) => void;
  onAddDeadline: (deadline: Omit<StudyDeadline, 'id' | 'completed'>) => void;
  onToggleDeadline: (id: string) => void;
  onDeleteDeadline: (id: string) => void;
  onAddRevisionTopic: (subjectId: string, title: string) => void;
  onToggleRevisionTopic: (id: string) => void;
  onDeleteRevisionTopic: (id: string) => void;
  onLogStudySession: (subjectId: string, minutes: number, taskTitle?: string) => void;
  onDeleteStudySession: (id: string) => void;
}

const DEADLINE_KIND_LABELS: Record<DeadlineKind, string> = {
  exam: 'Exam',
  assignment: 'Assignment',
  reading: 'Reading',
  lab: 'Lab',
};

export const StudyHub: React.FC<StudyHubProps> = ({
  subjects,
  deadlines,
  revisionTopics,
  studySessions,
  onAddSubject,
  onDeleteSubject,
  onAddDeadline,
  onToggleDeadline,
  onDeleteDeadline,
  onAddRevisionTopic,
  onToggleRevisionTopic,
  onDeleteRevisionTopic,
  onLogStudySession,
  onDeleteStudySession,
}) => {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const [showNewSubjectForm, setShowNewSubjectForm] = useState(false);
  const [showNewDeadlineForm, setShowNewDeadlineForm] = useState(false);
  const [showLogSessionForm, setShowLogSessionForm] = useState(false);

  // New subject form state
  const [subCode, setSubCode] = useState('');
  const [subName, setSubName] = useState('');
  const [subInstructor, setSubInstructor] = useState('');
  const [subSchedule, setSubSchedule] = useState('');
  const [subTone, setSubTone] = useState<SubjectTone>('terracotta');
  const [subGoal, setSubGoal] = useState('4');

  // New deadline form state
  const [dlTitle, setDlTitle] = useState('');
  const [dlSubjectId, setDlSubjectId] = useState(subjects[0]?.id ?? '');
  const [dlDate, setDlDate] = useState(getOffsetDateStr(3));
  const [dlKind, setDlKind] = useState<DeadlineKind>('assignment');

  // Revision topic draft
  const [topicDraft, setTopicDraft] = useState('');
  const [topicSubjectId, setTopicSubjectId] = useState(subjects[0]?.id ?? '');

  // Manual study session form
  const [sessSubjectId, setSessSubjectId] = useState(subjects[0]?.id ?? '');
  const [sessMinutes, setSessMinutes] = useState('45');
  const [sessTitle, setSessTitle] = useState('');

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  const weekDateSet = useMemo(
    () => new Set(getCurrentWeekDays().map((d) => d.dateStr)),
    []
  );

  const weeklyMinutesBySubject = useMemo(() => {
    const map = new Map<string, number>();
    for (const session of studySessions) {
      if (weekDateSet.has(session.dateStr)) {
        map.set(session.subjectId, (map.get(session.subjectId) ?? 0) + session.minutes);
      }
    }
    return map;
  }, [studySessions, weekDateSet]);

  const totalWeeklyMinutes = useMemo(() => {
    let sum = 0;
    weeklyMinutesBySubject.forEach((v) => {
      sum += v;
    });
    return sum;
  }, [weeklyMinutesBySubject]);

  const activeSubject =
    selectedSubjectId !== 'all' ? subjectMap.get(selectedSubjectId) ?? null : null;

  const filteredDeadlines = useMemo(() => {
    return deadlines
      .filter((d) => selectedSubjectId === 'all' || d.subjectId === selectedSubjectId)
      .slice()
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return a.dueDateStr.localeCompare(b.dueDateStr);
      });
  }, [deadlines, selectedSubjectId]);

  const filteredTopics = useMemo(() => {
    return revisionTopics.filter(
      (t) => selectedSubjectId === 'all' || t.subjectId === selectedSubjectId
    );
  }, [revisionTopics, selectedSubjectId]);

  const filteredSessions = useMemo(() => {
    return studySessions
      .filter((s) => selectedSubjectId === 'all' || s.subjectId === selectedSubjectId)
      .slice()
      .sort((a, b) => b.dateStr.localeCompare(a.dateStr) || b.createdAt.localeCompare(a.createdAt));
  }, [studySessions, selectedSubjectId]);

  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subCode.trim() || !subName.trim()) return;
    onAddSubject({
      code: subCode.trim().toUpperCase(),
      name: subName.trim(),
      instructor: subInstructor.trim() || 'Independent Study',
      schedule: subSchedule.trim() || 'Flexible',
      tone: subTone,
      weeklyGoalHours: Math.max(1, Number(subGoal) || 4),
    });
    setSubCode('');
    setSubName('');
    setSubInstructor('');
    setSubSchedule('');
    setShowNewSubjectForm(false);
  };

  const handleCreateDeadline = (e: React.FormEvent) => {
    e.preventDefault();
    const targetSub = activeSubject?.id || dlSubjectId || subjects[0]?.id;
    if (!dlTitle.trim() || !targetSub) return;
    onAddDeadline({
      subjectId: targetSub,
      title: dlTitle.trim(),
      dueDateStr: dlDate,
      kind: dlKind,
    });
    setDlTitle('');
    setShowNewDeadlineForm(false);
  };

  const handleCreateTopic = (e: React.FormEvent) => {
    e.preventDefault();
    const targetSub = activeSubject?.id || topicSubjectId || subjects[0]?.id;
    if (!topicDraft.trim() || !targetSub) return;
    onAddRevisionTopic(targetSub, topicDraft.trim());
    setTopicDraft('');
  };

  const handleLogSession = (e: React.FormEvent) => {
    e.preventDefault();
    const targetSub = activeSubject?.id || sessSubjectId || subjects[0]?.id;
    const mins = Math.max(5, Math.min(480, Number(sessMinutes) || 25));
    if (!targetSub) return;
    onLogStudySession(targetSub, mins, sessTitle.trim() || 'Study Session');
    setSessTitle('');
    setShowLogSessionForm(false);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E6DDD0] dark:border-[#362E28]">
        <div>
          <p className="text-xs font-medium text-[#7D6B5D] dark:text-[#A99D90] mb-1">
            Courses, deadlines &amp; deep focus hours
          </p>
          <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#3A2E28] dark:text-[#EDE6DC]">
            Study Hub
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-[#6E5A4F] dark:text-[#B9ACA0] tabular-nums">
            {formatHoursMinutes(totalWeeklyMinutes)} studied this week
          </span>
          <button
            type="button"
            onClick={() => setShowNewSubjectForm((v) => !v)}
            className="min-h-[38px] px-4 py-2 rounded-xl bg-[#4A3B32] dark:bg-[#EDE6DC] text-[#FAF7F2] dark:text-[#191512] text-xs font-medium flex items-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Subject</span>
          </button>
        </div>
      </header>

      {/* New Subject Collapsible Form */}
      {showNewSubjectForm && (
        <form
          onSubmit={handleCreateSubject}
          className="rounded-2xl bg-[#FFFDF9] dark:bg-[#231E1A] border border-[#E6DDD0] dark:border-[#362E28] p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-[#3A2E28] dark:text-[#EDE6DC]">
              Create Subject Folder
            </h2>
            <button
              type="button"
              onClick={() => setShowNewSubjectForm(false)}
              className="text-xs text-[#7D6B5D] dark:text-[#A99D90] hover:underline cursor-pointer"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              type="text"
              required
              value={subCode}
              onChange={(e) => setSubCode(e.target.value)}
              placeholder="Code (e.g. PSYC 210)"
              className="px-3 py-2 text-sm rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28] text-[#3A2E28] dark:text-[#EDE6DC]"
            />
            <input
              type="text"
              required
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
              placeholder="Course title"
              className="sm:col-span-2 px-3 py-2 text-sm rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28] text-[#3A2E28] dark:text-[#EDE6DC]"
            />
            <input
              type="text"
              value={subInstructor}
              onChange={(e) => setSubInstructor(e.target.value)}
              placeholder="Instructor (optional)"
              className="px-3 py-2 text-sm rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28] text-[#3A2E28] dark:text-[#EDE6DC]"
            />
            <input
              type="text"
              value={subSchedule}
              onChange={(e) => setSubSchedule(e.target.value)}
              placeholder="Schedule (e.g. Tue/Thu)"
              className="px-3 py-2 text-sm rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28] text-[#3A2E28] dark:text-[#EDE6DC]"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#7D6B5D] dark:text-[#A99D90]">Folder tone:</span>
                {(['terracotta', 'sage', 'coffee', 'ochre'] as SubjectTone[]).map((tone) => (
                  <button
                    key={tone}
                    type="button"
                    onClick={() => setSubTone(tone)}
                    aria-label={SUBJECT_TONES[tone].label}
                    className={`w-6 h-6 rounded-full ${SUBJECT_TONES[tone].dot} cursor-pointer transition-transform ${
                      subTone === tone ? 'ring-2 ring-offset-2 ring-[#3A2E28] dark:ring-[#EDE6DC] scale-110' : 'opacity-70'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="sub-goal-hours" className="text-xs text-[#7D6B5D] dark:text-[#A99D90]">
                  Weekly goal (hrs):
                </label>
                <input
                  id="sub-goal-hours"
                  type="number"
                  min={1}
                  max={40}
                  step={0.5}
                  value={subGoal}
                  onChange={(e) => setSubGoal(e.target.value)}
                  className="w-20 px-2.5 py-1.5 text-sm font-mono-num rounded-lg bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28]"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#C26D4E] dark:bg-[#D68262] text-white dark:text-[#191512] text-xs font-medium cursor-pointer"
            >
              Save Subject Folder
            </button>
          </div>
        </form>
      )}

      {/* Subject Folders Grid */}
      <section aria-label="Course Folders" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-[#3A2E28] dark:text-[#EDE6DC]">
            Subject Folders
          </h2>
          {selectedSubjectId !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedSubjectId('all')}
              className="text-xs text-[#B5593B] dark:text-[#DF896A] hover:underline cursor-pointer"
            >
              Show all subjects
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {subjects.map((sub) => {
            const tone = SUBJECT_TONES[sub.tone];
            const minsThisWeek = weeklyMinutesBySubject.get(sub.id) ?? 0;
            const goalMins = sub.weeklyGoalHours * 60;
            const pct = Math.min(100, Math.round((minsThisWeek / goalMins) * 100));
            const openDeadlinesCount = deadlines.filter(
              (d) => d.subjectId === sub.id && !d.completed
            ).length;
            const isSelected = selectedSubjectId === sub.id;

            return (
              <div
                key={sub.id}
                onClick={() =>
                  setSelectedSubjectId((prev) => (prev === sub.id ? 'all' : sub.id))
                }
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedSubjectId((prev) => (prev === sub.id ? 'all' : sub.id));
                  }
                }}
                className={`text-left rounded-2xl p-4 border transition-colors cursor-pointer flex flex-col justify-between gap-4 ${
                  isSelected
                    ? 'bg-[#FFFDF9] dark:bg-[#28221D] border-[#C26D4E] dark:border-[#D68262] shadow-[0_2px_12px_rgba(194,109,78,0.1)]'
                    : 'bg-[#FFFDF9] dark:bg-[#231E1A] border-[#E6DDD0] dark:border-[#362E28] hover:border-[#CFC1AE] dark:hover:border-[#4A3F36]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Folder className={`w-4 h-4 ${tone.text}`} />
                      <span className={`text-xs font-semibold ${tone.text}`}>{sub.code}</span>
                    </div>
                    {subjects.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (selectedSubjectId === sub.id) setSelectedSubjectId('all');
                          onDeleteSubject(sub.id);
                        }}
                        aria-label={`Remove ${sub.name}`}
                        className="p-1 rounded-md text-[#A39383] hover:text-[#B94A3E] dark:hover:text-[#E27B6F] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <h3 className="text-base font-semibold text-[#3A2E28] dark:text-[#EDE6DC] leading-snug">
                    {sub.name}
                  </h3>
                  <p className="text-xs text-[#7D6B5D] dark:text-[#A99D90] truncate">
                    {sub.instructor} · {sub.schedule}
                  </p>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-[#EFE7DA] dark:border-[#302923]">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="text-[#6E5A4F] dark:text-[#B9ACA0]">
                      {formatHoursMinutes(minsThisWeek)} / {sub.weeklyGoalHours}h
                    </span>
                    <span className="text-[#8A7767] dark:text-[#A59789]">
                      {openDeadlinesCount} due
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#EFE7DA] dark:bg-[#322B25] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${tone.bar} transition-all duration-300`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main Study Grid: Deadlines + Revision Topics + Session Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left: Deadlines & Revision Topics */}
        <div className="lg:col-span-7 space-y-6">
          {/* Upcoming Deadlines & Exams */}
          <section className="rounded-2xl bg-[#FFFDF9] dark:bg-[#231E1A] border border-[#E6DDD0] dark:border-[#362E28] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EFE7DA] dark:border-[#302923]">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#B5593B] dark:text-[#DF896A]" />
                <h2 className="text-xl font-medium text-[#3A2E28] dark:text-[#EDE6DC]">
                  Upcoming Deadlines &amp; Exams
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowNewDeadlineForm((v) => !v)}
                className="px-3 py-1.5 rounded-lg bg-[#EFE7DA] dark:bg-[#312A24] text-xs font-medium text-[#3A2E28] dark:text-[#EDE6DC] hover:bg-[#E5DAC8] dark:hover:bg-[#3D342D] transition-colors cursor-pointer whitespace-nowrap"
              >
                + Add Deadline
              </button>
            </div>

            {showNewDeadlineForm && (
              <form
                onSubmit={handleCreateDeadline}
                className="py-4 border-b border-[#EFE7DA] dark:border-[#302923] grid grid-cols-1 sm:grid-cols-12 gap-2.5"
              >
                <input
                  type="text"
                  required
                  value={dlTitle}
                  onChange={(e) => setDlTitle(e.target.value)}
                  placeholder="Assignment or exam title..."
                  className="sm:col-span-5 px-3 py-2 text-sm rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28]"
                />
                {!activeSubject && (
                  <select
                    value={dlSubjectId}
                    onChange={(e) => setDlSubjectId(e.target.value)}
                    aria-label="Subject"
                    className="sm:col-span-3 px-2.5 py-2 text-xs rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28]"
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code}
                      </option>
                    ))}
                  </select>
                )}
                <select
                  value={dlKind}
                  onChange={(e) => setDlKind(e.target.value as DeadlineKind)}
                  aria-label="Type"
                  className="sm:col-span-2 px-2.5 py-2 text-xs rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28]"
                >
                  <option value="assignment">Assignment</option>
                  <option value="exam">Exam</option>
                  <option value="reading">Reading</option>
                  <option value="lab">Lab</option>
                </select>
                <input
                  type="date"
                  value={dlDate}
                  onChange={(e) => setDlDate(e.target.value)}
                  aria-label="Due date"
                  className="sm:col-span-2 px-2.5 py-2 text-xs font-mono-num rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28]"
                />
                <div className="sm:col-span-12 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowNewDeadlineForm(false)}
                    className="px-3 py-1.5 text-xs text-[#7D6B5D] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-[#C26D4E] dark:bg-[#D68262] text-white dark:text-[#191512] text-xs font-medium cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </form>
            )}

            <div className="divide-y divide-[#F3ECE1] dark:divide-[#2D2621]">
              {filteredDeadlines.length === 0 ? (
                <p className="py-6 text-sm text-[#8A7767] dark:text-[#A59789]">
                  No deadlines in this folder right now.
                </p>
              ) : (
                filteredDeadlines.map((dl) => {
                  const sub = subjectMap.get(dl.subjectId);
                  const tone = sub ? SUBJECT_TONES[sub.tone] : null;
                  const daysDiff = getDaysDifference(dl.dueDateStr);
                  const countdown = formatGentleCountdown(dl.dueDateStr);
                  const isSoon = !dl.completed && daysDiff <= 2 && daysDiff >= 0;

                  return (
                    <div
                      key={dl.id}
                      className="py-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => onToggleDeadline(dl.id)}
                          aria-label={
                            dl.completed ? `Reopen ${dl.title}` : `Mark ${dl.title} done`
                          }
                          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                            dl.completed
                              ? 'bg-[#5F7A61] border-[#5F7A61] dark:bg-[#7E9E80] dark:border-[#7E9E80] text-white dark:text-[#191512]'
                              : 'border-[#C9BCAE] dark:border-[#544940] hover:border-[#C26D4E]'
                          }`}
                        >
                          {dl.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                        </button>
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-medium leading-snug ${
                              dl.completed
                                ? 'line-through text-[#8A7767] dark:text-[#8E8174]'
                                : 'text-[#3A2E28] dark:text-[#EDE6DC]'
                            }`}
                          >
                            {dl.title}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#7D6B5D] dark:text-[#A99D90] mt-0.5">
                            {sub && tone && <span className={tone.text}>{sub.code}</span>}
                            <span aria-hidden="true">·</span>
                            <span>{DEADLINE_KIND_LABELS[dl.kind]}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-num">{formatShortDate(dl.dueDateStr)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`text-xs font-medium tabular-nums whitespace-nowrap ${
                            dl.completed
                              ? 'text-[#5F7A61] dark:text-[#8FB292]'
                              : isSoon
                              ? 'text-[#B5593B] dark:text-[#DF896A]'
                              : 'text-[#7D6B5D] dark:text-[#A99D90]'
                          }`}
                        >
                          {dl.completed ? 'Done' : countdown}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteDeadline(dl.id)}
                          aria-label={`Delete ${dl.title}`}
                          className="p-1.5 rounded-lg text-[#9C8B7C] hover:text-[#B94A3E] dark:hover:text-[#E27B6F] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* Revision Topics Checklist */}
          <section className="rounded-2xl bg-[#FFFDF9] dark:bg-[#231E1A] border border-[#E6DDD0] dark:border-[#362E28] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EFE7DA] dark:border-[#302923]">
              <div className="flex items-center gap-2">
                <BookMarked className="w-4 h-4 text-[#5F7A61] dark:text-[#8FB292]" />
                <h2 className="text-xl font-medium text-[#3A2E28] dark:text-[#EDE6DC]">
                  Revision Topics
                </h2>
              </div>
              <span className="text-xs font-mono-num text-[#7D6B5D] dark:text-[#A99D90]">
                {filteredTopics.filter((t) => t.mastered).length}/{filteredTopics.length} mastered
              </span>
            </div>

            <div className="divide-y divide-[#F3ECE1] dark:divide-[#2D2621]">
              {filteredTopics.length === 0 ? (
                <p className="py-5 text-sm text-[#8A7767] dark:text-[#A59789]">
                  Add key concepts or chapters you want to revise before exams.
                </p>
              ) : (
                filteredTopics.map((topic) => {
                  const sub = subjectMap.get(topic.subjectId);
                  const tone = sub ? SUBJECT_TONES[sub.tone] : null;
                  return (
                    <div
                      key={topic.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => onToggleRevisionTopic(topic.id)}
                        className="flex items-center gap-3 text-left min-w-0 flex-1 cursor-pointer"
                      >
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            topic.mastered
                              ? 'bg-[#5F7A61] border-[#5F7A61] dark:bg-[#7E9E80] dark:border-[#7E9E80] text-white dark:text-[#191512]'
                              : 'border-[#C9BCAE] dark:border-[#544940]'
                          }`}
                        >
                          {topic.mastered && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                        </span>
                        <span
                          className={`text-sm truncate ${
                            topic.mastered
                              ? 'line-through text-[#8A7767] dark:text-[#8E8174]'
                              : 'text-[#3A2E28] dark:text-[#EDE6DC]'
                          }`}
                        >
                          {topic.title}
                        </span>
                      </button>

                      <div className="flex items-center gap-2 shrink-0">
                        {sub && tone && !activeSubject && (
                          <span className={`text-xs ${tone.text}`}>{sub.code}</span>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteRevisionTopic(topic.id)}
                          aria-label={`Delete topic ${topic.title}`}
                          className="p-1 text-[#9C8B7C] hover:text-[#B94A3E] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={handleCreateTopic}
              className="mt-3 pt-3 border-t border-[#F3ECE1] dark:border-[#2D2621] flex flex-col sm:flex-row gap-2"
            >
              <input
                type="text"
                value={topicDraft}
                onChange={(e) => setTopicDraft(e.target.value)}
                placeholder="Add a revision concept..."
                className="flex-1 px-3 py-2 text-sm rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28]"
              />
              {!activeSubject && (
                <select
                  aria-label="Subject for revision topic"
                  value={topicSubjectId}
                  onChange={(e) => setTopicSubjectId(e.target.value)}
                  className="px-3 py-2 text-xs rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28]"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code}
                    </option>
                  ))}
                </select>
              )}
              <button
                type="submit"
                disabled={!topicDraft.trim()}
                className="px-4 py-2 rounded-xl bg-[#EFE7DA] dark:bg-[#312A24] text-xs font-medium disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                + Add Topic
              </button>
            </form>
          </section>
        </div>

        {/* Right: Weekly Study Balance & Session Log */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-2xl bg-[#FFFDF9] dark:bg-[#231E1A] border border-[#E6DDD0] dark:border-[#362E28] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EFE7DA] dark:border-[#302923]">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#7A5B49] dark:text-[#C4A592]" />
                <h2 className="text-xl font-medium text-[#3A2E28] dark:text-[#EDE6DC]">
                  Study Session Log
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowLogSessionForm((v) => !v)}
                className="px-3 py-1.5 rounded-lg bg-[#EFE7DA] dark:bg-[#312A24] text-xs font-medium text-[#3A2E28] dark:text-[#EDE6DC] hover:bg-[#E5DAC8] dark:hover:bg-[#3D342D] transition-colors cursor-pointer whitespace-nowrap"
              >
                + Log Session
              </button>
            </div>

            {showLogSessionForm && (
              <form
                onSubmit={handleLogSession}
                className="py-4 border-b border-[#EFE7DA] dark:border-[#302923] space-y-2.5"
              >
                <div className="grid grid-cols-2 gap-2">
                  {!activeSubject && (
                    <select
                      aria-label="Subject for logged session"
                      value={sessSubjectId}
                      onChange={(e) => setSessSubjectId(e.target.value)}
                      className="px-3 py-2 text-xs rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28]"
                    >
                      {subjects.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.code} — {s.name}
                        </option>
                      ))}
                    </select>
                  )}
                  <input
                    type="number"
                    min={5}
                    max={480}
                    step={5}
                    value={sessMinutes}
                    onChange={(e) => setSessMinutes(e.target.value)}
                    aria-label="Minutes studied"
                    placeholder="Minutes"
                    className={`px-3 py-2 text-sm font-mono-num rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28] ${
                      activeSubject ? 'col-span-2' : ''
                    }`}
                  />
                </div>
                <input
                  type="text"
                  value={sessTitle}
                  onChange={(e) => setSessTitle(e.target.value)}
                  placeholder="What did you work on? (e.g. Chapter 4 notes)"
                  className="w-full px-3 py-2 text-sm rounded-xl bg-[#FAF7F2] dark:bg-[#191512] border border-[#E6DDD0] dark:border-[#362E28]"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowLogSessionForm(false)}
                    className="px-3 py-1.5 text-xs text-[#7D6B5D] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-[#C26D4E] dark:bg-[#D68262] text-white dark:text-[#191512] text-xs font-medium cursor-pointer"
                  >
                    Record Hours
                  </button>
                </div>
              </form>
            )}

            <div className="divide-y divide-[#F3ECE1] dark:divide-[#2D2621] max-h-[420px] overflow-y-auto pr-1">
              {filteredSessions.length === 0 ? (
                <p className="py-6 text-sm text-[#8A7767] dark:text-[#A59789]">
                  No study sessions recorded yet. Start the Focus Timer on Today&apos;s Desk or log a session above.
                </p>
              ) : (
                filteredSessions.map((sess) => {
                  const sub = subjectMap.get(sess.subjectId);
                  const tone = sub ? SUBJECT_TONES[sub.tone] : null;
                  return (
                    <div
                      key={sess.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm text-[#3A2E28] dark:text-[#EDE6DC] truncate">
                          {sess.taskTitle || 'Focused study'}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-[#7D6B5D] dark:text-[#A99D90] mt-0.5">
                          {sub && tone && <span className={tone.text}>{sub.code}</span>}
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-num">{formatShortDate(sess.dateStr)}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono-num text-xs font-medium text-[#3A2E28] dark:text-[#EDE6DC]">
                          {formatHoursMinutes(sess.minutes)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteStudySession(sess.id)}
                          aria-label="Remove study session"
                          className="p-1 text-[#9C8B7C] hover:text-[#B94A3E] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
