import Feather from '@expo/vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Badge } from '@/components/common/Badge';
import { FavouriteButton } from '@/components/common/FavouriteButton';
import { OrbitCard } from '@/components/common/OrbitCard';
import { OrbitImage } from '@/components/common/OrbitImage';
import type { ApodItem } from '@/features/astronomy/types';
import { theme } from '@/theme/theme';
import { formatDisplayDate } from '@/utils/format';

interface ApodHeroCardProps {
  item: ApodItem;
  onPress: () => void;
  isFavourited?: boolean;
  onToggleFavourite?: () => void;
}

export function ApodHeroCard({
  item,
  onPress,
  isFavourited = false,
  onToggleFavourite,
}: ApodHeroCardProps) {
  return (
    <OrbitCard
      onPress={onPress}
      style={styles.card}
      accessibilityLabel={`Astronomy Picture of the Day: ${item.title}`}>
      <View style={styles.mediaWrap}>
        <OrbitImage
          uri={item.imageUrl}
          style={styles.image}
          accessibilityLabel={item.alt ?? item.title}
        />
        <LinearGradient
          colors={theme.gradients.cardOverlay}
          style={styles.overlay}
        />
        <View style={styles.topRow}>
          <Badge
            label={
              item.mediaType === 'video'
                ? 'APOD • VIDEO'
                : 'ASTRONOMY PICTURE OF THE DAY'
            }
            tone="info"
          />
          {onToggleFavourite ? (
            <FavouriteButton
              isFavourited={isFavourited}
              onPress={onToggleFavourite}
            />
          ) : null}
        </View>
        <View style={styles.bottomContent}>
          <Text style={styles.date}>{formatDisplayDate(item.date)}</Text>
          <Text style={styles.title} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.excerpt} numberOfLines={2}>
            {item.explanation}
          </Text>
          <View style={styles.ctaRow}>
            <Text style={styles.ctaText}>Explore Discovery</Text>
            <Feather
              name="arrow-right"
              size={theme.iconSizes.xs}
              color={theme.colors.starlightCyan}
            />
          </View>
        </View>
      </View>
    </OrbitCard>
  );
}

const styles = StyleSheet.create({
  card: {
    height: theme.dimensions.heroHeight,
  },
  mediaWrap: {
    flex: 1,
    position: 'relative',
  },
  image: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.md,
  },
  bottomContent: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: theme.spacing.md,
  },
  date: {
    ...theme.typography.caption,
    color: theme.colors.starlightCyan,
    marginBottom: theme.spacing.xxs,
  },
  title: {
    ...theme.typography.h2,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xxs,
  },
  excerpt: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xxs,
  },
  ctaText: {
    ...theme.typography.caption,
    color: theme.colors.starlightCyan,
    fontWeight: '700',
  },
});
