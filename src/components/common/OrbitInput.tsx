import Feather from '@expo/vector-icons/Feather';
import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';

import { useOrbitTheme } from '@/theme/ThemeContext';

interface OrbitInputProps extends TextInputProps {
  label: string;
  icon?: keyof typeof Feather.glyphMap;
  error?: string;
  isPassword?: boolean;
}

export function OrbitInput({
  label,
  icon,
  error,
  isPassword = false,
  style,
  ...rest
}: OrbitInputProps) {
  const { theme } = useOrbitTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(isPassword);

  return (
    <View style={[styles.wrapper, { marginBottom: theme.spacing.md }]}>
      <Text
        style={[
          theme.typography.caption,
          { color: theme.colors.textSecondary, marginBottom: theme.spacing.xs },
        ]}>
        {label}
      </Text>
      <View
        style={[
          styles.inputRow,
          {
            minHeight: theme.dimensions.inputHeight,
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radius.md,
            borderColor: error
              ? theme.colors.danger
              : focused
                ? theme.colors.cosmicBlue
                : theme.colors.borderSubtle,
            paddingHorizontal: theme.spacing.md,
          },
        ]}>
        {icon ? (
          <Feather
            name={icon}
            size={theme.iconSizes.sm}
            color={focused ? theme.colors.starlightCyan : theme.colors.textMuted}
            style={{ marginRight: theme.spacing.sm }}
          />
        ) : null}
        <TextInput
          placeholderTextColor={theme.colors.textMuted}
          secureTextEntry={hidden}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          style={[
            styles.input,
            theme.typography.body,
            {
              color: theme.colors.textPrimary,
              paddingVertical: theme.spacing.sm,
            },
            style,
          ]}
          {...rest}
        />
        {isPassword ? (
          <Pressable
            onPress={() => setHidden((prev) => !prev)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            style={styles.eyeButton}>
            <Feather
              name={hidden ? 'eye' : 'eye-off'}
              size={theme.iconSizes.sm}
              color={theme.colors.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text
          style={[
            theme.typography.caption,
            { color: theme.colors.danger, marginTop: theme.spacing.xxs },
          ]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {},
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  input: {
    flex: 1,
  },
  eyeButton: {
    minWidth: 36,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
