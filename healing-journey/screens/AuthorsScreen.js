// src/screens/AuthorsScreen.js
import React, { useMemo } from 'react';
import {
  StyleSheet,
  FlatList,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../constants/colors';

const AuthorsScreen = ({ quotes }) => {
  const navigation = useNavigation();

  // useMemo ensures this expensive calculation only runs when the quotes array changes
  const authors = useMemo(() => {
    const authorSet = new Set(quotes.map(q => q.a));
    return Array.from(authorSet).sort();
  }, [quotes]);

  const handleAuthorPress = (authorName) => {
    // Navigate to the screen that shows quotes for this author
    navigation.navigate('QuotesByAuthor', { authorName, quotes });
  };

  return (
    <FlatList
      data={authors}
      keyExtractor={(item) => item}
      renderItem={({ item }) => (
        <TouchableOpacity onPress={() => handleAuthorPress(item)}>
          <View style={styles.authorItem}>
            <Text style={styles.authorName}>{item}</Text>
          </View>
        </TouchableOpacity>
      )}
      style={styles.container}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  authorItem: {
    backgroundColor: COLORS.white,
    paddingVertical: 20,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grey,
  },
  authorName: {
    fontSize: 18,
    color: COLORS.text,
  },
});

export default AuthorsScreen;