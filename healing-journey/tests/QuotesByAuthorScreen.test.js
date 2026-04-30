// tests/QuotesByAuthorScreen.test.js
import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import QuotesByAuthorScreen from '../screens/QuotesByAuthorScreen';

describe('QuotesByAuthorScreen', () => {
  it('renders quotes for the given author', async () => {
    const route = {
      params: {
        authorName: 'Maya Angelou',
        quotes: [
          { q: 'Quote one', a: 'Maya Angelou' },
          { q: 'Quote two', a: 'Maya Angelou' },
          { q: 'Another author quote', a: 'Someone Else' },
        ],
      },
    };
    const navigation = { setOptions: jest.fn(), goBack: jest.fn() };

    render(
      <NavigationContainer>
        <QuotesByAuthorScreen route={route} navigation={navigation} />
      </NavigationContainer>
    );

    // Specific quotes render
    expect(await screen.findByText(/Quote one/i)).toBeTruthy();
    expect(await screen.findByText(/Quote two/i)).toBeTruthy();

    // Author label appears for each rendered quote card
    const authorLabels = await screen.findAllByText(/Maya Angelou/i);
    expect(authorLabels.length).toBeGreaterThanOrEqual(2);
  });
});
