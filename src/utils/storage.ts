import { createInitialSampleData } from '../data/sampleData';
import { PlannerState, WellnessEntry } from '../types/planner';

const STORAGE_KEY = 'quiet_margin_planner_v1';

export function loadPlannerState(): PlannerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialSampleData();
      savePlannerState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<PlannerState>;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.tasks)) {
      return createInitialSampleData();
    }
    const fallback = createInitialSampleData();
    return {
      ...fallback,
      ...parsed,
      version: 1,
    };
  } catch {
    return createInitialSampleData();
  }
}

export function savePlannerState(state: PlannerState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function exportPlannerBackup(state: PlannerState): void {
  const payload = JSON.stringify(state, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `quiet-margin-backup-${today}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseBackupFile(text: string): PlannerState | null {
  try {
    const parsed = JSON.parse(text) as Partial<PlannerState>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !Array.isArray(parsed.tasks) ||
      !Array.isArray(parsed.subjects) ||
      !Array.isArray(parsed.habits)
    ) {
      return null;
    }
    const base = createInitialSampleData();
    return {
      ...base,
      ...parsed,
      version: 1,
    };
  } catch {
    return null;
  }
}

export function createEmptyWellness(dateStr: string): WellnessEntry {
  return {
    dateStr,
    waterCups: 0,
    mood: 'Calm',
    energy: 3,
    gratitude: ['', '', ''],
    smallWin: '',
  };
}
