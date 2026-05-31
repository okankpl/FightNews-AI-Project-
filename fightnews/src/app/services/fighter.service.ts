// Importiere das Injectable-Decorator, um einen Service zu erstellen
// Ein Service ist wie eine "zentrale Schaltstelle" für Daten und Logik
import { Injectable } from '@angular/core';

// HttpClient fragt das lokale Backend nach aktuellen Fighter-Daten.
import { HttpClient } from '@angular/common/http';

// Importiere Observable - das ist wie eine "Daten-Leitung", die über Zeit Daten sendet
// of() erstellt schnell ein Observable aus Daten
import { Observable, of } from 'rxjs';

// catchError nutzt lokale Fallback-Daten, falls das Backend nicht läuft.
// map() transformiert Observable-Daten, bevor sie bei subscribe() ankommen.
import { catchError, map } from 'rxjs/operators';

// Importiere die Modelle, damit wir mit den richtigen Datentypen arbeiten
import { FighterProfile, Fight } from '../models/fight.model';

// Importiere die vorgefertigte Kämpfer-Datenbank
import { fighterProfiles } from '../data/fighter-profiles.data';
import { fightResults } from '../data/fight-results.data';

/**
 * FighterService - Der zentrale Service für alle Kämpfer-Daten
 *
 * Das ist wie eine Datenbank mit Funktionen:
 * - Kämpfer suchen
 * - Kämpfer nach ID finden
 * - Alle Kämpfer listen
 * - Kämpfe eines Kämpfers finden
 *
 * @Injectable({ providedIn: 'root' })
 * Das bedeutet: "Dieser Service ist überall in der App verfügbar"
 * Es wird nur 1x erstellt und überall wiederverwendet
 */
@Injectable({
  providedIn: 'root'
})
export class FighterService {
  // Lokal läuft das Backend auf Port 3000.
  // Online kann derselbe Code /api auf der gleichen Domain verwenden.
  private readonly apiBaseUrl =
    window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
      ? 'http://localhost:3000/api'
      : '/api';
  /**
   * mockFights - Beispiel-Kämpfe aus verschiedenen Organisationen
   *
   * Diese Daten sind "mock data" (Schein-Daten für Tests/Demo)
   * Später könnte das von einer API kommen
   *
   * Jeder Kampf hat:
   * - Eindeutige ID
   * - Die Organisation (UFC, Oktagon, etc.)
   * - Event-Name
   * - Datum und Uhrzeit
   * - Die beiden Kämpfer
   * - Status (bestätigt oder Gerücht)
   */
  private mockFights: Fight[] = [
    {
      id: 'ufc-305-001',
      association: 'UFC',
      eventName: 'UFC 305: Adesanya vs. Suarez',
      date: new Date('2026-06-15'),
      time: '20:00 Uhr',
      location: 'T-Mobile Arena, Las Vegas',
      weightClass: 'Mittelgewicht',
      weightLimitKg: 84,
      status: 'Bestätigt',
      sourceName: 'UFC.com',
      sourceUrl: 'https://www.ufc.com',
      sourceNote: 'Offiziell angekündigt',
      checkedAt: '2026-05-25 14:30',
      fighters: [
        { name: 'Song Yadong', birthDate: '1997-12-02', heightCm: 173, weightKg: 62 },
        { name: 'Kai Asakura', birthDate: '1993-10-31', heightCm: 173, weightKg: 57 }
      ]
    },
    {
      id: 'ufc-306-001',
      association: 'UFC',
      eventName: 'UFC 306: Figueiredo vs. Perez',
      date: new Date('2026-07-01'),
      time: '19:00 Uhr',
      location: 'Madison Square Garden, New York',
      weightClass: 'Fliegengewicht',
      weightLimitKg: 57,
      status: 'Bestätigt',
      sourceName: 'UFC.com',
      sourceUrl: 'https://www.ufc.com',
      sourceNote: 'Offiziell angekündigt',
      checkedAt: '2026-05-25 14:30',
      fighters: [
        { name: 'Deiveson Figueiredo', birthDate: '1987-12-18', heightCm: 165, weightKg: 63 },
        { name: 'Alex Perez', birthDate: '1992-03-21', heightCm: 168, weightKg: 57 }
      ]
    },
    {
      id: 'oktagon-50-001',
      association: 'Oktagon',
      eventName: 'Oktagon 50: Pavlovich vs. Menifield',
      date: new Date('2026-07-15'),
      time: '21:00 Uhr',
      location: 'O2 Arena, London',
      weightClass: 'Schwergewicht',
      weightLimitKg: 120,
      status: 'Bestätigt',
      sourceName: 'Oktagon.cz',
      sourceUrl: 'https://www.oktagon.cz',
      sourceNote: 'Offiziell angekündigt',
      checkedAt: '2026-05-25 14:30',
      fighters: [
        { name: 'Sergei Pavlovich', birthDate: '1992-05-13', heightCm: 191, weightKg: 116 },
        { name: 'Alonzo Menifield', birthDate: '1987-10-18', heightCm: 183, weightKg: 93 }
      ]
    },
    {
      id: 'ufc-307-001',
      association: 'UFC',
      eventName: 'UFC 307: Matthews vs. Harris',
      date: new Date('2026-06-20'),
      time: '20:00 Uhr',
      location: 'Barclays Center, Brooklyn',
      weightClass: 'Weltergewicht',
      weightLimitKg: 77,
      status: 'Teilnehmer bestätigt',
      sourceName: 'MMA Junkie',
      sourceUrl: 'https://www.mmajunkie.com',
      sourceNote: 'Gerücht aus zuverl ässiger Quelle',
      checkedAt: '2026-05-25 14:30',
      fighters: [
        { name: 'Jake Matthews', birthDate: '1994-08-19', heightCm: 182, weightKg: 77 },
        { name: 'Carlston Harris', birthDate: '1987-07-09', heightCm: 183, weightKg: 77 }
      ]
    }
  ];

