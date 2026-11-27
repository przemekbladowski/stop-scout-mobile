<div align="center">

<img src="docs/logo.png" width="120" alt="Stop Scout"/>

# Stop Scout

### Live. On the map. Offline.

**Gdańsk public transport (ZTM)** departures — with a stop map,
favourites and user accounts.

[![Release](https://img.shields.io/badge/build-APK%20ready-3fb950?logo=android&logoColor=white)](https://expo.dev/artifacts/eas/224rceR_lenIhm1LMQYLBxLSr6yJ5tZu6F-mwaU9bkI.apk)
[![Tests](https://img.shields.io/badge/tests-19%20passing-3fb950?logo=jest&logoColor=white)](#-tests)
[![Expo](https://img.shields.io/badge/Expo-58-000020?logo=expo&logoColor=white)](https://expo.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Architecture](https://img.shields.io/badge/Clean%20Architecture-%2B%20DDD-8957e5)](#-architecture)
<br/>
![Platform](https://img.shields.io/badge/Android-·%20iOS-555?logo=android&logoColor=white)

[**⬇️ Download APK**](https://expo.dev/artifacts/eas/224rceR_lenIhm1LMQYLBxLSr6yJ5tZu6F-mwaU9bkI.apk) · [✨ Features](#-features) · [📱 Screenshots](#-screenshots) · [🏛️ Architecture](#-architecture) · [🧪 Tests](#-tests) · [📦 Build](#-build-apk)

<sub>🌐 <b>English</b> · <a href="README.md">Polski</a></sub>

<br/>

<img src="docs/hero.png" width="880" alt="Stop Scout — ZTM departures, live and on the map"/>

</div>

---

Departures across the Tri-City area, stops on a map and favourites with notes.
Stops are kept in a local database (SQLite), so the app works offline too.
The code follows **Clean Architecture + DDD** (domain, use cases, infrastructure).

## 🎬 Demo

<video src="https://github.com/przemekbladowski/stop-scout-mobile/raw/main/docs/demo.mp4" controls muted width="260" poster="docs/demo-poster.jpg"></video>

▶️ **[Watch the demo (36 s)](https://github.com/przemekbladowski/stop-scout-mobile/raw/main/docs/demo.mp4)** — stop sync, map, adding favourites and GPS location.

## ✨ Features

- 🕒 **Live departures** — search stops and see the nearest departures from the
  ZTM API. Delays are colour-coded and categorised (on time / minor / major with
  a pulsing animation); route numbers are normalised from the operator prefix
  (`10177` → `177`).
- 🗺️ **Interactive map** — Leaflet + OpenStreetMap, stop markers for the visible
  area (SQL `BETWEEN` range query, markers from zoom 15), add to favourites
  straight from the popup.
- 📍 **"Locate me" GPS** — centres the map on your position (expo-location).
- ⭐ **Favourites & account** — register/sign in (passwords hashed with `bcrypt`,
  data in SQLite), favourite stops with notes, a live counter.
- 📴 **Offline-first** — stops cached in SQLite (cache-first sync); favourites
  with an **optimistic UI** (instant change, background save, rollback on error).

## 📱 Screenshots

<div align="center">
<table>
  <tr>
    <td align="center"><img src="docs/screenshots/01-odjazdy.png" width="190"/><br/><sub><b>Stop sync</b></sub></td>
    <td align="center"><img src="docs/screenshots/02-mapa.png" width="190"/><br/><sub><b>Stop map</b></sub></td>
    <td align="center"><img src="docs/screenshots/03-popup.png" width="190"/><br/><sub><b>Add to favourites</b></sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/04-gps.png" width="190"/><br/><sub><b>GPS location</b></sub></td>
    <td align="center"><img src="docs/screenshots/05-konto.png" width="190"/><br/><sub><b>Account & favourites</b></sub></td>
    <td align="center"><img src="docs/screenshots/06-szukaj.png" width="190"/><br/><sub><b>Stop search</b></sub></td>
  </tr>
</table>
</div>

## 🧰 Stack

<p>
<img src="https://img.shields.io/badge/Expo%20Router-000?logo=expo&logoColor=fff"/>
<img src="https://img.shields.io/badge/React%20Native-61DAFB?logo=react&logoColor=000"/>
<img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=fff"/>
<img src="https://img.shields.io/badge/Zustand-443e38"/>
<img src="https://img.shields.io/badge/expo--sqlite-003B57?logo=sqlite&logoColor=fff"/>
<img src="https://img.shields.io/badge/Leaflet-199900?logo=leaflet&logoColor=fff"/>
<img src="https://img.shields.io/badge/OpenStreetMap-7EBC6F?logo=openstreetmap&logoColor=fff"/>
<img src="https://img.shields.io/badge/Jest-C21325?logo=jest&logoColor=fff"/>
<img src="https://img.shields.io/badge/EAS%20Build-000?logo=expo&logoColor=fff"/>
</p>

## 🏛️ Architecture

The domain knows nothing about the framework — the UI and use cases depend on
**interfaces**, not concrete classes (Dependency Inversion). The only place that
wires concrete implementations together is the DI container (Composition Root).

```
src/
├── domain/              # framework-independent logic
│   ├── entities/        # User, Stop, Departure  (have identity – id)
│   ├── value-objects/   # RouteNumber, DepartureDelay, Coordinates, GeoBoundingBox
│   │                    #   (immutable, value equality, self-validating)
│   ├── repositories/    # interfaces: IAuthRepository, IStopRepository, ...
│   ├── security/        # IPasswordHasher port
│   └── location/        # ILocationService port
├── use-cases/           # RegisterUser, LoginUser, SyncStops, GetLiveDepartures
├── infrastructure/      # port implementations
│   ├── api/             # ZtmApiClient (fetch)
│   ├── storage/         # SQLite repositories
│   ├── security/        # BcryptPasswordHasher
│   └── location/        # ExpoLocationService
├── di/                  # container.ts – Composition Root (lazy getters)
└── store/               # Zustand + optimistic favourites sync
```

> **Entity vs Value Object:** entities (`User`, `Stop`, `Departure`) have an `id`;
> value objects are immutable, compare by value and validate themselves in the
> constructor.

## 🚀 Getting started

Requires Node LTS.

```bash
npm install
npx expo start
```

Scan the QR code in **Expo Go** (iOS/Android) or run in a simulator
(`i` — iOS, `a` — Android). On the **Departures** tab, tap
**Synchronizuj przystanki ZTM** first to download stop data into the local DB.

## 🧪 Tests

```bash
npm test
```

```
Test Suites: 3 passed, 3 total
Tests:       19 passed, 19 total
```

Unit tests cover the domain logic: delay boundaries and formatting
(`DepartureDelay`), route-number normalisation (`RouteNumber`) and the live
departures use case (`GetLiveDeparturesUseCase`) with a frozen clock.

## 📦 Build APK

```bash
npx eas-cli@latest build -p android --profile preview
```

The `preview` profile in `eas.json` builds an installable `.apk`.
Ready build: **[⬇️ download APK](https://expo.dev/artifacts/eas/224rceR_lenIhm1LMQYLBxLSr6yJ5tZu6F-mwaU9bkI.apk)**.

## 🗂️ Data source

- Stops: `stops.json` — open **ZTM Gdańsk** (TRISTAR) data
- Live departures: ZTM `delays` endpoint (ISO-8601 UTC times)

API URLs live in one place: [`src/infrastructure/api/ztmEndpoints.ts`](src/infrastructure/api/ztmEndpoints.ts).
Maps: © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.

## 📄 License

See the [LICENSE](LICENSE) file.

<div align="center">
<sub>University project for "Advanced Mobile App Design".</sub>
</div>
