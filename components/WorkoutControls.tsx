import { StyleSheet, View } from 'react-native';
import { useWorkoutStore } from '@/stores/workoutStore';
import PrimaryButton from '@/components/PrimaryButton';
import { WORKOUT_STATES } from '@/constants/intervals';

const WorkoutControls = () => {
  const session = useWorkoutStore((state) => state.session);
  const start = useWorkoutStore((state) => state.start);
  const pause = useWorkoutStore((state) => state.pause);
  const resume = useWorkoutStore((state) => state.resume);
  const reset = useWorkoutStore((state) => state.reset);

  if (!session) {
    return null;
  }

  switch (session.state) {
    case WORKOUT_STATES.IDLE:
      return (
        <PrimaryButton label="Start Workout" onPress={start} />
      );
    case WORKOUT_STATES.RUNNING:
      return (
        <View style={styles.row}>
          <PrimaryButton label="Pause" onPress={pause} />
          <PrimaryButton label="Reset" onPress={reset} variant="outline" />
        </View>
      );
    case WORKOUT_STATES.PAUSED:
      return (
        <View style={styles.row}>
          <PrimaryButton label="Resume" onPress={resume} />
          <PrimaryButton label="Reset" onPress={reset} variant="outline" />
        </View>
      );
    case WORKOUT_STATES.COMPLETED:
      return <PrimaryButton label="Start Again" onPress={reset} />;
    default:
      return null;
  }
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
  },
});

export default WorkoutControls;
