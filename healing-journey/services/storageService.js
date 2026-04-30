import AsyncStorage from '@react-native-async-storage/async-storage';

const USER_NAME_KEY = '@MindfulApp:userName';
const JOURNAL_ENTRIES_KEY = '@MindfulApp:journalEntries';
const LAST_QUOTE_DATE_KEY = '@MindfulApp:lastQuoteDate';
const DAILY_QUOTE_KEY = '@MindfulApp:dailyQuote';

export const saveUserName = async (name) => {
  try {
    await AsyncStorage.setItem(USER_NAME_KEY, name);
  } catch (e) {
    console.error('Error saving user name:', e);
  }
};
export const getUserName = async () => {
  try {
    return await AsyncStorage.getItem(USER_NAME_KEY);
  } catch (e) {
    console.error('Error getting user name:', e);
    return null;
  }
};
export const getJournalEntries = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(JOURNAL_ENTRIES_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : {};
  } catch (e) {
    console.error('Error getting journal entries:', e);
    return {};
  }
};
export const saveJournalEntry = async (date, entryData) => {
  try {
    const allEntries = await getJournalEntries();
    const updatedEntries = { ...allEntries, [date]: entryData };
    const jsonValue = JSON.stringify(updatedEntries);
    await AsyncStorage.setItem(JOURNAL_ENTRIES_KEY, jsonValue);
  } catch (e) {
    console.error('Error saving journal entry:', e);
  }
};
export const saveLastQuoteDate = async (dateString) => {
  try {
    await AsyncStorage.setItem(LAST_QUOTE_DATE_KEY, dateString);
  } catch (e) {
    console.error('Error saving last quote date:', e);
  }
};
export const getLastQuoteDate = async () => {
  try {
    return await AsyncStorage.getItem(LAST_QUOTE_DATE_KEY);
  } catch (e) {
    console.error('Error getting last quote date:', e);
    return null;
  }
};
export const saveDailyQuote = async (quote) => {
  try {
    const jsonValue = JSON.stringify(quote);
    await AsyncStorage.setItem(DAILY_QUOTE_KEY, jsonValue);
  } catch (e) {
    console.error('Error saving daily quote:', e);
  }
};
export const getDailyQuote = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(DAILY_QUOTE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (e) {
    console.error('Error getting daily quote:', e);
    return null;
  }
};
