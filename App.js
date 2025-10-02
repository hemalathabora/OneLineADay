import React, { useState, useRef } from 'react';
import { Pressable, Text, Animated, Easing } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DailyEntry from './screens/DailyEntry';
import Timeline from './screens/Timeline';
import SplashScreen from './screens/SplashScreen'; // <-- Import splash

const Stack = createNativeStackNavigator();

// Custom vibrant themes
const VibrantLightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#f7f7fa',
    primary: '#ff9800',
    card: '#fffbe6',
    text: '#222',
    border: '#ff9800',
    notification: '#ff9800',
  },
};

const VibrantDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#181824',
    primary: '#00bcd4',
    card: '#23233a',
    text: '#fff',
    border: '#00bcd4',
    notification: '#00bcd4',
  },
};

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [showSplash, setShowSplash] = useState(true); // <-- Splash state
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Animated theme toggle button
  const ThemeToggleButton = () => {
    const emoji = isDark ? '🌙' : '☀️';
    const label = isDark ? 'Light' : 'Dark';

    const handlePress = () => {
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.3,
          duration: 150,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 150,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start(() => setIsDark(!isDark));
    };

    return (
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <Pressable
          onPress={handlePress}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            padding: 8,
            backgroundColor: isDark ? '#23233a' : '#fffbe6',
            borderRadius: 20,
            borderWidth: 1,
            borderColor: isDark ? '#00bcd4' : '#ff9800',
            shadowColor: isDark ? '#00bcd4' : '#ff9800',
            shadowOpacity: 0.3,
            shadowRadius: 4,
            shadowOffset: { width: 0, height: 2 },
          }}
        >
          <Text style={{ fontSize: 22, marginRight: 6 }}>{emoji}</Text>
          <Text
            style={{
              color: isDark ? '#00bcd4' : '#ff9800',
              fontWeight: 'bold',
              fontSize: 16,
            }}
          >
            {label}
          </Text>
        </Pressable>
      </Animated.View>
    );
  };

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} isDark={isDark} />;
  }

  return (
    <NavigationContainer theme={isDark ? VibrantDarkTheme : VibrantLightTheme}>
      <Stack.Navigator initialRouteName="DailyEntry">
        <Stack.Screen
          name="DailyEntry"
          options={{
            title: 'One Line a Day',
            headerRight: () => <ThemeToggleButton />,
            headerStyle: {
              backgroundColor: isDark ? '#23233a' : '#fffbe6',
            },
            headerTitleStyle: {
              color: isDark ? '#00bcd4' : '#ff9800',
              fontWeight: 'bold',
            },
          }}
        >
          {props => <DailyEntry {...props} isDark={isDark} />}
        </Stack.Screen>

        <Stack.Screen
          name="Timeline"
          options={{
            title: 'Your Timeline',
            headerRight: () => <ThemeToggleButton />,
            headerStyle: {
              backgroundColor: isDark ? '#23233a' : '#fffbe6',
            },
            headerTitleStyle: {
              color: isDark ? '#00bcd4' : '#ff9800',
              fontWeight: 'bold',
            },
          }}
        >
          {props => <Timeline {...props} isDark={isDark} />}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
