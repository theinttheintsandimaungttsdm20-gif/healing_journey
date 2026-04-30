// src/screens/QuotesByAuthorScreen.js
import React, { useMemo } from 'react';
import { StyleSheet, FlatList } from 'react-native';
import { COLORS } from '../constants/colors';
import QuoteCard from '../components/QuoteCard';

const QuotesByAuthorScreen = ({ route }) => {
  const { authorName, quotes } = route.params;

  // Filter the quotes to show only those by the selected author
  const filteredQuotes = useMemo(() => {
    return quotes.filter(q => q.a === authorName);
  }, [authorName, quotes]);

  return (
    <FlatList
      data={filteredQuotes}
      keyExtractor={(item, index) => `${item.q}-${index}`}
      renderItem={({ item }) => <QuoteCard quote={item.q} author={item.a} />}
      style={styles.container}
      contentContainerStyle={styles.listContent}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    padding: 15,
    marginBottom: 15, 
  },
});

export default QuotesByAuthorScreen;