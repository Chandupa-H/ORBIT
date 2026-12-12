import Feather from '@expo/vector-icons/Feather';
import { yupResolver } from '@hookform/resolvers/yup';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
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
import { useLoginMutation } from '@/features/auth/authApi';
import { setSession } from '@/features/auth/authSlice';
import { LoginFormValues, loginSchema } from '@/features/auth/validation';
import { saveSessionToStorage } from '@/storage/secureTokenStorage';
import { useAppDispatch } from '@/store/hooks';
import { theme } from '@/theme/theme';
import { useOrbitTheme } from '@/theme/ThemeContext';

const ORBIT_LOGO = require('@/assets/images/orbit-logo.png');

export default function LoginScreen() {
  const dispatch = useAppDispatch();
  const { theme: activeTheme } = useOrbitTheme();
  const [login, { isLoading }] = useLoginMutation();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const response = await login(values).unwrap();
      const user = {
        id: response.id,
        username: response.username,
        email: response.email,
        firstName: response.firstName,
        lastName: response.lastName,
        gender: response.gender,
        image: response.image,
      };
      await saveSessionToStorage({
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
        user,
      });
      dispatch(
        setSession({
          user,
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
        }),
      );
      router.replace('/(tabs)/home');
    } catch (err: unknown) {
      const apiMsg =
        typeof err === 'object' &&
        err !== null &&
        'data' in err &&
        typeof (err as { data?: { message?: string } }).data?.message ===
          'string'
          ? (err as { data: { message: string } }).data.message
          : 'Invalid credentials or network error. Please try again.';
      setServerError(apiMsg);
    }
  };

  const fillDemoUser = () => {
    setValue('username', 'emilys', { shouldValidate: true });
    setValue('password', 'emilyspass', { shouldValidate: true });
    setServerError(null);
  };

  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <LinearGradient
        colors={activeTheme.gradients.nebulaGlow}
        style={styles.topGlow}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <View
              style={[
                styles.logoBadge,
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
                styles.overline,
                { color: activeTheme.colors.starlightCyan },
              ]}>
              ORBIT MISSION CONTROL
            </Text>
            <Text
              style={[styles.title, { color: activeTheme.colors.textPrimary }]}>
              Welcome Back, Explorer
            </Text>
            <Text
              style={[
                styles.subtitle,
                { color: activeTheme.colors.textSecondary },
              ]}>
              Sign in to access NASA imagery, live rocket launches, and your
              saved discoveries.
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

          <View style={styles.form}>
            <Controller
              control={control}
              name="username"
              render={({ field: { onChange, onBlur, value } }) => (
                <OrbitInput
                  label="Username"
                  icon="user"
                  placeholder="Enter your username"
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
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <OrbitInput
                  label="Password"
                  icon="lock"
                  placeholder="Enter your password"
                  isPassword
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.password?.message}
                />
              )}
            />

            <OrbitButton
              label="Sign In"
              icon="log-in"
              loading={isLoading}
              onPress={handleSubmit(onSubmit)}
              style={styles.submitBtn}
              testID="login-submit-button"
            />

            <OrbitButton
              label="Use Demo Explorer (emilys)"
              variant="secondary"
              icon="zap"
              onPress={fillDemoUser}
              style={styles.demoBtn}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>New to ORBIT? </Text>
            <Link href="/(auth)/register" asChild>
              <Pressable hitSlop={8}>
                <Text style={styles.footerLink}>Create an account</Text>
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
  topGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 260,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: theme.spacing.xl,
  },
  header: {
    marginBottom: theme.spacing.xl,
  },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surfaceElevated,
    borderWidth: 1,
    borderColor: theme.colors.borderAccent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.md,
  },
  logoImage: {
    width: 48,
    height: 48,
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
  form: {
    marginBottom: theme.spacing.lg,
  },
  submitBtn: {
    marginTop: theme.spacing.sm,
  },
  demoBtn: {
    marginTop: theme.spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: theme.spacing.md,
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
