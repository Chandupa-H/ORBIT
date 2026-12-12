import Feather from '@expo/vector-icons/Feather';
import { yupResolver } from '@hookform/resolvers/yup';
import { Link, router } from 'expo-router';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { OrbitButton } from '@/components/common/OrbitButton';
import { OrbitInput } from '@/components/common/OrbitInput';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { useRegisterMutation } from '@/features/auth/authApi';
import { setSession } from '@/features/auth/authSlice';
import {
  RegisterFormValues,
  registerSchema,
} from '@/features/auth/validation';
import { saveSessionToStorage } from '@/storage/secureTokenStorage';
import { useAppDispatch } from '@/store/hooks';
import { theme } from '@/theme/theme';
import { useOrbitTheme } from '@/theme/ThemeContext';

function createRegisteredToken(userId: number): string {
  return `dummyjson-registered-${userId}-${Date.now()}`;
}

export default function RegisterScreen() {
  const dispatch = useAppDispatch();
  const { theme: activeTheme } = useOrbitTheme();
  const [registerUser, { isLoading }] = useRegisterMutation();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: yupResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      const created = await registerUser({
        firstName: values.firstName,
        lastName: values.lastName,
        username: values.username,
        email: values.email,
        password: values.password,
      }).unwrap();

      const sessionToken = createRegisteredToken(created.id);
      const user = {
        id: created.id,
        username: created.username || values.username,
        email: created.email || values.email,
        firstName: created.firstName || values.firstName,
        lastName: created.lastName || values.lastName,
        image: created.image,
      };

      await saveSessionToStorage({
        accessToken: sessionToken,
        user,
      });
      dispatch(
        setSession({
          user,
          accessToken: sessionToken,
        }),
      );
      router.replace('/(tabs)/home');
    } catch {
      setServerError(
        'Could not create account right now. Please check your connection and try again.',
      );
    }
  };

  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text
              style={[
                styles.overline,
                { color: activeTheme.colors.starlightCyan },
              ]}>
              JOIN ORBIT
            </Text>
            <Text
              style={[styles.title, { color: activeTheme.colors.textPrimary }]}>
              Create Explorer Account
            </Text>
            <Text
              style={[
                styles.subtitle,
                { color: activeTheme.colors.textSecondary },
              ]}>
              Personalize your space feed and sync your saved discoveries.
            </Text>
          </View>

          {serverError ? (
            <View style={styles.errorBanner}>
              <Feather
                name="alert-circle"
                size={theme.iconSizes.sm}
                color={theme.colors.danger}
              />
              <Text style={styles.errorBannerText}>{serverError}</Text>
            </View>
          ) : null}

          <View style={styles.row}>
            <View style={styles.half}>
              <Controller
                control={control}
                name="firstName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <OrbitInput
                    label="First Name"
                    placeholder="Ada"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.firstName?.message}
                  />
                )}
              />
            </View>
            <View style={styles.half}>
              <Controller
                control={control}
                name="lastName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <OrbitInput
                    label="Last Name"
                    placeholder="Lovelace"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.lastName?.message}
                  />
                )}
              />
            </View>
          </View>

          <Controller
            control={control}
            name="username"
            render={({ field: { onChange, onBlur, value } }) => (
              <OrbitInput
                label="Username"
                icon="at-sign"
                placeholder="ada_explorer"
                autoCapitalize="none"
                autoCorrect={false}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.username?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <OrbitInput
                label="Email"
                icon="mail"
                placeholder="ada@orbit.space"
                keyboardType="email-address"
                autoCapitalize="none"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.email?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <OrbitInput
                label="Password"
                icon="lock"
                placeholder="Minimum 6 characters"
                isPassword
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <OrbitInput
                label="Confirm Password"
                icon="shield"
                placeholder="Re-enter password"
                isPassword
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.confirmPassword?.message}
              />
            )}
          />

          <OrbitButton
            label="Create Account"
            icon="user-plus"
            loading={isLoading}
            onPress={handleSubmit(onSubmit)}
            style={styles.submitBtn}
          />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Link href="/(auth)/login" asChild>
              <Pressable hitSlop={8}>
                <Text style={styles.footerLink}>Sign In</Text>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    padding: theme.spacing.xl,
  },
  header: {
    marginBottom: theme.spacing.lg,
  },
  overline: {
    ...theme.typography.overline,
    color: theme.colors.starlightCyan,
    marginBottom: theme.spacing.xs,
  },
  title: {
    ...theme.typography.h1,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.dangerSoft,
    borderWidth: 1,
    borderColor: theme.colors.danger,
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm,
    marginBottom: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  errorBannerText: {
    ...theme.typography.caption,
    color: theme.colors.danger,
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  half: {
    flex: 1,
  },
  submitBtn: {
    marginTop: theme.spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
  },
  footerText: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
  },
  footerLink: {
    ...theme.typography.bodyMedium,
    color: theme.colors.starlightCyan,
    fontWeight: '600',
  },
});
