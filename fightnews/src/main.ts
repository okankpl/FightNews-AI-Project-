// bootstrapApplication startet die Angular-App im Browser.
import { bootstrapApplication } from '@angular/platform-browser';

// appConfig enthält globale Provider wie Router und Change Detection.
import { appConfig } from './app/app.config';

// AppComponent ist die Root-Komponente, die in index.html als <app-root> hängt.
import { AppComponent } from './app/app.component';

// Hier wird Angular wirklich gestartet; Fehler landen sichtbar in der Konsole.
bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
