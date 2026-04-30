// screens/JournalEntryScreen.js
import React, { useState, useEffect, useLayoutEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import ScreenWrapper from '../components/ScreenWrapper';
import CustomButton from '../components/CustomButton';
import { COLORS } from '../constants/colors';
import { getJournalEntries, saveJournalEntry } from '../services/storageService';

// ✅ use the modularized notification service
import {
  ensureNotificationSetup,
  scheduleNextMorningJournalReminder,
} from '../services/notificationService';

// --- Constants ---
const moods = ['😊', '🙂', '😐', '😟', '😞'];
const journalQuestions = [
  'Do you want to say something?',
  'What is one thing that brought you joy today?',
  "Who is someone you're grateful for right now, and why?",
  'What is a simple pleasure you\'re looking forward to?',
];

// --- Main Component ---
const JournalEntryScreen = ({ route, navigation }) => {
  const { date } = route.params;
  const [entry, setEntry] = useState({ mood: null, answers: ['', '', ''] });
  const [isEditing, setIsEditing] = useState(false);
  const [initialEntryExists, setInitialEntryExists] = useState(false);

  // Load existing entry
  useEffect(() => {
    const loadEntry = async () => {
      const allEntries = await getJournalEntries();
      if (allEntries[date]) {
        setEntry(allEntries[date]);
        setInitialEntryExists(true);
      } else {
        setIsEditing(true);
      }
    };
    loadEntry();
  }, [date]);

  // Add "Edit" header button when an entry exists
  useLayoutEffect(() => {
    if (initialEntryExists) {
      navigation.setOptions({
        headerRight: () =>
          !isEditing ? (
            <TouchableOpacity onPress={() => setIsEditing(true)} style={styles.headerButton}>
              <Text style={styles.headerButtonText}>Edit</Text>
            </TouchableOpacity>
          ) : null,
      });
    }
  }, [navigation, isEditing, initialEntryExists]);

  const handleAnswerChange = (text, index) => {
    const newAnswers = [...entry.answers];
    newAnswers[index] = text;
    setEntry({ ...entry, answers: newAnswers });
  };

  const handleSave = async () => {
    if (!entry.mood) {
      Alert.alert('Mood Missing', 'Please select a mood for today.');
      return;
    }

    // Persist
    await saveJournalEntry(date, entry);
    Alert.alert('Saved!', 'Your journal entry has been saved.');
    navigation.goBack();

    // Schedule tomorrow 9:00 reminder via the service (modular)
    try {
      await ensureNotificationSetup();
      const scheduled = await scheduleNextMorningJournalReminder();
      if (scheduled?.when) {
        console.log(`Next journaling reminder scheduled for ${scheduled.when.toString()}`);
      }
    } catch (e) {
      console.warn('Failed to schedule next-day reminder:', e);
    }
  };

  return (
    <ScreenWrapper>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Mood Selector */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>How did you feel today?</Text>
            <View style={styles.moodSelector}>
              {moods.map((mood, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.moodButton,
                    entry.mood === mood && styles.moodButtonSelected,
                  ]}
                  onPress={() => isEditing && setEntry({ ...entry, mood })}
                  disabled={!isEditing}
                  activeOpacity={0.6}
                >
                  <Text style={styles.moodIcon}>{mood}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Question Cards */}
          {journalQuestions.map((question, index) => (
            <View style={styles.card} key={index}>
              <Text style={styles.questionText}>{question}</Text>
              <TextInput
                style={[styles.textInput, !isEditing && styles.textInputDisabled]}
                placeholder={
                  isEditing ? 'Type your thoughts here...' : 'No answer given.'
                }
                placeholderTextColor={COLORS.placeholder}
                multiline
                value={entry.answers[index]}
                onChangeText={(text) => handleAnswerChange(text, index)}
                editable={isEditing}
              />
            </View>
          ))}

          {/* Save */}
          {isEditing && (
            <CustomButton title="Save Entry" onPress={handleSave} style={styles.saveButton} />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  scrollView: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 40 },
  section: { marginBottom: 20 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 15,
    textAlign: 'center',
  },
  moodSelector: { flexDirection: 'row', justifyContent: 'space-around' },
  moodButton: {
    padding: 10,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: COLORS.transparent,
  },
  moodButtonSelected: {
    borderColor: COLORS.accent,
    backgroundColor: '#E8F0E9',
  },
  moodIcon: { fontSize: 30 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 3,
  },
  questionText: {
    fontSize: 16,
    color: COLORS.textLight,
    marginBottom: 10,
    fontWeight: '500',
    lineHeight: 22,
  },
  textInput: {
    fontSize: 16,
    color: COLORS.text,
    minHeight: 80,
    textAlignVertical: 'top',
    lineHeight: 22,
  },
  textInputDisabled: { color: COLORS.textLight },
  saveButton: { marginTop: 20 },
  headerButton: { marginRight: 15 },
  headerButtonText: { color: COLORS.primary, fontSize: 16, fontWeight: '600' },
});

export default JournalEntryScreen;
