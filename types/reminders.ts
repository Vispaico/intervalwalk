export interface Reminder {
  id: string;
  label: string;
  hour: number;
  minute: number;
  active: boolean;
  notificationId?: string;
}
