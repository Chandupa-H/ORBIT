import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';

import { Badge } from '@/components/common/Badge';
import { FavouriteButton } from '@/components/common/FavouriteButton';
import { OrbitCard } from '@/components/common/OrbitCard';
import { OrbitImage } from '@/components/common/OrbitImage';
import type { SnapiArticle } from '@/features/news/types';
import { theme } from '@/theme/theme';
import { useOrbitTheme } from '@/theme/ThemeContext';
import { formatDisplayDate } from '@/utils/format';

interface NewsCardProps {
  article: SnapiArticle;
  onPress: () => void;
  compact?: boolean;
  style?: ViewStyle;
  isFavourited?: boolean;
  onToggleFavourite?: () => void;
}

export function NewsCard({
  article,
  onPress,
  compact = false,
  style,
  isFavourited = false,
  onToggleFavourite,
}: NewsCardProps) {
  const { theme: activeTheme } = useOrbitTheme();
  return (
    <OrbitCard
      onPress={onPress}
      style={[compact ? styles.compactCard : styles.fullCard, style]}
      accessibilityLabel={`News article: ${article.title}`}>
      <View style={styles.imageWrap}>
        <OrbitImage
          uri={article.image_url}
          style={compact ? styles.compactImage : styles.fullImage}
          accessibilityLabel={article.title}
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
          <Badge label={article.news_site} tone="info" />
          <Text style={[styles.date, { color: activeTheme.colors.textMuted }]}>
            {formatDisplayDate(article.published_at)}
          </Text>
        </View>
        <Text
          style={[styles.title, { color: activeTheme.colors.textPrimary }]}
          numberOfLines={2}>
          {article.title}
        </Text>
        {!compact && article.summary ? (
          <Text
            style={[styles.summary, { color: activeTheme.colors.textSecondary }]}
            numberOfLines={3}>
            {article.summary}
          </Text>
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
    height: 140,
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
    gap: theme.spacing.xs,
  },
  date: {
    ...theme.typography.caption,
    color: theme.colors.textMuted,
  },
  title: {
    ...theme.typography.h3,
    color: theme.colors.textPrimary,
  },
  summary: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
});
