import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Reminder } from '@/types/reminders';

type ReminderStore = {
  reminders: Reminder[];
  addReminder: (reminder: Reminder) => void;
  updateReminder: (id: string, partial: Partial<Reminder>) => void;
  deleteReminder: (id: string) => void;
  toggleReminder: (id: string, active: boolean) => void;
  hydrateNotificationId: (id: string, notificationId: string | undefined) => void;
};

export const useReminderStore = create<ReminderStore>()(
  persist(
    (set) => ({
      reminders: [],
      addReminder: (reminder) =>
        set((state) => ({ reminders: [reminder, ...state.reminders] })),
      updateReminder: (id, partial) =>
        set((state) => ({
          reminders: state.reminders.map((item) =>
            item.id === id ? { ...item, ...partial } : item
          ),
        })),
      deleteReminder: (id) =>
        set((state) => ({ reminders: state.reminders.filter((item) => item.id !== id) })),
      toggleReminder: (id, active) =>
        set((state) => ({
          reminders: state.reminders.map((item) =>
            item.id === id ? { ...item, active } : item
          ),
        })),
      hydrateNotificationId: (id, notificationId) =>
        set((state) => ({
          reminders: state.reminders.map((item) =>
            item.id === id ? { ...item, notificationId } : item
          ),
        })),
    }),
    {
      name: 'interval-walk-reminders',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
