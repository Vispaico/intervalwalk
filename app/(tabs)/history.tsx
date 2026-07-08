import { FlatList, StyleSheet, Text, View } from 'react-native';
import ScreenContainer from '@/components/ScreenContainer';
import SectionCard from '@/components/SectionCard';
import { useWorkoutStore } from '@/stores/workoutStore';
import Colors from '@/constants/colors';
import { formatDuration, formatTime } from '@/utils/date';

const HistoryScreen = () => {
  const history = useWorkoutStore((state) => state.history);

  return (
    <ScreenContainer padded={false}>
      <SectionCard title="Workout History" subtitle="Your recent sessions">
        {history.length === 0 ? (
          <Text style={styles.empty}>No workouts yet. Start your first session!</Text>
        ) : (
          <FlatList
            data={history}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.item}>
                <View>
                  <Text style={styles.title}>{new Date(item.startedAt).toLocaleDateString()}</Text>
                  <Text style={styles.subtitle}>{formatTime(item.startedAt)} - {formatTime(item.completedAt)}</Text>
                </View>
                <View style={styles.meta}>
                  <Text style={styles.metaText}>{formatDuration(item.totalDuration)}</Text>
                  <Text style={styles.metaText}>{item.completedCycles} cycles</Text>
                </View>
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
  empty: {
    color: Colors.textMuted,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: Colors.text,
    fontWeight: '600',
  },
  subtitle: {
    color: Colors.textMuted,
    marginTop: 2,
  },
  meta: {
    alignItems: 'flex-end',
    gap: 4,
  },
  metaText: {
    color: Colors.primary,
    fontWeight: '500',
  },
  separator: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: 12,
  },
});

export default HistoryScreen;
