import Feather from '@expo/vector-icons/Feather';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { ApodHeroCard } from '@/components/cards/ApodHeroCard';
import { LaunchCard } from '@/components/cards/LaunchCard';
import { NewsCard } from '@/components/cards/NewsCard';
import { Badge } from '@/components/common/Badge';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { OrbitButton } from '@/components/common/OrbitButton';
import { OrbitCard } from '@/components/common/OrbitCard';
import { OrbitImage } from '@/components/common/OrbitImage';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { StateView } from '@/components/common/StateView';
import {
  useGetAsteroidFeedQuery,
} from '@/features/asteroids/nasaNeoWsApi';
import { useGetLatestApodQuery } from '@/features/astronomy/astronomyApi';
import { useSearchNasaImagesQuery } from '@/features/images/nasaImagesApi';
import {
  useGetEventsQuery,
  useGetPastLaunchesQuery,
  useGetUpcomingLaunchesQuery,
} from '@/features/launches/launchApi';
import { useGetArticlesQuery } from '@/features/news/newsApi';
import { theme } from '@/theme/theme';
import { formatDisplayDate, formatLocalDateTime } from '@/utils/format';

type ExploreCategory =
  | 'news'
  | 'launches'
  | 'astronomy'
  | 'missions'
  | 'images'
  | 'asteroids';

const CATEGORIES: { key: ExploreCategory; label: string }[] = [
  { key: 'news', label: 'Space News' },
  { key: 'launches', label: 'Rocket Launches' },
  { key: 'astronomy', label: 'Astronomy' },
  { key: 'missions', label: 'Missions & Events' },
  { key: 'images', label: 'NASA Images' },
  { key: 'asteroids', label: 'Asteroids' },
];