  /**
   * Der Constructor wird automatisch aufgerufen, wenn dieser Service erstellt wird
   * Hier könnten wir z.B. Daten von einer API laden
   */
  constructor(private http: HttpClient) { }

  /**
   * getAllFighters() - Gib eine Liste aller bekannten Kämpfer
   *
   * @returns Observable<string[]> - Eine Liste aller Kämpfer-Namen
   *
   * Beispiel-Benutzung:
   * this.fighterService.getAllFighters().subscribe(fighters => {
   *   console.log(fighters); // ['Song Yadong', 'Deiveson Figueiredo', ...]
   * });
   */
  getAllFighters(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiBaseUrl}/fighters`).pipe(
      // Backend liefert schon sortiert; sort() hier ist eine zusätzliche Sicherheit.
      map(fighters => fighters.sort()),
      catchError(() => of(Object.keys(fighterProfiles).sort()))
    );
  }

  /**
   * Lädt alle Fightcards vom Backend.
   * Die Startseite nutzt das, damit der Kampfkalender beim Öffnen frisch ist.
   */
  getAllFights(): Observable<Fight[]> {
    return this.http.get<Fight[]>(`${this.apiBaseUrl}/fights`).pipe(
      map(fights => fights.map(fight => this.hydrateFight(fight))),
      catchError(() => of([]))
    );
  }

  /**
   * searchFighters(searchTerm) - Suche nach Kämpfern, deren Name den Suchbegriff enthält
   *
   * @param searchTerm - Der Suchtext, z.B. "Song" oder "song"
   * @returns Observable<string[]> - Liste der gefundenen Kämpfer
   *
   * Die Suche ist:
   * - CASE INSENSITIVE: "SONG", "song", "Song" funktionieren alle
   * - PARTIAL MATCH: "son" findet "Song Yadong"
   *
   * Beispiel:
   * this.fighterService.searchFighters('song').subscribe(results => {
   *   console.log(results); // ['Song Yadong']
   * });
   */
  searchFighters(searchTerm: string): Observable<string[]> {
    // Mache den Suchbegriff klein (lowercase) für case-insensitive Suche
    const lowerSearchTerm = searchTerm.toLowerCase();

    return this.http.get<string[]>(`${this.apiBaseUrl}/fighters/search`, {
      params: { term: searchTerm }
    }).pipe(
      catchError(() => this.getAllFighters().pipe(
        // Behalte nur diejenigen, deren Name den Suchbegriff enthält.
        map(fighters => fighters.filter(fighter =>
          fighter.toLowerCase().includes(lowerSearchTerm)
        ))
      ))
    );
  }

  /**
   * getFighterDetails(name) - Gib die Detailinformationen eines Kämpfers
   *
   * @param name - Der Name des Kämpfers
   * @returns Observable<FighterProfile | undefined> - Die Details oder undefined
   *
   * Beispiel:
   * this.fighterService.getFighterDetails('Song Yadong').subscribe(fighter => {
   *   console.log(fighter);
   *   // { name: 'Song Yadong', birthDate: '1997-12-02', heightCm: 173, weightKg: 62 }
   * });
   */
  getFighterDetails(name: string): Observable<FighterProfile | undefined> {
    return this.http.get<FighterProfile>(`${this.apiBaseUrl}/fighters/${encodeURIComponent(name)}`).pipe(
      catchError(() => of(fighterProfiles[name]))
    );
  }

  /**
   * getFighterFights(fighterName) - Gib alle Kämpfe eines Kämpfers
   *
   * @param fighterName - Der Name des Kämpfers
   * @returns Observable<Fight[]> - Liste der zukünftigen Kämpfe
   *
   * Was macht die Funktion:
   * 1. Suche alle Kämpfe, wo dieser Kämpfer kämpft
   * 2. Filtere nur zukünftige Kämpfe (Datum > heute)
   * 3. Sortiere nach Datum (nächster Kampf zuerst)
   *
   * Beispiel:
   * this.fighterService.getFighterFights('Song Yadong').subscribe(fights => {
   *   console.log(fights); // Array mit all seinen Kämpfen
   * });
   */
  getFighterFights(fighterName: string): Observable<Fight[]> {
    return this.http.get<Fight[]>(`${this.apiBaseUrl}/fighters/${encodeURIComponent(fighterName)}/fights`).pipe(
      map(fights => fights.map(fight => this.hydrateFight(fight))),
      catchError(() => of(this.getFallbackFightsForFighter(fighterName)))
    );
  }

  /**
   * calculateAge(birthDate) - Berechne das Alter basierend auf dem Geburtsdatum
   *
   * @param birthDate - Geburtsdatum als String 'YYYY-MM-DD', z.B. '1997-12-02'
   * @returns number - Das aktuelle Alter in Jahren
   *
   * Warum brauchen wir das?
   * - Das Alter ändert sich jedes Jahr
   * - Mit dieser Funktion ist es immer aktuell
   *
   * Beispiel:
   * const age = this.fighterService.calculateAge('1997-12-02'); // 28 (bei 2026)
   */
  calculateAge(birthDate: string): number {
    // Konvertiere den String zum Date-Objekt
    const birth = new Date(birthDate);

    // Das heutige Datum
    const today = new Date();

    // Berechne die Differenz in Jahren
    let age = today.getFullYear() - birth.getFullYear();

    // Überprüfe, ob der Geburtstag dieses Jahr schon war
    const monthDifference = today.getMonth() - birth.getMonth();
    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birth.getDate())) {
      // Der Geburtstag ist noch nicht vorbei → ein Jahr weniger
      age--;
    }

    return age;
  }

  /**
   * JSON liefert date als String. Das Template und Sortierungen erwarten aber Date.
   */
  private hydrateFight(fight: Fight): Fight {
    return {
      ...fight,
      date: new Date(fight.date as unknown as string),
      result: fight.result ?? fightResults[fight.id]
    };
  }

  /**
   * Lokaler Fallback, falls das Backend beim Entwickeln nicht läuft.
   */
  private getFallbackFightsForFighter(fighterName: string): Fight[] {
    return this.mockFights
      .filter(fight => fight.fighters.some(fighter => fighter.name === fighterName))
      .map(fight => this.hydrateFight(fight))
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }
}
