import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge } from '@/components/common/Badge';
import { OrbitCard } from '@/components/common/OrbitCard';
import { OrbitImage } from '@/components/common/OrbitImage';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { StateView } from '@/components/common/StateView';
import { removeFavourite } from '@/features/favourites/favouritesSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { theme } from '@/theme/theme';
import { useOrbitTheme } from '@/theme/ThemeContext';
import type { ContentProvider } from '@/types/domain';
import { formatDisplayDate } from '@/utils/format';

type FilterProvider = 'all' | ContentProvider;

export default function FavouritesScreen() {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.favourites.items);
  const { theme: activeTheme } = useOrbitTheme();
  const [filter, setFilter] = useState<FilterProvider>('all');

  const filtered =
    filter === 'all'
      ? items
      : items.filter((item) => item.provider === filter);

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={[styles.title, { color: activeTheme.colors.textPrimary }]}>
          Favourites
        </Text>
        <Text
          style={[styles.subtitle, { color: activeTheme.colors.textSecondary }]}>
          {items.length} saved {items.length === 1 ? 'discovery' : 'discoveries'}
        </Text>
      </View>

      <View style={styles.filterRow}>
        {(['all', 'nasa', 'snapi', 'll2'] as const).map((key) => {
          const active = filter === key;
          const label =
            key === 'all'
              ? 'All'
              : key === 'nasa'
                ? 'NASA'
                : key === 'snapi'
                  ? 'News'
                  : 'Launches';
          return (
            <Pressable
              key={key}
              onPress={() => setFilter(key)}
              style={[
                styles.filterPill,
                {
                  backgroundColor: active
                    ? activeTheme.colors.cosmicBlue
                    : activeTheme.colors.surface,
                  borderColor: active
                    ? activeTheme.colors.cosmicBlue
                    : activeTheme.colors.borderSubtle,
                },
              ]}>
              <Text
                style={[
                  styles.filterText,
                  {
                    color: active
                      ? '#FFFFFF'
                      : activeTheme.colors.textSecondary,
                  },
                  active && styles.filterTextActive,
                ]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => `${item.provider}-${item.type}-${item.id}`}
        contentContainerStyle={[
          styles.listContent,
          filtered.length === 0 && styles.emptyGrow,
        ]}
        ItemSeparatorComponent={() => <View style={styles.gap} />}
        ListEmptyComponent={
          <StateView
            icon="bookmark"
            title="No Saved Discoveries"
            message="Tap the bookmark icon on any APOD, news article, or rocket launch to save it here."
            actionLabel="Explore Space"
            onAction={() => router.push('/(tabs)/explore')}
          />
        }
        renderItem={({ item }) => (
          <OrbitCard
            onPress={() =>
              router.push({
                pathname: '/item/[provider]/[type]/[id]',
                params: {
                  provider: item.provider,
                  type: item.type,
                  id: item.id,
                },
              })
            }>
            <View style={styles.cardRow}>
              <OrbitImage uri={item.imageUrl} style={styles.thumb} />
              <View style={styles.cardBody}>
                <View style={styles.cardTop}>
                  <Badge
                    label={`${item.provider.toUpperCase()} • ${item.type.toUpperCase()}`}
                    tone="info"
                  />
                  <Pressable
                    onPress={() =>
                      dispatch(
                        removeFavourite({
                          id: item.id,
                          provider: item.provider,
                          type: item.type,
                        }),
                      )
                    }
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${item.title} from favourites`}
                    style={styles.removeBtn}>
                    <Feather
                      name="trash-2"
                      size={theme.iconSizes.sm}
                      color={theme.colors.danger}
                    />
                  </Pressable>
                </View>
                <Text
                  style={[
                    styles.cardTitle,
                    { color: activeTheme.colors.textPrimary },
                  ]}
                  numberOfLines={2}>
                  {item.title}
                </Text>
                <Text
                  style={[
                    styles.cardMeta,
                    { color: activeTheme.colors.textMuted },
                  ]}
                  numberOfLines={1}>
                  {item.subtitle ?? formatDisplayDate(item.date ?? item.savedAt)}
                </Text>
              </View>
            </View>
          </OrbitCard>
        )}
      />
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
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    gap: theme.spacing.xs,
  },
  filterPill: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
    minHeight: 44,
    justifyContent: 'center',
  },
  filterPillActive: {
    backgroundColor: theme.colors.cosmicBlue,
    borderColor: theme.colors.cosmicBlue,
  },
  filterText: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  listContent: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xxl,
  },
  emptyGrow: {
    flexGrow: 1,
  },
  gap: {
    height: theme.spacing.md,
  },
  cardRow: {
    flexDirection: 'row',
    padding: theme.spacing.sm,
    gap: theme.spacing.md,
  },
  thumb: {
    width: 92,
    height: 92,
    borderRadius: theme.radius.md,
  },
  cardBody: {
    flex: 1,
    justifyContent: 'space-between',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  removeBtn: {
    minWidth: 36,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    ...theme.typography.h3,
    color: theme.colors.textPrimary,
  },
  cardMeta: {
    ...theme.typography.caption,
    color: theme.colors.textMuted,
  },
});
