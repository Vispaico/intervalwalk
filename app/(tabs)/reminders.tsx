import { useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import ScreenContainer from '@/components/ScreenContainer';
import SectionCard from '@/components/SectionCard';
import ReminderItem from '@/components/ReminderItem';
import { useReminderStore } from '@/stores/reminderStore';
import { requestNotificationPermissions, scheduleDailyNotification, cancelNotification } from '@/lib/notifications';
import Colors from '@/constants/colors';

const RemindersScreen = () => {
  const reminders = useReminderStore((state) => state.reminders);
  const addReminder = useReminderStore((state) => state.addReminder);
  const toggleReminder = useReminderStore((state) => state.toggleReminder);
  const hydrateNotificationId = useReminderStore((state) => state.hydrateNotificationId);
  const deleteReminder = useReminderStore((state) => state.deleteReminder);
  const [label, setLabel] = useState('Evening Walk');
  const [hour, setHour] = useState('18');
  const [minute, setMinute] = useState('00');

  const onAddReminder = async () => {
    const granted = await requestNotificationPermissions();
    if (!granted) {
      Alert.alert('Notifications Disabled', 'Enable notifications in settings to receive reminders.');
      return;
    }

    const reminder = {
      id: `${Date.now()}`,
      label,
      hour: Number(hour),
      minute: Number(minute),
      active: true,
    };

    addReminder(reminder);

    const notificationId = await scheduleDailyNotification(reminder.hour, reminder.minute, 'Time for your interval walk!');
    hydrateNotificationId(reminder.id, notificationId);
  };

  const onToggle = async (id: string, active: boolean) => {
    const reminder = reminders.find((item) => item.id === id);
    if (!reminder) return;

    toggleReminder(id, active);

    if (active) {
      const notificationId = await scheduleDailyNotification(reminder.hour, reminder.minute, 'Time for your interval walk!');
      hydrateNotificationId(id, notificationId);
    } else if (reminder.notificationId) {
      await cancelNotification(reminder.notificationId);
      hydrateNotificationId(id, undefined);
    }
  };

  const onDelete = async (id: string) => {
    const reminder = reminders.find((item) => item.id === id);
    if (reminder?.notificationId) {
      await cancelNotification(reminder.notificationId);
    }
    deleteReminder(id);
  };

  return (
    <ScreenContainer padded={false}>
      <SectionCard title="Add Reminder">
        <View style={styles.formRow}>
          <TextInput
            style={styles.input}
            placeholder="Label"
            placeholderTextColor={Colors.textMuted}
            value={label}
            onChangeText={setLabel}
          />
          <TextInput
            style={[styles.input, styles.timeInput]}
            placeholder="HH"
            placeholderTextColor={Colors.textMuted}
            value={hour}
            onChangeText={setHour}
            keyboardType="number-pad"
            maxLength={2}
          />
          <TextInput
            style={[styles.input, styles.timeInput]}
            placeholder="MM"
            placeholderTextColor={Colors.textMuted}
            value={minute}
            onChangeText={setMinute}
            keyboardType="number-pad"
            maxLength={2}
          />
          <Pressable style={styles.addButton} onPress={onAddReminder}>
            <Text style={styles.addLabel}>Add</Text>
          </Pressable>
        </View>
      </SectionCard>

      <SectionCard title="Scheduled Reminders">
        {reminders.length === 0 ? (
          <Text style={styles.empty}>No reminders yet. Add one above.</Text>
        ) : (
          <FlatList
            data={reminders}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.row}>
                <ReminderItem reminder={item} onToggle={onToggle} />
                <Pressable onPress={() => onDelete(item.id)}>
                  <Text style={styles.remove}>Delete</Text>
                </Pressable>
              </View>
            )}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        )}
      </SectionCard>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  formRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.surface,
    color: Colors.text,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  timeInput: {
    flex: 0,
    width: 60,
    textAlign: 'center',
  },
  addButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
  },
  addLabel: {
    color: Colors.background,
    fontWeight: '600',
  },
  empty: {
    color: Colors.textMuted,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  remove: {
    color: Colors.danger,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.divider,
  },
});

export default RemindersScreen;
