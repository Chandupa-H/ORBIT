import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ApodHeroCard } from '@/components/cards/ApodHeroCard';
import { LaunchCard } from '@/components/cards/LaunchCard';
import { NewsCard } from '@/components/cards/NewsCard';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { StateView } from '@/components/common/StateView';
import { useGetLatestApodQuery } from '@/features/astronomy/astronomyApi';
import { useGetUpcomingLaunchesQuery } from '@/features/launches/launchApi';
import { useGetArticlesQuery } from '@/features/news/newsApi';
import { useAppSelector } from '@/store/hooks';
import { theme } from '@/theme/theme';
import { getGreeting } from '@/utils/format';

const QUICK_CATEGORIES = [
  { key: 'news', label: 'Space News', icon: 'file-text' as const },
  { key: 'launches', label: 'Launches', icon: 'send' as const },
  { key: 'missions', label: 'Missions', icon: 'flag' as const },
  { key: 'images', label: 'NASA Images', icon: 'image' as const },
  { key: 'asteroids', label: 'Asteroids', icon: 'crosshair' as const },
] as const;

export default function HomeScreen() {
  const user = useAppSelector((state) => state.auth.user);
  const [refreshing, setRefreshing] = useState(false);

  const apodQuery = useGetLatestApodQuery({ perPage: 2, page: 1 });
  const newsQuery = useGetArticlesQuery({ limit: 8, offset: 0 });
  const launchesQuery = useGetUpcomingLaunchesQuery({ limit: 6, offset: 0 });

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.allSettled([
      apodQuery.refetch(),
      newsQuery.refetch(),
      launchesQuery.refetch(),
    ]);
    setRefreshing(false);
  };

  const todayApod = apodQuery.data?.[0];

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.starlightCyan}
          />
        }>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              {getGreeting()}, {user?.firstName ?? 'Explorer'}
            </Text>
            <Text style={styles.subtitle}>Explore Beyond Earth</Text>
          </View>
          <Pressable
            onPress={() => router.push('/(tabs)/profile')}
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            style={styles.avatarButton}>
            <Feather
              name="user"
              size={theme.iconSizes.md}
              color={theme.colors.starlightCyan}
            />
          </Pressable>
        </View>

        {/* Quick Categories */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryRow}>
          {QUICK_CATEGORIES.map((cat) => (
            <Pressable
              key={cat.key}
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/explore',
                  params: { category: cat.key },
                })
              }
              style={({ pressed }) => [
                styles.categoryChip,
                pressed && styles.pressed,
              ]}>
              <Feather
                name={cat.icon}
                size={theme.iconSizes.xs}
                color={theme.colors.starlightCyan}
              />
              <Text style={styles.categoryLabel}>{cat.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Today's APOD */}
        <View style={styles.section}>
          {apodQuery.isLoading ? (
            <LoadingSkeleton
              height={theme.dimensions.heroHeight}
              borderRadius={theme.radius.lg}
            />
          ) : apodQuery.isError || !todayApod ? (
            <StateView
              icon="image"
              title="APOD Unavailable"
              message="Could not load today's Astronomy Picture of the Day."
              actionLabel="Retry"
              onAction={() => apodQuery.refetch()}
            />
          ) : (
            <ApodHeroCard
              item={todayApod}
              onPress={() =>
                router.push({
                  pathname: '/item/[provider]/[type]/[id]',
                  params: {
                    provider: 'nasa',
                    type: 'apod',
                    id: todayApod.date,
                  },
                })
              }
            />
          )}
        </View>

        {/* Latest Space News */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Latest Space News</Text>
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/(tabs)/explore',
                params: { category: 'news' },
              })
            }
            hitSlop={8}>
            <Text style={styles.seeAll}>See all</Text>
          </Pressable>
        </View>

        {newsQuery.isLoading ? (
          <View style={styles.horizontalSkeletonRow}>
            <LoadingSkeleton width={270} height={220} borderRadius={16} />
            <LoadingSkeleton width={270} height={220} borderRadius={16} />
          </View>
        ) : (
          <FlatList
            horizontal
            data={newsQuery.data?.results ?? []}
            keyExtractor={(item) => String(item.id)}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            renderItem={({ item }) => (
              <NewsCard
                article={item}
                compact
                onPress={() =>
                  router.push({
                    pathname: '/item/[provider]/[type]/[id]',
                    params: {
                      provider: 'snapi',
                      type: 'article',
                      id: String(item.id),
                    },
                  })
                }
              />
            )}
          />
        )}

        {/* Upcoming Launches */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Upcoming Launches</Text>
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/(tabs)/explore',
                params: { category: 'launches' },
              })
            }
            hitSlop={8}>
            <Text style={styles.seeAll}>See all</Text>
          </Pressable>
        </View>

        {launchesQuery.isLoading ? (
          <View style={styles.horizontalSkeletonRow}>
            <LoadingSkeleton width={270} height={220} borderRadius={16} />
            <LoadingSkeleton width={270} height={220} borderRadius={16} />
          </View>
        ) : (
          <FlatList
            horizontal
            data={launchesQuery.data?.results ?? []}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            renderItem={({ item }) => (
              <LaunchCard
                launch={item}
                compact
                onPress={() =>
                  router.push({
                    pathname: '/item/[provider]/[type]/[id]',
                    params: {
                      provider: 'll2',
                      type: 'launch',
                      id: item.id,
                    },
                  })
                }
              />
            )}
          />
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: theme.spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
  },
  greeting: {
    ...theme.typography.h1,
    color: theme.colors.textPrimary,
  },
  subtitle: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  avatarButton: {
    width: theme.dimensions.minTouchTarget,
    height: theme.dimensions.minTouchTarget,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surfaceElevated,
    borderWidth: 1,
    borderColor: theme.colors.borderAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryRow: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    gap: theme.spacing.xs,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
    borderRadius: theme.radius.full,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    minHeight: 38,
  },
  categoryLabel: {
    ...theme.typography.caption,
    color: theme.colors.textPrimary,
  },
  pressed: {
    opacity: 0.8,
  },
  section: {
    paddingHorizontal: theme.spacing.md,
    marginTop: theme.spacing.xs,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    marginTop: theme.spacing.xl,
    marginBottom: theme.spacing.sm,
  },
  sectionTitle: {
    ...theme.typography.h2,
    color: theme.colors.textPrimary,
  },
  seeAll: {
    ...theme.typography.caption,
    color: theme.colors.starlightCyan,
    fontWeight: '600',
  },
  horizontalList: {
    paddingHorizontal: theme.spacing.md,
  },
  horizontalSkeletonRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
  },
  separator: {
    width: theme.spacing.md,
  },
});
