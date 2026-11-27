// src/domain/security/IPasswordHasher.ts
// Port (interfejs) haszowania haseł — domena nie wie, że pod spodem jest bcrypt.
export interface IPasswordHasher {
  hash(plain: string): Promise<string>;
  compare(plain: string, hash: string): Promise<boolean>;
}
