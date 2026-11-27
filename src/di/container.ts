// src/di/container.ts
// Composition Root — jedyne miejsce, które zna konkretne klasy.
// Reszta aplikacji (UI, use-case'y) zależy tylko od interfejsów (Dependency Inversion).
import { IAuthRepository } from '../domain/repositories/IAuthRepository';
import { IStopRepository } from '../domain/repositories/IStopRepository';
import { IZtmApiRepository } from '../domain/repositories/IZtmApiRepository';
import { IFavoriteRepository } from '../domain/repositories/IFavoriteRepository';
import { IPasswordHasher } from '../domain/security/IPasswordHasher';
import { ILocationService } from '../domain/location/ILocationService';

import { BcryptPasswordHasher } from '../infrastructure/security/BcryptPasswordHasher';
import { SqliteAuthRepository } from '../infrastructure/storage/SqliteAuthRepository';
import { SqliteStopRepository } from '../infrastructure/storage/SqliteStopRepository';
import { SqliteFavoriteRepository } from '../infrastructure/storage/SqliteFavoriteRepository';
import { ZtmApiClient } from '../infrastructure/api/ZtmApiClient';
import { ExpoLocationService } from '../infrastructure/location/ExpoLocationService';

import { RegisterUserUseCase } from '../use-cases/RegisterUserUseCase';
import { LoginUserUseCase } from '../use-cases/LoginUserUseCase';
import { SyncStopsUseCase } from '../use-cases/SyncStopsUseCase';
import { GetLiveDeparturesUseCase } from '../use-cases/GetLiveDeparturesUseCase';

class Container {
  // --- infrastruktura (leniwe, pojedyncze instancje) ---
  private _hasher?: IPasswordHasher;
  private _authRepo?: IAuthRepository;
  private _stopRepo?: IStopRepository;
  private _favoriteRepo?: IFavoriteRepository;
  private _api?: IZtmApiRepository;
  private _locationService?: ILocationService;

  get hasher(): IPasswordHasher {
    return (this._hasher ??= new BcryptPasswordHasher());
  }
  get authRepo(): IAuthRepository {
    return (this._authRepo ??= new SqliteAuthRepository());
  }
  get stopRepo(): IStopRepository {
    return (this._stopRepo ??= new SqliteStopRepository());
  }
  get favoriteRepo(): IFavoriteRepository {
    return (this._favoriteRepo ??= new SqliteFavoriteRepository());
  }
  get api(): IZtmApiRepository {
    return (this._api ??= new ZtmApiClient());
  }
  get locationService(): ILocationService {
    return (this._locationService ??= new ExpoLocationService());
  }

  // --- use-case'y (budowane na interfejsach powyżej) ---
  get registerUser(): RegisterUserUseCase {
    return new RegisterUserUseCase(this.authRepo, this.hasher);
  }
  get loginUser(): LoginUserUseCase {
    return new LoginUserUseCase(this.authRepo, this.hasher);
  }
  get syncStops(): SyncStopsUseCase {
    return new SyncStopsUseCase(this.api, this.stopRepo);
  }
  get getLiveDepartures(): GetLiveDeparturesUseCase {
    return new GetLiveDeparturesUseCase(this.api);
  }
}

export const container = new Container();
