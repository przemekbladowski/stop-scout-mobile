// src/infrastructure/storage/database.ts
import type { SQLiteDatabase } from 'expo-sqlite';

// WAŻNE (Hermes): żadnego top-level await ani otwierania bazy w trakcie ładowania modułu.
// Bazę otwieramy leniwie, dopiero przy pierwszym użyciu, i trzymamy jedno połączenie.
let dbPromise: Promise<SQLiteDatabase> | null = null;

async function openAndMigrate(): Promise<SQLiteDatabase> {
  // Import dynamiczny: na webie bez odpowiedniej konfiguracji moduł nie wysypie bundla.
  const SQLite = await import('expo-sqlite');
  const db = await SQLite.openDatabaseAsync('stop-scout.db');

  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS stops (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      lat REAL NOT NULL,
      lon REAL NOT NULL,
      zone_name TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS favorites (
      user_id INTEGER NOT NULL,
      stop_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      PRIMARY KEY (user_id, stop_id)
    );
  `);

  return db;
}

export function getDatabase(): Promise<SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = openAndMigrate();
  }
  return dbPromise;
}
