import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

import { FeedPost } from '@/components/cards/FeedPost';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { StateView } from '@/components/common/StateView';
import { useGetLatestApodQuery } from '@/features/astronomy/astronomyApi';
import type { ApodItem } from '@/features/astronomy/types';
import { toggleFavourite } from '@/features/favourites/favouritesSlice';
import {
  NormalizedNasaImage,
  useSearchNasaImagesQuery,
} from '@/features/images/nasaImagesApi';
import { useGetUpcomingLaunchesQuery } from '@/features/launches/launchApi';
import type { Ll2Launch } from '@/features/launches/types';
import { useGetArticlesQuery } from '@/features/news/newsApi';
import type { SnapiArticle } from '@/features/news/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { theme } from '@/theme/theme';
import { useOrbitTheme } from '@/theme/ThemeContext';
import type { ContentProvider, ContentType } from '@/types/domain';
import { shareDiscovery } from '@/utils/deepLink';
import {
  formatDisplayDate,
  formatLaunchCountdown,
  formatLocalDateTime,
} from '@/utils/format';

const ORBIT_LOGO = require('@/assets/images/orbit-logo.png');

const HEADER_HEIGHT = 110;

const QUICK_CATEGORIES = [
  { key: 'news', label: 'News', icon: 'file-text' as const },
  { key: 'launches', label: 'Launches', icon: 'send' as const },
  { key: 'astronomy', label: 'APOD', icon: 'star' as const },
  { key: 'missions', label: 'Missions', icon: 'flag' as const },
  { key: 'images', label: 'Images', icon: 'image' as const },
  { key: 'asteroids', label: 'Asteroids', icon: 'crosshair' as const },
] as const;

type FeedEntry =
  | { kind: 'apod'; key: string; item: ApodItem }
  | { kind: 'news'; key: string; item: SnapiArticle }
  | { kind: 'launch'; key: string; item: Ll2Launch }
  | { kind: 'image'; key: string; item: NormalizedNasaImage };

/**
 * Round-robins articles across publishers so consecutive posts come from varied sources.
 */
function spreadByPublisher(articles: SnapiArticle[]): SnapiArticle[] {
  const buckets = new Map<string, SnapiArticle[]>();
  for (const article of articles) {
    const key = article.news_site || 'Other';
    const list = buckets.get(key);
    if (list) list.push(article);
    else buckets.set(key, [article]);
  }

  const result: SnapiArticle[] = [];
  const queues = Array.from(buckets.values());
  let added = true;
  while (added) {
    added = false;
    for (const q of queues) {
      const next = q.shift();
      if (next) {
        result.push(next);
        added = true;
      }
    }
  }
  return result;
}

function getLaunchTone(abbrev?: string) {
  switch (abbrev) {
    case 'Go':
    case 'Success':
      return 'success' as const;
    case 'Failure':
      return 'danger' as const;
    case 'Hold':
    case 'TBC':
    case 'TBD':
      return 'warning' as const;
    default:
      return 'neutral' as const;
  }
}

