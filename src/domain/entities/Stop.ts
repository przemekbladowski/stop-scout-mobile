// src/domain/entities/Stop.ts
// Encja przystanku. Nazwa bywa pusta w danych ZTM — stąd fallback w infrastrukturze.
export class Stop {
  constructor(
    public readonly id: number,
    public readonly name: string,
    public readonly latitude: number,
    public readonly longitude: number,
    public readonly zoneName: string = ''
  ) {}
}
