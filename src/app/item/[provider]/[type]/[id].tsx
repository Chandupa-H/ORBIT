import Feather from '@expo/vector-icons/Feather';
import { router, useLocalSearchParams } from 'expo-router';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Badge } from '@/components/common/Badge';
import { FavouriteButton } from '@/components/common/FavouriteButton';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { OrbitButton } from '@/components/common/OrbitButton';
import { OrbitImage } from '@/components/common/OrbitImage';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { StateView } from '@/components/common/StateView';
import { useGetAsteroidByIdQuery } from '@/features/asteroids/nasaNeoWsApi';
import { useGetApodByDateQuery } from '@/features/astronomy/astronomyApi';
import { toggleFavourite } from '@/features/favourites/favouritesSlice';
import {
  useGetNasaAssetManifestQuery,
  useGetNasaImageByIdQuery,
} from '@/features/images/nasaImagesApi';
import {
  useGetEventByIdQuery,
  useGetLaunchByIdQuery,
} from '@/features/launches/launchApi';
import {
  useGetArticleByIdQuery,
  useGetBlogByIdQuery,
} from '@/features/news/newsApi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { theme } from '@/theme/theme';
import { useOrbitTheme } from '@/theme/ThemeContext';
import type { ContentProvider, ContentType } from '@/types/domain';
import { shareDiscovery } from '@/utils/deepLink';
import { formatDisplayDate, formatLocalDateTime } from '@/utils/format';

