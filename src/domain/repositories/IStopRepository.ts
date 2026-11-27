// src/domain/repositories/IStopRepository.ts
import { Stop } from '../entities/Stop';
import { GeoBoundingBox } from '../value-objects/GeoBoundingBox';

export interface IStopRepository {
  count(): Promise<number>;
  saveMany(stops: Stop[]): Promise<void>;
  search(query: string, limit?: number): Promise<Stop[]>;
  findById(id: number): Promise<Stop | null>;
  // Przystanki w widocznym prostokącie mapy (zapytanie zakresowe SQL BETWEEN).
  findInBounds(box: GeoBoundingBox, limit?: number): Promise<Stop[]>;
}
