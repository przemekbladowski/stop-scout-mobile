// src/store/favoritesSync.ts
// Optimistic UI dla ulubionych: najpierw zmieniamy stan w pamięci (store),
// potem zapisujemy do SQLite w tle, a w razie błędu cofamy zmianę (rollback).
import { container } from '../di/container';
import { useStore, FavoriteStop } from './useStore';

// Po zalogowaniu wczytujemy ulubione z bazy do store'a.
export async function hydrateFavorites(userId: number): Promise<void> {
  const records = await container.favoriteRepo.listForUser(userId);
  useStore.getState().setFavorites(
    records.map((r) => ({ stopId: r.stopId, name: r.name, note: r.note }))
  );
}

export async function addFavoriteOptimistic(fav: FavoriteStop): Promise<void> {
  const store = useStore.getState();
  const user = store.user;
  if (!user) throw new Error('Zaloguj się, aby dodawać ulubione przystanki.');

  store.addFavorite(fav); // optymistycznie
  try {
    await container.favoriteRepo.add(user.id, fav);
  } catch (e) {
    store.removeFavorite(fav.stopId); // rollback
    throw e;
  }
}

export async function removeFavoriteOptimistic(stopId: number): Promise<void> {
  const store = useStore.getState();
  const user = store.user;
  if (!user) return;

  const previous = store.favorites.find((f) => f.stopId === stopId);
  store.removeFavorite(stopId); // optymistycznie
  try {
    await container.favoriteRepo.remove(user.id, stopId);
  } catch (e) {
    if (previous) store.addFavorite(previous); // rollback
    throw e;
  }
}

export async function updateNoteOptimistic(stopId: number, note: string): Promise<void> {
  const store = useStore.getState();
  const user = store.user;
  if (!user) return;

  const previous = store.favorites.find((f) => f.stopId === stopId)?.note ?? '';
  store.updateNote(stopId, note); // optymistycznie
  try {
    await container.favoriteRepo.updateNote(user.id, stopId, note);
  } catch (e) {
    store.updateNote(stopId, previous); // rollback
    throw e;
  }
}