export default function ItemDetailsRoute() {
  const { provider, type, id } = useLocalSearchParams<{
    provider: string;
    type: string;
    id: string;
  }>();

  const dispatch = useAppDispatch();
  const favourites = useAppSelector((state) => state.favourites.items);
  const { theme: activeTheme } = useOrbitTheme();

  const safeProvider = provider as ContentProvider;
  const safeType = type as ContentType;
  const safeId = id ?? '';

  const isApod = safeProvider === 'nasa' && safeType === 'apod';
  const isNasaImage = safeProvider === 'nasa' && safeType === 'image';
  const isNasaAsteroid = safeProvider === 'nasa' && safeType === 'asteroid';
  const isSnapiArticle = safeProvider === 'snapi' && safeType === 'article';
  const isSnapiBlog = safeProvider === 'snapi' && safeType === 'blog';
  const isLl2Launch = safeProvider === 'll2' && safeType === 'launch';
  const isLl2Event = safeProvider === 'll2' && safeType === 'report';

  const apodQuery = useGetApodByDateQuery(safeId, { skip: !isApod || !safeId });
  const nasaImageQuery = useGetNasaImageByIdQuery(safeId, {
    skip: !isNasaImage || !safeId,
  });
  const nasaAssetQuery = useGetNasaAssetManifestQuery(safeId, {
    skip: !isNasaImage || !safeId,
  });
  const asteroidQuery = useGetAsteroidByIdQuery(safeId, {
    skip: !isNasaAsteroid || !safeId,
  });
  const articleQuery = useGetArticleByIdQuery(safeId, {
    skip: !isSnapiArticle || !safeId,
  });
  const blogQuery = useGetBlogByIdQuery(safeId, {
    skip: !isSnapiBlog || !safeId,
  });
  const launchQuery = useGetLaunchByIdQuery(safeId, {
    skip: !isLl2Launch || !safeId,
  });
  const eventQuery = useGetEventByIdQuery(safeId, {
    skip: !isLl2Event || !safeId,
  });

  const isSupported =
    isApod ||
    isNasaImage ||
    isNasaAsteroid ||
    isSnapiArticle ||
    isSnapiBlog ||
    isLl2Launch ||
    isLl2Event;

  const isLoading =
    (isApod && apodQuery.isLoading) ||
    (isNasaImage && nasaImageQuery.isLoading) ||
    (isNasaAsteroid && asteroidQuery.isLoading) ||
    (isSnapiArticle && articleQuery.isLoading) ||
    (isSnapiBlog && blogQuery.isLoading) ||
    (isLl2Launch && launchQuery.isLoading) ||
    (isLl2Event && eventQuery.isLoading);

  const isError =
    (isApod && apodQuery.isError) ||
    (isNasaImage && nasaImageQuery.isError) ||
    (isNasaAsteroid && asteroidQuery.isError) ||
    (isSnapiArticle && articleQuery.isError) ||
    (isSnapiBlog && blogQuery.isError) ||
    (isLl2Launch && launchQuery.isError) ||
    (isLl2Event && eventQuery.isError);

  // Normalize display model from the active provider query
  let title = '';
  let description = '';
  let imageUrl: string | null = null;
  let dateText = '';
  let sourceLabel = '';
  let attribution = '';
  let externalUrl: string | null = null;
  let metadataRows: { label: string; value: string }[] = [];

  if (isApod && apodQuery.data) {
    const d = apodQuery.data;
    title = d.title;
    description = d.explanation;
    imageUrl = d.hdUrl ?? d.imageUrl;
    dateText = formatDisplayDate(d.date);
    sourceLabel = 'NASA APOD';
    attribution = d.copyright ?? d.credit ?? 'NASA / APOD';
    externalUrl = d.permalink;
    metadataRows = [
      { label: 'Media Type', value: d.mediaType.toUpperCase() },
      { label: 'Credit', value: attribution },
    ];
  } else if ((isSnapiArticle || isSnapiBlog) && (articleQuery.data || blogQuery.data)) {
    const d = (isSnapiArticle ? articleQuery.data : blogQuery.data)!;
    title = d.title;
    description = d.summary;
    imageUrl = d.image_url;
    dateText = formatLocalDateTime(d.published_at);
    sourceLabel = d.news_site;
    attribution =
      d.authors?.map((a) => a.name).join(', ') || d.news_site;
    externalUrl = d.url;
    metadataRows = [
      { label: 'Publisher', value: d.news_site },
      { label: 'Author(s)', value: attribution },
    ];
  } else if (isLl2Launch && launchQuery.data) {
    const d = launchQuery.data;
    title = d.name;
    description =
      d.mission?.description ??
      d.status?.description ??
      'Mission details pending from Launch Library 2.';
    imageUrl = d.image?.image_url ?? d.image?.thumbnail_url ?? null;
    dateText = formatLocalDateTime(d.net);
    sourceLabel = d.status?.name ?? 'Launch';
    attribution = d.launch_service_provider?.name ?? 'Launch Library 2';
    externalUrl = d.url;
    metadataRows = [
      {
        label: 'Rocket',
        value: d.rocket?.configuration?.full_name ?? d.rocket?.configuration?.name ?? 'TBD',
      },
      { label: 'Provider', value: attribution },
      { label: 'Launch Pad', value: d.pad?.name ?? 'TBD' },
      {
        label: 'Location',
        value: d.pad?.location?.name ?? 'TBD',
      },
      { label: 'Orbit', value: d.mission?.orbit?.name ?? 'TBD' },
    ];
  } else if (isNasaImage && nasaImageQuery.data) {
    const d = nasaImageQuery.data;
    const manifestLarge = nasaAssetQuery.data?.find((u) =>
      /~(large|medium)\./i.test(u),
    );
    title = d.title;
    description = d.description;
    imageUrl = manifestLarge ?? d.previewUrl;
    dateText = formatDisplayDate(d.dateCreated);
    sourceLabel = 'NASA Image Library';
    attribution = d.credit ?? 'NASA';
    externalUrl = `https://images.nasa.gov/details/${encodeURIComponent(d.nasaId)}`;
    metadataRows = [
      { label: 'NASA ID', value: d.nasaId },
      { label: 'Credit', value: attribution },
    ];
  } else if (isNasaAsteroid && asteroidQuery.data) {
    const d = asteroidQuery.data;
    const approach = d.close_approach_data?.[0];
    const minKm = d.estimated_diameter?.kilometers?.estimated_diameter_min;
    const maxKm = d.estimated_diameter?.kilometers?.estimated_diameter_max;
    title = d.name;
    description = d.is_potentially_hazardous_asteroid
      ? 'This asteroid is classified as a Potentially Hazardous Asteroid (PHA) based on its size and orbital proximity to Earth. This classification does not mean it is predicted to collide with Earth.'
      : 'This Near-Earth Object (NEO) is tracked by NASA JPL. It is not classified as potentially hazardous.';
    imageUrl = null;
    dateText = approach?.close_approach_date ?? 'N/A';
    sourceLabel = d.is_potentially_hazardous_asteroid
      ? 'Potentially Hazardous'
      : 'Near-Earth Object';
    attribution = 'NASA / JPL NeoWs';
    externalUrl = d.nasa_jpl_url;
    metadataRows = [
      {
        label: 'Est. Diameter',
        value:
          minKm && maxKm
            ? `${minKm.toFixed(2)} – ${maxKm.toFixed(2)} km`
            : 'N/A',
      },
      {
        label: 'Relative Velocity',
        value: approach?.relative_velocity?.kilometers_per_second
          ? `${Number(approach.relative_velocity.kilometers_per_second).toFixed(2)} km/s`
          : 'N/A',
      },
      {
        label: 'Miss Distance',
        value: approach?.miss_distance?.kilometers
          ? `${Math.round(Number(approach.miss_distance.kilometers)).toLocaleString()} km`
          : 'N/A',
      },
      { label: 'Orbiting Body', value: approach?.orbiting_body ?? 'Earth' },
    ];
  } else if (isLl2Event && eventQuery.data) {
    const d = eventQuery.data;
    title = d.name;
    description = d.description ?? 'Spaceflight event details.';
    imageUrl = d.image?.image_url ?? d.image?.thumbnail_url ?? null;
    dateText = formatLocalDateTime(d.date);
    sourceLabel = d.type?.name ?? 'Space Event';
    attribution = d.location ?? 'Launch Library 2';
    externalUrl = d.news_url ?? d.video_url ?? d.url;
    metadataRows = [
      { label: 'Event Type', value: sourceLabel },
      { label: 'Location', value: attribution },
    ];
  }

  const isFavourited = favourites.some(
    (f) => f.id === safeId && f.provider === safeProvider && f.type === safeType,
  );

  const handleToggleFavourite = () => {
    if (!title) return;
    dispatch(
      toggleFavourite({
        id: safeId,
        provider: safeProvider,
        type: safeType,
        title,
        subtitle: sourceLabel,
        imageUrl,
        date: dateText,
        savedAt: new Date().toISOString(),
      }),
    );
  };

  const handleShare = () => {
    if (!title) return;
    shareDiscovery({
      title,
      provider: safeProvider,
      type: safeType,
      id: safeId,
      externalUrl,
    });
  };

  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/(tabs)/home');
            }
          }}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={[
            styles.iconBtn,
            {
              backgroundColor: activeTheme.colors.surface,
              borderColor: activeTheme.colors.borderSubtle,
            },
          ]}>
          <Feather
            name="arrow-left"
            size={activeTheme.iconSizes.md}
            color={activeTheme.colors.textPrimary}
          />
        </Pressable>

        <View style={styles.topActions}>
          <FavouriteButton
            isFavourited={isFavourited}
            onPress={handleToggleFavourite}
            disabled={!title}
            variant="surface"
            style={styles.iconBtn}
          />
          <Pressable
            onPress={handleShare}
            disabled={!title}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Share discovery"
            style={[
              styles.iconBtn,
              {
                backgroundColor: activeTheme.colors.surface,
                borderColor: activeTheme.colors.borderSubtle,
              },
            ]}>
            <Feather
              name="share-2"
              size={activeTheme.iconSizes.md}
              color={activeTheme.colors.textPrimary}
            />
          </Pressable>
        </View>
      </View>

      {!isSupported ? (
        <StateView
          icon="alert-circle"
          title="Unsupported Link"
          message="This discovery link could not be resolved."
          actionLabel="Go Home"
          onAction={() => router.replace('/(tabs)/home')}
        />
      ) : isLoading ? (
        <View style={styles.loadingWrap}>
          <LoadingSkeleton height={260} borderRadius={16} />
          <LoadingSkeleton height={28} width="80%" />
          <LoadingSkeleton height={18} width="50%" />
          <LoadingSkeleton height={140} />
        </View>
      ) : isError || !title ? (
        <StateView
          icon="alert-triangle"
          title="Discovery Unavailable"
          message="This item could not be loaded or is no longer available."
          actionLabel="Go Home"
          onAction={() => router.replace('/(tabs)/home')}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <OrbitImage uri={imageUrl} style={styles.heroImage} />

          <View style={styles.body}>
            <View style={styles.badgeRow}>
              <Badge label={sourceLabel} tone="info" />
              <Text
                style={[
                  styles.date,
                  { color: activeTheme.colors.textSecondary },
                ]}>
                {dateText}
              </Text>
            </View>

            <Text
              style={[styles.title, { color: activeTheme.colors.textPrimary }]}>
              {title}
            </Text>

            {metadataRows.length > 0 ? (
              <View
                style={[
                  styles.metaBox,
                  {
                    backgroundColor: activeTheme.colors.surface,
                    borderColor: activeTheme.colors.borderSubtle,
                  },
                ]}>
                {metadataRows.map((row) => (
                  <View key={row.label} style={styles.metaItem}>
                    <Text
                      style={[
                        styles.metaLabel,
                        { color: activeTheme.colors.textMuted },
                      ]}>
                      {row.label}
                    </Text>
                    <Text
                      style={[
                        styles.metaValue,
                        { color: activeTheme.colors.textPrimary },
                      ]}>
                      {row.value}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}

            <Text
              style={[
                styles.description,
                { color: activeTheme.colors.textSecondary },
              ]}>
              {description}
            </Text>

            <View style={styles.actionRow}>
              <Pressable
                onPress={handleToggleFavourite}
                accessibilityRole="button"
                accessibilityLabel={
                  isFavourited ? 'Remove from favourites' : 'Save Favourite'
                }
                style={({ pressed }) => [
                  styles.bottomActionBtn,
                  {
                    backgroundColor: isFavourited
                      ? activeTheme.colors.infoSoft
                      : activeTheme.colors.surface,
                    borderColor: isFavourited
                      ? activeTheme.colors.starlightCyan
                      : activeTheme.colors.borderSubtle,
                  },
                  pressed && styles.pressed,
                ]}>
                <Feather
                  name="bookmark"
                  size={activeTheme.iconSizes.sm}
                  color={
                    isFavourited
                      ? activeTheme.colors.starlightCyan
                      : activeTheme.colors.textPrimary
                  }
                />
                <Text
                  style={[
                    styles.bottomActionText,
                    {
                      color: isFavourited
                        ? activeTheme.colors.starlightCyan
                        : activeTheme.colors.textPrimary,
                    },
                  ]}>
                  {isFavourited ? 'Saved' : 'Save Favourite'}
                </Text>
              </Pressable>
              <Pressable
                onPress={handleShare}
                accessibilityRole="button"
                accessibilityLabel="Share discovery"
                style={({ pressed }) => [
                  styles.bottomActionBtn,
                  {
                    backgroundColor: activeTheme.colors.surface,
                    borderColor: activeTheme.colors.borderSubtle,
                  },
                  pressed && styles.pressed,
                ]}>
                <Feather
                  name="share-2"
                  size={activeTheme.iconSizes.sm}
                  color={activeTheme.colors.textPrimary}
                />
                <Text
                  style={[
                    styles.bottomActionText,
                    { color: activeTheme.colors.textPrimary },
                  ]}>
                  Share
                </Text>
              </Pressable>
            </View>

            {externalUrl ? (
              <OrbitButton
                label="Open Original Source"
                variant="ghost"
                icon="external-link"
                onPress={() => Linking.openURL(externalUrl!)}
              />
            ) : null}
          </View>
        </ScrollView>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  topActions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  iconBtn: {
    width: theme.dimensions.minTouchTarget,
    height: theme.dimensions.minTouchTarget,
    borderRadius: theme.radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingWrap: {
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  },
  scrollContent: {
    paddingBottom: theme.spacing.xxl,
  },
  heroImage: {
    width: '100%',
    height: 280,
  },
  body: {
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  date: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
  },
  title: {
    ...theme.typography.h1,
    color: theme.colors.textPrimary,
  },
  metaBox: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  metaItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  metaLabel: {
    ...theme.typography.caption,
    color: theme.colors.textMuted,
  },
  metaValue: {
    ...theme.typography.caption,
    color: theme.colors.textPrimary,
    flex: 1,
    textAlign: 'right',
  },
  description: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
    lineHeight: 24,
  },
  actionRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  bottomActionBtn: {
    flex: 1,
    minHeight: theme.dimensions.buttonHeight,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xs,
    paddingHorizontal: theme.spacing.md,
  },
  bottomActionText: {
    ...theme.typography.bodyMedium,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.85,
  },
});
