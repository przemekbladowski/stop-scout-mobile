// src/infrastructure/security/BcryptPasswordHasher.ts
import bcrypt from 'bcryptjs';
import * as Crypto from 'expo-crypto';
import { IPasswordHasher } from '../../domain/security/IPasswordHasher';

// Hermes nie ma wbudowanego modułu crypto, więc bcryptjs nie znajdzie źródła
// losowości. Rejestrujemy fallback oparty o expo-crypto (bezpieczny RNG).
let fallbackRegistered = false;
function ensureRandomFallback(): void {
  if (fallbackRegistered) return;
  bcrypt.setRandomFallback((len: number): number[] => {
    const bytes = new Uint8Array(len);
    Crypto.getRandomValues(bytes);
    return Array.from(bytes);
  });
  fallbackRegistered = true;
}

const SALT_ROUNDS = 10;

export class BcryptPasswordHasher implements IPasswordHasher {
  async hash(plain: string): Promise<string> {
    ensureRandomFallback();
    return bcrypt.hash(plain, SALT_ROUNDS);
  }

  async compare(plain: string, hash: string): Promise<boolean> {
    ensureRandomFallback();
    return bcrypt.compare(plain, hash);
  }
}
