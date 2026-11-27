// src/domain/value-objects/GeoBoundingBox.ts
import { Coordinates } from './Coordinates';

// Prostokąt widocznego obszaru mapy. Markery pokazujemy dopiero od zoomu 15 —
// niżej byłoby ich za dużo i mapa by zamulała.
export const MIN_ZOOM_FOR_MARKERS = 15;

export class GeoBoundingBox {
  public readonly south: number;
  public readonly west: number;
  public readonly north: number;
  public readonly east: number;

  constructor(south: number, west: number, north: number, east: number) {
    if (south > north) {
      throw new Error('Granica południowa nie może być większa od północnej.');
    }
    if (west > east) {
      throw new Error('Granica zachodnia nie może być większa od wschodniej.');
    }
    this.south = south;
    this.west = west;
    this.north = north;
    this.east = east;
  }

  // Czy punkt mieści się w prostokącie.
  public contains(point: Coordinates): boolean {
    return (
      point.latitude >= this.south &&
      point.latitude <= this.north &&
      point.longitude >= this.west &&
      point.longitude <= this.east
    );
  }

  // Czy przy danym zoomie warto rysować markery przystanków.
  public shouldShowMarkers(zoom: number): boolean {
    return zoom >= MIN_ZOOM_FOR_MARKERS;
  }
}
