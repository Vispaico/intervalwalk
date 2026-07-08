import { StyleSheet, Text, View } from 'react-native';
import Colors from '@/constants/colors';

type Props = {
  title: string;
  remainingSeconds: number;
  cycle: number;
  totalCycles: number;
};

const pad = (value: number) => value.toString().padStart(2, '0');

const TimerDisplay = ({ title, remainingSeconds, cycle, totalCycles }: Props) => {
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.timeWrapper}>
        <Text style={styles.time}>{pad(minutes)}</Text>
        <Text style={styles.separator}>:</Text>
        <Text style={styles.time}>{pad(seconds)}</Text>
      </View>
      <Text style={styles.sub}>{`Cycle ${cycle} of ${totalCycles}`}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 12,
  },
  title: {
    color: Colors.textMuted,
    fontSize: 16,
  },
  timeWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  time: {
    fontSize: 56,
    fontWeight: '700',
    color: Colors.text,
  },
  separator: {
    fontSize: 36,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  sub: {
    color: Colors.textMuted,
  },
});

export default TimerDisplay;
