// src/infrastructure/api/ZtmApiClient.ts
import { IZtmApiRepository } from '../../domain/repositories/IZtmApiRepository';
import { Stop } from '../../domain/entities/Stop';
import { Departure } from '../../domain/entities/Departure';
import { ZTM_STOPS_URL, ZTM_DEPARTURES_BASE } from './ztmEndpoints';

// Surowe kształty odpowiedzi API (DTO) — nie wychodzą poza warstwę infrastruktury.
interface RawStop {
  stopId: number;
  stopName: string | null;
  stopDesc?: string | null;
  stopLat: number;
  stopLon: number;
  zoneName?: string | null;
}

interface RawDeparture {
  routeId: number | string;
  headsign: string | null;
  theoreticalTime: string;
  estimatedTime: string | null;
  delayInSeconds: number | null;
}

interface RawDeparturesResponse {
  lastUpdate?: string;
  delay?: RawDeparture[];
}

export class ZtmApiClient implements IZtmApiRepository {
  constructor(
    private readonly stopsUrl: string = ZTM_STOPS_URL,
    private readonly departuresBase: string = ZTM_DEPARTURES_BASE
  ) {}

  async fetchAllStops(): Promise<Stop[]> {
    const res = await fetch(this.stopsUrl);
    if (!res.ok) {
      throw new Error(`ZTM stops: HTTP ${res.status}`);
    }
    // stops.json jest kluczowany datą: { "YYYY-MM-DD": { stops: [...] } }.
    const data = (await res.json()) as Record<string, { stops?: RawStop[] }>;
    const firstKey = Object.keys(data)[0];
    const rawStops = firstKey ? (data[firstKey].stops ?? []) : [];

    return rawStops.map(
      (s) =>
        new Stop(
          s.stopId,
          // Część przystanków ma pustą nazwę — stąd fallback.
          s.stopName?.trim() || s.stopDesc?.trim() || `Przystanek ${s.stopId}`,
          s.stopLat,
          s.stopLon,
          s.zoneName ?? ''
        )
    );
  }

  async fetchDepartures(stopId: number): Promise<Departure[]> {
    const url = `${this.departuresBase}?stopId=${encodeURIComponent(stopId)}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`ZTM departures: HTTP ${res.status}`);
    }
    const data = (await res.json()) as RawDeparturesResponse;
    const rows = data.delay ?? [];

    return rows.map(
      (d) =>
        new Departure(
          d.routeId,
          d.headsign?.trim() || '—',
          d.theoreticalTime,
          d.estimatedTime,
          d.delayInSeconds ?? 0
        )
    );
  }
}
