import { Audio, InterruptionModeAndroid, InterruptionModeIOS } from 'expo-av';
import { useEffect, useMemo, useRef } from 'react';

type TrackRef = React.MutableRefObject<Audio.Sound | null>;

const loadTrack = async (sound: TrackRef, source: number) => {
  if (sound.current) {
    await sound.current.stopAsync().catch(() => undefined);
    await sound.current.unloadAsync().catch(() => undefined);
  }

  const { sound: newSound } = await Audio.Sound.createAsync(source, {
    shouldPlay: false,
    isLooping: false,
  });
  sound.current = newSound;
  return newSound;
};

export const setupAudioMode = async () => {
  await Audio.setAudioModeAsync({
    playsInSilentModeIOS: true,
    allowsRecordingIOS: false,
    staysActiveInBackground: true,
    interruptionModeIOS: InterruptionModeIOS.DuckOthers,
    shouldDuckAndroid: true,
    interruptionModeAndroid: InterruptionModeAndroid.DuckOthers,
    playThroughEarpieceAndroid: false,
  });
};

export const useIntervalTracks = (
  normalTrack: number | null,
  fastTrack: number | null
) => {
  const normalRef = useRef<Audio.Sound | null>(null);
  const fastRef = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    setupAudioMode();
    return () => {
      normalRef.current?.unloadAsync().catch(() => undefined);
      fastRef.current?.unloadAsync().catch(() => undefined);
    };
  }, []);

  const actions = useMemo(
    () => ({
      playNormal: async () => {
        if (!normalTrack) return;
        const sound = await loadTrack(normalRef, normalTrack);
        await sound.replayAsync();
      },
      playFast: async () => {
        if (!fastTrack) return;
        const sound = await loadTrack(fastRef, fastTrack);
        await sound.replayAsync();
      },
      stopAll: async () => {
        await Promise.all([
          normalRef.current?.stopAsync().catch(() => undefined),
          fastRef.current?.stopAsync().catch(() => undefined),
        ]);
      },
    }),
    [normalTrack, fastTrack]
  );

  return actions;
};
