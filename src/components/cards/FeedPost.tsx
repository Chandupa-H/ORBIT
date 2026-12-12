import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';

import { Badge } from '@/components/common/Badge';
import { OrbitImage } from '@/components/common/OrbitImage';
import { theme as baseTheme } from '@/theme/theme';
import { useOrbitTheme } from '@/theme/ThemeContext';
import { resolveSourceLogoUrl } from '@/utils/sourceLogos';

type BadgeTone = 'info' | 'success' | 'warning' | 'danger' | 'neutral';

interface FeedPostProps {
  sourceName: string;
  sourceIcon: keyof typeof Feather.glyphMap;
  sourceLogoUrl?: string | null;
  sourceUrl?: string | null;
  metaText: string;
  badgeLabel: string;
  badgeTone?: BadgeTone;
  title: string;
  excerpt?: string | null;
  imageUrl?: string | null;
  hideMedia?: boolean;
  isFavourited: boolean;
  onPress: () => void;
  onToggleFavourite: () => void;
  onShare: () => void;
}

export function FeedPost({
  sourceName,
  sourceIcon,
  sourceLogoUrl,
  sourceUrl,
  metaText,
  badgeLabel,
  badgeTone = 'info',
  title,
  excerpt,
  imageUrl,
  hideMedia = false,
  isFavourited,
  onPress,
  onToggleFavourite,
  onShare,
}: FeedPostProps) {
  const { theme } = useOrbitTheme();
  const favScale = useSharedValue(1);
  const [logoFailed, setLogoFailed] = useState(false);
  const resolvedLogo =
    !logoFailed
      ? (sourceLogoUrl ?? resolveSourceLogoUrl(sourceName, sourceUrl))
      : null;

  const animatedFavStyle = useAnimatedStyle(() => ({
    transform: [{ scale: favScale.value }],
  }));

  const handleToggleFav = () => {
    favScale.set(
      withSequence(
        withSpring(1.3, { damping: 10, stiffness: 320 }),
        withSpring(1, { damping: 12, stiffness: 260 }),
      ),
    );
    onToggleFavourite();
  };

  return (
    <View
      style={[
        styles.post,
        {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.borderSubtle,
          borderBottomColor: theme.colors.borderSubtle,
        },
      ]}>
      {/* Post Header */}
      <Pressable onPress={onPress} style={styles.header}>
        {resolvedLogo ? (
          <View
            style={[
              styles.sourceAvatarLogo,
              { borderColor: theme.colors.borderAccent },
            ]}>
            <Image
              source={{ uri: resolvedLogo }}
              style={styles.sourceLogoImg}
              contentFit="contain"
              accessibilityLabel={`${sourceName} logo`}
              onError={() => setLogoFailed(true)}
            />
          </View>
        ) : (
          <View
            style={[
              styles.sourceAvatar,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.borderAccent,
              },
            ]}>
            <Feather
              name={sourceIcon}
              size={theme.iconSizes.sm}
              color={theme.colors.starlightCyan}
            />
          </View>
        )}
        <View style={styles.headerMeta}>
          <Text
            style={[styles.sourceName, { color: theme.colors.textPrimary }]}
            numberOfLines={1}>
            {sourceName}
          </Text>
          <Text
            style={[styles.metaText, { color: theme.colors.textMuted }]}
            numberOfLines={1}>
            {metaText}
          </Text>
        </View>
        <Badge label={badgeLabel} tone={badgeTone} />
      </Pressable>

      {/* Post Caption */}
      <Pressable onPress={onPress} style={styles.captionWrap}>
        <Text
          style={[styles.title, { color: theme.colors.textPrimary }]}
          numberOfLines={3}>
          {title}
        </Text>
        {excerpt ? (
          <Text
            style={[styles.excerpt, { color: theme.colors.textSecondary }]}
            numberOfLines={3}>
            {excerpt}
          </Text>
        ) : null}
      </Pressable>

      {/* Full-Width Edge-to-Edge Media */}
      {!hideMedia ? (
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={`Open ${title}`}>
          <OrbitImage
            uri={imageUrl}
            style={styles.media}
            accessibilityLabel={title}
          />
        </Pressable>
      ) : null}

      {/* Post Action Bar */}
      <View
        style={[
          styles.actionBar,
          { borderTopColor: theme.colors.borderSubtle },
        ]}>
        <Pressable
          onPress={handleToggleFav}
          accessibilityRole="button"
          accessibilityLabel={
            isFavourited ? 'Remove from favourites' : 'Save to favourites'
          }
          style={({ pressed }) => [
            styles.actionBtn,
            pressed && styles.pressed,
          ]}>
          <Animated.View style={animatedFavStyle}>
            <Feather
              name="bookmark"
              size={theme.iconSizes.sm}
              color={
                isFavourited
                  ? theme.colors.starlightCyan
                  : theme.colors.textSecondary
              }
            />
          </Animated.View>
          <Text
            style={[
              styles.actionLabel,
              {
                color: isFavourited
                  ? theme.colors.starlightCyan
                  : theme.colors.textSecondary,
              },
            ]}>
            {isFavourited ? 'Saved' : 'Save'}
          </Text>
        </Pressable>

        <Pressable
          onPress={onShare}
          accessibilityRole="button"
          accessibilityLabel={`Share ${title}`}
          style={({ pressed }) => [
            styles.actionBtn,
            pressed && styles.pressed,
          ]}>
          <Feather
            name="share-2"
            size={theme.iconSizes.sm}
            color={theme.colors.textSecondary}
          />
          <Text
            style={[
              styles.actionLabel,
              { color: theme.colors.textSecondary },
            ]}>
            Share
          </Text>
        </Pressable>

        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={`View details for ${title}`}
          style={({ pressed }) => [
            styles.actionBtn,
            pressed && styles.pressed,
          ]}>
          <Feather
            name="book-open"
            size={theme.iconSizes.sm}
            color={theme.colors.textSecondary}
          />
          <Text
            style={[
              styles.actionLabel,
              { color: theme.colors.textSecondary },
            ]}>
            Details
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  post: {
    width: '100%',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: baseTheme.spacing.md,
    paddingTop: baseTheme.spacing.md,
    paddingBottom: baseTheme.spacing.xs,
    gap: baseTheme.spacing.sm,
  },
  sourceAvatar: {
    width: 40,
    height: 40,
    borderRadius: baseTheme.radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sourceAvatarLogo: {
    width: 40,
    height: 40,
    borderRadius: baseTheme.radius.full,
    borderWidth: 1,
    backgroundColor: '#FFFFFF',
    padding: 5,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  sourceLogoImg: {
    width: '100%',
    height: '100%',
  },
  headerMeta: {
    flex: 1,
  },
  sourceName: {
    ...baseTheme.typography.bodyMedium,
    fontWeight: '700',
  },
  metaText: {
    ...baseTheme.typography.caption,
  },
  captionWrap: {
    paddingHorizontal: baseTheme.spacing.md,
    paddingBottom: baseTheme.spacing.sm,
    gap: baseTheme.spacing.xxs,
  },
  title: {
    ...baseTheme.typography.h3,
  },
  excerpt: {
    ...baseTheme.typography.body,
  },
  media: {
    width: '100%',
    height: 250,
  },
  actionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: baseTheme.spacing.xs,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
    gap: baseTheme.spacing.xs,
  },
  actionLabel: {
    ...baseTheme.typography.caption,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.7,
  },
});
