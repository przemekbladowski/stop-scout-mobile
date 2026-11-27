// src/use-cases/LoginUserUseCase.ts
import { IAuthRepository } from '../domain/repositories/IAuthRepository';
import { IPasswordHasher } from '../domain/security/IPasswordHasher';
import { User } from '../domain/entities/User';

export class LoginUserUseCase {
  constructor(
    private readonly authRepo: IAuthRepository,
    private readonly hasher: IPasswordHasher
  ) {}

  async execute(email: string, password: string): Promise<User> {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.authRepo.findByEmail(normalizedEmail);

    // Ten sam komunikat przy złym e-mailu i złym haśle — nie zdradzamy, co było nie tak.
    const invalid = new Error('Nieprawidłowy e-mail lub hasło.');
    if (!user) throw invalid;

    const ok = await this.hasher.compare(password, user.passwordHash);
    if (!ok) throw invalid;

    return user;
  }
}
