/**
 * Beschreibt eine News-Karte.
 *
 * Das Interface ist der Vertrag zwischen Service, Liste, Karte und Detailansicht:
 * Jede Komponente weiß dadurch genau, welche Felder eine News besitzt.
 */
export interface News {
  // Eindeutige ID, z.B. für Detailseiten oder spätere API-Abfragen.
  id: string;

  // Haupttexte der Karte.
  title: string;
  description: string;
  content: string;

  // Kategorie steuert Filter und Badge-Farbe.
  category: 'UFC' | 'Oktagon' | 'Boxen' | 'Glory';

  // Namen der Kämpfer, die als kleine Labels angezeigt werden.
  fighters: string[];

  // Bilddaten bleiben bewusst direkt an der News:
  // So kann jede Karte ihr eigenes Motiv, ihren Credit und den Ausschnitt steuern.
  imageUrl: string;
  imageAlt: string;
  imageCredit: string;

  // cover = Bild füllt den Rahmen, kann aber angeschnitten werden.
  // contain = ganzes Bild sichtbar, dafür eventuell mit Randflächen.
  imageFit: 'cover' | 'contain';

  // Steuert den Bildausschnitt, z.B. "center 30%" oder "center center".
  imagePosition: string;

  // Metadaten, die in der Karte oder Detailansicht angezeigt werden.
  source: string;
  publishedAt: Date;
  author?: string;
  readingTime: string;
  location: string;

  // Detailinformationen für das geöffnete Modal.
  highlights: string[];
  stats: {
    label: string;
    value: string;
  }[];

  // Externer Link zur Quelle oder zu weiterführenden Informationen.
  url: string;
}
