// Injectable macht diese Klasse als Angular-Service verfügbar.
import { Injectable } from '@angular/core';

// HttpClient fragt das lokale Backend ab: /api/news, /api/news/:id, ...
import { HttpClient } from '@angular/common/http';

// Observable/of liefern Datenströme; of() ist der lokale Fallback.
import { Observable, of } from 'rxjs';

// catchError nutzt den Fallback, falls das Backend nicht erreichbar ist.
// map wandelt Datumsstrings aus JSON wieder in Date-Objekte um.
import { catchError, map } from 'rxjs/operators';

// News ist das Datenmodell für jeden Artikel.
import { News } from '../models/news.model';

@Injectable({
  // providedIn: 'root' bedeutet: ein gemeinsamer Service für die ganze App.
  providedIn: 'root'
})
export class NewsService {
  // Lokal läuft das Backend auf Port 3000.
  // Online kann derselbe Code /api auf der gleichen Domain verwenden.
  private readonly apiBaseUrl =
    window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
      ? 'http://localhost:3000/api'
      : '/api';

  /**
   * Demo-Daten für die lokale App.
   *
   * Bild-Hinweis:
   * - Externe URLs funktionieren schnell, sind aber abhängig von der Quelle.
   * - Für ein richtiges Projekt sind lokale, geprüfte Bilder stabiler:
   *   Beispiel: imageUrl: '/images/conor-mcgregor.webp'
   * - Bei echten Fighter-Fotos immer Lizenz, Quelle und Credit prüfen.
   * - Generierte Bilder sind eine gute Option für Symbolbilder, aber nicht
   *   für täuschend echte Bilder echter Personen.
   */
  private mockNews: News[] = [
    {
      id: '1',
      title: 'Conor McGregor: Comeback bleibt das große Thema',
      description: 'Conor McGregor und Michael Chandler halten die UFC-Gerüchteküche weiter warm.',
      content: 'Bei Conor McGregor dreht sich fast alles um Timing, Fitness und den richtigen Gegner. Michael Chandler bleibt sportlich ein naheliegender Name, weil sein Druckstil sofort Action verspricht. Noch wichtiger als der Hype ist aber die Frage, ob McGregor über mehrere Runden Explosivität und Defensive halten kann.',
      category: 'UFC',
      fighters: ['Conor McGregor', 'Michael Chandler'],
      imageUrl: '/images/octagon.png',
      imageAlt: 'MMA Report Cover',
      imageCredit: 'Lokale Editorial-Grafik',
      imageFit: 'contain',
      imagePosition: 'center center',
      source: 'FightNews Desk',
      author: 'Max Berger',
      publishedAt: new Date('2026-05-20'),
      readingTime: '3 min',
      location: 'Las Vegas',
      highlights: [
        'McGregor bleibt der größte Name im Comeback-Pool',
        'Chandler wäre stilistisch ein offensiver Gegner',
        'Die UFC müsste Risiko, Timing und Card-Größe abwägen'
      ],
      stats: [
        { label: 'Status', value: 'Gerücht' },
        { label: 'Fokus', value: 'Comeback' },
        { label: 'Gegner', value: 'Chandler' }
      ],
      url: 'https://www.ufc.com/news'
    },
    {
      id: '2',
      title: 'Islam Makhachev: Wer kann das Tempo brechen?',
      description: 'Islam Makhachev und Ilia Topuria stehen im Mittelpunkt der Leichtgewichts-Debatte.',
      content: 'Islam Makhachev kontrolliert Kämpfe oft schon vor dem ersten Takedown, weil Gegner auf seine Ringerandrohungen reagieren müssen. Ilia Topuria wäre als Boxer mit Power ein spannender Gegenpol. Der Schlüssel liegt im Raumgewinn: Wer zuerst das Zentrum nimmt, zwingt den anderen in seinen Plan.',
      category: 'UFC',
      fighters: ['Islam Makhachev', 'Ilia Topuria'],
      imageUrl: '/images/octagon.png',
      imageAlt: 'MMA Report Cover',
      imageCredit: 'Lokale Editorial-Grafik',
      imageFit: 'contain',
      imagePosition: 'center 28%',
      source: 'FightNews Desk',
      author: 'Lea Hoffmann',
      publishedAt: new Date('2026-05-19'),
      readingTime: '4 min',
      location: 'Abu Dhabi',
      highlights: [
        'Makhachevs Grappling diktiert oft die Distanz',
        'Topurias Boxen wäre die größte Gefahr im Stand',
        'Footwork entscheidet, ob der Kampf am Käfig landet'
      ],
      stats: [
        { label: 'Thema', value: 'Titelbild' },
        { label: 'Phase', value: 'Analyse' },
        { label: 'Stil', value: 'Grappling' }
      ],
      url: 'https://www.ufc.com/news'
    },
    {
      id: '3',
      title: 'Jon Jones und Tom Aspinall: Schwergewicht wartet',
      description: 'Die UFC-Schwergewichtsspitze bleibt eine der spannendsten offenen Geschichten.',
      content: 'Jon Jones bringt Erfahrung, Timing und Clinch-Kontrolle mit. Tom Aspinall steht für Tempo, Athletik und kurze Wege zum Finish. Genau deshalb wirkt diese Paarung so groß: Sie wäre nicht nur ein Titelkampf, sondern ein Generationentest im Schwergewicht.',
      category: 'UFC',
      fighters: ['Jon Jones', 'Tom Aspinall'],
      imageUrl: '/images/octagon.png',
      imageAlt: 'MMA Report Cover',
      imageCredit: 'Lokale Editorial-Grafik',
      imageFit: 'contain',
      imagePosition: 'center center',
      source: 'FightNews Desk',
      author: 'Max Berger',
      publishedAt: new Date('2026-05-17'),
      readingTime: '5 min',
      location: 'New York',
      highlights: [
        'Jones bringt die größere Erfahrung in Championship-Runden',
        'Aspinall hat Vorteile bei Tempo und Explosivität',
        'Die erste Runde wäre taktisch extrem wichtig'
      ],
      stats: [
        { label: 'Klasse', value: 'Heavy' },
        { label: 'Thema', value: 'Titel' },
        { label: 'Risiko', value: 'hoch' }
      ],
      url: 'https://www.ufc.com/news'
    },
    {
      id: '4',
      title: 'Oktagon: Karlos Vémola gegen Attila Végh bleibt ein Magnet',
      description: 'Karlos Vémola und Attila Végh liefern der Szene weiter Gesprächsstoff.',
      content: 'Kaum eine Oktagon-Rivalität zieht so konstant Aufmerksamkeit wie Vémola gegen Végh. Dabei geht es nicht nur um Namen, sondern auch um Stile: Druck, Clinch und Top-Control gegen Geduld, Distanzarbeit und den einen sauberen Treffer.',
      category: 'Oktagon',
      fighters: ['Karlos Vémola', 'Attila Végh'],
      imageUrl: '/images/octagon.png',
      imageAlt: 'European MMA Report Cover',
      imageCredit: 'Lokale Editorial-Grafik',
      imageFit: 'contain',
      imagePosition: 'center 34%',
      source: 'FightNews Desk',
      author: 'Stefan Klein',
      publishedAt: new Date('2026-05-16'),
      readingTime: '4 min',
      location: 'Prag',
      highlights: [
        'Die Rivalität lebt stark von Geschichte und Publikum',
        'Vémolas Druck kann Runden früh prägen',
        'Végh braucht Raum für klare Konter'
      ],
      stats: [
        { label: 'Liga', value: 'Oktagon' },
        { label: 'Thema', value: 'Rivalität' },
        { label: 'Stil', value: 'Clinch' }
      ],
      url: 'https://oktagonmma.com/en/news/'
    },
    {
      id: '5',
      title: 'Tyson Fury und Oleksandr Usyk: Details entscheiden alles',
      description: 'Im Schwergewicht sind Reichweite, Rhythmus und Ring-IQ wichtiger als rohe Power.',
      content: 'Tyson Fury kann Kämpfe mit Reichweite, Feints und Gewicht im Clinch zäh machen. Oleksandr Usyk lebt von Winkeln, Beinarbeit und kurzen Rhythmuswechseln. Je länger ein Duell dauert, desto mehr wird es zu einem Kampf um kleine Anpassungen zwischen den Runden.',
      category: 'Boxen',
      fighters: ['Tyson Fury', 'Oleksandr Usyk'],
      imageUrl: '/images/boxing-gloves.png',
      imageAlt: 'Boxing Report Cover',
      imageCredit: 'Lokale Editorial-Grafik',
      imageFit: 'contain',
      imagePosition: 'center center',
      source: 'FightNews Desk',
      author: 'Jonas Hartmann',
      publishedAt: new Date('2026-05-15'),
      readingTime: '5 min',
      location: 'London',
      highlights: [
        'Fury sucht Kontrolle über Reichweite und Clinch',
        'Usyk braucht Winkel und hohe Schlagfrequenz',
        'Rundenpausen können taktisch entscheidend sein'
      ],
      stats: [
        { label: 'Klasse', value: 'Heavy' },
        { label: 'Format', value: '12 Rd.' },
        { label: 'Fokus', value: 'Taktik' }
      ],
      url: 'https://www.boxingscene.com/'
    },
    {
      id: '6',
      title: 'Anthony Joshua und Deontay Wilder: Power bleibt das Verkaufsargument',
      description: 'Wenn Joshua und Wilder diskutiert werden, geht es sofort um Gefahr in jeder Sekunde.',
      content: 'Anthony Joshua hat die saubereren Kombinationen und kann über den Jab strukturieren. Deontay Wilder braucht manchmal nur eine Lücke für die rechte Hand. Genau diese Spannung macht das Matchup so einfach zu verstehen und so schwer vorherzusagen.',
      category: 'Boxen',
      fighters: ['Anthony Joshua', 'Deontay Wilder'],
      imageUrl: '/images/boxing-gloves.png',
      imageAlt: 'Boxing Report Cover',
      imageCredit: 'Lokale Editorial-Grafik',
      imageFit: 'contain',
      imagePosition: 'center 55%',
      source: 'FightNews Desk',
      author: 'Jonas Hartmann',
      publishedAt: new Date('2026-05-14'),
      readingTime: '4 min',
      location: 'Riad',
      highlights: [
        'Joshua punktet mit Struktur und Kombinationen',
        'Wilder bleibt jederzeit gefährlich',
        'Ein früher Knockdown würde den Kampf komplett drehen'
      ],
      stats: [
        { label: 'Klasse', value: 'Heavy' },
        { label: 'Thema', value: 'Power' },
        { label: 'Tempo', value: 'mittel' }
      ],
      url: 'https://www.boxingscene.com/'
    },
    {
      id: '7',
      title: 'Rico Verhoeven und Levi Rigters: Glory schaut nach vorn',
      description: 'Im Kickboxen stehen Erfahrung und neue Herausforderer zunehmend im Kontrast.',
      content: 'Rico Verhoeven bleibt die Referenz für konstante Kontrolle im Schwergewicht. Levi Rigters bringt frische Dynamik und mehr Risiko in Kombinationen. Für Glory ist genau diese Mischung wertvoll: bekannte Spitze, aber genug Bewegung für neue Geschichten.',
      category: 'Glory',
      fighters: ['Rico Verhoeven', 'Levi Rigters'],
      imageUrl: '/images/boxing-ring.png',
      imageAlt: 'Kickboxing Report Cover',
      imageCredit: 'Lokale Editorial-Grafik',
      imageFit: 'contain',
      imagePosition: 'center 32%',
      source: 'FightNews Desk',
      author: 'Nina Schulz',
      publishedAt: new Date('2026-05-13'),
      readingTime: '3 min',
      location: 'Rotterdam',
      highlights: [
        'Verhoeven kontrolliert Tempo und Distanz sehr stabil',
        'Rigters bringt mehr Risiko in Kombinationen',
        'Ein Titelkampf lebt vom Kontrast der Generationen'
      ],
      stats: [
        { label: 'Klasse', value: 'Heavy' },
        { label: 'Liga', value: 'Glory' },
        { label: 'Fokus', value: 'Titel' }
      ],
      url: 'https://www.glorykickboxing.com/news'
    },
    {
      id: '8',
      title: 'Jamal Ben Saddik und Antonio Plazibat: Druck gegen Explosivität',
      description: 'Bei Glory könnte diese Paarung sofort für ein hohes Anfangstempo sorgen.',
      content: 'Jamal Ben Saddik ist gefährlich, wenn er Gegner an die Seile schiebt und mit Volumen arbeitet. Antonio Plazibat ist explosiver in kurzen Momenten und kann aus halber Distanz schnell Schaden machen. Der Kampf würde wahrscheinlich nicht lange ruhig bleiben.',
      category: 'Glory',
      fighters: ['Jamal Ben Saddik', 'Antonio Plazibat'],
      imageUrl: '/images/boxing-ring.png',
      imageAlt: 'Kickboxing Report Cover',
      imageCredit: 'Lokale Editorial-Grafik',
      imageFit: 'contain',
      imagePosition: 'center 30%',
      source: 'FightNews Desk',
      author: 'Nina Schulz',
      publishedAt: new Date('2026-05-12'),
      readingTime: '3 min',
      location: 'Amsterdam',
      highlights: [
        'Ben Saddik profitiert von Druck und Reichweite',
        'Plazibat sucht explosive Fenster in der Mitte',
        'Körpertreffer könnten das Tempo früh beeinflussen'
      ],
      stats: [
        { label: 'Klasse', value: 'Heavy' },
        { label: 'Stil', value: 'Druck' },
        { label: 'Gefahr', value: 'KO' }
      ],
      url: 'https://www.glorykickboxing.com/news'
    },
    {
      id: '9',
      title: 'Canelo Alvarez: Mbilli ist kein einfacher Comeback-Kampf',
      description: 'Canelo Alvarez soll am 12. September in Riad gegen Christian Mbilli antreten.',
      content: 'Canelo bleibt der große Name, aber Mbilli bringt Druck, Physis und ein hohes Arbeitstempo mit. Für Canelo wird wichtig, ob er den Rhythmus früh kontrolliert und Mbilli mit Kontern vom wilden Vorwärtsgang abhält.',
      category: 'Boxen',
      fighters: ['Canelo Alvarez', 'Christian Mbilli'],
      imageUrl: '/images/boxing-gloves.png',
      imageAlt: 'Boxing Report Cover',
      imageCredit: 'Lokale Editorial-Grafik',
      imageFit: 'contain',
      imagePosition: 'center center',
      source: 'Sky Sports / FightNews Desk',
      author: 'Jonas Hartmann',
      publishedAt: new Date('2026-05-26'),
      readingTime: '4 min',
      location: 'Riad',
      highlights: [
        '12. September 2026 ist als Datum genannt',
        'Mbilli bringt hohen Druck im Supermittelgewicht',
        'Canelos Konter und Körpertreffer bleiben der Schlüssel'
      ],
      stats: [
        { label: 'Gewicht', value: '168 lb / 76 kg' },
        { label: 'Status', value: 'angekündigt' },
        { label: 'Ort', value: 'Riad' }
      ],
      url: 'https://www.skysports.com/boxing/news/12040/13544900/canelo-alvarez-mexican-superstar-will-return-on-september-12-to-fight-christian-mbilli-for-wbc-super-middleweight-championship'
    },
    {
      id: '10',
      title: 'Dmitry Bivol: Eifert ist Pflicht, nicht Kür',
      description: 'Bivol gegen Michael Eifert steht im Kalender und ist sportlich ein klarer Techniktest.',
      content: 'Dmitry Bivol gewinnt Kämpfe über Position, Distanz und Disziplin. Gegen Michael Eifert geht es weniger um Spektakel als um Kontrolle: Bivol muss sauber arbeiten, Eifert braucht Momente, in denen er ihn aus dem gewohnten Takt bringt.',
      category: 'Boxen',
      fighters: ['Dmitry Bivol', 'Michael Eifert'],
      imageUrl: '/images/boxing-gloves.png',
      imageAlt: 'Boxing Report Cover',
      imageCredit: 'Lokale Editorial-Grafik',
      imageFit: 'contain',
      imagePosition: 'center center',
      source: 'BoxingScene / FightNews Desk',
      author: 'Jonas Hartmann',
      publishedAt: new Date('2026-05-25'),
      readingTime: '3 min',
      location: 'Yekaterinburg',
      highlights: [
        'Bivol ist technisch einer der saubersten Boxer bei 175 lb',
        'Eifert muss Runden eng und unbequem machen',
        'Distanzkontrolle entscheidet den Kampf'
      ],
      stats: [
        { label: 'Klasse', value: 'Halbschwer' },
        { label: 'Limit', value: '175 lb / 79 kg' },
        { label: 'Quelle', value: 'BoxingScene' }
      ],
      url: 'https://www.boxingscene.com/schedule'
    },
    {
      id: '11',
      title: 'Islam Makhachev: Die Weltergewicht-Frage wird lauter',
      description: 'Islam Makhachev, Ian Machado Garry und Carlos Prates prägen die Titel-Debatte.',
      content: 'Nach dem Wechsel in Richtung Weltergewicht ist Makhachevs nächster Gegner ein großes Thema. Garry wirkt aus Ranking-Sicht logisch, während Carlos Prates mit seinem Finish-Hype sofort Aufmerksamkeit erzeugt. Für die App ist wichtig: Erst eintragen, wenn ein Kampf offiziell bestätigt ist.',
      category: 'UFC',
      fighters: ['Islam Makhachev', 'Ian Machado Garry', 'Carlos Prates'],
      imageUrl: '/images/octagon.png',
      imageAlt: 'MMA Report Cover',
      imageCredit: 'Lokale Editorial-Grafik',
      imageFit: 'contain',
      imagePosition: 'center 30%',
      source: 'UFC / FightNews Desk',
      author: 'Lea Hoffmann',
      publishedAt: new Date('2026-05-24'),
      readingTime: '4 min',
      location: 'UFC Welterweight',
      highlights: [
        'Makhachev bleibt der zentrale Name im Titelbild',
        'Prates erzeugt nach seinem Perth-Auftritt viel Druck',
        'Ohne offizielle Buchung bleibt es News, nicht Kampfkalender'
      ],
      stats: [
        { label: 'Status', value: 'Titelbild' },
        { label: 'Fokus', value: 'Weltergewicht' },
        { label: 'Risiko', value: 'Gerüchte trennen' }
      ],
      url: 'https://www.ufc.com/news/carlos-prates-wants-title-shot-over-everything-else-ufc-perth'
    },
    {
      id: '12',
      title: 'Carlos Prates: Der Hype ist jetzt Titel-relevant',
      description: 'Carlos Prates hat sich mit seinem Stil in die große UFC-Debatte geschlagen.',
      content: 'Prates ist gefährlich, weil er Druck nicht nur macht, sondern Gegner mit langen Treffern in Fehler zwingt. Sein Problem ist weniger Aufmerksamkeit als Timing: Wer bekommt zuerst den Titelkampf, Garry oder Prates?',
      category: 'UFC',
      fighters: ['Carlos Prates', 'Jack Della Maddalena', 'Islam Makhachev'],
      imageUrl: '/images/octagon.png',
      imageAlt: 'MMA Report Cover',
      imageCredit: 'Lokale Editorial-Grafik',
      imageFit: 'contain',
      imagePosition: 'center 42%',
      source: 'UFC / FightNews Desk',
      author: 'Lea Hoffmann',
      publishedAt: new Date('2026-05-23'),
      readingTime: '3 min',
      location: 'Perth',
      highlights: [
        'Prates bleibt einer der spannendsten Weltergewichte',
        'Sein Finish-Stil verkauft sich leicht',
        'Ranking und Timing entscheiden über den nächsten Schritt'
      ],
      stats: [
        { label: 'Klasse', value: 'Welter' },
        { label: 'Thema', value: 'Titelrennen' },
        { label: 'Name', value: 'Prates' }
      ],
      url: 'https://www.ufc.com/news/carlos-prates-wants-title-shot-over-everything-else-ufc-perth'
    },
    {
      id: '13',
      title: 'Kerim Engizek: Revanche gegen Jotko ist der Charaktertest',
      description: 'OKTAGON 91 bringt Engizek vs Jotko 2 in Köln.',
      content: 'Kerim Engizek bleibt einer der wichtigsten deutschen Namen im europäischen MMA. Die Revanche gegen Krzysztof Jotko ist deshalb mehr als ein Titelkampf: Engizek muss zeigen, dass er die erste Niederlage im direkten Duell taktisch beantworten kann.',
      category: 'Oktagon',
      fighters: ['Kerim Engizek', 'Krzysztof Jotko'],
      imageUrl: '/images/octagon.png',
      imageAlt: 'European MMA Report Cover',
      imageCredit: 'Lokale Editorial-Grafik',
      imageFit: 'contain',
      imagePosition: 'center 36%',
      source: 'OKTAGON / FightNews Desk',
      author: 'Stefan Klein',
      publishedAt: new Date('2026-05-22'),
      readingTime: '4 min',
      location: 'Köln',
      highlights: [
        'OKTAGON 91 ist für den 11. Juli 2026 angesetzt',
        'Engizek bleibt ein zentraler deutscher MMA-Name',
        'Jotko bringt UFC-Erfahrung und Grappling-Gefahr'
      ],
      stats: [
        { label: 'Klasse', value: 'Mittel' },
        { label: 'Ort', value: 'Köln' },
        { label: 'Status', value: 'bestätigt' }
      ],
      url: 'https://oktagonmma.com/cs/events/oktagon-91-cologne/'
    },
    {
      id: '14',
      title: 'Max Holzer: Deutschland hat den nächsten Namen',
      description: 'Max Holzer bleibt nach OKTAGON 88 ungeschlagen und rückt weiter in den Fokus.',
      content: 'Max Holzer ist interessant, weil er nicht nur gewinnt, sondern dabei zunehmend wie ein fertiger Main-Event-Fighter wirkt. Der Sieg gegen Khalid Taha war für seine Entwicklung wichtig: lokaler Druck, bekannter Gegner, klares Statement.',
      category: 'Oktagon',
      fighters: ['Max Holzer', 'Khalid Taha'],
      imageUrl: '/images/octagon.png',
      imageAlt: 'European MMA Report Cover',
      imageCredit: 'Lokale Editorial-Grafik',
      imageFit: 'contain',
      imagePosition: 'center 40%',
      source: 'OKTAGON / GE Globo',
      author: 'Stefan Klein',
      publishedAt: new Date('2026-05-21'),
      readingTime: '3 min',
      location: 'Hannover',
      highlights: [
        'Holzer blieb auch gegen Taha ungeschlagen',
        'Der Kampf war Main Event bei OKTAGON 88',
        'Für deutsche Fans ist Holzer ein Pflichtname'
      ],
      stats: [
        { label: 'Status', value: 'ungeschlagen' },
        { label: 'Klasse', value: 'Feder' },
        { label: 'Liga', value: 'OKTAGON' }
      ],
      url: 'https://ge.globo.com/combate/noticia/2026/05/16/max-holzer-atropela-khalid-taha-na-luta-principal-do-oktagon-88-e-se-mantem-invicto-no-mma.ghtml'
    },
    {
      id: '15',
      title: 'Bahram Rajabzadeh: Glorys 95-kg-Feld ist geladen',
      description: 'Bei GLORY COLLISION 9 steht Rajabzadeh in einem starken Halbschwergewichts-Feld.',
      content: 'Bahram Rajabzadeh ist der Typ Kämpfer, der eine Card sofort gefährlicher macht. Bei Glory ist sein Wert klar: Druck, Aggression und jederzeit die Chance, einen Kampf aus dem Nichts zu kippen.',
      category: 'Glory',
      fighters: ['Bahram Rajabzadeh', 'Mohamed Touchassie'],
      imageUrl: '/images/boxing-ring.png',
      imageAlt: 'Kickboxing Report Cover',
      imageCredit: 'Lokale Editorial-Grafik',
      imageFit: 'contain',
      imagePosition: 'center 30%',
      source: 'GLORY / FightNews Desk',
      author: 'Nina Schulz',
      publishedAt: new Date('2026-05-20'),
      readingTime: '3 min',
      location: 'Rotterdam',
      highlights: [
        'GLORY listet Rajabzadeh für Collision 9',
        'Das Feld bei 95 kg ist stark besetzt',
        'Rajabzadeh bleibt ein Action-Fighter'
      ],
      stats: [
        { label: 'Klasse', value: '95 kg' },
        { label: 'Event', value: 'Collision 9' },
        { label: 'Ort', value: 'Rotterdam' }
      ],
      url: 'https://glorykickboxing.com/events/collision-9'
    }
  ];

