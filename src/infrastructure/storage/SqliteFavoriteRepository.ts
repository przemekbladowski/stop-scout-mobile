// src/infrastructure/storage/SqliteFavoriteRepository.ts
import {
  IFavoriteRepository,
  FavoriteRecord,
} from '../../domain/repositories/IFavoriteRepository';
import { getDatabase } from './database';

interface FavoriteRow {
  stop_id: number;
  name: string;
  note: string;
}

export class SqliteFavoriteRepository implements IFavoriteRepository {
  async listForUser(userId: number): Promise<FavoriteRecord[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<FavoriteRow>(
      'SELECT stop_id, name, note FROM favorites WHERE user_id = ? ORDER BY name',
      [userId]
    );
    return rows.map((r) => ({ stopId: r.stop_id, name: r.name, note: r.note }));
  }

  async add(userId: number, fav: FavoriteRecord): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      'INSERT OR REPLACE INTO favorites (user_id, stop_id, name, note) VALUES (?, ?, ?, ?)',
      [userId, fav.stopId, fav.name, fav.note]
    );
  }

  async remove(userId: number, stopId: number): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM favorites WHERE user_id = ? AND stop_id = ?', [
      userId,
      stopId,
    ]);
  }

  async updateNote(userId: number, stopId: number, note: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      'UPDATE favorites SET note = ? WHERE user_id = ? AND stop_id = ?',
      [note, userId, stopId]
    );
  }
}
