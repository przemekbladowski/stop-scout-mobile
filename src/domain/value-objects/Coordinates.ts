// src/domain/value-objects/Coordinates.ts
// Value Object: bez tożsamości, niemutowalny, porównywany przez wartość,
// waliduje się sam w konstruktorze.
export class Coordinates {
  public readonly latitude: number;
  public readonly longitude: number;

  constructor(latitude: number, longitude: number) {
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      throw new Error(`Nieprawidłowa szerokość geograficzna: ${latitude}`);
    }
    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      throw new Error(`Nieprawidłowa długość geograficzna: ${longitude}`);
    }
    this.latitude = latitude;
    this.longitude = longitude;
  }

  public equals(other: Coordinates | null | undefined): boolean {
    if (!other) return false;
    return this.latitude === other.latitude && this.longitude === other.longitude;
  }

  // Odległość do innego punktu w metrach (wzór haversine).
  public distanceTo(other: Coordinates): number {
    const R = 6371000; // promień Ziemi w metrach
    const toRad = (deg: number) => (deg * Math.PI) / 180;

    const dLat = toRad(other.latitude - this.latitude);
    const dLon = toRad(other.longitude - this.longitude);
    const lat1 = toRad(this.latitude);
    const lat2 = toRad(other.latitude);

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.sin(dLon / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }
}
