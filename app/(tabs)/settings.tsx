import { StyleSheet, Switch, Text, View, Pressable } from 'react-native';
import ScreenContainer from '@/components/ScreenContainer';
import SectionCard from '@/components/SectionCard';
import SettingRow from '@/components/SettingRow';
import { useSettingsStore } from '@/stores/settingsStore';
import Colors from '@/constants/colors';
import { DEFAULT_CYCLES, INTERVAL_LENGTH_SECONDS } from '@/constants/intervals';

const SettingsScreen = () => {
  const settings = useSettingsStore((state) => state.settings);
  const update = useSettingsStore((state) => state.update);
  const reset = useSettingsStore((state) => state.reset);

  return (
    <ScreenContainer padded={false}>
      <SectionCard title="Workout Configuration" subtitle="Adjust duration and cycles">
        <SettingRow
          title={`Interval Duration: ${Math.round(settings.intervalDuration / 60)} minutes`}
          subtitle="Each segment length"
          trailing={
            <View style={styles.adjuster}>
              <Pressable
                style={styles.adjustButton}
                onPress={() => update({ intervalDuration: Math.max(60, settings.intervalDuration - 60) })}
              >
                <Text style={styles.adjustText}>-</Text>
              </Pressable>
              <Pressable
                style={styles.adjustButton}
                onPress={() => update({ intervalDuration: Math.min(600, settings.intervalDuration + 60) })}
              >
                <Text style={styles.adjustText}>+</Text>
              </Pressable>
            </View>
          }
        />
        <SettingRow
          title={`Cycles: ${settings.cycles}`}
          subtitle="Number of normal+fast pairs"
          trailing={
            <View style={styles.adjuster}>
              <Pressable
                style={styles.adjustButton}
                onPress={() => update({ cycles: Math.max(1, settings.cycles - 1) })}
              >
                <Text style={styles.adjustText}>-</Text>
              </Pressable>
              <Pressable
                style={styles.adjustButton}
                onPress={() => update({ cycles: Math.min(10, settings.cycles + 1) })}
              >
                <Text style={styles.adjustText}>+</Text>
              </Pressable>
            </View>
          }
        />
      </SectionCard>

      <SectionCard title="Feedback">
        <SettingRow
          title="Sound"
          subtitle="Play audio cues for each interval"
          trailing={
            <Switch
              value={settings.enableSound}
              onValueChange={(value) => update({ enableSound: value })}
              trackColor={{ false: Colors.divider, true: Colors.primary }}
            />
          }
        />
        <SettingRow
          title="Vibration"
          subtitle="Vibrate device when switching pace"
          trailing={
            <Switch
              value={settings.enableVibration}
              onValueChange={(value) => update({ enableVibration: value })}
              trackColor={{ false: Colors.divider, true: Colors.primary }}
            />
          }
        />
        <SettingRow
          title="Music"
          subtitle="Play long-form tracks during intervals"
          trailing={
            <Switch
              value={settings.enableMusic}
              onValueChange={(value) => update({ enableMusic: value })}
              trackColor={{ false: Colors.divider, true: Colors.primary }}
            />
          }
        />
      </SectionCard>

      <SectionCard title="Reset">
        <View style={styles.resetBox}>
          <Text style={styles.resetText}>
            Restore defaults ({DEFAULT_CYCLES} cycles, {INTERVAL_LENGTH_SECONDS / 60} minute intervals)
          </Text>
          <Text style={styles.resetAction} onPress={reset}>
            Reset Settings
          </Text>
        </View>
      </SectionCard>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  adjuster: {
    flexDirection: 'row',
    gap: 12,
  },
  adjustButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  adjustText: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: '600',
  },
  resetBox: {
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  resetText: {
    color: Colors.textMuted,
  },
  resetAction: {
    color: Colors.primary,
    fontWeight: '600',
    textAlign: 'right',
  },
});

export default SettingsScreen;
