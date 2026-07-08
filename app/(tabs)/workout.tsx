import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, AppStateStatus, StyleSheet, Text, View } from 'react-native';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import ScreenContainer from '@/components/ScreenContainer';
import SectionCard from '@/components/SectionCard';
import TimerDisplay from '@/components/TimerDisplay';
import WorkoutControls from '@/components/WorkoutControls';
import WorkoutSummary from '@/components/WorkoutSummary';
import IntervalProgress from '@/components/IntervalProgress';
import { useSettingsStore } from '@/stores/settingsStore';
import { useWorkoutStore } from '@/stores/workoutStore';
import { WORKOUT_STATES } from '@/constants/intervals';
import { useIntervalTimer, useBackgroundIntervalTimer } from '@/lib/timer';
import Colors from '@/constants/colors';
import { setupAudioMode } from '@/lib/audio';

const INTERVAL_CUE = require('@/assets/sounds/interval-start.mp3');
const COMPLETE_CUE = require('@/assets/sounds/workout-complete.mp3');

const WorkoutScreen = () => {
  const settings = useSettingsStore((state) => state.settings);
  const session = useWorkoutStore((state) => state.session);
  const initSession = useWorkoutStore((state) => state.initSession);
  const start = useWorkoutStore((state) => state.start);
  const tick = useWorkoutStore((state) => state.tick);
  const pause = useWorkoutStore((state) => state.pause);
  const resume = useWorkoutStore((state) => state.resume);
  const reset = useWorkoutStore((state) => state.reset);
  const state = session?.state ?? WORKOUT_STATES.IDLE;

  const intervalSoundRef = useRef<Audio.Sound | null>(null);
  const completionSoundRef = useRef<Audio.Sound | null>(null);
  const lastIntervalIndexRef = useRef<number | null>(null);
  const [appState, setAppState] = useState<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    const prepareAudio = async () => {
      await setupAudioMode();

      const [{ sound: intervalSound }, { sound: completionSound }] = await Promise.all([
        Audio.Sound.createAsync(INTERVAL_CUE, { shouldPlay: false }),
        Audio.Sound.createAsync(COMPLETE_CUE, { shouldPlay: false }),
      ]);

      intervalSoundRef.current = intervalSound;
      completionSoundRef.current = completionSound;
    };

    prepareAudio();

    return () => {
      intervalSoundRef.current?.unloadAsync().catch(() => undefined);
      completionSoundRef.current?.unloadAsync().catch(() => undefined);
    };
  }, []);

  const playIntervalCue = useCallback(async () => {
    if (!settings.enableSound) return;
    await intervalSoundRef.current?.replayAsync().catch(() => undefined);
  }, [settings.enableSound]);

  const playCompletionCue = useCallback(async () => {
    if (!settings.enableSound) return;
    await completionSoundRef.current?.replayAsync().catch(() => undefined);
  }, [settings.enableSound]);

  const vibrate = useCallback(async () => {
    if (!settings.enableVibration) return;
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
  }, [settings.enableVibration]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', setAppState);
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!session) {
      initSession(settings.cycles, settings.intervalDuration);
    }
  }, [session, settings.cycles, settings.intervalDuration, initSession]);

  const remainingSeconds = useMemo(() => {
    if (!session) return settings.intervalDuration;
    const current = session.intervals[session.currentIntervalIndex];
    const elapsed = session.elapsedInInterval;
    return Math.max(current.duration - Math.floor(elapsed), 0);
  }, [session, settings.intervalDuration]);

  const cycle = session ? Math.floor(session.currentIntervalIndex / 2) + 1 : 1;
  const totalCycles = session ? Math.ceil(session.intervals.length / 2) : settings.cycles;
  const currentType = session?.intervals[session.currentIntervalIndex]?.type ?? 'normal';

  const handleRemotePause = useCallback(() => {
    pause();
  }, [pause]);

  const handleRemoteResume = useCallback(() => {
    if (!session) {
      initSession(settings.cycles, settings.intervalDuration);
      start();
      return;
    }

    switch (state) {
      case WORKOUT_STATES.IDLE:
        start();
        break;
      case WORKOUT_STATES.PAUSED:
        resume();
        break;
      case WORKOUT_STATES.COMPLETED:
        reset();
        initSession(settings.cycles, settings.intervalDuration);
        start();
        break;
      default:
        break;
    }
  }, [session, state, initSession, settings.cycles, settings.intervalDuration, start, resume, reset]);

  const handleRemoteReset = useCallback(() => {
    reset();
  }, [reset]);

  useEffect(() => {
    if (!session) return;

    const currentIndex = session.currentIntervalIndex;
    const previousIndex = lastIntervalIndexRef.current;

    if (previousIndex === null) {
      lastIntervalIndexRef.current = currentIndex;
      return;
    }

    if (state === WORKOUT_STATES.RUNNING && currentIndex !== previousIndex) {
      playIntervalCue();
      vibrate();
      lastIntervalIndexRef.current = currentIndex;
    }
  }, [session, state, playIntervalCue, vibrate]);

  useEffect(() => {
    if (state === WORKOUT_STATES.COMPLETED) {
      playCompletionCue();
      vibrate();
    }
  }, [state, playCompletionCue, vibrate]);

  useBackgroundIntervalTimer({
    isActive: state === WORKOUT_STATES.RUNNING,
    shouldResetPosition: state === WORKOUT_STATES.IDLE || state === WORKOUT_STATES.COMPLETED,
    appState,
    onTick: tick,
    onRemotePause: handleRemotePause,
    onRemoteResume: handleRemoteResume,
    onRemoteReset: handleRemoteReset,
  });

  useIntervalTimer(state === WORKOUT_STATES.RUNNING && appState === 'active', tick);

  return (
    <ScreenContainer>
      <SectionCard
        title="Interval Walking"
        subtitle="Alternate between normal and fast pace to stay motivated."
      >
        {session && state !== WORKOUT_STATES.COMPLETED ? (
          <>
            <TimerDisplay
              title={currentType === 'normal' ? 'Normal Pace' : 'Fast Pace'}
              remainingSeconds={remainingSeconds}
              cycle={cycle}
              totalCycles={totalCycles}
            />
            <IntervalProgress currentIndex={session.currentIntervalIndex} total={session.intervals.length} />
          </>
        ) : (
          <WorkoutSummary />
        )}
        <WorkoutControls />
      </SectionCard>

      <SectionCard title="Workout Plan">
        <View style={styles.plan}>
          <Text style={styles.planItem}>• 3 minutes normal walking pace</Text>
          <Text style={styles.planItem}>• 3 minutes fast walking pace</Text>
          <Text style={styles.planItem}>
            • Repeat for {settings.cycles} cycles ({settings.cycles * 6} minutes total)
          </Text>
        </View>
      </SectionCard>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  plan: {
    gap: 8,
  },
  planItem: {
    color: Colors.text,
    fontSize: 16,
  },
});

export default WorkoutScreen;
