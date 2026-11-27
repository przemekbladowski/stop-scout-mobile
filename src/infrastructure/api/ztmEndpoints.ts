// src/infrastructure/api/ztmEndpoints.ts
// Jedno miejsce na adresy otwartego API ZTM Gdańsk (TRISTAR).
export const ZTM_STOPS_URL =
  'https://ckan.multimediagdansk.pl/dataset/c24aa637-3619-4dc2-a171-a23eec8f2172/resource/4c4025f0-01bf-41f7-a39f-d156d201b82b/download/stops.json';

// Odjazdy "na żywo": zwraca { lastUpdate, delay: [...] } dla danego stopId.
export const ZTM_DEPARTURES_BASE = 'https://ckan2.multimediagdansk.pl/delays';
