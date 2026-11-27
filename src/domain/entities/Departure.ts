// src/domain/entities/Departure.ts
import { RouteNumber } from '../value-objects/RouteNumber';

// Encja pojedynczego odjazdu. Czasy z API ZTM to znaczniki ISO-8601 w UTC,
// nie format HH:mm — dlatego trzymamy je jako surowe stringi i parsujemy do Date.
export class Departure {
  public readonly route: RouteNumber;

  constructor(
    public readonly rawRouteId: number | string,
    public readonly headsign: string,
    public readonly theoreticalTime: string,
    public readonly estimatedTime: string | null,
    public readonly delayInSeconds: number
  ) {
    this.route = new RouteNumber(rawRouteId);
  }

  // Preferuj czas szacowany (estimatedTime) nad rozkładowym (theoreticalTime).
  public effectiveTimeIso(): string {
    return this.estimatedTime ?? this.theoreticalTime;
  }

  public effectiveDate(): Date {
    return new Date(this.effectiveTimeIso());
  }

  // Odjazd jest "przeszły", jeśli minął ponad `graceSeconds` temu względem `now`.
  public isInPast(now: Date, graceSeconds: number): boolean {
    const diffSeconds = (this.effectiveDate().getTime() - now.getTime()) / 1000;
    return diffSeconds < -graceSeconds;
  }
}
