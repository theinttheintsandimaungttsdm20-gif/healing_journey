// src/screens/AllQuotesScreen.js
import React from 'react';
// NEW: Import View to wrap the card for styling
import { StyleSheet, FlatList, View } from 'react-native';
import { COLORS } from '../constants/colors';
import QuoteCard from '../components/QuoteCard';

const AllQuotesScreen = ({ quotes }) => {
  const renderQuote = ({ item }) => (
    <View style={styles.cardContainer}>
      <QuoteCard quote={item.q} author={item.a} />
    </View>
  );

  return (
    <FlatList
      data={quotes}
      keyExtractor={(item, index) => `${item.q}-${index}`}
      renderItem={renderQuote}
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
    // Increased padding slightly for better edge spacing
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  cardContainer: {
    marginBottom: 15, 
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
});

export default AllQuotesScreen;