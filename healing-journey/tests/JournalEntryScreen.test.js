import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';

// import the screen under test
import JournalEntryScreen from '../screens/JournalEntryScreen';

// mock storage + notifications used by the screen
jest.mock('../services/storageService', () => ({
  getJournalEntries: jest.fn(async () => ({})), // no existing entry → editing mode
  saveJournalEntry: jest.fn(async () => {}),
}));

jest.mock('../services/notificationService', () => ({
  ensureNotificationSetup: jest.fn(async () => true),
  scheduleNextMorningJournalReminder: jest.fn(async () => ({
    id: 'mock-id',
    when: new Date('2025-09-01T01:00:00.000Z'),
  })),
}));

describe('JournalEntryScreen', () => {
  const route = { params: { date: '2025-08-31' } };
  const navigation = { setOptions: jest.fn(), goBack: jest.fn() };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows validation if mood not selected', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

    render(<JournalEntryScreen route={route} navigation={navigation} />);

    // "Save Entry" appears because we’re in editing mode
    const saveBtn = await screen.findByText(/Save Entry/i);
    fireEvent.press(saveBtn);

    expect(alertSpy).toHaveBeenCalledWith('Mood Missing', expect.any(String));

    alertSpy.mockRestore();
  });

  it('saves entry and schedules next-morning reminder', async () => {
    const { saveJournalEntry } = require('../services/storageService');
    const { ensureNotificationSetup, scheduleNextMorningJournalReminder } =
      require('../services/notificationService');

    render(<JournalEntryScreen route={route} navigation={navigation} />);

    // Select a mood (tap one of the emoji buttons)
    // Use a loose match to avoid depending on exact emoji set
    const mood = await screen.findByText('🙂');
    fireEvent.press(mood);

    // Type answers
    const inputs = await screen.findAllByPlaceholderText(/Type your thoughts here.../i);
    fireEvent.changeText(inputs[0], 'Answer A');
    fireEvent.changeText(inputs[1], 'Answer B');
    fireEvent.changeText(inputs[2], 'Answer C');

    // Save
    const saveBtn = await screen.findByText(/Save Entry/i);
    fireEvent.press(saveBtn);

    await waitFor(() => {
      expect(saveJournalEntry).toHaveBeenCalledWith('2025-08-31', {
        mood: '🙂',
        answers: ['Answer A', 'Answer B', 'Answer C'],
      });
      expect(ensureNotificationSetup).toHaveBeenCalled();
      expect(scheduleNextMorningJournalReminder).toHaveBeenCalled();
      expect(navigation.goBack).toHaveBeenCalled();
    });
  });
});
