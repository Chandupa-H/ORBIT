import Feather from '@expo/vector-icons/Feather';
import { Image, ImageContentFit } from 'expo-image';
import React, { useState } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { theme } from '@/theme/theme';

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
  const [hasError, setHasError] = useState(false);

  if (!uri || hasError) {
    return (
      <View style={[styles.fallback, style]}>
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
      style={[styles.image, style as never]}
      contentFit={contentFit}
      transition={250}
      accessibilityLabel={accessibilityLabel}
      onError={() => setHasError(true)}
    />
  );
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: theme.colors.surfaceElevated,
  },
  fallback: {
    backgroundColor: theme.colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
