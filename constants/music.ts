export const MUSIC_TRACKS = {
  normal: [
    { id: 'interval-start', title: 'Interval Start', file: require('@/assets/sounds/interval-start.mp3') },
  ],
  fast: [
    { id: 'workout-complete', title: 'Workout Complete', file: require('@/assets/sounds/workout-complete.mp3') },
  ],
} as const;

export type MusicTrackCategory = keyof typeof MUSIC_TRACKS;
