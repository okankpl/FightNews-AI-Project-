// Importiere wichtige Angular-Features
// Component: Der Decorator für eine Komponente
// OnInit: Interface für Initialisierung beim Laden der Komponente
import { Component, OnInit } from '@angular/core';

// CommonModule erm\u00f6glicht *ngIf, *ngFor, etc.
import { CommonModule } from '@angular/common';

// FormsModule ist nötig für [(ngModel)] - Zwei-Wege-Datenbindung
// Das bedeutet: Wenn der Nutzer etwas im Input-Feld tippt, aktualisiert sich die Variable automatisch
import { FormsModule } from '@angular/forms';

// Router für Navigation zu Kämpfer-Details
import { RouterLink } from '@angular/router';

// Importiere den Fighter-Service, um Kämpfer zu suchen
import { FighterService } from '../../services/fighter.service';

/**
 * FighterListComponent - Die Übersichtsseite für Kämpfer
 *
 * Was macht diese Komponente?
 * 1. Zeigt ein Suchfeld an
 * 2. Der Nutzer gibt einen Namen ein (z.B. \"Song\")
 * 3. Die Seite filtert die Kämpfer in Echtzeit (live search)
 * 4. Der Nutzer klickt auf einen Kämpfer → geht zur Detailseite
 *
 * Das ist wie eine Suchfunktion auf Wikipedia:
 * - Während du tippst, sieht du schon Vorschläge
 * - Du klickst auf einen → siehst die Detailseite
 */
@Component({
  selector: 'app-fighter-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './fighter-list.component.html',
  styleUrl: './fighter-list.component.scss'
})
export class FighterListComponent implements OnInit {
  /**
   * searchTerm - Das, was der Nutzer ins Suchfeld tippt
   * z.B. \"Song\", \"figue\", etc.
   *
   * [(ngModel)]=\"searchTerm\" im Template verbindet diesen Wert mit dem Input-Feld
   * Das ist \"Zwei-Wege-Bindung\": wenn der User tippt, ändert sich searchTerm
   */
  searchTerm: string = '';

  /**
   * filteredFighters - Die Kämpfer, die zum Suchbegriff passen
   * Anfangs: alle Kämpfer
   * Nach Suche \"Song\": nur Kämpfer mit \"Song\" im Namen
   */
  filteredFighters: string[] = [];

  /**
   * isLoading - Werden die Daten gerade geladen?
   * true = zeige einen \"Loading...\"-Text oder Spinner
   * false = zeige die Kämpfer-Liste
   */
  isLoading: boolean = false;

  /**
   * Constructor - wird automatisch aufgerufen
   *
   * Der Parameter \"fighterService\" wird automatisch von Angular eingefügt
   * Das heißt: Angular weiß, dass diese Komponente den FighterService braucht
   * Und gibt ihn automatisch mit
   */
  constructor(private fighterService: FighterService) { }

  /**
   * ngOnInit - wird aufgerufen, wenn die Komponente initialisiert wird
   *
   * Das ist der richtige Platz, um Anfangsdaten zu laden
   * Hier laden wir gleich alle Kämpfer, um sie anzuzeigen
   */
  ngOnInit(): void {
    // Loading-Spinner anschalten
    this.isLoading = true;

    // Hole alle Kämpfer vom Service
    this.fighterService.getAllFighters().subscribe(fighters => {
      // Die Kämpfer sind gekommen → zeige sie an
      this.filteredFighters = fighters;

      // Spinner ausschalten
      this.isLoading = false;
    });
  }

  /**
   * onSearchChange() - wird aufgerufen, wenn der Nutzer etwas ins Suchfeld tippt
   *
   * Das wird sehr oft aufgerufen (bei jedem Buchstabe)
   * Deshalb: live search - keine \"Suchen\"-Button nötig
   */
  onSearchChange(): void {
    // Wenn das Suchfeld leer ist → zeige alle Kämpfer
    if (this.searchTerm.trim() === '') {
      this.fighterService.getAllFighters().subscribe(fighters => {
        this.filteredFighters = fighters;
      });
      return;
    }

    // Sonst suche nach dem Term
    this.fighterService.searchFighters(this.searchTerm).subscribe(fighters => {
      this.filteredFighters = fighters;
    });
  }

  /**
   * clearSearch() - Lösche den Suchbegriff und zeige alle Kämpfer
   *
   * Das wird aufgerufen, wenn der Nutzer auf das X-Button klickt
   */
  clearSearch(): void {
    this.searchTerm = '';
    this.onSearchChange();
  }
}
