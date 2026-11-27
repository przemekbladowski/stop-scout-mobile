// src/domain/repositories/IAuthRepository.ts
import { User } from '../entities/User';

export interface IAuthRepository {
  findByEmail(email: string): Promise<User | null>;
  create(email: string, passwordHash: string): Promise<User>;
}
