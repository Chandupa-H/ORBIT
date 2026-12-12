import Feather from '@expo/vector-icons/Feather';
import {
  GestureResponderEvent,
  Pressable,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';

import { useOrbitTheme } from '@/theme/ThemeContext';

interface FavouriteButtonProps {
  isFavourited: boolean;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'overlay' | 'surface';
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function FavouriteButton({
  isFavourited,
  onPress,
  disabled = false,
  variant = 'overlay',
  style,
  accessibilityLabel,
}: FavouriteButtonProps) {
  const { theme } = useOrbitTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = (e: GestureResponderEvent) => {
    e.stopPropagation();
    scale.set(
      withSequence(
        withSpring(1.28, { damping: 10, stiffness: 320 }),
        withSpring(1, { damping: 12, stiffness: 260 }),
      ),
    );
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={
        accessibilityLabel ??
        (isFavourited ? 'Remove from favourites' : 'Save to favourites')
      }
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor:
            variant === 'surface'
              ? isFavourited
                ? theme.colors.infoSoft
                : theme.colors.surface
              : isFavourited
                ? theme.colors.surfaceElevated
                : theme.colors.overlayDark,
          borderColor: isFavourited
            ? theme.colors.starlightCyan
            : theme.colors.borderSubtle,
        },
        pressed && styles.pressed,
        style,
      ]}>
      <Animated.View style={animatedStyle}>
        <Feather
          name="bookmark"
          size={theme.iconSizes.sm}
          color={
            isFavourited
              ? theme.colors.starlightCyan
              : variant === 'surface'
                ? theme.colors.textPrimary
                : '#FFFFFF'
          }
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: 9999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
});
