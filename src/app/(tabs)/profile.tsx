import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { OrbitButton } from '@/components/common/OrbitButton';
import { OrbitCard } from '@/components/common/OrbitCard';
import { OrbitImage } from '@/components/common/OrbitImage';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { clearSession } from '@/features/auth/authSlice';
import { clearSessionFromStorage } from '@/storage/secureTokenStorage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { theme } from '@/theme/theme';

export default function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const favouritesCount = useAppSelector(
    (state) => state.favourites.items.length,
  );

  const handleLogout = async () => {
    await clearSessionFromStorage();
    dispatch(clearSession());
    router.replace('/(auth)/login');
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Profile</Text>

        <OrbitCard style={styles.profileCard}>
          <View style={styles.avatarRow}>
            {user?.image ? (
              <OrbitImage uri={user.image} style={styles.avatar} />
            ) : (
              <View style={styles.avatarFallback}>
                <Feather
                  name="user"
                  size={32}
                  color={theme.colors.starlightCyan}
                />
              </View>
            )}
            <View style={styles.userInfo}>
              <Text style={styles.name}>
                {user ? `${user.firstName} ${user.lastName}` : 'ORBIT Explorer'}
              </Text>
              <Text style={styles.username}>
                @{user?.username ?? 'explorer'}
              </Text>
              <Text style={styles.email}>
                {user?.email ?? 'explorer@orbit.space'}
              </Text>
            </View>
          </View>
        </OrbitCard>

        <OrbitCard style={styles.statsCard}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{favouritesCount}</Text>
            <Text style={styles.statLabel}>Saved Discoveries</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>3+</Text>
            <Text style={styles.statLabel}>Live Space APIs</Text>
          </View>
        </OrbitCard>

        <OrbitCard style={styles.infoCard}>
          <Text style={styles.infoTitle}>About ORBIT</Text>
          <Text style={styles.infoBody}>
            ORBIT – Space Discovery (v1.0.0) is a cross-platform mobile
            exploration app powered by NASA APOD, Spaceflight News API v4, and
            Launch Library 2.3.0.
          </Text>
          <Text style={styles.infoMeta}>
            IN3210 Mobile Applications Development • University of Moratuwa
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
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xxl,
    gap: theme.spacing.md,
  },
  title: {
    ...theme.typography.h1,
    color: theme.colors.textPrimary,
  },
  profileCard: {
    padding: theme.spacing.md,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: theme.radius.full,
  },
  avatarFallback: {
    width: 68,
    height: 68,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.borderAccent,
  },
  userInfo: {
    flex: 1,
  },
  name: {
    ...theme.typography.h2,
    color: theme.colors.textPrimary,
  },
  username: {
    ...theme.typography.caption,
    color: theme.colors.starlightCyan,
    marginTop: 2,
  },
  email: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  statsCard: {
    flexDirection: 'row',
    padding: theme.spacing.md,
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    ...theme.typography.h1,
    color: theme.colors.starlightCyan,
  },
  statLabel: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: theme.colors.borderSubtle,
  },
  infoCard: {
    padding: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  infoTitle: {
    ...theme.typography.h3,
    color: theme.colors.textPrimary,
  },
  infoBody: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
  },
  infoMeta: {
    ...theme.typography.caption,
    color: theme.colors.textMuted,
    marginTop: theme.spacing.xs,
  },
  logoutBtn: {
    marginTop: theme.spacing.sm,
  },
});