export default function ExploreScreen() {
  const params = useLocalSearchParams<{ category?: string }>();
  const category: ExploreCategory =
    params.category === 'launches' ||
    params.category === 'astronomy' ||
    params.category === 'missions' ||
    params.category === 'images' ||
    params.category === 'asteroids'
      ? params.category
      : 'news';
  const setCategory = (next: ExploreCategory) => {
    router.setParams({ category: next });
  };
  const [launchMode, setLaunchMode] = useState<'upcoming' | 'history'>(
    'upcoming',
  );
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [newsOffset, setNewsOffset] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setNewsOffset(0);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const newsQuery = useGetArticlesQuery(
    { limit: 12, offset: newsOffset, search: debouncedSearch },
    { skip: category !== 'news' },
  );

  const upcomingQuery = useGetUpcomingLaunchesQuery(
    { limit: 12, offset: 0, search: debouncedSearch },
    { skip: category !== 'launches' || launchMode !== 'upcoming' },
  );

  const pastQuery = useGetPastLaunchesQuery(
    { limit: 12, offset: 0, search: debouncedSearch },
    { skip: category !== 'launches' || launchMode !== 'history' },
  );

  const apodQuery = useGetLatestApodQuery(
    { perPage: 10, page: 1 },
    { skip: category !== 'astronomy' },
  );

  const eventsQuery = useGetEventsQuery(
    { limit: 12, offset: 0 },
    { skip: category !== 'missions' },
  );

  const imagesQuery = useSearchNasaImagesQuery(
    { q: debouncedSearch || 'nebula', page: 1, pageSize: 16 },
    { skip: category !== 'images' },
  );

  const asteroidsQuery = useGetAsteroidFeedQuery(undefined, {
    skip: category !== 'asteroids',
  });

  const activeLaunchQuery =
    launchMode === 'upcoming' ? upcomingQuery : pastQuery;

  const showSearch =
    category === 'news' || category === 'launches' || category === 'images';

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={styles.title}>Explore</Text>
        <Text style={styles.subtitle}>
          Discover real-time spaceflight, astronomy, and missions
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsScroll}
        contentContainerStyle={styles.tabsRow}>
        {CATEGORIES.map((item) => {
          const active = category === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => setCategory(item.key)}
              style={[styles.tabPill, active && styles.tabPillActive]}>
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {showSearch ? (
        <View style={styles.searchWrap}>
          <Feather
            name="search"
            size={theme.iconSizes.sm}
            color={theme.colors.textMuted}
          />
          <TextInput
            value={searchInput}
            onChangeText={setSearchInput}
            placeholder={
              category === 'news'
                ? 'Search spaceflight articles...'
                : category === 'images'
                  ? 'Search NASA images (e.g. nebula, mars, galaxy)...'
                  : 'Search rocket launches...'
            }
            placeholderTextColor={theme.colors.textMuted}
            style={styles.searchInput}
            returnKeyType="search"
          />
          {searchInput ? (
            <Pressable onPress={() => setSearchInput('')} hitSlop={8}>
              <Feather
                name="x"
                size={theme.iconSizes.sm}
                color={theme.colors.textSecondary}
              />
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {category === 'launches' ? (
        <View style={styles.segmentRow}>
          <Pressable
            onPress={() => setLaunchMode('upcoming')}
            style={[
              styles.segmentBtn,
              launchMode === 'upcoming' && styles.segmentBtnActive,
            ]}>
            <Text
              style={[
                styles.segmentText,
                launchMode === 'upcoming' && styles.segmentTextActive,
              ]}>
              Upcoming
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setLaunchMode('history')}
            style={[
              styles.segmentBtn,
              launchMode === 'history' && styles.segmentBtnActive,
            ]}>
            <Text
              style={[
                styles.segmentText,
                launchMode === 'history' && styles.segmentTextActive,
              ]}>
              Launch History
            </Text>
          </Pressable>
        </View>
      ) : null}

      {/* NEWS LIST */}
      {category === 'news' ? (
        newsQuery.isLoading ? (
          <View style={styles.skeletonList}>
            <LoadingSkeleton height={240} borderRadius={16} />
            <LoadingSkeleton height={240} borderRadius={16} />
          </View>
        ) : newsQuery.isError ? (
          <StateView
            icon="wifi-off"
            title="Could not load news"
            message="Please check your connection and try again."
            actionLabel="Retry"
            onAction={() => newsQuery.refetch()}
          />
        ) : (
          <FlatList
            data={newsQuery.data?.results ?? []}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.listContent}
            ItemSeparatorComponent={() => <View style={styles.listGap} />}
            ListEmptyComponent={
              <StateView
                icon="search"
                title="No articles found"
                message="Try a different search term."
              />
            }
            ListFooterComponent={
              newsQuery.data?.next ? (
                <OrbitButton
                  label="Load More Articles"
                  variant="secondary"
                  loading={newsQuery.isFetching}
                  onPress={() => setNewsOffset((prev) => prev + 12)}
                  style={styles.loadMore}
                />
              ) : undefined
            }
            renderItem={({ item }) => (
              <NewsCard
                article={item}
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
        )
      ) : null}

      {/* LAUNCHES LIST */}
      {category === 'launches' ? (
        activeLaunchQuery.isLoading ? (
          <View style={styles.skeletonList}>
            <LoadingSkeleton height={240} borderRadius={16} />
            <LoadingSkeleton height={240} borderRadius={16} />
          </View>
        ) : activeLaunchQuery.isError ? (
          <StateView
            icon="alert-triangle"
            title="Launches Unavailable"
            message="Launch Library 2 may be rate-limited or unreachable."
            actionLabel="Retry"
            onAction={() => activeLaunchQuery.refetch()}
          />
        ) : (
          <FlatList
            data={activeLaunchQuery.data?.results ?? []}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            ItemSeparatorComponent={() => <View style={styles.listGap} />}
            ListEmptyComponent={
              <StateView
                icon="send"
                title="No launches found"
                message="Try clearing your search filter."
              />
            }
            renderItem={({ item }) => (
              <LaunchCard
                launch={item}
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
        )
      ) : null}

      {/* ASTRONOMY LIST */}
      {category === 'astronomy' ? (
        apodQuery.isLoading ? (
          <View style={styles.skeletonList}>
            <LoadingSkeleton height={280} borderRadius={16} />
            <LoadingSkeleton height={280} borderRadius={16} />
          </View>
        ) : apodQuery.isError ? (
          <StateView
            icon="image"
            title="Astronomy Feed Unavailable"
            message="Could not fetch NASA APOD archive."
            actionLabel="Retry"
            onAction={() => apodQuery.refetch()}
          />
        ) : (
          <FlatList
            data={apodQuery.data ?? []}
            keyExtractor={(item) => item.date}
            contentContainerStyle={styles.listContent}
            ItemSeparatorComponent={() => <View style={styles.listGap} />}
            renderItem={({ item }) => (
              <ApodHeroCard
                item={item}
                onPress={() =>
                  router.push({
                    pathname: '/item/[provider]/[type]/[id]',
                    params: {
                      provider: 'nasa',
                      type: 'apod',
                      id: item.date,
                    },
                  })
                }
              />
            )}
          />
        )
      ) : null}

      {/* MISSIONS & EVENTS LIST */}
      {category === 'missions' ? (
        eventsQuery.isLoading ? (
          <View style={styles.skeletonList}>
            <LoadingSkeleton height={220} borderRadius={16} />
            <LoadingSkeleton height={220} borderRadius={16} />
          </View>
        ) : eventsQuery.isError ? (
          <StateView
            icon="flag"
            title="Missions Unavailable"
            message="Could not load spaceflight events."
            actionLabel="Retry"
            onAction={() => eventsQuery.refetch()}
          />
        ) : (
          <FlatList
            data={eventsQuery.data?.results ?? []}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.listContent}
            ItemSeparatorComponent={() => <View style={styles.listGap} />}
            renderItem={({ item }) => (
              <OrbitCard
                onPress={() =>
                  router.push({
                    pathname: '/item/[provider]/[type]/[id]',
                    params: {
                      provider: 'll2',
                      type: 'report',
                      id: String(item.id),
                    },
                  })
                }>
                <OrbitImage
                  uri={item.image?.thumbnail_url ?? item.image?.image_url}
                  style={styles.eventImage}
                />
                <View style={styles.eventBody}>
                  <Badge
                    label={item.type?.name ?? 'Space Event'}
                    tone="info"
                  />
                  <Text style={styles.eventTitle}>{item.name}</Text>
                  <Text style={styles.eventDate}>
                    {formatLocalDateTime(item.date)}
                  </Text>
                  {item.description ? (
                    <Text style={styles.eventDesc} numberOfLines={2}>
                      {item.description}
                    </Text>
                  ) : null}
                </View>
              </OrbitCard>
            )}
          />
        )
      ) : null}

      {/* NASA IMAGES LIST */}
      {category === 'images' ? (
        imagesQuery.isLoading ? (
          <View style={styles.skeletonList}>
            <LoadingSkeleton height={220} borderRadius={16} />
            <LoadingSkeleton height={220} borderRadius={16} />
          </View>
        ) : imagesQuery.isError ? (
          <StateView
            icon="image"
            title="NASA Images Unavailable"
            message="Could not search the NASA Image and Video Library."
            actionLabel="Retry"
            onAction={() => imagesQuery.refetch()}
          />
        ) : (
          <FlatList
            data={imagesQuery.data?.items ?? []}
            keyExtractor={(item) => item.nasaId}
            contentContainerStyle={styles.listContent}
            ItemSeparatorComponent={() => <View style={styles.listGap} />}
            ListEmptyComponent={
              <StateView
                icon="search"
                title="No NASA Images Found"
                message="Try searching for galaxy, mars, or Apollo."
              />
            }
            renderItem={({ item }) => (
              <OrbitCard
                onPress={() =>
                  router.push({
                    pathname: '/item/[provider]/[type]/[id]',
                    params: {
                      provider: 'nasa',
                      type: 'image',
                      id: item.nasaId,
                    },
                  })
                }>
                <OrbitImage uri={item.previewUrl} style={styles.eventImage} />
                <View style={styles.eventBody}>
                  <Badge label={item.credit ?? 'NASA'} tone="info" />
                  <Text style={styles.eventTitle} numberOfLines={2}>
                    {item.title}
                  </Text>
                  {item.dateCreated ? (
                    <Text style={styles.eventDate}>
                      {formatDisplayDate(item.dateCreated)}
                    </Text>
                  ) : null}
                </View>
              </OrbitCard>
            )}
          />
        )
      ) : null}

      {/* ASTEROIDS (NeoWs) LIST */}
      {category === 'asteroids' ? (
        asteroidsQuery.isLoading ? (
          <View style={styles.skeletonList}>
            <LoadingSkeleton height={140} borderRadius={16} />
            <LoadingSkeleton height={140} borderRadius={16} />
          </View>
        ) : asteroidsQuery.isError ? (
          <StateView
            icon="crosshair"
            title="Asteroid Feed Unavailable"
            message="NASA NeoWs may be rate-limited on DEMO_KEY. Try again shortly."
            actionLabel="Retry"
            onAction={() => asteroidsQuery.refetch()}
          />
        ) : (
          <FlatList
            data={asteroidsQuery.data ?? []}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            ItemSeparatorComponent={() => <View style={styles.listGap} />}
            ListHeaderComponent={
              <View style={styles.neoDisclaimer}>
                <Feather
                  name="info"
                  size={theme.iconSizes.sm}
                  color={theme.colors.starlightCyan}
                />
                <Text style={styles.neoDisclaimerText}>
                  “Potentially Hazardous” indicates orbital proximity and size
                  criteria—it does not mean an asteroid is predicted to impact
                  Earth.
                </Text>
              </View>
            }
            renderItem={({ item }) => {
              const approach = item.close_approach_data?.[0];
              const minKm =
                item.estimated_diameter?.kilometers?.estimated_diameter_min;
              const maxKm =
                item.estimated_diameter?.kilometers?.estimated_diameter_max;
              return (
                <OrbitCard
                  onPress={() =>
                    router.push({
                      pathname: '/item/[provider]/[type]/[id]',
                      params: {
                        provider: 'nasa',
                        type: 'asteroid',
                        id: item.id,
                      },
                    })
                  }>
                  <View style={styles.eventBody}>
                    <Badge
                      label={
                        item.is_potentially_hazardous_asteroid
                          ? 'POTENTIALLY HAZARDOUS'
                          : 'NEAR-EARTH OBJECT'
                      }
                      tone={
                        item.is_potentially_hazardous_asteroid
                          ? 'warning'
                          : 'success'
                      }
                    />
                    <Text style={styles.eventTitle}>{item.name}</Text>
                    <Text style={styles.eventDate}>
                      Close approach:{' '}
                      {approach?.close_approach_date ?? 'Unknown'}
                    </Text>
                    <Text style={styles.eventDesc}>
                      Diameter:{' '}
                      {minKm && maxKm
                        ? `${minKm.toFixed(2)}–${maxKm.toFixed(2)} km`
                        : 'N/A'}{' '}
                      • Miss:{' '}
                      {approach?.miss_distance?.kilometers
                        ? `${Math.round(Number(approach.miss_distance.kilometers)).toLocaleString()} km`
                        : 'N/A'}
                    </Text>
                  </View>
                </OrbitCard>
              );
            }}
          />
        )
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.xs,
  },
  title: {
    ...theme.typography.h1,
    color: theme.colors.textPrimary,
  },
  subtitle: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  tabsScroll: {
    flexGrow: 0,
  },
  tabsRow: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    gap: theme.spacing.xs,
  },
  tabPill: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
    minHeight: 38,
    justifyContent: 'center',
  },
  tabPillActive: {
    backgroundColor: theme.colors.cosmicBlue,
    borderColor: theme.colors.cosmicBlue,
  },
  tabText: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
  },
  tabTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    minHeight: 46,
    gap: theme.spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...theme.typography.body,
    color: theme.colors.textPrimary,
  },
  segmentRow: {
    flexDirection: 'row',
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: 4,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: theme.spacing.xs,
    alignItems: 'center',
    borderRadius: theme.radius.sm,
  },
  segmentBtnActive: {
    backgroundColor: theme.colors.surfaceElevated,
  },
  segmentText: {
    ...theme.typography.caption,
    color: theme.colors.textMuted,
  },
  segmentTextActive: {
    color: theme.colors.starlightCyan,
    fontWeight: '700',
  },
  listContent: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xxl,
  },
  listGap: {
    height: theme.spacing.md,
  },
  skeletonList: {
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  },
  loadMore: {
    marginTop: theme.spacing.lg,
  },
  eventImage: {
    width: '100%',
    height: 160,
  },
  eventBody: {
    padding: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  eventTitle: {
    ...theme.typography.h3,
    color: theme.colors.textPrimary,
  },
  eventDate: {
    ...theme.typography.caption,
    color: theme.colors.starlightCyan,
  },
  eventDesc: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
  },
  neoDisclaimer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.infoSoft,
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  neoDisclaimerText: {
    ...theme.typography.caption,
    color: theme.colors.textPrimary,
    flex: 1,
  },
});
