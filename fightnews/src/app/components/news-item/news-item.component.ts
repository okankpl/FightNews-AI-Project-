// Importiere wichtige Angular-Funktionen
// Component: Decorator zum Erstellen einer Komponente
// HostListener: Lauscht auf Events wie 'Esc'-Taste
// Input: Ermöglicht es, Daten von der Parent-Komponente zu empfangen
// OnDestroy: Aufräum-Interface, wird aufgerufen wenn die Komponente gelöscht wird
import { Component, HostListener, Input, OnDestroy } from '@angular/core';

// CommonModule ermöglicht dir *ngIf, *ngFor, etc. im Template
import { CommonModule } from '@angular/common';

// Importiere das News-Modell, damit wir wissen, welche Daten wir erhalten
import { News } from '../../models/news.model';

/**
 * NewsItemComponent - Eine einzelne News-Karte
 *
 * Diese Komponente hat zwei "Modi":
 * 1. **Normal-Modus**: Klein, im Grid mit anderen Karten
 * 2. **Geöffnet-Modus**: Groß, als dunkles Modal in der Mitte des Bildschirms
 *
 * Die Karte kann:
 * - Geklickt werden, um sie zu öffnen
 * - Mit ESC-Taste geschlossen werden
 * - Ein Animations-Effekt beim Schließen wird gespielt
 * - Das Bild wird "lazy loaded" (nur wenn sichtbar)
 */
@Component({
  selector: 'app-news-item',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './news-item.component.html',
  styleUrl: './news-item.component.scss'
})
export class NewsItemComponent implements OnDestroy {
  /**
   * @Input() news - Die News-Daten von der Parent-Komponente
   *
   * Das ! (Non-null assertion) bedeutet: "Diese wird garantiert gesetzt"
   * Die Parent-Komponente MUSS diese Property setzen
   */
  @Input() news!: News;

  /**
   * isExpanded - Ist die Karte gerade als großes Modal geöffnet?
   * false = Kleine Karte im Grid
   * true = Großes Modal in der Bildschirmmitte
   */
  isExpanded = false;

  /**
   * isClosing - Wird gerade die Schließ-Animation gespielt?
   * true = Animation läuft, Modal wird bald entfernt
   * Wird benötigt, damit wir eine Schließ-Animation haben, bevor das Modal verschwindet
   */
  isClosing = false;

  /**
   * hasImageError - Ist das Bild fehlgeschlagen beim Laden?
   * true = Bild konnte nicht geladen werden, zeige Fallback-Text
   * false = Bild lädt oder ist geladen
   */
  hasImageError = false;

  /**
   * closeTimer - Speichert den Timer für die Schließ-Animation
   * ReturnType<typeof setTimeout> = Das ist der Typ eines Timers
   * Wir speichern das, damit wir den Timer unterbrechen können, wenn die Karte erneut geöffnet wird
   */
  private closeTimer?: ReturnType<typeof setTimeout>;

  /**
   * Öffnet die Karte als zentriertes Modal.
   *
   * Die Karte wird groß in der Mitte des Bildschirms angezeigt.
   * stopPropagation verhindert, dass Klicks auf Buttons die Karte auch öffnen.
   */
  openExpanded(event?: Event): void {
    event?.stopPropagation();
    clearTimeout(this.closeTimer);
    this.isClosing = false;
    this.isExpanded = true;
  }

  /**
   * Schließt das Modal mit Animations-Effekt.
   *
   * Die Karte wird nicht sofort entfernt, damit die CSS-Fade-Out Animation spielen kann.
   * Nach 180ms wird das Modal dann aus dem DOM entfernt.
   */
  closeExpanded(event?: Event): void {
    event?.stopPropagation();

    if (!this.isExpanded || this.isClosing) {
      return;
    }

    this.isClosing = true;
    this.closeTimer = setTimeout(() => {
      this.isExpanded = false;
      this.isClosing = false;
    }, 180);
  }

  /**
   * Wird vom Details-Button benutzt.
   * Wenn die Karte offen ist, wird sie geschlossen, sonst geöffnet.
   */
  toggleExpanded(event?: Event): void {
    this.isExpanded ? this.closeExpanded(event) : this.openExpanded(event);
  }

  /**
   * Macht die Karte auch per Tastatur bedienbar.
   *
   * Enter und Leertaste sind typische Tasten zum Aktivieren eines klickbaren Elements.
   */
  handleKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.toggleExpanded();
    }
  }

  /**
   * Escape schließt das Modal, egal wo der Fokus gerade ist.
   */
  @HostListener('document:keydown.escape')
  closeOnEscape(): void {
    this.closeExpanded();
  }

  /**
   * Fehlerbehandlung für externe Bilder.
   *
   * Wenn ein Bild nicht lädt (z.B. wegen Lizenz oder Netzwerkfehler),
   * wird das <img>-Tag ausgeblendet und nur die dunkle Fallback-Fläche angezeigt.
   */
  onImageError(): void {
    this.hasImageError = true;
  }

  /**
   * Die Quellen-Links sollen sich öffnen, ohne gleichzeitig die Karte umzuschalten.
   */
  onExternalLinkClick(event: Event): void {
    event.stopPropagation();
  }

  /**
   * Gibt die CSS-Klasse für die Kategorie-Farbe zurück.
   */
  getCategoryClass(): string {
    const categoryColors: Record<string, string> = {
      'UFC': 'category-ufc',
      'Oktagon': 'category-oktagon',
      'Boxen': 'category-boxen',
      'Glory': 'category-glory'
    };
    return categoryColors[this.news.category] || 'category-default';
  }

  /**
   * Gibt das Icon-Symbol zur Kategorie zurück.
   *
   * Nutzt die neuen PNG-Bilder (Oktagon für UFC/Oktagon, Ring für Boxen/Glory).
   */
  getCategoryIconUrl(): string {
    const categoryIcons: Record<string, string> = {
      'UFC': '/images/octagon.png',
      'Oktagon': '/images/octagon.png',
      'Boxen': '/images/boxing-ring.png',
      'Glory': '/images/boxing-ring.png'
    };
    return categoryIcons[this.news.category] || '/images/octagon.png';
  }

  /**
   * Räumt den Timer auf, falls Angular die Komponente entfernt.
   */
  ngOnDestroy(): void {
    clearTimeout(this.closeTimer);
  }
}
