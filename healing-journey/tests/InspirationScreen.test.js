import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import InspirationScreen from '../screens/InspirationScreen';

// Mock the top-tabs to render screens inline
jest.mock('@react-navigation/material-top-tabs', () => {
  const React = require('react');
  return {
    createMaterialTopTabNavigator: () => {
      const Navigator = ({ children }) => (
        <>
          {React.Children.map(children, (child) => {
            const Comp = child.props.component;
            // If <Tab.Screen component={...}/>
            if (Comp) return React.createElement(Comp, child.props);
            // Or if <Tab.Screen>{() => <Comp/>}</Tab.Screen>
            if (typeof child.props.children === 'function') {
              return child.props.children({});
            }
            return child.props.children;
          })}
        </>
      );
      const Screen = ({ children }) => children ?? null;
      return { Navigator, Screen };
    },
  };
});

// Mock tab child screens to deterministic markers
jest.mock('../screens/AllQuoteScreen', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return ({ quotes }) => <Text>{`ALL_TAB (${quotes?.length ?? 0})`}</Text>;
});
jest.mock('../screens/AuthorsScreen', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return ({ quotes }) => <Text>{`AUTHORS_TAB (${quotes?.length ?? 0})`}</Text>;
});

// Mock services
jest.mock('../services/quoteService', () => ({
  getAllQuotes: jest.fn(async () => [
    { q: 'A', a: 'AA' },
    { q: 'B', a: 'BB' },
  ]),
  getKeywords: jest.fn(async () => ['mindfulness', 'gratitude']),
}));

test('loads quotes and renders tabs', async () => {
  render(
    <NavigationContainer>
      <InspirationScreen />
    </NavigationContainer>
  );

  // After loading, our mocked tab children should render
  expect(await screen.findByText(/ALL_TAB \(2\)/i)).toBeTruthy();
  expect(await screen.findByText(/AUTHORS_TAB \(2\)/i)).toBeTruthy();
});
