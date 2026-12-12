import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { FeedPost } from '@/components/cards/FeedPost';
import { LaunchCard } from '@/components/cards/LaunchCard';
import { NewsCard } from '@/components/cards/NewsCard';
import { Badge } from '@/components/common/Badge';
import { FavouriteButton } from '@/components/common/FavouriteButton';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { OrbitButton } from '@/components/common/OrbitButton';
import { OrbitCard } from '@/components/common/OrbitCard';
import { OrbitImage } from '@/components/common/OrbitImage';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { StateView } from '@/components/common/StateView';
import { useGetAsteroidFeedQuery } from '@/features/asteroids/nasaNeoWsApi';
import { useGetLatestApodQuery } from '@/features/astronomy/astronomyApi';
import { toggleFavourite } from '@/features/favourites/favouritesSlice';
import { useSearchNasaImagesQuery } from '@/features/images/nasaImagesApi';
import {
  useGetEventsQuery,
  useGetPastLaunchesQuery,
  useGetUpcomingLaunchesQuery,
} from '@/features/launches/launchApi';
import { useGetArticlesQuery } from '@/features/news/newsApi';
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
import { resolveSourceLogoUrl } from '@/utils/sourceLogos';

type ExploreCategory =
  | 'news'
  | 'launches'
  | 'astronomy'
  | 'missions'
  | 'images'
  | 'asteroids';

interface CategoryMeta {
  key: ExploreCategory;
  label: string;
  shortLabel: string;
  icon: keyof typeof Feather.glyphMap;
  accent: string;
}

const CATEGORIES: CategoryMeta[] = [
  {
    key: 'news',
    label: 'Space News',
    shortLabel: 'News',
    icon: 'file-text',
    accent: '#3B82F6',
  },
  {
    key: 'launches',
    label: 'Rocket Launches',
    shortLabel: 'Launches',
    icon: 'send',
    accent: '#8B5CF6',
  },
  {
    key: 'astronomy',
    label: 'Astronomy',
    shortLabel: 'APOD',
    icon: 'star',
    accent: '#0EA5E9',
  },
  {
    key: 'missions',
    label: 'Missions',
    shortLabel: 'Missions',
    icon: 'flag',
    accent: '#10B981',
  },
  {
    key: 'images',
    label: 'NASA Images',
    shortLabel: 'Images',
    icon: 'image',
    accent: '#6366F1',
  },
  {
    key: 'asteroids',
    label: 'Asteroids',
    shortLabel: 'Asteroids',
    icon: 'crosshair',
    accent: '#F59E0B',
  },
];

interface SourceCircle {
  key: string;
  label: string;
  abbrev: string;
  color: string;
  logoUrl: string;
  targetCategory: ExploreCategory;
  searchQuery?: string;
}

const SOURCES: SourceCircle[] = [
  {
    key: 'nasa',
    label: 'NASA',
    abbrev: 'NASA',
    color: '#0B3D91',
    logoUrl:
      'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/national2520aeronautics2520and2520space2520administration_logo_20190207032448.png',
    targetCategory: 'astronomy',
  },
  {
    key: 'spacex',
    label: 'SpaceX',
    abbrev: 'SPX',
    color: '#2563EB',
    logoUrl:
      'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/spacex_logo_20220826094919.png',
    targetCategory: 'news',
    searchQuery: 'SpaceX',
  },
  {
    key: 'isro',
    label: 'ISRO',
    abbrev: 'ISRO',
    color: '#EA580C',
    logoUrl:
      'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/indian2520space2520research2520organization_logo_20190215225409.png',
    targetCategory: 'news',
    searchQuery: 'ISRO',
  },
  {
    key: 'jaxa',
    label: 'JAXA',
    abbrev: 'JAXA',
    color: '#0284C7',
    logoUrl:
      'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/japan2520aerospace2520exploration2520agency_logo_20190207032440.png',
    targetCategory: 'news',
    searchQuery: 'JAXA',
  },
  {
    key: 'blueorigin',
    label: 'Blue Origin',
    abbrev: 'BO',
    color: '#1D4ED8',
    logoUrl:
      'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/blue2520origin_logo_20190207032427.png',
    targetCategory: 'news',
    searchQuery: 'Blue Origin',
  },
  {
    key: 'rocketlab',
    label: 'Rocket Lab',
    abbrev: 'RL',
    color: '#DC2626',
    logoUrl:
      'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/rocket2520lab2520ltd_logo_20220218075411.png',
    targetCategory: 'news',
    searchQuery: 'Rocket Lab',
  },
  {
    key: 'arianespace',
    label: 'Arianespace',
    abbrev: 'ASA',
    color: '#4F46E5',
    logoUrl:
      'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/arianespace_logo_20210603173752.png',
    targetCategory: 'news',
    searchQuery: 'Ariane',
  },
];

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

