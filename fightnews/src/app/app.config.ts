// ApplicationConfig beschreibt die globalen Einstellungen der Angular-App.
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';

// provideHttpClient erlaubt Services, Daten per HTTP von /api/... zu laden.
import { provideHttpClient } from '@angular/common/http';

// provideRouter verbindet die URL-Routen mit den passenden Komponenten.
import { provideRouter } from '@angular/router';

// Die eigentlichen Routen liegen getrennt in app.routes.ts.
import { routes } from './app.routes';

// Globale App-Konfiguration:
// - eventCoalescing bündelt mehrere Browser-Events effizienter.
// - provideRouter aktiviert Navigation wie /fighters oder /news/1.
// - provideHttpClient aktiviert API-Aufrufe zum lokalen Backend.
export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient()
  ]
};
