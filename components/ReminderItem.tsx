import { StyleSheet, Switch, Text, View } from 'react-native';
import Colors from '@/constants/colors';
import type { Reminder } from '@/types/reminders';

type Props = {
  reminder: Reminder;
  onToggle: (id: string, value: boolean) => void;
};

const ReminderItem = ({ reminder, onToggle }: Props) => (
  <View style={styles.container}>
    <View>
      <Text style={styles.title}>{reminder.label}</Text>
      <Text style={styles.subtitle}>
        {reminder.hour.toString().padStart(2, '0')}
        :
        {reminder.minute.toString().padStart(2, '0')}
      </Text>
    </View>
    <Switch
      value={reminder.active}
      onValueChange={(value) => onToggle(reminder.id, value)}
      trackColor={{ true: Colors.primary, false: Colors.divider }}
      thumbColor={Colors.surface}
    />
  </View>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  title: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  subtitle: {
    color: Colors.textMuted,
    marginTop: 4,
  },
});

export default ReminderItem;