export default function HomeScreen() {
  const dispatch = useAppDispatch();
  const favourites = useAppSelector((state) => state.favourites.items);
  const { isDark, theme: activeTheme, toggleTheme } = useOrbitTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [newsOffset, setNewsOffset] = useState(0);
  const [archivePage, setArchivePage] = useState(1);

  const scrollY = useSharedValue(0);
  const headerOffset = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      const currentY = Math.max(0, event.contentOffset.y);
      const diff = currentY - scrollY.value;
      const nextOffset = Math.min(
        HEADER_HEIGHT,
        Math.max(0, headerOffset.value + diff),
      );
      headerOffset.value = currentY <= 0 ? 0 : nextOffset;
      scrollY.value = currentY;
    },
  });

  const animatedHeaderStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -headerOffset.value }],
    opacity: interpolate(
      headerOffset.value,
      [0, HEADER_HEIGHT * 0.85],
      [1, 0],
      Extrapolation.CLAMP,
    ),
  }));

  const apodQuery = useGetLatestApodQuery({ perPage: 3, page: archivePage });
  const newsQuery = useGetArticlesQuery({ limit: 10, offset: newsOffset });
  const launchesQuery = useGetUpcomingLaunchesQuery({ limit: 6, offset: 0 });
  const imagesQuery = useSearchNasaImagesQuery({
    q: 'galaxy nebula',
    page: archivePage,
    pageSize: 4,
  });

  const isSaved = (provider: ContentProvider, type: ContentType, id: string) =>
    favourites.some(
      (f) => f.provider === provider && f.type === type && f.id === id,
    );

  const onRefresh = async () => {
    setRefreshing(true);
    setNewsOffset(0);
    setArchivePage(1);
    await Promise.allSettled([
      apodQuery.refetch(),
      newsQuery.refetch(),
      launchesQuery.refetch(),
      imagesQuery.refetch(),
    ]);
    setRefreshing(false);
  };

  const handleLoadMore = () => {
    if (newsQuery.isFetching || !newsQuery.data?.next) return;
    setNewsOffset((prev) => prev + 10);
    setArchivePage((prev) => prev + 1);
  };

  const feedItems = useMemo<FeedEntry[]>(() => {
    const entries: FeedEntry[] = [];
    const apods = apodQuery.data ?? [];
    const articles = spreadByPublisher(newsQuery.data?.results ?? []);
    const launches = launchesQuery.data?.results ?? [];
    const images = imagesQuery.data?.items ?? [];

    if (apods[0]) {
      entries.push({
        kind: 'apod',
        key: `apod-${apods[0].date}`,
        item: apods[0],
      });
    }

    let articleIdx = 0;
    let launchIdx = 0;
    let apodIdx = 1;
    let imageIdx = 0;

    while (
      articleIdx < articles.length ||
      launchIdx < launches.length ||
      apodIdx < apods.length ||
      imageIdx < images.length
    ) {
      for (let i = 0; i < 2 && articleIdx < articles.length; i++) {
        const a = articles[articleIdx++];
        entries.push({ kind: 'news', key: `news-${a.id}`, item: a });
      }
      if (launchIdx < launches.length) {
        const l = launches[launchIdx++];
        entries.push({ kind: 'launch', key: `launch-${l.id}`, item: l });
      }
      if (apodIdx < apods.length) {
        const p = apods[apodIdx++];
        entries.push({ kind: 'apod', key: `apod-${p.date}`, item: p });
      }
      if (imageIdx < images.length) {
        const img = images[imageIdx++];
        entries.push({ kind: 'image', key: `img-${img.nasaId}`, item: img });
      }
    }

    return entries;
  }, [apodQuery.data, newsQuery.data, launchesQuery.data, imagesQuery.data]);

  const isInitialLoading =
    apodQuery.isLoading && newsQuery.isLoading && launchesQuery.isLoading;
  const allErrored =
    apodQuery.isError && newsQuery.isError && launchesQuery.isError;

  const floatingHeader = (
    <Animated.View
      style={[
        styles.floatingHeader,
        {
          backgroundColor: activeTheme.colors.surface,
          borderBottomColor: activeTheme.colors.borderSubtle,
        },
        animatedHeaderStyle,
      ]}>
      <View style={styles.topRow}>
        <View style={styles.brandRow}>
          <Image
            source={ORBIT_LOGO}
            style={styles.logo}
            contentFit="contain"
            accessibilityLabel="ORBIT logo"
          />
          <Text
            style={[
              styles.brandText,
              {
                color: isDark ? '#38BDF8' : '#0052CC',
              },
            ]}>
            ORBIT
          </Text>
        </View>

        <View style={styles.headerActions}>
          <Pressable
            onPress={toggleTheme}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={
              isDark ? 'Switch to light mode' : 'Switch to dark mode'
            }
            style={[
              styles.iconButton,
              {
                backgroundColor: activeTheme.colors.surfaceElevated,
                borderColor: activeTheme.colors.borderSubtle,
              },
            ]}>
            <Feather
              name={isDark ? 'sun' : 'moon'}
              size={theme.iconSizes.sm}
              color={activeTheme.colors.starlightCyan}
            />
          </Pressable>
          <Pressable
            onPress={() => router.push('/(tabs)/profile')}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            style={[
              styles.iconButton,
              {
                backgroundColor: activeTheme.colors.surfaceElevated,
                borderColor: activeTheme.colors.borderSubtle,
              },
            ]}>
            <Feather
              name="user"
              size={theme.iconSizes.sm}
              color={activeTheme.colors.starlightCyan}
            />
          </Pressable>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryRow}>
        {QUICK_CATEGORIES.map((cat) => (
          <Pressable
            key={cat.key}
            hitSlop={6}
            onPress={() =>
              router.push({
                pathname: '/(tabs)/explore',
                params: { category: cat.key },
              })
            }
            style={({ pressed }) => [
              styles.categoryChip,
              {
                backgroundColor: activeTheme.colors.spaceVoid,
                borderColor: activeTheme.colors.borderSubtle,
              },
              pressed && styles.pressed,
            ]}>
            <Feather
              name={cat.icon}
              size={13}
              color={activeTheme.colors.starlightCyan}
            />
            <Text
              style={[
                styles.categoryLabel,
                { color: activeTheme.colors.textPrimary },
              ]}>
              {cat.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </Animated.View>
  );

  return (
    <ScreenContainer>
      <View style={styles.flex}>
        {isInitialLoading ? (
          <View style={styles.skeletonWrap}>
            <LoadingSkeleton height={340} borderRadius={0} />
            <LoadingSkeleton height={340} borderRadius={0} />
          </View>
        ) : allErrored ? (
          <View style={styles.errorWrap}>
            <StateView
              icon="wifi-off"
              title="Feed Unavailable"
              message="Could not load space discoveries. Check your connection and try again."
              actionLabel="Retry"
              onAction={onRefresh}
            />
          </View>
        ) : (
          <Animated.FlatList
            data={feedItems}
            keyExtractor={(entry) => entry.key}
            onScroll={scrollHandler}
            scrollEventThrottle={16}
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.4}
            contentContainerStyle={styles.feedContent}
            ItemSeparatorComponent={() => <View style={styles.feedGap} />}
            ListFooterComponent={
              newsQuery.isFetching && newsOffset > 0 ? (
                <View style={styles.footerLoader}>
                  <ActivityIndicator
                    size="small"
                    color={activeTheme.colors.starlightCyan}
                  />
                  <Text
                    style={[
                      styles.footerText,
                      { color: activeTheme.colors.textMuted },
                    ]}>
                    Loading more discoveries...
                  </Text>
                </View>
              ) : undefined
            }
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                progressViewOffset={HEADER_HEIGHT}
                tintColor={activeTheme.colors.starlightCyan}
              />
            }
            ListEmptyComponent={
              <StateView
                icon="compass"
                title="No Discoveries Yet"
                message="Pull down to refresh your space feed."
                actionLabel="Refresh"
                onAction={onRefresh}
              />
            }
            renderItem={({ item: entry }) => {
              if (entry.kind === 'apod') {
                const apod = entry.item;
                return (
                  <FeedPost
                    sourceName="NASA Astronomy Picture"
                    sourceIcon="star"
                    metaText={formatDisplayDate(apod.date)}
                    badgeLabel={
                      apod.mediaType === 'video' ? 'APOD VIDEO' : 'APOD'
                    }
                    badgeTone="info"
                    title={apod.title}
                    excerpt={apod.explanation}
                    imageUrl={apod.imageUrl}
                    isFavourited={isSaved('nasa', 'apod', apod.date)}
                    onToggleFavourite={() =>
                      dispatch(
                        toggleFavourite({
                          id: apod.date,
                          provider: 'nasa',
                          type: 'apod',
                          title: apod.title,
                          subtitle: 'NASA APOD',
                          imageUrl: apod.imageUrl,
                          date: apod.date,
                          savedAt: new Date().toISOString(),
                        }),
                      )
                    }
                    onShare={() =>
                      shareDiscovery({
                        title: apod.title,
                        provider: 'nasa',
                        type: 'apod',
                        id: apod.date,
                        externalUrl: apod.permalink,
                      })
                    }
                    onPress={() =>
                      router.push({
                        pathname: '/item/[provider]/[type]/[id]',
                        params: {
                          provider: 'nasa',
                          type: 'apod',
                          id: apod.date,
                        },
                      })
                    }
                  />
                );
              }

              if (entry.kind === 'news') {
                const article = entry.item;
                return (
                  <FeedPost
                    sourceName={article.news_site}
                    sourceIcon="file-text"
                    sourceUrl={article.url}
                    metaText={formatDisplayDate(article.published_at)}
                    badgeLabel="SPACE NEWS"
                    badgeTone="info"
                    title={article.title}
                    excerpt={article.summary}
                    imageUrl={article.image_url}
                    isFavourited={isSaved(
                      'snapi',
                      'article',
                      String(article.id),
                    )}
                    onToggleFavourite={() =>
                      dispatch(
                        toggleFavourite({
                          id: String(article.id),
                          provider: 'snapi',
                          type: 'article',
                          title: article.title,
                          subtitle: article.news_site,
                          imageUrl: article.image_url,
                          date: article.published_at,
                          savedAt: new Date().toISOString(),
                        }),
                      )
                    }
                    onShare={() =>
                      shareDiscovery({
                        title: article.title,
                        provider: 'snapi',
                        type: 'article',
                        id: String(article.id),
                        externalUrl: article.url,
                      })
                    }
                    onPress={() =>
                      router.push({
                        pathname: '/item/[provider]/[type]/[id]',
                        params: {
                          provider: 'snapi',
                          type: 'article',
                          id: String(article.id),
                        },
                      })
                    }
                  />
                );
              }

              if (entry.kind === 'image') {
                const img = entry.item;
                return (
                  <FeedPost
                    sourceName={img.credit ?? 'NASA Image Library'}
                    sourceIcon="image"
                    metaText={
                      img.dateCreated
                        ? formatDisplayDate(img.dateCreated)
                        : img.nasaId
                    }
                    badgeLabel="DEEP SPACE"
                    badgeTone="info"
                    title={img.title}
                    excerpt={img.description}
                    imageUrl={img.previewUrl}
                    isFavourited={isSaved('nasa', 'image', img.nasaId)}
                    onToggleFavourite={() =>
                      dispatch(
                        toggleFavourite({
                          id: img.nasaId,
                          provider: 'nasa',
                          type: 'image',
                          title: img.title,
                          subtitle: img.credit ?? 'NASA',
                          imageUrl: img.previewUrl,
                          date: img.dateCreated,
                          savedAt: new Date().toISOString(),
                        }),
                      )
                    }
                    onShare={() =>
                      shareDiscovery({
                        title: img.title,
                        provider: 'nasa',
                        type: 'image',
                        id: img.nasaId,
                        externalUrl: `https://images.nasa.gov/details/${encodeURIComponent(img.nasaId)}`,
                      })
                    }
                    onPress={() =>
                      router.push({
                        pathname: '/item/[provider]/[type]/[id]',
                        params: {
                          provider: 'nasa',
                          type: 'image',
                          id: img.nasaId,
                        },
                      })
                    }
                  />
                );
              }

              const launch = entry.item;
              return (
                <FeedPost
                  sourceName={
                    launch.launch_service_provider?.name ?? 'Launch Library 2'
                  }
                  sourceIcon="send"
                  metaText={`${formatLaunchCountdown(launch.net)} • ${formatLocalDateTime(launch.net)}`}
                  badgeLabel={launch.status?.abbrev ?? 'LAUNCH'}
                  badgeTone={getLaunchTone(launch.status?.abbrev)}
                  title={launch.name}
                  excerpt={
                    launch.mission?.description ?? launch.status?.description
                  }
                  imageUrl={
                    launch.image?.image_url ??
                    launch.image?.thumbnail_url ??
                    null
                  }
                  isFavourited={isSaved('ll2', 'launch', launch.id)}
                  onToggleFavourite={() =>
                    dispatch(
                      toggleFavourite({
                        id: launch.id,
                        provider: 'll2',
                        type: 'launch',
                        title: launch.name,
                        subtitle: launch.status?.name ?? 'Launch',
                        imageUrl:
                          launch.image?.thumbnail_url ??
                          launch.image?.image_url ??
                          null,
                        date: launch.net,
                        savedAt: new Date().toISOString(),
                      }),
                    )
                  }
                  onShare={() =>
                    shareDiscovery({
                      title: launch.name,
                      provider: 'll2',
                      type: 'launch',
                      id: launch.id,
                      externalUrl: launch.url,
                    })
                  }
                  onPress={() =>
                    router.push({
                      pathname: '/item/[provider]/[type]/[id]',
                      params: {
                        provider: 'll2',
                        type: 'launch',
                        id: launch.id,
                      },
                    })
                  }
                />
              );
            }}
          />
        )}
        {floatingHeader}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  floatingHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: HEADER_HEIGHT,
    zIndex: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    justifyContent: 'space-between',
    paddingBottom: theme.spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.xs,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logo: {
    width: 44,
    height: 44,
  },
  brandText: {
    fontFamily: Platform.select({
      ios: 'AvenirNext-Heavy',
      android: 'sans-serif-condensed',
      default: 'system-ui, -apple-system, sans-serif',
    }),
    fontSize: 23,
    fontWeight: '900',
    letterSpacing: 3.5,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: theme.radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryRow: {
    paddingHorizontal: theme.spacing.md,
    gap: theme.spacing.xs,
    alignItems: 'center',
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: theme.radius.full,
    paddingHorizontal: theme.spacing.sm,
    height: 34,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.8,
  },
  feedContent: {
    paddingTop: HEADER_HEIGHT + theme.spacing.xs,
    paddingBottom: theme.spacing.xxl,
  },
  feedGap: {
    height: theme.spacing.xs,
  },
  skeletonWrap: {
    flex: 1,
    paddingTop: HEADER_HEIGHT + theme.spacing.xs,
    gap: theme.spacing.xs,
  },
  errorWrap: {
    flex: 1,
    paddingTop: HEADER_HEIGHT,
  },
  footerLoader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  footerText: {
    ...theme.typography.caption,
  },
});
