// Importiere den Routes-Typ aus Angular
import { Routes } from '@angular/router';

// Importiere die bestehenden News-Komponenten
import { NewsListComponent } from './components/news-list/news-list.component';
import { NewsDetailComponent } from './components/news-detail/news-detail.component';

// Importiere die neuen Kämpfer-Komponenten
import { FighterListComponent } from './components/fighter-list/fighter-list.component';
import { FighterDetailComponent } from './components/fighter-detail/fighter-detail.component';

export const routes: Routes = [
  // Startseite: zeigt die News-Übersicht mit Kampfkalender.
  { path: '', component: NewsListComponent },

  // Detailseite für eine einzelne News; :id kommt aus der URL.
  { path: 'news/:id', component: NewsDetailComponent },

  // Fighter-Suche und Liste aller Kämpfer.
  { path: 'fighters', component: FighterListComponent },

  // Fighter-Detailseite; :name ist der Kämpfername aus der URL.
  { path: 'fighter/:name', component: FighterDetailComponent },

  // Fallback: unbekannte URLs gehen zurück zur Startseite.
  { path: '**', redirectTo: '' }
];
