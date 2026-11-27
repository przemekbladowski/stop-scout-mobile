<div align="center">

# 🚌 Stop Scout

### Odjazdy ZTM Gdańsk w Twojej kieszeni — na żywo, na mapie, offline.

[![Expo SDK](https://img.shields.io/badge/Expo-58-000020?logo=expo&logoColor=white)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tests](https://img.shields.io/badge/testy-19%20passing-3fb950?logo=jest&logoColor=white)](#-testy)
[![Architecture](https://img.shields.io/badge/architektura-Clean%20%2B%20DDD-8957e5)](#-architektura)

**[⬇️ Pobierz APK (Android)](https://expo.dev/artifacts/eas/aSflZqdF1soIIxhZTZdQzLXtHeL1MUXkJ0Zr0BaMjLw.apk)** · [📦 Szczegóły builda](https://expo.dev/accounts/bladyyyy/projects/stop-scout-mobile/builds/fbc54485-bf00-4f84-8153-64f276ab9209)

</div>

---

Stop Scout pokazuje najbliższe odjazdy komunikacji miejskiej w Trójmieście,
nanosi przystanki na interaktywną mapę i pozwala zapisać ulubione — także bez
zasięgu, bo dane przystanków trzyma lokalnie. Zbudowany w czystej architekturze
(**Clean Architecture + taktyczne DDD**), z pełnym podziałem na domenę,
przypadki użycia i infrastrukturę.

## 📱 Zrzuty ekranu

<div align="center">
<table>
  <tr>
    <td align="center"><img src="docs/screenshots/01-odjazdy.png" width="200"/><br/><sub><b>Synchronizacja + wyszukiwarka</b></sub></td>
    <td align="center"><img src="docs/screenshots/02-mapa.png" width="200"/><br/><sub><b>Mapa przystanków</b></sub></td>
    <td align="center"><img src="docs/screenshots/03-popup.png" width="200"/><br/><sub><b>Dodawanie do ulubionych</b></sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/04-gps.png" width="200"/><br/><sub><b>Lokalizacja GPS</b></sub></td>
    <td align="center"><img src="docs/screenshots/05-konto.png" width="200"/><br/><sub><b>Konto i ulubione</b></sub></td>
    <td align="center"><sub>🚍<br/>Gdańsk • Gdynia • Sopot</sub></td>
  </tr>
</table>
</div>

## ✨ Funkcje

- 🕒 **Odjazdy na żywo** — wyszukiwarka przystanków i lista najbliższych
  odjazdów z API ZTM. Opóźnienia z kolorami i kategorią (na czas / lekkie /
  duże z pulsującą animacją), numery linii znormalizowane z prefiksu operatora
  (`10177` → `177`).
- 🗺️ **Interaktywna mapa** — Leaflet + OpenStreetMap, markery przystanków z
  widocznego obszaru (zapytanie zakresowe SQL `BETWEEN`, markery od zoomu 15),
  dodawanie do ulubionych prosto z popupu.
- 📍 **GPS „pokaż mnie"** — wyśrodkowanie mapy na Twojej pozycji (expo-location).
- ⭐ **Ulubione i konto** — rejestracja/logowanie (hasła hashowane `bcrypt`,
  dane w SQLite), ulubione przystanki z notatkami, licznik na żywo.
- 📴 **Offline-first** — przystanki cache'owane w SQLite (synchronizacja
  cache-first); ulubione z **optymistycznym UI** (natychmiastowa zmiana,
  zapis w tle, rollback przy błędzie).

## 🧰 Stack

<p>
<img src="https://img.shields.io/badge/Expo%20Router-000?logo=expo&logoColor=fff"/>
<img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=fff"/>
<img src="https://img.shields.io/badge/Zustand-443e38"/>
<img src="https://img.shields.io/badge/expo--sqlite-003B57?logo=sqlite&logoColor=fff"/>
<img src="https://img.shields.io/badge/Leaflet-199900?logo=leaflet&logoColor=fff"/>
<img src="https://img.shields.io/badge/OpenStreetMap-7EBC6F?logo=openstreetmap&logoColor=fff"/>
<img src="https://img.shields.io/badge/Jest-C21325?logo=jest&logoColor=fff"/>
<img src="https://img.shields.io/badge/EAS%20Build-000?logo=expo&logoColor=fff"/>
</p>

| Obszar | Technologia |
|---|---|
| Framework | Expo SDK 58 · React Native 0.88 · Expo Router |
| Stan globalny | Zustand |
| Baza lokalna | expo-sqlite |
| Hasła | bcryptjs + expo-crypto (RNG fallback dla Hermes) |
| Mapa | react-native-webview + Leaflet + OpenStreetMap |
| Lokalizacja | expo-location |
| Testy | Jest (jest-expo) |
| Build | EAS Build (APK) |

## 🏛️ Architektura

Domena nie wie nic o frameworku — UI i przypadki użycia zależą od **interfejsów**,
nie od konkretnych klas (Dependency Inversion). Jedynym miejscem, które spina
konkretne implementacje, jest kontener DI (Composition Root).

```
src/
├── domain/              # logika niezależna od frameworka
│   ├── entities/        # User, Stop, Departure  (mają tożsamość – id)
│   ├── value-objects/   # RouteNumber, DepartureDelay, Coordinates, GeoBoundingBox
│   │                    #   (niemutowalne, równość przez wartość, samowalidacja)
│   ├── repositories/    # interfejsy: IAuthRepository, IStopRepository, ...
│   ├── security/        # port IPasswordHasher
│   └── location/        # port ILocationService
├── use-cases/           # RegisterUser, LoginUser, SyncStops, GetLiveDepartures
├── infrastructure/      # implementacje portów
│   ├── api/             # ZtmApiClient (fetch)
│   ├── storage/         # repozytoria SQLite
│   ├── security/        # BcryptPasswordHasher
│   └── location/        # ExpoLocationService
├── di/                  # container.ts – Composition Root (leniwe gettery)
└── store/               # Zustand + optymistyczna synchronizacja ulubionych
```

> **Encja vs Value Object:** encje (`User`, `Stop`, `Departure`) mają `id`;
> value objecty są niemutowalne, porównują się przez wartość i walidują się
> w konstruktorze.

## 🚀 Uruchomienie

Wymagany Node LTS.

```bash
npm install
npx expo start
```

Zeskanuj kod QR w aplikacji **Expo Go** (iOS/Android) lub uruchom w symulatorze
(`i` — iOS, `a` — Android). W zakładce **Odjazdy** kliknij najpierw
**Synchronizuj przystanki ZTM**, aby pobrać dane do lokalnej bazy.

## 🧪 Testy

```bash
npm test
```

Testy jednostkowe pokrywają logikę domenową: granice i formatowanie opóźnień
(`DepartureDelay`), normalizację numerów linii (`RouteNumber`) oraz przypadek
użycia odjazdów na żywo (`GetLiveDeparturesUseCase`) z zamrożonym zegarem.

```
Test Suites: 3 passed, 3 total
Tests:       19 passed, 19 total
```

## 📦 Build APK

```bash
npx eas-cli@latest build -p android --profile preview
```

Profil `preview` w `eas.json` buduje instalowalny plik `.apk`.
Gotowy build: **[⬇️ pobierz APK](https://expo.dev/artifacts/eas/aSflZqdF1soIIxhZTZdQzLXtHeL1MUXkJ0Zr0BaMjLw.apk)**.

## 🗂️ Źródło danych

- Przystanki: `stops.json` — otwarte dane **ZTM Gdańsk** (TRISTAR)
- Odjazdy na żywo: endpoint `delays` ZTM (czasy w ISO-8601 UTC)

Adresy API w jednym miejscu: [`src/infrastructure/api/ztmEndpoints.ts`](src/infrastructure/api/ztmEndpoints.ts).
Mapy: © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.

## 📄 Licencja

Zobacz plik [LICENSE](LICENSE).

<div align="center">
<sub>Projekt na przedmiot „Zaawansowane projektowanie aplikacji mobilnych".</sub>
</div>
