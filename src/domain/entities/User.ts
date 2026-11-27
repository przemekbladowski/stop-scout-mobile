// src/domain/entities/User.ts
// Encja: ma tożsamość (id) i zmienia się w czasie.
export class User {
  constructor(
    public readonly id: number,
    public readonly email: string,
    public readonly passwordHash: string
  ) {}
}
