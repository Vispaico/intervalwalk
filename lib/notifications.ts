import * as Notifications from 'expo-notifications';

export const requestNotificationPermissions = async () => {
  const settings = await Notifications.getPermissionsAsync();
  if (settings.granted || settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) {
    return true;
  }

  const { granted } = await Notifications.requestPermissionsAsync();
  return granted;
};

export const scheduleDailyNotification = async (
  hour: number,
  minute: number,
  body: string
) => {
  return Notifications.scheduleNotificationAsync({
    content: {
      title: 'Interval Walking Reminder',
      body,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
};

export const cancelNotification = async (id: string) => {
  await Notifications.cancelScheduledNotificationAsync(id);
};
