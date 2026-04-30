import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, Platform, Alert } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  getUserName,
  getJournalEntries,
  getLastQuoteDate,
  saveLastQuoteDate,
  getDailyQuote,
  saveDailyQuote,
} from '../services/storageService';
import { getTodaysQuote } from '../services/quoteService';
import ScreenWrapper from '../components/ScreenWrapper';
import QuoteCard from '../components/QuoteCard';
import { COLORS } from '../constants/colors';

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 18) return 'Good Afternoon';
  return 'Good Evening';
};

const HomeScreen = ({ navigation }) => {
  const [userName, setUserName] = useState('');
  const [markedDates, setMarkedDates] = useState({});
  const [dailyQuote, setDailyQuote] = useState(null);

  // Get today's date string in the format 'YYYY-MM-DD'
  const todayString = new Date().toISOString().split('T')[0];

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        const name = await getUserName();
        setUserName(name || '');

        const entries = await getJournalEntries();
        const newMarkedDates = {};
        for (const date in entries) {
          newMarkedDates[date] = { marked: true, dotColor: COLORS.accent };
        }
        setMarkedDates(newMarkedDates);

        const lastQuoteDate = await getLastQuoteDate();
        if (lastQuoteDate !== todayString) {
          const quote = await getTodaysQuote();
          setDailyQuote(quote);
          await saveDailyQuote(quote);
          await saveLastQuoteDate(todayString);
        } else {
          const storedQuote = await getDailyQuote();
          setDailyQuote(storedQuote);
        }
      };
      loadData();
    }, [todayString])
  );

  const handleDayPress = (day) => {
    if (day.dateString > todayString) {
      Alert.alert(
        "Future Date",
        "Journal entries can only be created for today or past dates."
      );
      return;
    }
    navigation.navigate('JournalEntry', { date: day.dateString });
  };

  return (
    <ScreenWrapper style={styles.container}>
      <View style={styles.greetingContainer}>
        <Text style={styles.greetingText}>{getGreeting()},</Text>
        <Text style={styles.userNameText}>{userName}</Text>
      </View>
      {dailyQuote && (
        <View style={styles.quoteContainer}>
          <QuoteCard quote={dailyQuote.q} author={dailyQuote.a} />
        </View>
      )}

      {/* ---  Journaling Prompt --- */}
      <View style={styles.journalPromptContainer}>
        <Ionicons name="pencil-outline" size={20} color={COLORS.primary} />
        <Text style={styles.journalPromptText}>
          Tap a date to start journaling
        </Text>
      </View>

      <Calendar
        onDayPress={handleDayPress}
        maxDate={todayString}
        theme={calendarTheme}
        style={styles.calendar}
        markedDates={markedDates}
      />
    </ScreenWrapper>
  );
};

const calendarTheme = {
    backgroundColor: COLORS.background,
    calendarBackground: COLORS.background,
    textSectionTitleColor: COLORS.primary,
    selectedDayBackgroundColor: COLORS.primary,
    selectedDayTextColor: COLORS.white,
    todayTextColor: COLORS.accent,
    dayTextColor: COLORS.text,
    textDisabledColor: '#d9e1e8',
    arrowColor: COLORS.primary,
    monthTextColor: COLORS.text,
    textMonthFontWeight: 'bold',
};

const styles = StyleSheet.create({
    container: { paddingHorizontal: 20 },
    greetingContainer: {
      paddingTop: Platform.OS === 'android' ? 20 : 0,
      paddingBottom: 20,
      alignItems: 'center',
    },
    greetingText: { fontSize: 22, color: COLORS.text },
    userNameText: { fontSize: 28, fontWeight: 'bold', color: COLORS.text },
    quoteContainer: { marginBottom: 20 },
    calendar: { borderRadius: 12 },

    // ---  Styles for the journaling prompt ---
    journalPromptContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#F0F4F8', // A light, complementary background
      padding: 12,
      borderRadius: 10,
      marginBottom: 20, // Space before the calendar
    },
    journalPromptText: {
      marginLeft: 8, // Space between icon and text
      fontSize: 16,
      color: COLORS.primary,
      fontWeight: '600',
    },
});

export default HomeScreen;