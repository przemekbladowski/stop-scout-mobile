// src/use-cases/RegisterUserUseCase.ts
import { IAuthRepository } from '../domain/repositories/IAuthRepository';
import { IPasswordHasher } from '../domain/security/IPasswordHasher';
import { User } from '../domain/entities/User';

// Use-case zależy WYŁĄCZNIE od interfejsów (Dependency Inversion).
export class RegisterUserUseCase {
  constructor(
    private readonly authRepo: IAuthRepository,
    private readonly hasher: IPasswordHasher
  ) {}

  async execute(email: string, password: string): Promise<User> {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail.includes('@')) {
      throw new Error('Podaj poprawny adres e-mail.');
    }
    if (password.length < 6) {
      throw new Error('Hasło musi mieć co najmniej 6 znaków.');
    }

    const existing = await this.authRepo.findByEmail(normalizedEmail);
    if (existing) {
      throw new Error('Użytkownik o tym e-mailu już istnieje.');
    }

    const passwordHash = await this.hasher.hash(password);
    return this.authRepo.create(normalizedEmail, passwordHash);
  }
}
