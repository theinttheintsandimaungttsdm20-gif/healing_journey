import * as Notifications from 'expo-notifications';
import {
  scheduleIn10sTest,
  scheduleNextMinuteTest,
  scheduleNextMorningJournalReminder,
  listScheduled
} from '../services/notificationService';

// Mock expo-notifications
jest.mock('expo-notifications', () => ({
  scheduleNotificationAsync: jest.fn(async (config) => {
    return 'mock-id';
  }),
  cancelScheduledNotificationAsync: jest.fn(),
  getAllScheduledNotificationsAsync: jest.fn(async () => [
    { identifier: 'mock-id', trigger: { type: 'timeInterval', seconds: 10 } }
  ]),
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  requestPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  setNotificationChannelAsync: jest.fn(),
}));

describe('notificationService', () => {
  it('schedules a 10s test notification', async () => {
    const id = await scheduleIn10sTest();
    expect(id).toBe('mock-id');
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalled();
  });

  it('schedules a next-minute test notification', async () => {
    const id = await scheduleNextMinuteTest();
    expect(id).toBe('mock-id');
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalled();
  });

  it('schedules next morning journal reminder', async () => {
    const scheduled = await scheduleNextMorningJournalReminder();
    expect(scheduled.id).toBe('mock-id');
    expect(scheduled.when.getHours()).toBe(9);
  });

  it('lists scheduled notifications', async () => {
    const scheduled = await listScheduled();
    expect(Array.isArray(scheduled)).toBe(true);
    expect(scheduled[0].identifier).toBe('mock-id');
  });
});
