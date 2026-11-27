// src/infrastructure/location/ExpoLocationService.ts
import * as Location from 'expo-location';
import { ILocationService } from '../../domain/location/ILocationService';
import { Coordinates } from '../../domain/value-objects/Coordinates';

export class ExpoLocationService implements ILocationService {
  async requestPermission(): Promise<boolean> {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === 'granted';
  }

  async getCurrentPosition(): Promise<Coordinates | null> {
    const granted = await this.requestPermission();
    if (!granted) return null;

    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return new Coordinates(position.coords.latitude, position.coords.longitude);
  }
}
