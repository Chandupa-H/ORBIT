import Feather from '@expo/vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

import { useAppSelector } from '@/store/hooks';
import { theme } from '@/theme/theme';

export default function SplashRoute() {
  const { isAuthenticated, isRestoring } = useAppSelector((state) => state.auth);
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
      colors={theme.gradients.cosmicHero}
      style={styles.container}>
      <Animated.View
        style={[
          styles.logoWrap,
          { opacity: fade, transform: [{ scale: pulse }] },
        ]}>
        <View style={styles.orbitRing}>
          <Feather
            name="globe"
            size={42}
            color={theme.colors.starlightCyan}
          />
        </View>
        <Text style={styles.title}>ORBIT</Text>
        <Text style={styles.tagline}>Explore Beyond Earth</Text>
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
    width: 96,
    height: 96,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surfaceElevated,
    borderWidth: 1.5,
    borderColor: theme.colors.borderAccent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.lg,
    ...theme.shadows.glow,
  },
  title: {
    ...theme.typography.display,
    color: theme.colors.textPrimary,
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
