export const INTERVAL_LENGTH_SECONDS = 180;
export const DEFAULT_CYCLES = 5;

export const INTERVAL_TYPES = {
  NORMAL: 'normal',
  FAST: 'fast',
} as const;

export type IntervalType = (typeof INTERVAL_TYPES)[keyof typeof INTERVAL_TYPES];

export const WORKOUT_STATES = {
  IDLE: 'idle',
  RUNNING: 'running',
  PAUSED: 'paused',
  COMPLETED: 'completed',
} as const;

export type WorkoutState = (typeof WORKOUT_STATES)[keyof typeof WORKOUT_STATES];

export const makeDefaultIntervals = (cycles: number) =>
  Array.from({ length: cycles * 2 }, (_, idx) => ({
    type: idx % 2 === 0 ? INTERVAL_TYPES.NORMAL : INTERVAL_TYPES.FAST,
    duration: INTERVAL_LENGTH_SECONDS,
  }));
