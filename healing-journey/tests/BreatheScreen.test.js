import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import BreatheScreen from '../screens/BreatheScreen';

// Mock AV (audio)
jest.mock('expo-av', () => ({
  Audio: {
    Sound: jest.fn().mockImplementation(() => ({
      loadAsync: jest.fn().mockResolvedValue(undefined),
      setStatusAsync: jest.fn().mockResolvedValue(undefined),
      unloadAsync: jest.fn().mockResolvedValue(undefined),
    })),
  },
}));

// Mock Sensors
jest.mock('expo-sensors', () => ({
  Accelerometer: {
    addListener: jest.fn(() => ({ remove: jest.fn() })),
    setUpdateInterval: jest.fn(),
  },
}));

// Provide a tiny breathing mode set (what the screen maps over)
jest.mock('../constants/breathingModes', () => ({
  BREATHING_MODES: [
    {
      id: 'quick',
      title: 'Quick Test',
      description: 'Short cycle for testing',
      timings: { inhale: 1, hold: 1, exhale: 1, sec_hold: 1 },
    },
  ],
}));

test('shows mode selection and sensor toggle', () => {
  render(<BreatheScreen />);
  expect(screen.getByText(/Choose Your Exercise/i)).toBeTruthy();
  expect(screen.getByText(/Use Physical Sensor/i)).toBeTruthy();
  // The mocked mode card is present
  expect(screen.getByText(/Quick Test/i)).toBeTruthy();
});

test('can start a mode and finish to see results', async () => {
  render(<BreatheScreen />);

  // Select the mocked mode card by its title
  fireEvent.press(screen.getByText(/Quick Test/i));

  // Exercise view should show Finish Session button; press it
  const finishBtn = await screen.findByText(/Finish Session/i);
  fireEvent.press(finishBtn);

  // Results appear
  expect(await screen.findByText(/Session Complete/i)).toBeTruthy();
  expect(await screen.findByText(/Breathing Cycles/i)).toBeTruthy();
  expect(await screen.findByText(/Total Time/i)).toBeTruthy();
});
