// src/use-cases/SyncStopsUseCase.ts
import { IZtmApiRepository } from '../domain/repositories/IZtmApiRepository';
import { IStopRepository } from '../domain/repositories/IStopRepository';

// Strategia cache-first: pobieramy z API tylko wtedy, gdy lokalna tabela jest pusta.
export class SyncStopsUseCase {
  constructor(
    private readonly api: IZtmApiRepository,
    private readonly stopRepo: IStopRepository
  ) {}

  // Zwraca liczbę przystanków dostępnych lokalnie po synchronizacji.
  async execute(force = false): Promise<number> {
    const existing = await this.stopRepo.count();
    if (existing > 0 && !force) {
      return existing;
    }

    const stops = await this.api.fetchAllStops();
    await this.stopRepo.saveMany(stops);
    return this.stopRepo.count();
  }
}
