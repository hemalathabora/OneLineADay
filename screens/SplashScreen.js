import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';

export default function SplashScreen({ onFinish, isDark }) {
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const nameOpacity = useRef(new Animated.Value(0)).current;
  const nameTranslate = useRef(new Animated.Value(20)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const bgAnim = useRef(new Animated.Value(isDark ? 0 : 1)).current;

  useEffect(() => {
    // Animate background color, logo bounce, name fade/slide, subtitle fade
    Animated.sequence([
      Animated.timing(bgAnim, {
        toValue: isDark ? 1 : 0,
        duration: 600,
        useNativeDriver: false,
      }),
      Animated.spring(bounceAnim, {
        toValue: 1,
        friction: 3,
        tension: 80,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(nameOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(nameTranslate, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(subtitleOpacity, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
    ]).start();

    // Simulate loading, then call onFinish
    const timer = setTimeout(() => {
      onFinish();
    }, 2200);

    return () => clearTimeout(timer);
  }, []);

  // Interpolate background color
  const bgColor = bgAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#fffbe6', '#181824'],
  });
  const textColor = isDark ? '#00bcd4' : '#ff9800';

  return (
    <Animated.View style={[styles.container, { backgroundColor: bgColor }]}>
      <Animated.View
        style={{
          transform: [
            {
              scale: bounceAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.7, 1.1],
              }),
            },
            {
              translateY: bounceAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [40, 0],
              }),
            },
          ],
        }}
      >
        <Text style={{ fontSize: 70, color: textColor }}>📝</Text>
      </Animated.View>
      <Animated.Text
        style={{
          fontSize: 32,
          color: textColor,
          fontWeight: 'bold',
          marginTop: 18,
          opacity: nameOpacity,
          transform: [{ translateY: nameTranslate }],
          letterSpacing: 1,
        }}
      >
        One Line a Day
      </Animated.Text>
      <Animated.Text
        style={{
          fontSize: 18,
          color: isDark ? '#fff' : '#222',
          marginTop: 12,
          opacity: subtitleOpacity,
          fontStyle: 'italic',
        }}
      >
        Capture your thoughts, one line at a time.
      </Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
