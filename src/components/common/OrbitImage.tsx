import Feather from '@expo/vector-icons/Feather';
import { Image, ImageContentFit } from 'expo-image';
import React, { useState } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { useOrbitTheme } from '@/theme/ThemeContext';

interface OrbitImageProps {
  uri?: string | null;
  style?: StyleProp<ViewStyle>;
  contentFit?: ImageContentFit;
  accessibilityLabel?: string;
}

export function OrbitImage({
  uri,
  style,
  contentFit = 'cover',
  accessibilityLabel,
}: OrbitImageProps) {
  const { theme } = useOrbitTheme();
  const [hasError, setHasError] = useState(false);

  if (!uri || hasError) {
    return (
      <View
        style={[
          styles.fallback,
          { backgroundColor: theme.colors.surfaceElevated },
          style,
        ]}>
        <Feather
          name="image"
          size={theme.iconSizes.lg}
          color={theme.colors.textMuted}
        />
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={[{ backgroundColor: theme.colors.surfaceElevated }, style as never]}
      contentFit={contentFit}
      transition={250}
      accessibilityLabel={accessibilityLabel}
      onError={() => setHasError(true)}
    />
  );
}

const styles = StyleSheet.create({
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
