import type { IntervalType, WorkoutState } from '@/constants/intervals';

export interface IntervalSegment {
  type: IntervalType;
  duration: number; // seconds
}

export interface WorkoutSession {
  id: string;
  intervals: IntervalSegment[];
  currentIntervalIndex: number;
  elapsedInInterval: number;
  state: WorkoutState;
  startTime?: string;
  endTime?: string;
  lastUpdatedAt?: number;
}

export interface WorkoutHistoryItem {
  id: string;
  startedAt: string;
  completedAt: string;
  totalDuration: number;
  completedCycles: number;
}

export interface WorkoutSettings {
  cycles: number;
  intervalDuration: number;
  enableSound: boolean;
  enableVibration: boolean;
  enableMusic: boolean;
  musicNormalTrack: string | null;
  musicFastTrack: string | null;
}
