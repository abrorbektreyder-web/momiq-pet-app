'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type FavoriteMovie = {
  id: string;
  title: string;
  posterUrl: string;
  releaseDate: string;
  rating: number;
};

type FavoritesState = {
  favorites: FavoriteMovie[];
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  toggleFavorite: (movie: FavoriteMovie) => void;
  isFavorite: (movieId: string) => boolean;
};

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favorites: [],
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      toggleFavorite: (movie) => {
        const exists = get().favorites.some((item) => item.id === movie.id);
        if (exists) {
          set({ favorites: get().favorites.filter((item) => item.id !== movie.id) });
          return;
        }
        set({ favorites: [movie, ...get().favorites] });
      },
      isFavorite: (movieId) => get().favorites.some((item) => item.id === movieId)
    }),
    {
      name: 'ngsp-favorites',
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      }
    }
  )
);
