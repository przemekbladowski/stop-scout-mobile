// src/use-cases/GetLiveDeparturesUseCase.ts
import { IZtmApiRepository } from '../domain/repositories/IZtmApiRepository';
import { Departure } from '../domain/entities/Departure';

const PAST_GRACE_SECONDS = 120; // odrzucamy odjazdy starsze niż 2 minuty

export class GetLiveDeparturesUseCase {
  constructor(private readonly api: IZtmApiRepository) {}

  // `now` wstrzykiwane dla testowalności (zamrożony zegar w testach Jest).
  async execute(stopId: number, now: Date = new Date()): Promise<Departure[]> {
    const departures = await this.api.fetchDepartures(stopId);

    return departures
      // Encja sama woli estimatedTime nad theoreticalTime (effectiveTime).
      .filter((d) => !d.isInPast(now, PAST_GRACE_SECONDS))
      .sort((a, b) => a.effectiveDate().getTime() - b.effectiveDate().getTime());
  }
}
