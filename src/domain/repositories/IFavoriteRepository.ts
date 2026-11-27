// src/domain/repositories/IFavoriteRepository.ts
export interface FavoriteRecord {
  stopId: number;
  name: string;
  note: string;
}

export interface IFavoriteRepository {
  listForUser(userId: number): Promise<FavoriteRecord[]>;
  add(userId: number, fav: FavoriteRecord): Promise<void>;
  remove(userId: number, stopId: number): Promise<void>;
  updateNote(userId: number, stopId: number, note: string): Promise<void>;
}
