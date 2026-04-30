// jest-setup.js
import '@testing-library/jest-native/extend-expect';

/**
 * --- Core RN/Expo test stabilizers ---
 */

// Avoid Reanimated native errors
jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));
// Avoid animated helper warnings
try {
  // If this resolves, we’re on an RN that ships the helper at this path.
  // (Older/newer RN may not include it.)
  require.resolve('react-native/Libraries/Animated/NativeAnimatedHelper');
  jest.mock('react-native/Libraries/Animated/NativeAnimatedHelper', () => ({}));
} catch {
  // No-op: not present in this RN build; nothing to mock.
}
// Gesture handler stub
jest.mock('react-native-gesture-handler', () => ({}));

/**
 * --- Expo runtime guards (prevents "winter/runtime.native.ts" import errors) ---
 * We don’t need real Expo runtime in unit tests; mock as empty.
 */
jest.mock('expo', () => ({ __esModule: true, default: {} }));
try {
  require.resolve('@expo/metro-runtime');
  jest.mock('@expo/metro-runtime', () => ({}));
} catch { /* not present in this project; skip */ }

try {
  require.resolve('expo');
  jest.mock('expo', () => ({ __esModule: true, default: {} }));
} catch { /* if 'expo' isn't imported, no need to mock */ }

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { appOwnership: 'expo' },
}));

/**
 * --- Icons ---
 * Works whether your code imports from @expo/vector-icons or react-native-vector-icons.
 */
jest.mock('@expo/vector-icons', () => ({ Ionicons: 'Ionicons' }));
jest.mock('react-native-vector-icons/Ionicons', () => 'Ionicons');

/**
 * --- Calendar stub (keeps HomeScreen render simple) ---
 */
jest.mock('react-native-calendars', () => {
  const React = require('react');
  const { View, Text } = require('react-native');
  return {
    Calendar: (props) => (
      <View testID="calendar">
        <Text>Calendar stub</Text>
      </View>
    ),
  };
});

/**
 * --- AsyncStorage: provide a DEFAULT export object ---
 * (Fixes "NativeModule: AsyncStorage is null" in Jest)
 */
jest.mock('@react-native-async-storage/async-storage', () => {
  let store = {};
  const api = {
    setItem: jest.fn(async (k, v) => { store[k] = v; }),
    getItem: jest.fn(async (k) => (k in store ? store[k] : null)),
    removeItem: jest.fn(async (k) => { delete store[k]; }),
    clear: jest.fn(async () => { store = {}; }),
    getAllKeys: jest.fn(async () => Object.keys(store)),
    multiRemove: jest.fn(async (keys) => { keys.forEach(k => delete store[k]); }),
  };
  return { __esModule: true, default: api };
});

/**
 * --- Expo Notifications: lightweight mock ---
 */
jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  requestPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  setNotificationChannelAsync: jest.fn(async () => {}),
  scheduleNotificationAsync: jest.fn(async () => 'mock-id'),
  cancelScheduledNotificationAsync: jest.fn(async () => {}),
  cancelAllScheduledNotificationsAsync: jest.fn(async () => {}),
  getAllScheduledNotificationsAsync: jest.fn(async () => []),
}));
jest.mock('./components/ScreenWrapper', () => {
  const React = require('react');
  return ({ children }) => <>{children}</>;
});

jest.mock('./components/CustomButton', () => {
  const React = require('react');
  const { TouchableOpacity, Text } = require('react-native');
  return ({ title, onPress }) => (
    <TouchableOpacity onPress={onPress} testID="custom-button">
      <Text>{typeof title === 'string' ? title : 'Button'}</Text>
    </TouchableOpacity>
  );
});