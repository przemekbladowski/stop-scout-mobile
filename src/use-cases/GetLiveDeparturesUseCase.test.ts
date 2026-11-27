// src/use-cases/GetLiveDeparturesUseCase.test.ts
import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { GetLiveDeparturesUseCase } from './GetLiveDeparturesUseCase';
import { IZtmApiRepository } from '../domain/repositories/IZtmApiRepository';
import { Departure } from '../domain/entities/Departure';

// Zamrożony zegar: wszystkie czasy liczone względem 2026-01-01 12:00:00 UTC.
const NOW_ISO = '2026-01-01T12:00:00.000Z';

// Ręczna atrapa repozytorium — use-case używa tylko fetchDepartures.
function makeApi(departures: Departure[]): IZtmApiRepository {
  return {
    fetchAllStops: async () => [],
    fetchDepartures: async () => departures,
  };
}

describe('GetLiveDeparturesUseCase', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(NOW_ISO));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('odrzuca odjazdy starsze niż 2 minuty (wg czasu efektywnego)', async () => {
    const departures = [
      // 3 min temu wg estimatedTime -> odrzucony
      new Departure(1, 'Stare', '2026-01-01T11:50:00.000Z', '2026-01-01T11:57:00.000Z', 420),
      // 1 min temu -> w granicy, zostaje
      new Departure(2, 'Prawie', '2026-01-01T11:59:00.000Z', null, 0),
    ];
    const useCase = new GetLiveDeparturesUseCase(makeApi(departures));

    const result = await useCase.execute(1000);

    expect(result).toHaveLength(1);
    expect(result[0].headsign).toBe('Prawie');
  });

  it('preferuje estimatedTime nad theoreticalTime', async () => {
    // theoreticalTime 5 min temu, ale estimatedTime w przyszłości -> zostaje.
    const dep = new Departure(
      9,
      'Opoznienie',
      '2026-01-01T11:55:00.000Z',
      '2026-01-01T12:05:00.000Z',
      600
    );
    const useCase = new GetLiveDeparturesUseCase(makeApi([dep]));

    const result = await useCase.execute(1000);

    expect(result).toHaveLength(1);
    expect(result[0].effectiveTimeIso()).toBe('2026-01-01T12:05:00.000Z');
  });

  it('sortuje rosnąco po czasie efektywnym', async () => {
    const departures = [
      new Departure(3, 'Pozniej', '2026-01-01T12:10:00.000Z', null, 0),
      new Departure(4, 'Wczesniej', '2026-01-01T12:02:00.000Z', null, 0),
    ];
    const useCase = new GetLiveDeparturesUseCase(makeApi(departures));

    const result = await useCase.execute(1000);

    expect(result.map((d) => d.headsign)).toEqual(['Wczesniej', 'Pozniej']);
  });
});
