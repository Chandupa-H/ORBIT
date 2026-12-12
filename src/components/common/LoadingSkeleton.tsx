import React, { useEffect, useState } from 'react';
import { Animated, DimensionValue, ViewStyle } from 'react-native';

import { useOrbitTheme } from '@/theme/ThemeContext';

interface LoadingSkeletonProps {
  width?: DimensionValue;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function LoadingSkeleton({
  width = '100%',
  height = 18,
  borderRadius = 8,
  style,
}: LoadingSkeletonProps) {
  const { theme } = useOrbitTheme();
  const [opacity] = useState(() => new Animated.Value(0.4));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.85,
          duration: 850,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.4,
          duration: 850,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          backgroundColor: theme.colors.surfaceElevated,
          width,
          height,
          borderRadius,
          opacity,
        },
        style,
      ]}
    />
  );
}
