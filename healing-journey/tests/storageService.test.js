// tests/storageService.test.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  saveUserName, getUserName,
  saveJournalEntry, getJournalEntries,
  saveLastQuoteDate, getLastQuoteDate,
  saveDailyQuote, getDailyQuote,
} from '../services/storageService';

describe('storageService', () => {
  it('saves and retrieves name', async () => {
    await saveUserName('Alice');
    const name = await getUserName();
    expect(name).toBe('Alice');
  });

  it('saves and reads journal entries per date', async () => {
    const date = '2025-08-31';
    const entry = { mood: '🙂', answers: ['a','b','c'] };
    await saveJournalEntry(date, entry);
    const all = await getJournalEntries();
    expect(all[date]).toEqual(entry);
  });

  it('persists last quote date', async () => {
    await saveLastQuoteDate('2025-08-31');
    const d = await getLastQuoteDate();
    expect(d).toBe('2025-08-31');
  });

  it('persists daily quote object', async () => {
    const q = { q: 'Be kind', a: 'Unknown' };
    await saveDailyQuote(q);
    const got = await getDailyQuote();
    expect(got).toEqual(q);
  });
});
