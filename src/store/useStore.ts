// src/store/useStore.ts
import { create } from 'zustand';

export interface SessionUser {
  id: number;
  email: string;
}

export interface FavoriteStop {
  stopId: number;
  name: string;
  note: string;
}

interface StoreState {
  user: SessionUser | null;
  favorites: FavoriteStop[];

  // sesja
  login: (user: SessionUser) => void;
  logout: () => void;

  // ulubione (CRUD w pamięci — źródło prawdy dla UI)
  setFavorites: (favorites: FavoriteStop[]) => void;
  addFavorite: (fav: FavoriteStop) => void;
  removeFavorite: (stopId: number) => void;
  updateNote: (stopId: number, note: string) => void;

  isFavorite: (stopId: number) => boolean;
}

export const useStore = create<StoreState>((set, get) => ({
  user: null,
  favorites: [],

  login: (user) => set({ user }),
  logout: () => set({ user: null, favorites: [] }),

  setFavorites: (favorites) => set({ favorites }),

  addFavorite: (fav) =>
    set((state) =>
      state.favorites.some((f) => f.stopId === fav.stopId)
        ? state
        : { favorites: [...state.favorites, fav] }
    ),

  removeFavorite: (stopId) =>
    set((state) => ({
      favorites: state.favorites.filter((f) => f.stopId !== stopId),
    })),

  updateNote: (stopId, note) =>
    set((state) => ({
      favorites: state.favorites.map((f) =>
        f.stopId === stopId ? { ...f, note } : f
      ),
    })),

  isFavorite: (stopId) => get().favorites.some((f) => f.stopId === stopId),
}));
