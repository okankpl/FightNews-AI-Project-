/**
 * FighterProfile - Profil-Informationen eines Kämpfers
 *
 * Warum "Profile" und nicht "Fighter"?
 * - Ein Fighter ist eine Person, die kämpft
 * - Das Profil sind die Detail-Infos: Größe, Gewicht, Alter, Foto
 *
 * Warum birthDate statt age?
 * - Das Alter würde schnell veralten (müsste jedes Jahr aktualisiert werden)
 * - Mit birthDate können wir das Alter jederzeit neu berechnen
 * - Beispiel: birthDate '1997-12-02' → wir können immer sein aktuelles Alter berechnen
 *
 * Das ? bedeutet "optional" - der Feld muss nicht immer gesetzt sein
 */
export interface FighterProfile {
  // Der volle Name des Kämpfers
  name: string;

  // Geburtsdatum als String, z.B. '1997-12-02'
  // Optional, weil wir nicht immer das Alter kennen
  birthDate?: string;

  // Größe in Zentimetern, z.B. 173
  // Optional, weil nicht alle Kämpfer ihre Größe teilen
  heightCm?: number;

  // Kampfgewicht in Kilogramm, z.B. 62
  // Optional, kann variieren je nach Gewichtsklasse
  weightKg?: number;

  // URL zum Profilfoto des Kämpfers
  // Optional, weil wir nicht für alle Kämpfer ein Foto haben
  imageUrl?: string;
}

export interface FightResult {
  winnerName?: string;
  method: string;
  round?: number;
  time?: string;
  note?: string;
}

/**
 * Fight - Ein einzelner Kampf im Kalender
 *
 * Das Interface beschreibt: "Wer kämpft gegen wen, wann und wo?"
 *
 * Beispiel:
 * - Kämpfer 1 vs Kämpfer 2
 * - Bei der UFC
 * - Am 15.06.2026 um 20:00 Uhr
 * - In Las Vegas
 * - Im Federgewicht (bis 66 kg)
 */
export interface Fight {
  // Eine eindeutige ID für diesen Kampf (z.B. 'ufc-305-001')
  // Wird verwendet, um diesen Kampf später wieder zu finden
  id: string;

  // Welche Organisation veranstaltet den Kampf?
  // Die vier Optionen sind: UFC, Oktagon, Boxen, Glory
  association: 'UFC' | 'Oktagon' | 'Boxen' | 'Glory';

  // Name des Events, z.B. 'UFC 305: Adesanya vs. Suarez'
  eventName: string;

  // Datum des Kampfes als Date-Objekt
  date: Date;

  // Uhrzeit als Text, z.B. '20:00 Uhr'
  time: string;

  // Ort des Kampfes, z.B. 'T-Mobile Arena, Las Vegas'
  location: string;

  // Gewichtsklasse, z.B. 'Federgewicht', 'Leichtgewicht'
  weightClass: string;

  // Das Gewichtslimit für diese Klasse in kg, z.B. 66 kg
  // Optional, weil unterschiedliche Organisationen unterschiedliche Limits haben
  weightLimitKg?: number;

  // Ist der Kampf bestätigt oder nur in Gerüchten?
  // 'Bestätigt' = offiziell angekündigt
  // 'Teilnehmer bestätigt' = einer der Kämpfer hat es bestätigt, aber nicht official
  status: 'Bestätigt' | 'Teilnehmer bestätigt';

  // Wo haben wir diese Information hergefunden?
  // z.B. 'UFC.com', 'MMA Junkie', 'Twitter'
  sourceName: string;

  // Link zur Quelle
  sourceUrl: string;

  // Zusätzliche Notizen zur Quelle, z.B. "Gerücht aus zuverlässiger Quelle"
  sourceNote: string;

  // Wann haben wir diese Information zuletzt überprüft?
  // z.B. '2026-05-25 14:30'
  checkedAt: string;

  // Die beiden Kämpfer: [Kämpfer 1, Kämpfer 2]
  // Das Feld ist ein Tuple mit genau 2 Elementen
  fighters: [FighterProfile, FighterProfile];

  result?: FightResult;
}
