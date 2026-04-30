import React from 'react';
import { render, screen } from '@testing-library/react-native';
import AllQuoteScreen from '../screens/AllQuoteScreen';

// Mock QuoteCard to a simple text element
jest.mock('../components/QuoteCard', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return ({ quote, author }) => <Text>{`${quote} — ${author}`}</Text>;
});

test('renders a list of quotes', async () => {
  const quotes = [
    { q: 'Stay soft.', a: 'Nayyirah Waheed' },
    { q: 'Be kind.', a: 'Unknown' },
  ];

  render(<AllQuoteScreen quotes={quotes} />);

  expect(await screen.findByText(/Stay soft\./i)).toBeTruthy();
  expect(await screen.findByText(/Be kind\./i)).toBeTruthy();
  // authors included
  expect(await screen.findByText(/Nayyirah Waheed/i)).toBeTruthy();
});
