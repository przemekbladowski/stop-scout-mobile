// src/domain/location/ILocationService.ts
import { Coordinates } from '../value-objects/Coordinates';

// Port usługi lokalizacji — domena nie wie, że pod spodem jest expo-location.
export interface ILocationService {
  // Prosi o zgodę na dostęp do lokalizacji w trakcie używania aplikacji.
  requestPermission(): Promise<boolean>;
  // Jednorazowy odczyt bieżącej pozycji; null, gdy brak zgody lub pozycji.
  getCurrentPosition(): Promise<Coordinates | null>;
}
