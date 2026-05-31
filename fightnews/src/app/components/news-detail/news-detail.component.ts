// Importiere wichtige Angular-Features
// Component: Decorator zum Erstellen einer Komponente
// OnInit: Interface für die Initialisierung
import { Component, OnInit } from '@angular/core';

// CommonModule erlaubt *ngIf, *ngFor, etc. im Template
import { CommonModule } from '@angular/common';

// Router-Features für Navigation
// ActivatedRoute: Lese die URL-Parameter
// Router: Navigiere zu anderen Seiten
import { ActivatedRoute, Router } from '@angular/router';

// Importiere den Service und das Modell
import { NewsService } from '../../services/news.service';
import { News } from '../../models/news.model';

/**
 * NewsDetailComponent - Die Detailseite einer News-Artikel
 *
 * Diese Komponente zeigt:
 * - Den vollständigen Artikel-Text
 * - Das Artikelbild
 * - Alle Meta-Informationen (Autor, Datum, Kategorie, etc.)
 * - Statistiken und Highlights
 *
 * Der Artikel wird basierend auf der URL geladen
 * URL-Beispiel: /news/1
 */
@Component({
  selector: 'app-news-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './news-detail.component.html',
  styleUrl: './news-detail.component.scss'
})
export class NewsDetailComponent implements OnInit {
  /**
   * news - Der aktuelle Artikel
   * undefined am Anfang, wird nach dem Laden gefüllt
   */
  news: News | undefined;

  /**
   * loading - Wird der Artikel gerade geladen?
   * true = zeige Loading-Text
   * false = zeige den Artikel
   */
  loading = true;

  /**
   * Constructor - wird automatisch aufgerufen
   *
   * Die Parameter werden von Angular automatisch bereitgestellt:
   * - ActivatedRoute: Für die URL-Parameter
   * - Router: Um zu navigieren
   * - NewsService: Um Artikel zu laden
   */
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private newsService: NewsService
  ) { }

  /**
   * ngOnInit läuft beim Öffnen der Detailseite.
   *
   * Ablauf:
   * 1. id aus der URL lesen, z.B. /news/3 -> id = "3"
   * 2. NewsService nach genau dieser News fragen
   * 3. loading ausschalten, damit das Template den Artikel zeigt
   */
  ngOnInit(): void {
    this.route.params.subscribe(params => {
      // params['id'] kommt aus der Route "news/:id".
      const id = params['id'];

      // Observable abonnieren: Sobald die News da ist, speichern wir sie lokal.
      this.newsService.getNewsById(id).subscribe(news => {
        this.news = news;
        this.loading = false;
      });
    });
  }

  /**
   * goBack bringt den Nutzer zurück zur Startseite.
   */
  goBack(): void {
    this.router.navigate(['/']);
  }

  /**
   * Liefert die CSS-Klasse für die Kategorie-Farbe.
   * Das Template setzt diese Klasse auf die Badge im Artikelbild.
   */
  getCategoryClass(): string {
    const categoryColors: Record<string, string> = {
      'UFC': 'category-ufc',
      'Oktagon': 'category-oktagon',
      'Boxen': 'category-boxen',
      'Glory': 'category-glory'
    };
    return this.news ? categoryColors[this.news.category] || 'category-default' : '';
  }
}

