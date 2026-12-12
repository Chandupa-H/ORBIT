import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';

import { Badge } from '@/components/common/Badge';
import { OrbitButton } from '@/components/common/OrbitButton';
import { OrbitCard } from '@/components/common/OrbitCard';
import { OrbitImage } from '@/components/common/OrbitImage';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { clearSession } from '@/features/auth/authSlice';
import { clearSessionFromStorage } from '@/storage/secureTokenStorage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { theme as baseTheme } from '@/theme/theme';
import { useOrbitTheme } from '@/theme/ThemeContext';

const ORBIT_LOGO = require('@/assets/images/orbit-logo.png');

export default function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const favouritesCount = useAppSelector(
    (state) => state.favourites.items.length,
  );
  const { isDark, theme, toggleTheme } = useOrbitTheme();

  const handleLogout = async () => {
    await clearSessionFromStorage();
    dispatch(clearSession());
    router.replace('/(auth)/login');
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
          Profile
        </Text>

        {/* User Identity Card */}
        <OrbitCard style={styles.profileCard}>
          <View style={styles.avatarRow}>
            {user?.image ? (
              <OrbitImage uri={user.image} style={styles.avatar} />
            ) : (
              <View
                style={[
                  styles.avatarFallback,
                  {
                    backgroundColor: theme.colors.surfaceElevated,
                    borderColor: theme.colors.borderAccent,
                  },
                ]}>
                <Feather
                  name="user"
                  size={30}
                  color={theme.colors.starlightCyan}
                />
              </View>
            )}
            <View style={styles.userInfo}>
              <View style={styles.nameRow}>
                <Text
                  style={[styles.name, { color: theme.colors.textPrimary }]}
                  numberOfLines={1}>
                  {user
                    ? `${user.firstName} ${user.lastName}`
                    : 'ORBIT Explorer'}
                </Text>
                <Badge label="EXPLORER" tone="info" />
              </View>
              <Text
                style={[
                  styles.username,
                  { color: theme.colors.starlightCyan },
                ]}>
                @{user?.username ?? 'explorer'}
              </Text>
              <Text
                style={[styles.email, { color: theme.colors.textSecondary }]}
                numberOfLines={1}>
                {user?.email ?? 'explorer@orbit.space'}
              </Text>
            </View>
          </View>
        </OrbitCard>

        {/* Preferences Section */}
        <Text
          style={[
            styles.sectionLabel,
            { color: theme.colors.textMuted },
          ]}>
          Preferences
        </Text>

        <OrbitCard style={styles.menuCard}>
          <View style={styles.menuRow}>
            <View
              style={[
                styles.menuIconBox,
                { backgroundColor: theme.colors.surfaceElevated },
              ]}>
              <Feather
                name={isDark ? 'moon' : 'sun'}
                size={theme.iconSizes.sm}
                color={theme.colors.starlightCyan}
              />
            </View>
            <View style={styles.menuTextWrap}>
              <Text
                style={[
                  styles.menuTitle,
                  { color: theme.colors.textPrimary },
                ]}>
                {isDark ? 'Dark Mode' : 'Light Mode'}
              </Text>
              <Text
                style={[
                  styles.menuSubtitle,
                  { color: theme.colors.textSecondary },
                ]}>
                Switch app appearance
              </Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              accessibilityLabel="Toggle dark mode"
              trackColor={{
                false: theme.colors.surfaceElevated,
                true: theme.colors.cosmicBlue,
              }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View
            style={[
              styles.rowDivider,
              { backgroundColor: theme.colors.borderSubtle },
            ]}
          />

          <Pressable
            onPress={() => router.push('/(tabs)/favourites')}
            accessibilityRole="button"
            accessibilityLabel="View saved discoveries"
            style={({ pressed }) => [
              styles.menuRow,
              pressed && styles.pressed,
            ]}>
            <View
              style={[
                styles.menuIconBox,
                { backgroundColor: theme.colors.surfaceElevated },
              ]}>
              <Feather
                name="bookmark"
                size={theme.iconSizes.sm}
                color={theme.colors.starlightCyan}
              />
            </View>
            <View style={styles.menuTextWrap}>
              <Text
                style={[
                  styles.menuTitle,
                  { color: theme.colors.textPrimary },
                ]}>
                Saved Discoveries
              </Text>
              <Text
                style={[
                  styles.menuSubtitle,
                  { color: theme.colors.textSecondary },
                ]}>
                {favouritesCount}{' '}
                {favouritesCount === 1 ? 'item saved' : 'items saved'}
              </Text>
            </View>
            <Feather
              name="chevron-right"
              size={theme.iconSizes.sm}
              color={theme.colors.textMuted}
            />
          </Pressable>
        </OrbitCard>

        {/* About Section */}
        <Text
          style={[
            styles.sectionLabel,
            { color: theme.colors.textMuted },
          ]}>
          About
        </Text>

        <OrbitCard style={styles.aboutCard}>
          <View style={styles.aboutHeader}>
            <Image
              source={ORBIT_LOGO}
              style={styles.aboutLogo}
              contentFit="contain"
              accessibilityLabel="ORBIT logo"
            />
            <View style={styles.aboutBrand}>
              <Text
                style={[
                  styles.aboutName,
                  { color: isDark ? '#38BDF8' : '#0052CC' },
                ]}>
                ORBIT
              </Text>
              <Text
                style={[
                  styles.aboutTagline,
                  { color: theme.colors.textSecondary },
                ]}>
                Explore Beyond Earth • v1.0.0
              </Text>
            </View>
          </View>
          <Text
            style={[styles.aboutBody, { color: theme.colors.textSecondary }]}>
            Discover daily astronomy photography, live rocket launch schedules,
            deep-space imagery, and space exploration news from around the
            world.
          </Text>
        </OrbitCard>

        <OrbitButton
          label="Sign Out"
          variant="danger"
          icon="log-out"
          onPress={handleLogout}
          style={styles.logoutBtn}
        />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: baseTheme.spacing.md,
    paddingBottom: baseTheme.spacing.xxl,
    gap: baseTheme.spacing.sm,
  },
  title: {
    ...baseTheme.typography.h1,
    marginBottom: baseTheme.spacing.xs,
  },
  profileCard: {
    padding: baseTheme.spacing.md,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: baseTheme.spacing.md,
  },
  avatar: {
    width: 66,
    height: 66,
    borderRadius: baseTheme.radius.full,
  },
  avatarFallback: {
    width: 66,
    height: 66,
    borderRadius: baseTheme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  userInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: baseTheme.spacing.xs,
  },
  name: {
    ...baseTheme.typography.h3,
    fontWeight: '700',
    flexShrink: 1,
  },
  username: {
    ...baseTheme.typography.caption,
    marginTop: 2,
  },
  email: {
    ...baseTheme.typography.caption,
    marginTop: 2,
  },
  sectionLabel: {
    ...baseTheme.typography.overline,
    marginTop: baseTheme.spacing.sm,
    marginLeft: baseTheme.spacing.xxs,
  },
  menuCard: {
    paddingHorizontal: baseTheme.spacing.md,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: baseTheme.spacing.md,
    gap: baseTheme.spacing.md,
    minHeight: 60,
  },
  menuIconBox: {
    width: 40,
    height: 40,
    borderRadius: baseTheme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTextWrap: {
    flex: 1,
  },
  menuTitle: {
    ...baseTheme.typography.bodyMedium,
    fontWeight: '600',
  },
  menuSubtitle: {
    ...baseTheme.typography.caption,
    marginTop: 2,
  },
  rowDivider: {
    height: StyleSheet.hairlineWidth,
  },
  aboutCard: {
    padding: baseTheme.spacing.md,
    gap: baseTheme.spacing.sm,
  },
  aboutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: baseTheme.spacing.sm,
  },
  aboutLogo: {
    width: 42,
    height: 42,
  },
  aboutBrand: {
    flex: 1,
  },
  aboutName: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 2.5,
  },
  aboutTagline: {
    ...baseTheme.typography.caption,
    marginTop: 2,
  },
  aboutBody: {
    ...baseTheme.typography.body,
  },
  logoutBtn: {
    marginTop: baseTheme.spacing.md,
  },
  pressed: {
    opacity: 0.75,
  },
});
