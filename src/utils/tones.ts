import { SubjectTone } from '../types/planner';

export interface ToneStyle {
  text: string;
  bar: string;
  dot: string;
  softBg: string;
  label: string;
}

export const SUBJECT_TONES: Record<SubjectTone, ToneStyle> = {
  terracotta: {
    text: 'text-[#B5593B] dark:text-[#DF896A]',
    bar: 'bg-[#C26D4E] dark:bg-[#D68262]',
    dot: 'bg-[#C26D4E] dark:bg-[#D68262]',
    softBg: 'bg-[#C26D4E]/10 dark:bg-[#D68262]/15',
    label: 'Terracotta',
  },
  sage: {
    text: 'text-[#4D6A50] dark:text-[#8FB292]',
    bar: 'bg-[#5F7A61] dark:bg-[#7E9E80]',
    dot: 'bg-[#5F7A61] dark:bg-[#7E9E80]',
    softBg: 'bg-[#5F7A61]/10 dark:bg-[#7E9E80]/15',
    label: 'Sage',
  },
  coffee: {
    text: 'text-[#6A4E3F] dark:text-[#C4A592]',
    bar: 'bg-[#7A5B49] dark:bg-[#B0917E]',
    dot: 'bg-[#7A5B49] dark:bg-[#B0917E]',
    softBg: 'bg-[#7A5B49]/10 dark:bg-[#B0917E]/15',
    label: 'Coffee',
  },
  ochre: {
    text: 'text-[#9A6E2E] dark:text-[#D5AC6B]',
    bar: 'bg-[#B5863C] dark:bg-[#C99F5C]',
    dot: 'bg-[#B5863C] dark:bg-[#C99F5C]',
    softBg: 'bg-[#B5863C]/10 dark:bg-[#C99F5C]/15',
    label: 'Warm Ochre',
  },
};
