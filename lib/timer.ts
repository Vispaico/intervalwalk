import { useEffect, useRef, useState } from 'react';
import { Audio } from 'expo-av';
import type { AppStateStatus } from 'react-native';
import { setupAudioMode } from '@/lib/audio';

type Callback = (deltaSeconds: number) => void;

export const useIntervalTimer = (active: boolean, onTick: Callback, intervalMs = 1000) => {
  const last = useRef<number | null>(null);
  const handle = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!active) {
      if (handle.current) clearInterval(handle.current);
      handle.current = null;
      last.current = null;
      return;
    }

    handle.current = setInterval(() => {
      const now = Date.now();
      const previous = last.current ?? now - intervalMs;
      last.current = now;
      const delta = (now - previous) / 1000;
      onTick(delta);
    }, intervalMs);

    return () => {
      if (handle.current) clearInterval(handle.current);
      handle.current = null;
      last.current = null;
    };
  }, [active, intervalMs, onTick]);
};

const SILENCE_TRACK = require('@/assets/sounds/silence.wav');

type BackgroundTimerOptions = {
  isActive: boolean;
  shouldResetPosition: boolean;
  appState: AppStateStatus;
  onTick: Callback;
  onRemotePause: () => void;
  onRemoteResume: () => void;
  onRemoteReset: () => void;
};

export const useBackgroundIntervalTimer = ({
  isActive,
  shouldResetPosition,
  appState,
  onTick,
  onRemotePause,
  onRemoteResume,
  onRemoteReset,
}: BackgroundTimerOptions) => {
  const soundRef = useRef<Audio.Sound | null>(null);
  const desiredPlayingRef = useRef(false);
  const resetInProgressRef = useRef(false);
  const loopRestartRef = useRef(false);
  const lastTickAtRef = useRef<number | null>(null);
  const lastPositionRef = useRef<number>(0);
  const tickRef = useRef(onTick);
  const pauseRef = useRef(onRemotePause);
  const resumeRef = useRef(onRemoteResume);
  const resetRef = useRef(onRemoteReset);
  const appStateRef = useRef<AppStateStatus>(appState);
  const isActiveRef = useRef(isActive);
  const [prepared, setPrepared] = useState(false);
  const resetFlagRef = useRef(shouldResetPosition);
  const prevResetFlagRef = useRef(shouldResetPosition);

  useEffect(() => {
    tickRef.current = onTick;
  }, [onTick]);

  useEffect(() => {
    pauseRef.current = onRemotePause;
  }, [onRemotePause]);

  useEffect(() => {
    resumeRef.current = onRemoteResume;
  }, [onRemoteResume]);

  useEffect(() => {
    resetRef.current = onRemoteReset;
  }, [onRemoteReset]);

  useEffect(() => {
    appStateRef.current = appState;
  }, [appState]);

  useEffect(() => {
    isActiveRef.current = isActive;
  }, [isActive]);

  useEffect(() => {
    resetFlagRef.current = shouldResetPosition;
  }, [shouldResetPosition]);

  useEffect(() => {
    let cancelled = false;

    const prepare = async () => {
      if (soundRef.current) {
        setPrepared(true);
        return;
      }

      await setupAudioMode();

      const { sound } = await Audio.Sound.createAsync(
        SILENCE_TRACK,
        {
          shouldPlay: false,
          isLooping: true,
          isMuted: true,
          volume: 0,
          progressUpdateIntervalMillis: 750,
        },
        undefined,
        false
      );

      if (cancelled) {
        await sound.unloadAsync().catch(() => undefined);
        return;
      }

      soundRef.current = sound;
      desiredPlayingRef.current = false;

      sound.setOnPlaybackStatusUpdate((status) => {
        if (!status.isLoaded) return;

        if (status.didJustFinish) {
          loopRestartRef.current = true;
          sound.replayAsync().catch(() => undefined);
          return;
        }

        if (loopRestartRef.current) {
          loopRestartRef.current = false;
        }

        if (status.isPlaying) {
          const now = Date.now();
          const last = lastTickAtRef.current;
          if (last !== null && appStateRef.current !== 'active') {
            const delta = (now - last) / 1000;
            if (delta > 0) {
              tickRef.current(delta);
            }
          }
          lastTickAtRef.current = now;
        } else {
          lastTickAtRef.current = null;
        }

        if (status.shouldPlay !== desiredPlayingRef.current) {
          desiredPlayingRef.current = status.shouldPlay;
          if (status.shouldPlay) {
            resumeRef.current();
          } else {
            pauseRef.current();
          }
        }

        if (!loopRestartRef.current) {
          if (resetInProgressRef.current) {
            if (status.positionMillis < 200) {
              resetInProgressRef.current = false;
            }
          } else if (lastPositionRef.current > 2000 && status.positionMillis < 200) {
            resetInProgressRef.current = true;
            resetRef.current();
          }
        }

        lastPositionRef.current = status.positionMillis;
      });

      if (isActiveRef.current) {
        desiredPlayingRef.current = true;
        sound.playAsync().catch(() => undefined);
      } else if (resetFlagRef.current) {
        resetInProgressRef.current = true;
        sound.setStatusAsync({ positionMillis: 0 }).catch(() => undefined);
      }

      setPrepared(true);
    };

    prepare().catch(() => undefined);

    return () => {
      cancelled = true;
      const sound = soundRef.current;
      soundRef.current = null;
      if (sound) {
        sound.unloadAsync().catch(() => undefined);
      }
    };
  }, []);

  useEffect(() => {
    if (!prepared) return;
    const sound = soundRef.current;
    if (!sound) return;

    desiredPlayingRef.current = isActive;
    if (isActive) {
      sound.playAsync().catch(() => undefined);
    } else {
      sound.pauseAsync().catch(() => undefined);
      lastTickAtRef.current = null;
    }
  }, [isActive, prepared]);

  useEffect(() => {
    if (!prepared) return;
    const sound = soundRef.current;
    if (!sound) return;

    const prev = prevResetFlagRef.current;
    if (!prev && shouldResetPosition) {
      resetInProgressRef.current = true;
      sound.setStatusAsync({ positionMillis: 0 }).catch(() => undefined);
    }
    prevResetFlagRef.current = shouldResetPosition;
  }, [prepared, shouldResetPosition]);
};
