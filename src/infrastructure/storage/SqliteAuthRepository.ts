// src/infrastructure/storage/SqliteAuthRepository.ts
import { IAuthRepository } from '../../domain/repositories/IAuthRepository';
import { User } from '../../domain/entities/User';
import { getDatabase } from './database';

interface UserRow {
  id: number;
  email: string;
  password_hash: string;
}

export class SqliteAuthRepository implements IAuthRepository {
  async findByEmail(email: string): Promise<User | null> {
    // Bazę otwieramy wewnątrz metody (leniwie) — nigdy na poziomie modułu.
    const db = await getDatabase();
    const row = await db.getFirstAsync<UserRow>(
      'SELECT id, email, password_hash FROM users WHERE email = ?',
      [email.toLowerCase()]
    );
    if (!row) return null;
    return new User(row.id, row.email, row.password_hash);
  }

  async create(email: string, passwordHash: string): Promise<User> {
    const db = await getDatabase();
    const result = await db.runAsync(
      'INSERT INTO users (email, password_hash) VALUES (?, ?)',
      [email.toLowerCase(), passwordHash]
    );
    return new User(result.lastInsertRowId, email.toLowerCase(), passwordHash);
  }
}
