// src/domain/repositories/IZtmApiRepository.ts
import { Stop } from '../entities/Stop';
import { Departure } from '../entities/Departure';

export interface IZtmApiRepository {
  fetchAllStops(): Promise<Stop[]>;
  fetchDepartures(stopId: number): Promise<Departure[]>;
}
