import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export enum Rank {
  UNDISCIPLINED = 'Undisciplined',
  AVERAGE = 'Average',
  FOCUSED = 'Focused',
  ELITE = 'Elite',
  RELENTLESS = 'Relentless',
}

export interface DisciplineEntry {
  id: string;
  date: string; // ISO string
  score: number;
  wakeUp: {
    target: string; // "06:00"
    actual: string | null;
    completed: boolean;
  };
  steps: {
    target: number;
    actual: number;
  };
  cfa: {
    sessions: CFASession[];
    totalMinutes: number;
    target: number;
  };
  workout: {
    sessions: WorkoutSession[];
    totalMinutes: number;
    target: number;
    selectedExercises: string[];
  };
  reading: {
    sessions: ReadingSession[];
    totalMinutes: number;
    target: number;
  };
  noJunkFood: boolean;
  instagramMinutes: number;
  faceNeckExercises: {
    completed: boolean;
    minutes: number;
    target: number;
  };
  mentalDiscipline: {
    meditationMinutes: number;
    meditationTarget: number;
    journalingCompleted: boolean;
  };
  customModules: Record<string, CustomModuleEntry>;
}

export interface CFASession {
  id: string;
  subject: string;
  minutes: number;
  type: 'ongoing' | 'revision';
  timestamp: string;
}

export interface WorkoutSession {
  id: string;
  category: 'Strength' | 'Cardio' | 'Mobility';
  type: string;
  minutes: number;
  intensity: number; // 1-10
  notes: string;
  timestamp: string;
}

export interface ReadingSession {
  id: string;
  bookTitle: string;
  minutes: number;
  timestamp: string;
}

export interface CustomModuleEntry {
  id: string;
  name: string;
  completed: boolean;
  minutes?: number;
  notes?: string;
}

export const CFASubjects = [
  'Quantitative Methods',
  'Economics',
  'Financial Reporting & Analysis',
  'Corporate Issuers',
  'Equity Investments',
  'Fixed Income',
  'Derivatives',
  'Alternative Investments',
  'Portfolio Management',
  'Ethical & Professional Standards',
];

export const SCORING = {
  WAKE_UP: { SUCCESS: 10, FAILURE: -10 },
  STEPS: { SUCCESS: 15, FAILURE: -15, THRESHOLD: 10000 },
  CFA: { FULL: 30, PARTIAL_MIN: 90, FAILURE: -30, TARGET_MIN: 150 },
  WORKOUT: { SUCCESS: 20, PARTIAL_MIN: 30, FAILURE: -20, TARGET_MIN: 60 },
  READING: { SUCCESS: 10 },
  NO_JUNK_FOOD: { SUCCESS: 10, FAILURE: -10 },
  INSTAGRAM: { SUCCESS: 10, FAILURE: -10, LIMIT: 90 },
  FACE_NECK: { SUCCESS: 5, TARGET_MIN: 10 },
  MENTAL: { SUCCESS: 10, MEDITATION_TARGET: 10 },
};

export const EXERCISE_LIBRARY = [
  'Pushups', 'Pullups', 'Squats', 'Deadlifts', 'Bench Press', 'Overhead Press',
  'Plank', 'Burpees', 'Lunges', 'Dips', 'Crunches', 'Leg Raises',
  'Running', 'Cycling', 'Swimming', 'HIIT', 'Yoga Flow', 'Stretching'
];