export default function ExploreScreen() {
  const dispatch = useAppDispatch();
  const favourites = useAppSelector((state) => state.favourites.items);
  const { theme: activeTheme } = useOrbitTheme();
  const params = useLocalSearchParams<{ category?: string }>();

  const isSaved = (provider: ContentProvider, type: ContentType, id: string) =>
    favourites.some(
      (f) => f.provider === provider && f.type === type && f.id === id,
    );

  const selectedCategory: ExploreCategory | null =
    params.category === 'news' ||
    params.category === 'launches' ||
    params.category === 'astronomy' ||
    params.category === 'missions' ||
    params.category === 'images' ||
    params.category === 'asteroids'
      ? params.category
      : null;

  const setCategory = (next: ExploreCategory | null) => {
    router.setParams({ category: next ?? '' });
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

  const isHubView = !selectedCategory;
  const isHubSearching = isHubView && debouncedSearch.length > 0;

  // Queries — hub reuses cached APOD, News, Upcoming Launches + fetches Images & Asteroids
  const newsQuery = useGetArticlesQuery(
    {
      limit: selectedCategory === 'news' ? 12 : 8,
      offset: selectedCategory === 'news' ? newsOffset : 0,
      search:
        selectedCategory === 'news' || isHubSearching ? debouncedSearch : '',
    },
    { skip: !isHubView && selectedCategory !== 'news' },
  );

  const upcomingQuery = useGetUpcomingLaunchesQuery(
    {
      limit: selectedCategory === 'launches' ? 12 : 6,
      offset: 0,
      search: selectedCategory === 'launches' ? debouncedSearch : '',
    },
    {
      skip:
        !isHubView &&
        (selectedCategory !== 'launches' || launchMode !== 'upcoming'),
    },
  );

  const pastQuery = useGetPastLaunchesQuery(
    { limit: 12, offset: 0, search: debouncedSearch },
    { skip: selectedCategory !== 'launches' || launchMode !== 'history' },
  );

  const apodQuery = useGetLatestApodQuery(
    { perPage: selectedCategory === 'astronomy' ? 10 : 6, page: 1 },
    { skip: !isHubView && selectedCategory !== 'astronomy' },
  );

  const eventsQuery = useGetEventsQuery(
    { limit: 10, offset: 0 },
    { skip: selectedCategory !== 'missions' },
  );

  const imagesQuery = useSearchNasaImagesQuery(
    {
      q:
        selectedCategory === 'images' || isHubSearching
          ? debouncedSearch || 'nebula'
          : 'nebula',
      page: 1,
      pageSize: selectedCategory === 'images' ? 16 : 8,
    },
    { skip: !isHubView && selectedCategory !== 'images' },
  );

  const asteroidsQuery = useGetAsteroidFeedQuery(undefined, {
    skip: !isHubView && selectedCategory !== 'asteroids',
  });

  const activeLaunchQuery =
    launchMode === 'upcoming' ? upcomingQuery : pastQuery;

  // Dynamically merge featured space agencies + live news publishers from SNAPI
  const dynamicSources = useMemo<SourceCircle[]>(() => {
    const merged: SourceCircle[] = [...SOURCES];
    const seen = new Set(merged.map((s) => s.label.toLowerCase()));
    const ringColors = ['#3B82F6', '#8B5CF6', '#10B981', '#0EA5E9', '#F59E0B'];

    const articles = newsQuery.data?.results ?? [];
    for (const article of articles) {
      const site = article.news_site?.trim();
      if (!site) continue;
      const key = site.toLowerCase();
      if (seen.has(key)) continue;

      const logoUrl = resolveSourceLogoUrl(site, article.url);
      if (!logoUrl) continue;

      seen.add(key);
      merged.push({
        key: `pub-${key}`,
        label: site,
        abbrev: site.slice(0, 3).toUpperCase(),
        color: ringColors[merged.length % ringColors.length],
        logoUrl,
        targetCategory: 'news',
        searchQuery: site,
      });
    }

    return merged;
  }, [newsQuery.data]);

  const activeMeta = CATEGORIES.find((c) => c.key === selectedCategory);
  const showSearch =
    isHubView ||
    selectedCategory === 'news' ||
    selectedCategory === 'launches' ||
    selectedCategory === 'images';

  return (
    <ScreenContainer>
      {/* Compact Explore Header + Search */}
      <View
        style={[
          styles.topContainer,
          {
            backgroundColor: activeTheme.colors.surface,
            borderBottomColor: activeTheme.colors.borderSubtle,
          },
        ]}>
        <View style={styles.headerRow}>
          {selectedCategory ? (
            <Pressable
              onPress={() => {
                setSearchInput('');
                setCategory(null);
              }}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Back to Explore"
              style={styles.backBtn}>
              <Feather
                name="arrow-left"
                size={20}
                color={activeTheme.colors.textPrimary}
              />
            </Pressable>
          ) : null}
          <Text
            style={[
              styles.headerTitle,
              { color: activeTheme.colors.textPrimary },
            ]}>
            {activeMeta ? activeMeta.label : 'Explore'}
          </Text>
        </View>

        {showSearch ? (
          <View
            style={[
              styles.searchWrap,
              {
                backgroundColor: activeTheme.colors.spaceVoid,
                borderColor: activeTheme.colors.borderSubtle,
              },
            ]}>
            <Feather
              name="search"
              size={theme.iconSizes.sm}
              color={activeTheme.colors.textMuted}
            />
            <TextInput
              value={searchInput}
              onChangeText={setSearchInput}
              placeholder={
                selectedCategory === 'launches'
                  ? 'Search rocket launches...'
                  : selectedCategory === 'images'
                    ? 'Search NASA images (nebula, mars, galaxy)...'
                    : 'Search space news, NASA images, missions...'
              }
              placeholderTextColor={activeTheme.colors.textMuted}
              style={[
                styles.searchInput,
                { color: activeTheme.colors.textPrimary },
              ]}
              returnKeyType="search"
            />
            {searchInput ? (
              <Pressable onPress={() => setSearchInput('')} hitSlop={8}>
                <Feather
                  name="x"
                  size={theme.iconSizes.sm}
                  color={activeTheme.colors.textSecondary}
                />
              </Pressable>
            ) : null}
          </View>
        ) : null}

        {selectedCategory === 'launches' ? (
          <View
            style={[
              styles.segmentRow,
              {
                backgroundColor: activeTheme.colors.spaceVoid,
                borderColor: activeTheme.colors.borderSubtle,
              },
            ]}>
            <Pressable
              onPress={() => setLaunchMode('upcoming')}
              hitSlop={4}
              style={[
                styles.segmentBtn,
                launchMode === 'upcoming' && {
                  backgroundColor: activeTheme.colors.surfaceElevated,
                },
              ]}>
              <Text
                style={[
                  styles.segmentText,
                  {
                    color:
                      launchMode === 'upcoming'
                        ? activeTheme.colors.starlightCyan
                        : activeTheme.colors.textMuted,
                  },
                  launchMode === 'upcoming' && styles.segmentTextActive,
                ]}>
                Upcoming
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setLaunchMode('history')}
              hitSlop={4}
              style={[
                styles.segmentBtn,
                launchMode === 'history' && {
                  backgroundColor: activeTheme.colors.surfaceElevated,
                },
              ]}>
              <Text
                style={[
                  styles.segmentText,
                  {
                    color:
                      launchMode === 'history'
                        ? activeTheme.colors.starlightCyan
                        : activeTheme.colors.textMuted,
                  },
                  launchMode === 'history' && styles.segmentTextActive,
                ]}>
                Launch History
              </Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      {/* HUB VIEW: Search Results OR Categories + Sources + Horizontal Carousels */}
      {isHubView ? (
        isHubSearching ? (
          <ScrollView contentContainerStyle={styles.hubContent}>
            <View style={styles.sectionHeader}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: activeTheme.colors.textPrimary },
                ]}>
                News matching “{debouncedSearch}”
              </Text>
            </View>
            {newsQuery.isLoading ? (
              <View style={styles.carouselSkeleton}>
                <LoadingSkeleton width={260} height={210} borderRadius={16} />
                <LoadingSkeleton width={260} height={210} borderRadius={16} />
              </View>
            ) : (newsQuery.data?.results?.length ?? 0) === 0 ? (
              <Text
                style={[
                  styles.emptyInline,
                  { color: activeTheme.colors.textMuted },
                ]}>
                No matching news articles found.
              </Text>
            ) : (
              <FlatList
                horizontal
                data={newsQuery.data?.results ?? []}
                keyExtractor={(item) => String(item.id)}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.carouselList}
                ItemSeparatorComponent={() => <View style={styles.hGap} />}
                renderItem={({ item }) => (
                  <NewsCard
                    article={item}
                    compact
                    isFavourited={isSaved('snapi', 'article', String(item.id))}
                    onToggleFavourite={() =>
                      dispatch(
                        toggleFavourite({
                          id: String(item.id),
                          provider: 'snapi',
                          type: 'article',
                          title: item.title,
                          subtitle: item.news_site,
                          imageUrl: item.image_url,
                          date: item.published_at,
                          savedAt: new Date().toISOString(),
                        }),
                      )
                    }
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

            <View style={styles.sectionHeader}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: activeTheme.colors.textPrimary },
                ]}>
                NASA Images matching “{debouncedSearch}”
              </Text>
            </View>
            {imagesQuery.isLoading ? (
              <View style={styles.carouselSkeleton}>
                <LoadingSkeleton width={220} height={200} borderRadius={16} />
                <LoadingSkeleton width={220} height={200} borderRadius={16} />
              </View>
            ) : (imagesQuery.data?.items?.length ?? 0) === 0 ? (
              <Text
                style={[
                  styles.emptyInline,
                  { color: activeTheme.colors.textMuted },
                ]}>
                No matching NASA images found.
              </Text>
            ) : (
              <FlatList
                horizontal
                data={imagesQuery.data?.items ?? []}
                keyExtractor={(item) => item.nasaId}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.carouselList}
                ItemSeparatorComponent={() => <View style={styles.hGap} />}
                renderItem={({ item }) => (
                  <OrbitCard
                    style={styles.miniCard}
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
                    <View style={styles.miniImageWrap}>
                      <OrbitImage
                        uri={item.previewUrl}
                        style={styles.miniImage}
                      />
                      <FavouriteButton
                        isFavourited={isSaved('nasa', 'image', item.nasaId)}
                        onPress={() =>
                          dispatch(
                            toggleFavourite({
                              id: item.nasaId,
                              provider: 'nasa',
                              type: 'image',
                              title: item.title,
                              subtitle: item.credit ?? 'NASA',
                              imageUrl: item.previewUrl,
                              date: item.dateCreated,
                              savedAt: new Date().toISOString(),
                            }),
                          )
                        }
                        style={styles.miniFav}
                      />
                    </View>
                    <View style={styles.miniBody}>
                      <Text
                        style={[
                          styles.miniTitle,
                          { color: activeTheme.colors.textPrimary },
                        ]}
                        numberOfLines={2}>
                        {item.title}
                      </Text>
                    </View>
                  </OrbitCard>
                )}
              />
            )}
          </ScrollView>
        ) : (
          <ScrollView contentContainerStyle={styles.hubContent}>
            {/* 1. Top Category Cards */}
            <View style={styles.categoryGrid}>
              {CATEGORIES.map((cat) => (
                <Pressable
                  key={cat.key}
                  onPress={() => setCategory(cat.key)}
                  accessibilityRole="button"
                  accessibilityLabel={`Explore ${cat.label}`}
                  style={({ pressed }) => [
                    styles.categoryCard,
                    {
                      backgroundColor: activeTheme.colors.surface,
                      borderColor: activeTheme.colors.borderSubtle,
                    },
                    pressed && styles.pressed,
                  ]}>
                  <View
                    style={[
                      styles.catIconCircle,
                      { backgroundColor: `${cat.accent}20` },
                    ]}>
                    <Feather name={cat.icon} size={18} color={cat.accent} />
                  </View>
                  <Text
                    style={[
                      styles.catLabel,
                      { color: activeTheme.colors.textPrimary },
                    ]}
                    numberOfLines={1}>
                    {cat.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* 2. Source Circles Row */}
            <View style={styles.sectionHeader}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: activeTheme.colors.textPrimary },
                ]}>
                Sources
              </Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.sourcesRow}>
              {dynamicSources.map((src) => (
                <Pressable
                  key={src.key}
                  onPress={() => {
                    if (src.searchQuery) {
                      setSearchInput(src.searchQuery);
                    }
                    setCategory(src.targetCategory);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Browse ${src.label}`}
                  style={({ pressed }) => [
                    styles.sourceItem,
                    pressed && styles.pressed,
                  ]}>
                  <View
                    style={[
                      styles.sourceRing,
                      { borderColor: src.color },
                    ]}>
                    <View style={styles.sourceLogoWrap}>
                      <Image
                        source={{ uri: src.logoUrl }}
                        style={styles.sourceLogo}
                        contentFit="contain"
                        transition={200}
                        accessibilityLabel={`${src.label} logo`}
                      />
                    </View>
                  </View>
                  <Text
                    style={[
                      styles.sourceLabel,
                      { color: activeTheme.colors.textSecondary },
                    ]}
                    numberOfLines={1}>
                    {src.label}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            {/* 3. Astronomy (NASA APOD) Carousel */}
            <View style={styles.sectionHeader}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: activeTheme.colors.textPrimary },
                ]}>
                Astronomy Pictures
              </Text>
              <Pressable onPress={() => setCategory('astronomy')} hitSlop={8}>
                <Text
                  style={[
                    styles.seeAll,
                    { color: activeTheme.colors.starlightCyan },
                  ]}>
                  See all
                </Text>
              </Pressable>
            </View>
            {apodQuery.isLoading ? (
              <View style={styles.carouselSkeleton}>
                <LoadingSkeleton width={240} height={210} borderRadius={16} />
                <LoadingSkeleton width={240} height={210} borderRadius={16} />
              </View>
            ) : (
              <FlatList
                horizontal
                data={apodQuery.data ?? []}
                keyExtractor={(item) => item.date}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.carouselList}
                ItemSeparatorComponent={() => <View style={styles.hGap} />}
                renderItem={({ item }) => (
                  <OrbitCard
                    style={styles.miniCard}
                    onPress={() =>
                      router.push({
                        pathname: '/item/[provider]/[type]/[id]',
                        params: {
                          provider: 'nasa',
                          type: 'apod',
                          id: item.date,
                        },
                      })
                    }>
                    <View style={styles.miniImageWrap}>
                      <OrbitImage
                        uri={item.imageUrl}
                        style={styles.miniImage}
                      />
                      <FavouriteButton
                        isFavourited={isSaved('nasa', 'apod', item.date)}
                        onPress={() =>
                          dispatch(
                            toggleFavourite({
                              id: item.date,
                              provider: 'nasa',
                              type: 'apod',
                              title: item.title,
                              subtitle: 'NASA APOD',
                              imageUrl: item.imageUrl,
                              date: item.date,
                              savedAt: new Date().toISOString(),
                            }),
                          )
                        }
                        style={styles.miniFav}
                      />
                    </View>
                    <View style={styles.miniBody}>
                      <Text
                        style={[
                          styles.miniMeta,
                          { color: activeTheme.colors.starlightCyan },
                        ]}>
                        {formatDisplayDate(item.date)}
                      </Text>
                      <Text
                        style={[
                          styles.miniTitle,
                          { color: activeTheme.colors.textPrimary },
                        ]}
                        numberOfLines={2}>
                        {item.title}
                      </Text>
                    </View>
                  </OrbitCard>
                )}
              />
            )}

            {/* 4. Space News Carousel */}
            <View style={styles.sectionHeader}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: activeTheme.colors.textPrimary },
                ]}>
                Space News
              </Text>
              <Pressable onPress={() => setCategory('news')} hitSlop={8}>
                <Text
                  style={[
                    styles.seeAll,
                    { color: activeTheme.colors.starlightCyan },
                  ]}>
                  See all
                </Text>
              </Pressable>
            </View>
            {newsQuery.isLoading ? (
              <View style={styles.carouselSkeleton}>
                <LoadingSkeleton width={270} height={220} borderRadius={16} />
                <LoadingSkeleton width={270} height={220} borderRadius={16} />
              </View>
            ) : (
              <FlatList
                horizontal
                data={newsQuery.data?.results ?? []}
                keyExtractor={(item) => String(item.id)}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.carouselList}
                ItemSeparatorComponent={() => <View style={styles.hGap} />}
                renderItem={({ item }) => (
                  <NewsCard
                    article={item}
                    compact
                    isFavourited={isSaved('snapi', 'article', String(item.id))}
                    onToggleFavourite={() =>
                      dispatch(
                        toggleFavourite({
                          id: String(item.id),
                          provider: 'snapi',
                          type: 'article',
                          title: item.title,
                          subtitle: item.news_site,
                          imageUrl: item.image_url,
                          date: item.published_at,
                          savedAt: new Date().toISOString(),
                        }),
                      )
                    }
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

            {/* 5. Rocket Launches Carousel */}
            <View style={styles.sectionHeader}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: activeTheme.colors.textPrimary },
                ]}>
                Rocket Launches
              </Text>
              <Pressable onPress={() => setCategory('launches')} hitSlop={8}>
                <Text
                  style={[
                    styles.seeAll,
                    { color: activeTheme.colors.starlightCyan },
                  ]}>
                  See all
                </Text>
              </Pressable>
            </View>
            {upcomingQuery.isLoading ? (
              <View style={styles.carouselSkeleton}>
                <LoadingSkeleton width={270} height={220} borderRadius={16} />
                <LoadingSkeleton width={270} height={220} borderRadius={16} />
              </View>
            ) : (
              <FlatList
                horizontal
                data={upcomingQuery.data?.results ?? []}
                keyExtractor={(item) => item.id}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.carouselList}
                ItemSeparatorComponent={() => <View style={styles.hGap} />}
                renderItem={({ item }) => (
                  <LaunchCard
                    launch={item}
                    compact
                    isFavourited={isSaved('ll2', 'launch', item.id)}
                    onToggleFavourite={() =>
                      dispatch(
                        toggleFavourite({
                          id: item.id,
                          provider: 'll2',
                          type: 'launch',
                          title: item.name,
                          subtitle: item.status?.name ?? 'Launch',
                          imageUrl:
                            item.image?.thumbnail_url ??
                            item.image?.image_url ??
                            null,
                          date: item.net,
                          savedAt: new Date().toISOString(),
                        }),
                      )
                    }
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

            {/* 6. NASA Images Carousel */}
            <View style={styles.sectionHeader}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: activeTheme.colors.textPrimary },
                ]}>
                NASA Image Gallery
              </Text>
              <Pressable onPress={() => setCategory('images')} hitSlop={8}>
                <Text
                  style={[
                    styles.seeAll,
                    { color: activeTheme.colors.starlightCyan },
                  ]}>
                  See all
                </Text>
              </Pressable>
            </View>
            {imagesQuery.isLoading ? (
              <View style={styles.carouselSkeleton}>
                <LoadingSkeleton width={220} height={200} borderRadius={16} />
                <LoadingSkeleton width={220} height={200} borderRadius={16} />
              </View>
            ) : (
              <FlatList
                horizontal
                data={imagesQuery.data?.items ?? []}
                keyExtractor={(item) => item.nasaId}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.carouselList}
                ItemSeparatorComponent={() => <View style={styles.hGap} />}
                renderItem={({ item }) => (
                  <OrbitCard
                    style={styles.miniCard}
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
                    <View style={styles.miniImageWrap}>
                      <OrbitImage
                        uri={item.previewUrl}
                        style={styles.miniImage}
                      />
                      <FavouriteButton
                        isFavourited={isSaved('nasa', 'image', item.nasaId)}
                        onPress={() =>
                          dispatch(
                            toggleFavourite({
                              id: item.nasaId,
                              provider: 'nasa',
                              type: 'image',
                              title: item.title,
                              subtitle: item.credit ?? 'NASA',
                              imageUrl: item.previewUrl,
                              date: item.dateCreated,
                              savedAt: new Date().toISOString(),
                            }),
                          )
                        }
                        style={styles.miniFav}
                      />
                    </View>
                    <View style={styles.miniBody}>
                      <Text
                        style={[
                          styles.miniTitle,
                          { color: activeTheme.colors.textPrimary },
                        ]}
                        numberOfLines={2}>
                        {item.title}
                      </Text>
                    </View>
                  </OrbitCard>
                )}
              />
            )}

            {/* 7. Near-Earth Asteroids Carousel */}
            <View style={styles.sectionHeader}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: activeTheme.colors.textPrimary },
                ]}>
                Near-Earth Asteroids
              </Text>
              <Pressable onPress={() => setCategory('asteroids')} hitSlop={8}>
                <Text
                  style={[
                    styles.seeAll,
                    { color: activeTheme.colors.starlightCyan },
                  ]}>
                  See all
                </Text>
              </Pressable>
            </View>
            {asteroidsQuery.isLoading ? (
              <View style={styles.carouselSkeleton}>
                <LoadingSkeleton width={220} height={130} borderRadius={16} />
                <LoadingSkeleton width={220} height={130} borderRadius={16} />
              </View>
            ) : (
              <FlatList
                horizontal
                data={(asteroidsQuery.data ?? []).slice(0, 8)}
                keyExtractor={(item) => item.id}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.carouselList}
                ItemSeparatorComponent={() => <View style={styles.hGap} />}
                renderItem={({ item }) => {
                  const approach = item.close_approach_data?.[0];
                  return (
                    <OrbitCard
                      style={styles.neoMiniCard}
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
                      <Badge
                        label={
                          item.is_potentially_hazardous_asteroid
                            ? 'HAZARDOUS'
                            : 'NEO'
                        }
                        tone={
                          item.is_potentially_hazardous_asteroid
                            ? 'warning'
                            : 'success'
                        }
                      />
                      <Text
                        style={[
                          styles.miniTitle,
                          { color: activeTheme.colors.textPrimary },
                        ]}
                        numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text
                        style={[
                          styles.miniMeta,
                          { color: activeTheme.colors.textSecondary },
                        ]}
                        numberOfLines={1}>
                        Approach: {approach?.close_approach_date ?? 'N/A'}
                      </Text>
                    </OrbitCard>
                  );
                }}
              />
            )}
          </ScrollView>
        )
      ) : null}

      {/* FULL-WIDTH CATEGORY FEEDS WHEN A CATEGORY IS SELECTED */}
      {selectedCategory === 'news' ? (
        newsQuery.isLoading ? (
          <View style={styles.skeletonList}>
            <LoadingSkeleton height={340} borderRadius={0} />
            <LoadingSkeleton height={340} borderRadius={0} />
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
                <View style={styles.footerPad}>
                  <OrbitButton
                    label="Load More Articles"
                    variant="secondary"
                    loading={newsQuery.isFetching}
                    onPress={() => setNewsOffset((prev) => prev + 12)}
                  />
                </View>
              ) : undefined
            }
            renderItem={({ item }) => (
              <FeedPost
                sourceName={item.news_site}
                sourceIcon="file-text"
                sourceUrl={item.url}
                metaText={formatDisplayDate(item.published_at)}
                badgeLabel="SPACE NEWS"
                badgeTone="info"
                title={item.title}
                excerpt={item.summary}
                imageUrl={item.image_url}
                isFavourited={isSaved('snapi', 'article', String(item.id))}
                onToggleFavourite={() =>
                  dispatch(
                    toggleFavourite({
                      id: String(item.id),
                      provider: 'snapi',
                      type: 'article',
                      title: item.title,
                      subtitle: item.news_site,
                      imageUrl: item.image_url,
                      date: item.published_at,
                      savedAt: new Date().toISOString(),
                    }),
                  )
                }
                onShare={() =>
                  shareDiscovery({
                    title: item.title,
                    provider: 'snapi',
                    type: 'article',
                    id: String(item.id),
                    externalUrl: item.url,
                  })
                }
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

      {selectedCategory === 'launches' ? (
        activeLaunchQuery.isLoading ? (
          <View style={styles.skeletonList}>
            <LoadingSkeleton height={340} borderRadius={0} />
            <LoadingSkeleton height={340} borderRadius={0} />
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
              <FeedPost
                sourceName={
                  item.launch_service_provider?.name ?? 'Launch Library 2'
                }
                sourceIcon="send"
                metaText={`${formatLaunchCountdown(item.net)} • ${formatLocalDateTime(item.net)}`}
                badgeLabel={item.status?.abbrev ?? 'LAUNCH'}
                badgeTone={getLaunchTone(item.status?.abbrev)}
                title={item.name}
                excerpt={
                  item.mission?.description ?? item.status?.description
                }
                imageUrl={
                  item.image?.image_url ?? item.image?.thumbnail_url ?? null
                }
                isFavourited={isSaved('ll2', 'launch', item.id)}
                onToggleFavourite={() =>
                  dispatch(
                    toggleFavourite({
                      id: item.id,
                      provider: 'll2',
                      type: 'launch',
                      title: item.name,
                      subtitle: item.status?.name ?? 'Launch',
                      imageUrl:
                        item.image?.thumbnail_url ??
                        item.image?.image_url ??
                        null,
                      date: item.net,
                      savedAt: new Date().toISOString(),
                    }),
                  )
                }
                onShare={() =>
                  shareDiscovery({
                    title: item.name,
                    provider: 'll2',
                    type: 'launch',
                    id: item.id,
                    externalUrl: item.url,
                  })
                }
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

      {selectedCategory === 'astronomy' ? (
        apodQuery.isLoading ? (
          <View style={styles.skeletonList}>
            <LoadingSkeleton height={340} borderRadius={0} />
            <LoadingSkeleton height={340} borderRadius={0} />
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
              <FeedPost
                sourceName="NASA Astronomy Picture"
                sourceIcon="star"
                metaText={formatDisplayDate(item.date)}
                badgeLabel={item.mediaType === 'video' ? 'APOD VIDEO' : 'APOD'}
                badgeTone="info"
                title={item.title}
                excerpt={item.explanation}
                imageUrl={item.imageUrl}
                isFavourited={isSaved('nasa', 'apod', item.date)}
                onToggleFavourite={() =>
                  dispatch(
                    toggleFavourite({
                      id: item.date,
                      provider: 'nasa',
                      type: 'apod',
                      title: item.title,
                      subtitle: 'NASA APOD',
                      imageUrl: item.imageUrl,
                      date: item.date,
                      savedAt: new Date().toISOString(),
                    }),
                  )
                }
                onShare={() =>
                  shareDiscovery({
                    title: item.title,
                    provider: 'nasa',
                    type: 'apod',
                    id: item.date,
                    externalUrl: item.permalink,
                  })
                }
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

      {selectedCategory === 'missions' ? (
        eventsQuery.isLoading ? (
          <View style={styles.skeletonList}>
            <LoadingSkeleton height={340} borderRadius={0} />
            <LoadingSkeleton height={340} borderRadius={0} />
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
              <FeedPost
                sourceName={item.location ?? 'Spaceflight Event'}
                sourceIcon="flag"
                sourceUrl={item.news_url ?? item.url}
                metaText={formatLocalDateTime(item.date)}
                badgeLabel={item.type?.name ?? 'EVENT'}
                badgeTone="info"
                title={item.name}
                excerpt={item.description}
                imageUrl={
                  item.image?.image_url ?? item.image?.thumbnail_url ?? null
                }
                isFavourited={isSaved('ll2', 'report', String(item.id))}
                onToggleFavourite={() =>
                  dispatch(
                    toggleFavourite({
                      id: String(item.id),
                      provider: 'll2',
                      type: 'report',
                      title: item.name,
                      subtitle: item.type?.name ?? 'Space Event',
                      imageUrl:
                        item.image?.thumbnail_url ??
                        item.image?.image_url ??
                        null,
                      date: item.date,
                      savedAt: new Date().toISOString(),
                    }),
                  )
                }
                onShare={() =>
                  shareDiscovery({
                    title: item.name,
                    provider: 'll2',
                    type: 'report',
                    id: String(item.id),
                    externalUrl: item.news_url ?? item.url,
                  })
                }
                onPress={() =>
                  router.push({
                    pathname: '/item/[provider]/[type]/[id]',
                    params: {
                      provider: 'll2',
                      type: 'report',
                      id: String(item.id),
                    },
                  })
                }
              />
            )}
          />
        )
      ) : null}

      {selectedCategory === 'images' ? (
        imagesQuery.isLoading ? (
          <View style={styles.skeletonList}>
            <LoadingSkeleton height={340} borderRadius={0} />
            <LoadingSkeleton height={340} borderRadius={0} />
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
              <FeedPost
                sourceName={item.credit ?? 'NASA Image Library'}
                sourceIcon="image"
                metaText={
                  item.dateCreated
                    ? formatDisplayDate(item.dateCreated)
                    : item.nasaId
                }
                badgeLabel="NASA IMAGE"
                badgeTone="info"
                title={item.title}
                excerpt={item.description}
                imageUrl={item.previewUrl}
                isFavourited={isSaved('nasa', 'image', item.nasaId)}
                onToggleFavourite={() =>
                  dispatch(
                    toggleFavourite({
                      id: item.nasaId,
                      provider: 'nasa',
                      type: 'image',
                      title: item.title,
                      subtitle: item.credit ?? 'NASA',
                      imageUrl: item.previewUrl,
                      date: item.dateCreated,
                      savedAt: new Date().toISOString(),
                    }),
                  )
                }
                onShare={() =>
                  shareDiscovery({
                    title: item.title,
                    provider: 'nasa',
                    type: 'image',
                    id: item.nasaId,
                    externalUrl: `https://images.nasa.gov/details/${encodeURIComponent(item.nasaId)}`,
                  })
                }
                onPress={() =>
                  router.push({
                    pathname: '/item/[provider]/[type]/[id]',
                    params: {
                      provider: 'nasa',
                      type: 'image',
                      id: item.nasaId,
                    },
                  })
                }
              />
            )}
          />
        )
      ) : null}

      {selectedCategory === 'asteroids' ? (
        asteroidsQuery.isLoading ? (
          <View style={styles.skeletonList}>
            <LoadingSkeleton height={180} borderRadius={0} />
            <LoadingSkeleton height={180} borderRadius={0} />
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
              <View
                style={[
                  styles.neoDisclaimer,
                  { backgroundColor: activeTheme.colors.infoSoft },
                ]}>
                <Feather
                  name="info"
                  size={activeTheme.iconSizes.sm}
                  color={activeTheme.colors.starlightCyan}
                />
                <Text
                  style={[
                    styles.neoDisclaimerText,
                    { color: activeTheme.colors.textPrimary },
                  ]}>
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
              const summary = `Est. diameter: ${
                minKm && maxKm
                  ? `${minKm.toFixed(2)}–${maxKm.toFixed(2)} km`
                  : 'N/A'
              } • Miss distance: ${
                approach?.miss_distance?.kilometers
                  ? `${Math.round(Number(approach.miss_distance.kilometers)).toLocaleString()} km`
                  : 'N/A'
              }`;

              return (
                <FeedPost
                  sourceName="NASA / JPL NeoWs"
                  sourceIcon="crosshair"
                  metaText={`Close approach: ${approach?.close_approach_date ?? 'Unknown'}`}
                  badgeLabel={
                    item.is_potentially_hazardous_asteroid
                      ? 'HAZARDOUS'
                      : 'NEO'
                  }
                  badgeTone={
                    item.is_potentially_hazardous_asteroid
                      ? 'warning'
                      : 'success'
                  }
                  title={item.name}
                  excerpt={summary}
                  hideMedia
                  isFavourited={isSaved('nasa', 'asteroid', item.id)}
                  onToggleFavourite={() =>
                    dispatch(
                      toggleFavourite({
                        id: item.id,
                        provider: 'nasa',
                        type: 'asteroid',
                        title: item.name,
                        subtitle: 'NASA NeoWs',
                        imageUrl: null,
                        date: approach?.close_approach_date,
                        savedAt: new Date().toISOString(),
                      }),
                    )
                  }
                  onShare={() =>
                    shareDiscovery({
                      title: item.name,
                      provider: 'nasa',
                      type: 'asteroid',
                      id: item.id,
                      externalUrl: item.nasa_jpl_url,
                    })
                  }
                  onPress={() =>
                    router.push({
                      pathname: '/item/[provider]/[type]/[id]',
                      params: {
                        provider: 'nasa',
                        type: 'asteroid',
                        id: item.id,
                      },
                    })
                  }
                />
              );
            }}
          />
        )
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topContainer: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.xs,
    gap: theme.spacing.sm,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...theme.typography.h2,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: theme.radius.full,
    borderWidth: 1,
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    height: 40,
    gap: theme.spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...theme.typography.body,
  },
  segmentRow: {
    flexDirection: 'row',
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    borderRadius: theme.radius.md,
    padding: 4,
    borderWidth: 1,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: theme.radius.sm,
  },
  segmentText: {
    ...theme.typography.caption,
  },
  segmentTextActive: {
    fontWeight: '700',
  },
  hubContent: {
    paddingBottom: theme.spacing.xxl,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  categoryCard: {
    width: '48%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
    minHeight: 54,
  },
  catIconCircle: {
    width: 34,
    height: 34,
    borderRadius: theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catLabel: {
    ...theme.typography.bodyMedium,
    fontWeight: '600',
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
  },
  sectionTitle: {
    ...theme.typography.h3,
    fontWeight: '700',
  },
  seeAll: {
    ...theme.typography.caption,
    fontWeight: '600',
  },
  sourcesRow: {
    paddingHorizontal: theme.spacing.md,
    gap: theme.spacing.md,
  },
  sourceItem: {
    alignItems: 'center',
    width: 68,
    gap: 6,
  },
  sourceRing: {
    width: 64,
    height: 64,
    borderRadius: theme.radius.full,
    borderWidth: 2,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sourceLogoWrap: {
    width: '100%',
    height: '100%',
    borderRadius: theme.radius.full,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    overflow: 'hidden',
  },
  sourceLogo: {
    width: '100%',
    height: '100%',
  },
  sourceLabel: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  carouselList: {
    paddingHorizontal: theme.spacing.md,
  },
  carouselSkeleton: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
  },
  hGap: {
    width: theme.spacing.sm,
  },
  miniCard: {
    width: 220,
  },
  miniImageWrap: {
    position: 'relative',
  },
  miniImage: {
    width: '100%',
    height: 135,
  },
  miniFav: {
    position: 'absolute',
    top: theme.spacing.xs,
    right: theme.spacing.xs,
  },
  miniBody: {
    padding: theme.spacing.sm,
    gap: 4,
  },
  miniMeta: {
    ...theme.typography.caption,
  },
  miniTitle: {
    ...theme.typography.bodyMedium,
    fontWeight: '600',
  },
  neoMiniCard: {
    width: 210,
    padding: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  emptyInline: {
    ...theme.typography.caption,
    paddingHorizontal: theme.spacing.md,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
  listContent: {
    paddingTop: theme.spacing.xs,
    paddingBottom: theme.spacing.xxl,
  },
  listGap: {
    height: theme.spacing.xs,
  },
  skeletonList: {
    paddingTop: theme.spacing.xs,
    gap: theme.spacing.xs,
  },
  footerPad: {
    padding: theme.spacing.md,
  },
  neoDisclaimer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.xs,
  },
  neoDisclaimerText: {
    ...theme.typography.caption,
    flex: 1,
  },
});
