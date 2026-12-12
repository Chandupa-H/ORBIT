import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';

import { Badge } from '@/components/common/Badge';
import { FavouriteButton } from '@/components/common/FavouriteButton';
import { OrbitCard } from '@/components/common/OrbitCard';
import { OrbitImage } from '@/components/common/OrbitImage';
import type { Ll2Launch } from '@/features/launches/types';
import { theme } from '@/theme/theme';
import { useOrbitTheme } from '@/theme/ThemeContext';
import { formatLaunchCountdown, formatLocalDateTime } from '@/utils/format';

interface LaunchCardProps {
  launch: Ll2Launch;
  onPress: () => void;
  compact?: boolean;
  style?: ViewStyle;
  isFavourited?: boolean;
  onToggleFavourite?: () => void;
}

function getStatusTone(abbrev?: string) {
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

export function LaunchCard({
  launch,
  onPress,
  compact = false,
  style,
  isFavourited = false,
  onToggleFavourite,
}: LaunchCardProps) {
  const { theme: activeTheme } = useOrbitTheme();
  const imageUri =
    launch.image?.thumbnail_url ?? launch.image?.image_url ?? null;
  const countdown = formatLaunchCountdown(launch.net);

  return (
    <OrbitCard
      onPress={onPress}
      style={[compact ? styles.compactCard : styles.fullCard, style]}
      accessibilityLabel={`Rocket launch: ${launch.name}`}>
      <View style={styles.imageWrap}>
        <OrbitImage
          uri={imageUri}
          style={compact ? styles.compactImage : styles.fullImage}
          accessibilityLabel={launch.name}
        />
        {onToggleFavourite ? (
          <FavouriteButton
            isFavourited={isFavourited}
            onPress={onToggleFavourite}
            style={styles.favBtn}
          />
        ) : null}
      </View>
      <View style={styles.body}>
        <View style={styles.metaRow}>
          <Badge
            label={launch.status?.abbrev ?? 'TBD'}
            tone={getStatusTone(launch.status?.abbrev)}
          />
          <Text
            style={[
              styles.countdown,
              { color: activeTheme.colors.starlightCyan },
            ]}>
            {countdown}
          </Text>
        </View>
        <Text
          style={[styles.title, { color: activeTheme.colors.textPrimary }]}
          numberOfLines={2}>
          {launch.name}
        </Text>
        <View style={styles.infoRow}>
          <Feather
            name="clock"
            size={activeTheme.iconSizes.xs}
            color={activeTheme.colors.textMuted}
          />
          <Text
            style={[
              styles.infoText,
              { color: activeTheme.colors.textSecondary },
            ]}
            numberOfLines={1}>
            {formatLocalDateTime(launch.net)}
          </Text>
        </View>
        {launch.launch_service_provider?.name ? (
          <View style={styles.infoRow}>
            <Feather
              name="navigation"
              size={activeTheme.iconSizes.xs}
              color={activeTheme.colors.textMuted}
            />
            <Text
              style={[
                styles.infoText,
                { color: activeTheme.colors.textSecondary },
              ]}
              numberOfLines={1}>
              {launch.launch_service_provider.name}
            </Text>
          </View>
        ) : null}
      </View>
    </OrbitCard>
  );
}

const styles = StyleSheet.create({
  compactCard: {
    width: 270,
  },
  fullCard: {
    width: '100%',
  },
  imageWrap: {
    position: 'relative',
  },
  favBtn: {
    position: 'absolute',
    top: theme.spacing.xs,
    right: theme.spacing.xs,
  },
  compactImage: {
    width: '100%',
    height: 135,
  },
  fullImage: {
    width: '100%',
    height: theme.dimensions.cardImageHeight,
  },
  body: {
    padding: theme.spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xs,
  },
  countdown: {
    ...theme.typography.mono,
    color: theme.colors.starlightCyan,
  },
  title: {
    ...theme.typography.h3,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    marginTop: theme.spacing.xxs,
  },
  infoText: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    flex: 1,
  },
});
