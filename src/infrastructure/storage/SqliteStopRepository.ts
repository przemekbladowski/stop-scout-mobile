// src/infrastructure/storage/SqliteStopRepository.ts
import { IStopRepository } from '../../domain/repositories/IStopRepository';
import { Stop } from '../../domain/entities/Stop';
import { GeoBoundingBox } from '../../domain/value-objects/GeoBoundingBox';
import { getDatabase } from './database';

interface StopRow {
  id: number;
  name: string;
  lat: number;
  lon: number;
  zone_name: string;
}

function rowToStop(row: StopRow): Stop {
  return new Stop(row.id, row.name, row.lat, row.lon, row.zone_name);
}

export class SqliteStopRepository implements IStopRepository {
  async count(): Promise<number> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM stops');
    return row?.c ?? 0;
  }

  async saveMany(stops: Stop[]): Promise<void> {
    if (stops.length === 0) return;
    const db = await getDatabase();
    // Wstawianie transakcyjne — albo wszystko, albo nic.
    await db.withTransactionAsync(async () => {
      for (const stop of stops) {
        await db.runAsync(
          'INSERT OR REPLACE INTO stops (id, name, lat, lon, zone_name) VALUES (?, ?, ?, ?, ?)',
          [stop.id, stop.name, stop.latitude, stop.longitude, stop.zoneName]
        );
      }
    });
  }

  async search(query: string, limit = 30): Promise<Stop[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<StopRow>(
      'SELECT id, name, lat, lon, zone_name FROM stops WHERE name LIKE ? ORDER BY name LIMIT ?',
      [`%${query}%`, limit]
    );
    return rows.map(rowToStop);
  }

  async findById(id: number): Promise<Stop | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<StopRow>(
      'SELECT id, name, lat, lon, zone_name FROM stops WHERE id = ?',
      [id]
    );
    return row ? rowToStop(row) : null;
  }

  async findInBounds(box: GeoBoundingBox, limit = 300): Promise<Stop[]> {
    const db = await getDatabase();
    // Zapytanie zakresowe: współrzędne w prostokącie widoku (SQL BETWEEN).
    const rows = await db.getAllAsync<StopRow>(
      `SELECT id, name, lat, lon, zone_name FROM stops
       WHERE lat BETWEEN ? AND ? AND lon BETWEEN ? AND ?
       LIMIT ?`,
      [box.south, box.north, box.west, box.east, limit]
    );
    return rows.map(rowToStop);
  }
}
