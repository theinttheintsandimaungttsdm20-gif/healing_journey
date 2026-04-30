// services/notificationService.js
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Keys to track specific scheduled notifications (so we can cancel only ours)
const KEYS = {
  JOURNAL_REMINDER_ID: 'hj_journal_reminder_id',
  MORNING_QUOTE_ID: 'hj_morning_quote_id',
  EVENING_QUOTE_ID: 'hj_evening_quote_id',
};

// Foreground behaviour
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Ensure permissions + Android channel (idempotent)
export async function ensureNotificationSetup() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
      sound: 'default',
    });
  }

  let { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') {
    ({ status } = await Notifications.requestPermissionsAsync());
  }
  return status === 'granted';
}

// (Optional) Push token for dev/prod builds only (Expo Go on SDK 53 cannot get tokens)
export async function maybeGetPushTokenAsync() {
  if (!Device.isDevice) return null;
  if (Constants.appOwnership === 'expo') {
    // Expo Go (SDK 53): push tokens not available; local notifications still work.
    return null;
  }
  try {
    const t = await Notifications.getExpoPushTokenAsync();
    return t?.data ?? null;
  } catch {
    return null;
  }
}

/**
 * Schedule a one-off local notification for **9:00 AM tomorrow**.
 * - Cancels the previously scheduled journal reminder (only that one).
 * - Stores the new identifier so future calls won’t duplicate.
 */
export async function scheduleNextMorningJournalReminder() {
  const granted = await ensureNotificationSetup();
  if (!granted) {
    console.warn('Notification permission not granted.');
    return null;
  }

  // Cancel previous specific reminder (if any)
  const prevId = await AsyncStorage.getItem(KEYS.JOURNAL_REMINDER_ID);
  if (prevId) {
    try {
      await Notifications.cancelScheduledNotificationAsync(prevId);
    } catch {}
  }

  // Build "tomorrow at 09:00"
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  tomorrow.setHours(9, 0, 0, 0);

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: '☀️ Good Morning!',
      body: 'Time for your daily reflection. How are you feeling today?',
    },
    // Date trigger → one-off
    trigger: tomorrow,
  });

  await AsyncStorage.setItem(KEYS.JOURNAL_REMINDER_ID, id);
  console.log(
    `Next journaling reminder scheduled for ${tomorrow.toString()} (id: ${id})`
  );
  return { id, when: tomorrow };
}

export async function scheduleDailyQuoteNotifications(
  morningQuote,
  eveningQuote
) {
  const granted = await ensureNotificationSetup();
  if (!granted) return null;

  // Cancel/re-schedule morning
  const oldMorning = await AsyncStorage.getItem(KEYS.MORNING_QUOTE_ID);
  if (oldMorning) {
    try {
      await Notifications.cancelScheduledNotificationAsync(oldMorning);
    } catch {}
  }
  const morningId = await Notifications.scheduleNotificationAsync({
    content: {
      title: '☀️ Your Daily Inspiration',
      body: `"${morningQuote.quote}" — ${morningQuote.author}`,
    },
    trigger: { hour: 9, minute: 0, repeats: true },
  });
  await AsyncStorage.setItem(KEYS.MORNING_QUOTE_ID, morningId);

  // Cancel/re-schedule evening
  const oldEvening = await AsyncStorage.getItem(KEYS.EVENING_QUOTE_ID);
  if (oldEvening) {
    try {
      await Notifications.cancelScheduledNotificationAsync(oldEvening);
    } catch {}
  }
  const eveningId = await Notifications.scheduleNotificationAsync({
    content: {
      title: '🌙 An Evening Thought',
      body: `"${eveningQuote.quote}" — ${eveningQuote.author}`,
    },
    trigger: { hour: 20, minute: 41, repeats: true },
  });
  await AsyncStorage.setItem(KEYS.EVENING_QUOTE_ID, eveningId);

  console.log('Daily quote notifications scheduled.');
  return { morningId, eveningId };
}

// Tiny testers you can call from UI while developing
export async function scheduleIn10sTest() {
  const granted = await ensureNotificationSetup();
  if (!granted) return null;
  return Notifications.scheduleNotificationAsync({
    content: {
      title: '⏱ Test (10s)',
      body: 'This proves local notifications work.',
    },
    trigger: { seconds: 10 },
  });
}

export async function scheduleNextMinuteTest() {
  const granted = await ensureNotificationSetup();
  if (!granted) return null;
  const t = new Date(Date.now() + 60 * 1000);
  t.setMilliseconds(0);
  return Notifications.scheduleNotificationAsync({
    content: {
      title: '⏱ Test (next minute)',
      body: `For ${t.toLocaleTimeString()}`,
    },
    trigger: t,
  });
}

export async function listScheduled() {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  console.log('Scheduled:', all);
  return all;
}
