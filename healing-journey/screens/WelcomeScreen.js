import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { saveUserName } from '../services/storageService';
import ScreenWrapper from '../components/ScreenWrapper';
import { COLORS } from '../constants/colors';

const WelcomeScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const handleStart = async () => {
    if (name.trim().length < 2) {
      Alert.alert(
        'Invalid Name',
        'Please enter a name with at least 2 characters.'
      );
      return;
    }
    await saveUserName(name);
    navigation.replace('Main');
  };
  return (
    <ScreenWrapper style={styles.container}>
      <View>
        <Text style={styles.title}>Welcome!</Text>
        <Text style={styles.subtitle}>What should we call you?</Text>
      </View>
      <TextInput
        style={styles.input}
        placeholder="Enter your name..."
        value={name}
        onChangeText={setName}
      />
      <TouchableOpacity style={styles.button} onPress={handleStart}>
        <Text style={styles.buttonText}>Continue</Text>
      </TouchableOpacity>
    </ScreenWrapper>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 40,
  },
  input: {
    backgroundColor: COLORS.white,
    width: '100%',
    height: 50,
    borderColor: COLORS.grey,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 15,
    fontSize: 16,
    marginBottom: 30,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: 'center',
    width: '100%',
  },
  buttonText: { color: COLORS.white, fontSize: 18, fontWeight: 'bold' },
});
export default WelcomeScreen;
