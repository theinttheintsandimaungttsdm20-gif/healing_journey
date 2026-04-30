// tests/HomeScreen.test.js
import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import HomeScreen from '../screens/HomeScreen';

// Mock services used by HomeScreen
jest.mock('../services/storageService', () => ({
  getUserName: jest.fn(async () => 'Tester'),
  getJournalEntries: jest.fn(async () => ({})),
  getLastQuoteDate: jest.fn(async () => null),
  saveLastQuoteDate: jest.fn(async () => {}),
  getDailyQuote: jest.fn(async () => null),
  saveDailyQuote: jest.fn(async () => {}),
}));

jest.mock('../services/quoteService', () => ({
  getTodaysQuote: jest.fn(async () => ({ q: 'Be kind', a: 'Unknown' })),
}));

test('renders greeting with name and daily quote', async () => {
  render(
    <NavigationContainer>
      <HomeScreen />
    </NavigationContainer>
  );

  expect(await screen.findByText(/Tester/i)).toBeTruthy();
  expect(await screen.findByText(/Be kind/i)).toBeTruthy();
  // Calendar is stubbed in jest-setup.js with testID="calendar"
  expect(screen.getByTestId('calendar')).toBeTruthy();
});
