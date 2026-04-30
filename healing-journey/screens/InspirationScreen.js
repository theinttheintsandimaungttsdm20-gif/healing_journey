import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { COLORS } from '../constants/colors';
import { getAllQuotes, getKeywords } from '../services/quoteService';

import AllQuotesScreen from './AllQuoteScreen';
import AuthorsScreen from './AuthorsScreen';

const Tab = createMaterialTopTabNavigator();

// --- STEP 1: Create a new component specifically for the Keywords tab content ---
// This component will be responsible for its OWN data fetching.
const KeywordsTabContent = () => {
  const [keywords, setKeywords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // This useEffect will only run when this component is mounted (i.e., when the user swipes to this tab)
    const loadKeywords = async () => {
      try {
        const data = await getKeywords();
        setKeywords(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    loadKeywords();
  }, []); // The empty array ensures this only runs once

  if (isLoading) {
    return (
      <View style={styles.centeredContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centeredContainer}>
        <Text style={styles.errorText}>Error: {error}</Text>
      </View>
    );
  }
};


// --- STEP 2: Simplify the main InspirationScreen component ---
const InspirationScreen = () => {
  // This component is now ONLY responsible for fetching the quotes
  const [quotes, setQuotes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        // Only fetch the quotes needed for the first two tabs
        const quotesData = await getAllQuotes();
        setQuotes(quotesData);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    loadInitialData();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.centeredContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centeredContainer}>
        <Text style={styles.errorText}>Error: {error}</Text>
      </View>
    );
  }

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: 'gray',
        tabBarIndicatorStyle: { backgroundColor: COLORS.primary },
        tabBarLabelStyle: { fontWeight: 'bold' },
      }}
    >
      <Tab.Screen name="All Quotes">
        {() => <AllQuotesScreen quotes={quotes} />}
      </Tab.Screen>
      <Tab.Screen name="Authors">
        {() => <AuthorsScreen quotes={quotes} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  errorText: {
    fontSize: 18,
    color: '#D8000C',
    textAlign: 'center',
    padding: 20,
  },
});

export default InspirationScreen;