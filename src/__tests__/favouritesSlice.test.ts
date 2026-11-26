/// <reference types="jest" />
import favouritesReducer, {
  clearFavourites,
  hydrateFavourites,
  removeFavourite,
  toggleFavourite,
} from '@/features/favourites/favouritesSlice';
import type { FavouriteItem } from '@/types/domain';

const sampleApod: FavouriteItem = {
  id: '2026-11-26',
  provider: 'nasa',
  type: 'apod',
  title: 'Milky Way over Lençóis',
  subtitle: 'NASA APOD',
  imageUrl: 'https://example.com/milkyway.jpg',
  date: '2026-11-26',
  savedAt: '2026-11-26T10:00:00Z',
};

describe('favouritesSlice', () => {
  it('hydrates favourites from storage', () => {
    const state = favouritesReducer(undefined, hydrateFavourites([sampleApod]));
    expect(state.isHydrated).toBe(true);
    expect(state.items).toHaveLength(1);
    expect(state.items[0].id).toBe('2026-11-26');
  });

  it('toggles an item on and off without duplicates', () => {
    let state = favouritesReducer(undefined, toggleFavourite(sampleApod));
    expect(state.items).toHaveLength(1);

    state = favouritesReducer(state, toggleFavourite(sampleApod));
    expect(state.items).toHaveLength(0);
  });

  it('removes a specific favourite by provider, type, and id', () => {
    let state = favouritesReducer(undefined, hydrateFavourites([sampleApod]));
    state = favouritesReducer(
      state,
      removeFavourite({ id: '2026-11-26', provider: 'nasa', type: 'apod' }),
    );
    expect(state.items).toHaveLength(0);
  });

  it('clears all favourites', () => {
    let state = favouritesReducer(undefined, hydrateFavourites([sampleApod]));
    state = favouritesReducer(state, clearFavourites());
    expect(state.items).toEqual([]);
  });
});
