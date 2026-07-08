import { StyleSheet, Text, View } from 'react-native';
import { useWorkoutStore } from '@/stores/workoutStore';
import Colors from '@/constants/colors';
import { formatDuration } from '@/utils/date';

const WorkoutSummary = () => {
  const historyItem = useWorkoutStore((state) => state.history[0]);

  if (!historyItem) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Great job!</Text>
      <Text style={styles.text}>Completed at {new Date(historyItem.completedAt).toLocaleString()}</Text>
      <Text style={styles.text}>Duration {formatDuration(historyItem.totalDuration)}</Text>
      <Text style={styles.text}>Cycles {historyItem.completedCycles}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 20,
    gap: 8,
  },
  heading: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  text: {
    color: Colors.textMuted,
  },
});

export default WorkoutSummary;
