# Features

Journal: date picker, mood selector, guided prompts; next-day 09:00 reminder after saving.

Inspiration: daily quote on Home; browse All Quotes and by Author (ZenQuotes API).

Breathe: 10 breathing modes with audio cues; optional accelerometer guidance (belly-breathing biofeedback) + session summary.

Persistence: user name, entries, and last quote cached in AsyncStorage.

Automated tests: unit/component tests for services & screens using Jest + React Native Testing Library.

# Tech Stack

React Native (0.79) with Expo SDK 53

Navigation: @react-navigation/native, top tabs

Storage: @react-native-async-storage/async-storage

Notifications: expo-notifications (local)

Sensors: expo-sensors (Accelerometer)

Audio: expo-av

Testing: jest-expo, @testing-library/react-native

# Install and Run
npm install
npx expo-doctor         
npx expo start 

# Testing
npm test                   
npm test -- --coverage     

Notifications

Local notifications scheduled via notificationService.

On save (Journal): schedules one-off next day 09:00 reminder.

Android setup (handled in code):

Creates a channel with MAX importance.

Requests notification permission on first use.

Device settings to confirm if delivery is missing:

App notifications Allowed

Battery Unrestricted (disable optimization)

Not in “Sleeping apps”

Do Not Disturb off

Sensor-Guided Breathing

Toggle Use Physical Sensor on Breathe screen.

Place phone face-up on abdomen; after a short “Listening…” calibration, inhale/exhale phases auto-advance via the accelerometer (z-axis).

Robustness:

Baseline calibration (adapts to device angle)

Smoothing + hysteresis (reduces jitter)

Time-based fallback (won’t get stuck if motion is shallow)

Troubleshooting

Metro cache / odd bundling issues

# stop Metro, then:
npx expo start -c

# API & Data

Quotes: ZenQuotes API (free endpoint).
Fallback to a default quote if the network call fails.

# Privacy

All personal data (name, journal entries) is stored locally on device via AsyncStorage. No cloud sync in this version.