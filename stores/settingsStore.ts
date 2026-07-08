import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { WorkoutSettings } from '@/types/workout';
import { INTERVAL_LENGTH_SECONDS, DEFAULT_CYCLES } from '@/constants/intervals';

const DEFAULT_SETTINGS: WorkoutSettings = {
  cycles: DEFAULT_CYCLES,
  intervalDuration: INTERVAL_LENGTH_SECONDS,
  enableSound: true,
  enableVibration: true,
  enableMusic: true,
  musicNormalTrack: null,
  musicFastTrack: null,
};

type SettingsStore = {
  settings: WorkoutSettings;
  update: (partial: Partial<WorkoutSettings>) => void;
  reset: () => void;
};

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      settings: DEFAULT_SETTINGS,
      update: (partial) =>
        set((state) => ({ settings: { ...state.settings, ...partial } })),
      reset: () => set({ settings: DEFAULT_SETTINGS }),
    }),
    {
      name: 'interval-walk-settings-store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
