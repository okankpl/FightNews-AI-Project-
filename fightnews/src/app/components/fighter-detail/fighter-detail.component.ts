// Importiere wichtige Angular-Features
// Component: Der Decorator für eine Komponente
// OnInit: Interface für Initialisierung
import { Component, OnInit } from '@angular/core';

// CommonModule für *ngIf, *ngFor, etc.
import { CommonModule } from '@angular/common';

// Router-Features für Navigation
// ActivatedRoute: Lese den URL-Parameter (z.B. der Kämpfername aus der URL)
// Router: Navigate zu anderen Seiten
import { ActivatedRoute, Router } from '@angular/router';

// Importiere Modelle
import { FighterProfile, Fight } from '../../models/fight.model';

// Importiere den Service
import { FighterService } from '../../services/fighter.service';

type FighterFightCardView = {
  id: string;
  association: Fight['association'];
  eventName: string;
  date: Date;
  time: string;
  location: string;
  sourceName: string;
  sourceUrl: string;
  checkedAt: string;
  bouts: Fight[];
};

/**
 * FighterDetailComponent - Die Detailseite eines Kämpfers
 *
 * Was zeigt diese Seite?
 * 1. **Persönliche Daten des Kämpfers:**
 *    - Name
 *    - Alter (berechnet aus Geburtsdatum)
 *    - Größe
 *    - Gewicht
 *    - Profilfoto (wenn vorhanden)
 *
 * 2. **Bevorstehende Kämpfe:**
 *    - Gegner
 *    - Datum und Uhrzeit
 *    - Ort
 *    - Organisation (UFC, Oktagon, etc.)
 *    - Gewichtsklasse
 *
 * Die Seite lädt die Daten basierend auf dem Kämpfernamen aus der URL
 * URL-Beispiel: /fighter/Song%20Yadong
 */
@Component({
  selector: 'app-fighter-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './fighter-detail.component.html',
  styleUrl: './fighter-detail.component.scss'
})
export class FighterDetailComponent implements OnInit {
  /**
   * fighterName - Der Name des Kämpfers aus der URL
   * z.B. wenn URL = /fighter/Song%20Yadong
   * dann fighterName = \"Song Yadong\"
   */
  fighterName: string = '';

  /**
   * fighter - Die Detailinformationen des Kämpfers
   * Dies ist optional (?), weil der Kämpfer am Anfang nicht geladen ist
   *
   * Struktur:
   * {
   *   name: 'Song Yadong',
   *   birthDate: '1997-12-02',
   *   heightCm: 173,
   *   weightKg: 62,
   *   imageUrl: '/images/song-yadong.jpg' (optional)
   * }
   */
  fighter: FighterProfile | undefined;

  /**
   * fights - Die bevorstehenden Kämpfe des Kämpfers
   * Am Anfang: leeres Array []
   * Nach dem Laden: Array mit allen Kämpfen
   */
  fights: Fight[] = [];

  fightCards: FighterFightCardView[] = [];

  /**
   * isLoading - Werden die Daten gerade geladen?
   * true = zeige Loading-Text
   * false = zeige die Daten
   */
  isLoading: boolean = true;

  /**
   * errorMessage - Fehlermeldung, wenn etwas schiefgeht
   * z.B. \"Kämpfer nicht gefunden\"
   */
  errorMessage: string = '';

  /**
   * Constructor - wird automatisch aufgerufen
   *
   * Die Parameter werden von Angular automatisch bereitgestellt
   */
  constructor(
    // ActivatedRoute: Die aktuelle Route und ihre Parameter
    private route: ActivatedRoute,
    // Router: Um zu anderen Seiten zu navigieren
    private router: Router,
    // FighterService: Um Kämpferdaten zu laden
    private fighterService: FighterService
  ) { }

  /**
   * ngOnInit - wird aufgerufen, wenn die Komponente initialisiert wird
   *
   * Ablauf:
   * 1. Lese den Kämpfernamen aus der URL
   * 2. Lade die Details des Kämpfers
   * 3. Lade die Kämpfe des Kämpfers
   * 4. Schalte Loading aus
   */
  ngOnInit(): void {
    // Abonniere die URL-Parameter
    // subscribe() bedeutet: \"Höre auf Änderungen und mache etwas, wenn sie passieren\"
    this.route.params.subscribe(params => {
      // Extrahiere den Kämpfernamen aus der URL
      // Der Parameter heißt 'name' (definiert in der Route)
      this.fighterName = decodeURIComponent(params['name']);

      // Lade die Kämpferdaten
      this.loadFighterData();
    });
  }

  /**
   * loadFighterData() - Lade alle Daten für diesen Kämpfer
   *
   * Das ist wie ein \"Zwei-Schritte-Prozess\":
   * 1. Lade die persönlichen Daten
   * 2. Lade die Kämpfe
   * 3. Wenn alles fertig ist: schalte Loading aus
   */
  private loadFighterData(): void {
    // Starte mit \"Laden...\"
    this.isLoading = true;
    this.errorMessage = '';

    // Schritt 1: Lade die Kämpferdetails
    this.fighterService.getFighterDetails(this.fighterName).subscribe(
      fighter => {
        // Die Daten sind angekommen
        if (!fighter) {
          // Kämpfer nicht gefunden
          this.errorMessage = `Kämpfer \"${this.fighterName}\" nicht gefunden`;
          this.isLoading = false;
          return;
        }

        // Speichere die Kämpferdetails
        this.fighter = fighter;

        // Schritt 2: Lade alle Kämpfe und zeige daraus volle Fightcards.
        this.fighterService.getAllFights().subscribe(
          fights => {
            this.fights = fights;
            this.fightCards = this.buildFightCardsForFighter(fights);

            // Alles geladen → schalte Loading aus
            this.isLoading = false;
          },
          error => {
            // Fehler beim Laden der Kämpfe
            console.error('Fehler beim Laden der Kämpfe:', error);
            this.isLoading = false;
          }
        );
      },
      error => {
        // Fehler beim Laden der Kämpferdetails
        console.error('Fehler beim Laden der Kämpferdetails:', error);
        this.errorMessage = 'Fehler beim Laden der Kämpferdaten';
        this.isLoading = false;
      }
    );
  }

