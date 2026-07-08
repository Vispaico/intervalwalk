import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { makeDefaultIntervals, WORKOUT_STATES, type WorkoutState } from '@/constants/intervals';
import type { WorkoutSession, WorkoutHistoryItem } from '@/types/workout';

type WorkoutStore = {
  session: WorkoutSession | null;
  history: WorkoutHistoryItem[];
  initSession: (cycles: number, intervalDuration: number) => void;
  start: () => void;
  pause: () => void;
  resume: () => void;
  tick: (deltaSeconds: number) => void;
  advanceInterval: () => void;
  advanceIntervalWithOverflow: (overflowSeconds: number) => void;
  complete: () => void;
  reset: () => void;
  addHistory: (entry: WorkoutHistoryItem) => void;
  clearHistory: () => void;
};

const createSession = (cycles: number, intervalDuration: number): WorkoutSession => {
  const intervals = makeDefaultIntervals(cycles).map((segment) => ({
    ...segment,
    duration: intervalDuration,
  }));

  return {
    id: `${Date.now()}`,
    intervals,
    currentIntervalIndex: 0,
    elapsedInInterval: 0,
    state: WORKOUT_STATES.IDLE,
    lastUpdatedAt: Date.now(),
  };
};

export const useWorkoutStore = create<WorkoutStore>()(
  persist(
    (set, get) => ({
      session: null,
      history: [],

      initSession: (cycles, intervalDuration) => {
        set({ session: createSession(cycles, intervalDuration) });
      },

      start: () => {
        const { session } = get();
        if (!session) return;

        if (!session.startTime) {
          session.startTime = new Date().toISOString();
        }

        set({
          session: {
            ...session,
            state: WORKOUT_STATES.RUNNING,
            lastUpdatedAt: Date.now(),
          },
        });
      },

      pause: () => {
        const { session } = get();
        if (!session || session.state !== WORKOUT_STATES.RUNNING) return;

        set({
          session: { ...session, state: WORKOUT_STATES.PAUSED, lastUpdatedAt: Date.now() },
        });
      },

      resume: () => {
        const { session } = get();
        if (!session || session.state !== WORKOUT_STATES.PAUSED) return;

        set({
          session: { ...session, state: WORKOUT_STATES.RUNNING, lastUpdatedAt: Date.now() },
        });
      },

      tick: (_deltaSeconds = 0) => {
        const { session } = get();
        if (!session || session.state !== WORKOUT_STATES.RUNNING) return;

        const now = Date.now();
        const lastUpdatedAt = session.lastUpdatedAt ?? now;
        const deltaSeconds = (now - lastUpdatedAt) / 1000;
        if (deltaSeconds <= 0) {
          return;
        }

        const nextElapsed = session.elapsedInInterval + deltaSeconds;
        const currentSegment = session.intervals[session.currentIntervalIndex];

        if (nextElapsed >= currentSegment.duration) {
          const overflow = nextElapsed - currentSegment.duration;
          set({
            session: {
              ...session,
              elapsedInInterval: currentSegment.duration,
              lastUpdatedAt: now,
            },
          });
          get().advanceIntervalWithOverflow(overflow);
        } else {
          set({
            session: { ...session, elapsedInInterval: nextElapsed, lastUpdatedAt: now },
          });
        }
      },

      advanceInterval: () => {
        const { session } = get();
        if (!session) return;

        const nextIndex = session.currentIntervalIndex + 1;

        if (nextIndex >= session.intervals.length) {
          get().complete();
          return;
        }

        set({
          session: {
            ...session,
            currentIntervalIndex: nextIndex,
            elapsedInInterval: 0,
            lastUpdatedAt: Date.now(),
          },
        });
      },

      advanceIntervalWithOverflow: (overflowSeconds) => {
        const current = get().session;
        if (!current) return;

        let session = current;
        let remaining = overflowSeconds;
        let nextIndex = session.currentIntervalIndex + 1;

        while (remaining > 0 && nextIndex < session.intervals.length) {
          const nextInterval = session.intervals[nextIndex];
          const consumed = Math.min(remaining, nextInterval.duration);

          session = {
            ...session,
            currentIntervalIndex: nextIndex,
            elapsedInInterval: consumed >= nextInterval.duration ? nextInterval.duration : consumed,
            lastUpdatedAt: Date.now(),
          };

          remaining -= consumed;

          if (remaining <= 0 || consumed < nextInterval.duration) {
            set({ session });
            return;
          }

          nextIndex += 1;
        }

        if (nextIndex >= session.intervals.length) {
          set({ session });
          get().complete();
          return;
        }

        set({
          session: {
            ...session,
            currentIntervalIndex: nextIndex,
            elapsedInInterval: 0,
            lastUpdatedAt: Date.now(),
          },
        });
      },

      complete: () => {
        const { session, addHistory } = get();
        if (!session) return;

        const completedAt = new Date().toISOString();
        const start = session.startTime ?? completedAt;
        const completedCycles = Math.ceil(session.intervals.length / 2);

        const entry: WorkoutHistoryItem = {
          id: session.id,
          startedAt: start,
          completedAt,
          totalDuration: session.intervals.reduce((acc, seg) => acc + seg.duration, 0),
          completedCycles,
        };

        addHistory(entry);

        set({
          session: {
            ...session,
            state: WORKOUT_STATES.COMPLETED,
            elapsedInInterval: session.intervals[session.currentIntervalIndex]?.duration ?? 0,
            endTime: completedAt,
          },
        });
      },

      reset: () => set({ session: null }),

      addHistory: (entry) => {
        set((state) => ({ history: [entry, ...state.history] }));
      },

      clearHistory: () => set({ history: [] }),
    }),
    {
      name: 'interval-walk-workout-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ history: state.history }),
    }
  )
);