  // Angular stellt HttpClient automatisch bereit, weil provideHttpClient() in app.config.ts steht.
  constructor(private http: HttpClient) { }

  /**
   * Gibt alle News zurück.
   *
   * Wichtig:
   * - Beim Seitenaufruf fragt Angular /api/news.
   * - Das Backend aktualisiert seinen Cache, falls er älter als 12 Stunden ist.
   * - Wenn das Backend aus ist, fällt die App auf mockNews zurück.
   */
  getNews(): Observable<News[]> {
    return this.http.get<News[]>(`${this.apiBaseUrl}/news`).pipe(
      map(news => news.map(item => this.hydrateNews(item))),
      catchError(() => of(this.mockNews))
    );
  }

  /**
   * Sucht eine einzelne News anhand ihrer ID.
   */
  getNewsById(id: string): Observable<News | undefined> {
    return this.http.get<News>(`${this.apiBaseUrl}/news/${encodeURIComponent(id)}`).pipe(
      map(news => this.hydrateNews(news)),
      catchError(() => of(this.mockNews.find(n => n.id === id)))
    );
  }

  /**
   * Gibt nur die News einer bestimmten Kategorie zurück.
   */
  getNewsByCategory(category: 'UFC' | 'Oktagon' | 'Boxen' | 'Glory'): Observable<News[]> {
    return this.getNews().pipe(
      map(news => news.filter(n => n.category === category))
    );
  }

  /**
   * JSON kennt keine echten Date-Objekte.
   * Deshalb wandeln wir publishedAt nach dem HTTP-Request wieder zurück.
   */
  private hydrateNews(news: News): News {
    return {
      ...news,
      publishedAt: new Date(news.publishedAt as unknown as string)
    };
  }
}