  /**
   * goBack() - Gehe zur vorherigen Seite zurück
   *
   * Das ist wie der \"Zurück\"-Button im Browser
   */
  goBack(): void {
    this.router.navigate(['/fighters']);
  }

  /**
   * getAge() - Berechne das aktuelle Alter des Kämpfers
   *
   * Ruft den Service auf, um das Alter zu berechnen
   * Wird im Template aufgerufen: {{ getAge() }} Jahre alt
   */
  getAge(): number | undefined {
    if (this.fighter && this.fighter.birthDate) {
      return this.fighterService.calculateAge(this.fighter.birthDate);
    }
    return undefined;
  }

  /**
   * formatDate(date) - Formatiere ein Datum schön
   *
   * Input: Date-Objekt
   * Output: String wie \"15. Juni 2026\"
   */
  formatDate(date: Date): string {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    };
    return date.toLocaleDateString('de-DE', options);
  }

  /**
   * getDaysUntilFight(fightDate) - Berechne wie viele Tage bis zum Kampf
   *
   * Input: Kampfdatum
   * Output: \"In 21 Tagen\" oder \"Morgen\" oder \"Heute\"
   */
  getDaysUntilFight(fightDate: Date): string {
    const today = new Date();
    const today00 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const fight00 = new Date(fightDate.getFullYear(), fightDate.getMonth(), fightDate.getDate());

    const daysUntil = Math.ceil((fight00.getTime() - today00.getTime()) / (1000 * 60 * 60 * 24));

    if (daysUntil === 0) return 'Heute';
    if (daysUntil === 1) return 'Morgen';
    if (daysUntil === -1) return 'Gestern';
    if (daysUntil < -1) return `Vor ${Math.abs(daysUntil)} Tagen`;
    return `In ${daysUntil} Tagen`;
  }

  /**
   * getOpponent(fight) - Gib den Gegner zurück
   *
   * Ein Kampf hat zwei Kämpfer: fighters[0] und fighters[1]
   * Wenn fights[0] unser Kämpfer ist → gib fighters[1] zurück
   * Wenn fighters[1] unser Kämpfer ist → gib fighters[0] zurück
   */
  getOpponent(fight: Fight): FighterProfile {
    if (fight.fighters[0].name === this.fighterName) {
      return fight.fighters[1];
    }
    return fight.fighters[0];
  }

  isCurrentFighter(fighter: FighterProfile): boolean {
    return fighter.name === this.fighterName;
  }

  getFightResultBadge(fight: Fight, fighterName: string): 'W' | 'L' | 'NC' | undefined {
    if (!fight.result) {
      return undefined;
    }

    if (!fight.result.winnerName) {
      return 'NC';
    }

    return fight.result.winnerName === fighterName ? 'W' : 'L';
  }

  getFightResultClass(badge: 'W' | 'L' | 'NC'): string {
    if (badge === 'W') {
      return 'result-win';
    }

    if (badge === 'L') {
      return 'result-loss';
    }

    return 'result-no-contest';
  }

  getFightResultLabel(fight: Fight, fighterName: string): string {
    const badge = this.getFightResultBadge(fight, fighterName);

    if (badge === 'W') {
      return `${fighterName} hat gewonnen`;
    }

    if (badge === 'L') {
      return `${fighterName} hat verloren`;
    }

    return 'No Contest';
  }

  getFightResultSummary(fight: Fight): string | undefined {
    if (!fight.result) {
      return undefined;
    }

    const roundAndTime = [
      fight.result.round ? `Runde ${fight.result.round}` : '',
      fight.result.time ?? ''
    ].filter(Boolean).join(', ');

    const details = [
      fight.result.winnerName ? `${fight.result.winnerName} gewinnt` : 'No Contest',
      fight.result.method,
      roundAndTime,
      fight.result.note
    ].filter(Boolean);

    return details.join(' - ');
  }

  private buildFightCardsForFighter(fights: Fight[]): FighterFightCardView[] {
    const cards = new Map<string, FighterFightCardView>();
    const relevantEventIds = new Set(
      fights
        .filter(fight => fight.fighters.some(fighter => fighter.name === this.fighterName))
        .map(fight => this.getFightCardId(fight))
    );

    fights
      .filter(fight => relevantEventIds.has(this.getFightCardId(fight)))
      .forEach(fight => {
        const cardId = this.getFightCardId(fight);
        const existingCard = cards.get(cardId);

        if (existingCard) {
          existingCard.bouts.push(fight);
        } else {
          cards.set(cardId, {
            id: cardId,
            association: fight.association,
            eventName: fight.eventName,
            date: fight.date,
            time: fight.time,
            location: fight.location,
            sourceName: fight.sourceName,
            sourceUrl: fight.sourceUrl,
            checkedAt: fight.checkedAt,
            bouts: [fight]
          });
        }
      });

    return Array.from(cards.values()).sort(
      (firstCard, secondCard) => firstCard.date.getTime() - secondCard.date.getTime()
    );
  }

  private getFightCardId(fight: Fight): string {
    return `${fight.association}-${fight.eventName}-${fight.date.toISOString()}`;
  }
}


