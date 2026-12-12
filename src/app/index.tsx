import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';

import { useAppSelector } from '@/store/hooks';
import { theme } from '@/theme/theme';
import { useOrbitTheme } from '@/theme/ThemeContext';

const ORBIT_LOGO = require('@/assets/images/orbit-logo.png');

export default function SplashRoute() {
  const { isAuthenticated, isRestoring } = useAppSelector((state) => state.auth);
  const { isDark, theme: activeTheme } = useOrbitTheme();
  const [pulse] = useState(() => new Animated.Value(0.85));
  const [fade] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 650,
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, {
            toValue: 1.05,
            duration: 1400,
            useNativeDriver: true,
          }),
          Animated.timing(pulse, {
            toValue: 0.85,
            duration: 1400,
            useNativeDriver: true,
          }),
        ]),
      ),
    ]).start();
  }, [fade, pulse]);

  useEffect(() => {
    if (isRestoring) return;
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        router.replace('/(tabs)/home');
      } else {
        router.replace('/(auth)/login');
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [isAuthenticated, isRestoring]);

  return (
    <LinearGradient
      colors={activeTheme.gradients.cosmicHero}
      style={styles.container}>
      <Animated.View
        style={[
          styles.logoWrap,
          { opacity: fade, transform: [{ scale: pulse }] },
        ]}>
        <View
          style={[
            styles.orbitRing,
            {
              backgroundColor: activeTheme.colors.surfaceElevated,
              borderColor: activeTheme.colors.borderAccent,
            },
          ]}>
          <Image
            source={ORBIT_LOGO}
            style={styles.logoImage}
            contentFit="contain"
            accessibilityLabel="ORBIT logo"
          />
        </View>
        <Text
          style={[
            styles.title,
            { color: isDark ? '#38BDF8' : '#0052CC' },
          ]}>
          ORBIT
        </Text>
        <Text
          style={[styles.tagline, { color: activeTheme.colors.textSecondary }]}>
          Explore Beyond Earth
        </Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWrap: {
    alignItems: 'center',
  },
  orbitRing: {
    width: 112,
    height: 112,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surfaceElevated,
    borderWidth: 1.5,
    borderColor: theme.colors.borderAccent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.lg,
    ...theme.shadows.glow,
  },
  logoImage: {
    width: 82,
    height: 82,
  },
  title: {
    fontFamily: Platform.select({
      ios: 'AvenirNext-Heavy',
      android: 'sans-serif-condensed',
      default: 'system-ui, -apple-system, sans-serif',
    }),
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '900',
    letterSpacing: 6,
  },
  tagline: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
});
