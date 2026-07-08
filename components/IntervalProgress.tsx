import { StyleSheet, Text, View } from 'react-native';
import Colors from '@/constants/colors';

type Props = {
  currentIndex: number;
  total: number;
};

const IntervalProgress = ({ currentIndex, total }: Props) => {
  return (
    <View style={styles.container}>
      <View style={styles.barWrapper}>
        {Array.from({ length: total }).map((_, idx) => {
          const active = idx === currentIndex;
          const completed = idx < currentIndex;
          return (
            <View key={idx} style={[styles.segment, active && styles.active, completed && styles.completed]} />
          );
        })}
      </View>
      <Text style={styles.label}>{currentIndex + 1} / {total} intervals</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
    alignItems: 'stretch',
  },
  barWrapper: {
    flexDirection: 'row',
    gap: 6,
  },
  segment: {
    height: 8,
    borderRadius: 999,
    backgroundColor: Colors.divider,
    flexGrow: 1,
  },
  active: {
    backgroundColor: Colors.primaryMuted,
  },
  completed: {
    backgroundColor: Colors.primary,
  },
  label: {
    color: Colors.textMuted,
    fontSize: 12,
    textAlign: 'center',
  },
});

export default IntervalProgress;
