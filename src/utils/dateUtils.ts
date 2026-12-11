export function toDateStr(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getOffsetDateStr(offsetDays: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return toDateStr(d);
}

export function parseDateStr(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function formatLongDate(dateStr: string): string {
  const d = parseDateStr(dateStr);
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function formatShortDate(dateStr: string): string {
  const d = parseDateStr(dateStr);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function getDaysDifference(targetDateStr: string, fromDateStr: string = getOffsetDateStr(0)): number {
  const t = parseDateStr(targetDateStr).getTime();
  const f = parseDateStr(fromDateStr).getTime();
  return Math.round((t - f) / (1000 * 60 * 60 * 24));
}

export function formatGentleCountdown(dueDateStr: string): string {
  const diff = getDaysDifference(dueDateStr);
  if (diff < -1) return `${Math.abs(diff)} days past`;
  if (diff === -1) return 'Yesterday';
  if (diff === 0) return 'Due today';
  if (diff === 1) return 'Tomorrow';
  if (diff <= 7) return `In ${diff} days`;
  return formatShortDate(dueDateStr);
}

export interface WeekDayInfo {
  dateStr: string;
  shortDay: string;
  dayNum: number;
  dayIndex: number; // 0 = Mon ... 6 = Sun
  isToday: boolean;
}

export function getCurrentWeekDays(): WeekDayInfo[] {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const todayStr = toDateStr(today);
  const jsDay = today.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
  const mondayOffset = jsDay === 0 ? -6 : 1 - jsDay;
  const monday = new Date(today);
  monday.setDate(today.getDate() + mondayOffset);

  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const result: WeekDayInfo[] = [];

  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const dateStr = toDateStr(d);
    result.push({
      dateStr,
      shortDay: dayNames[i],
      dayNum: d.getDate(),
      dayIndex: i,
      isToday: dateStr === todayStr,
    });
  }
  return result;
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function formatHoursMinutes(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}
