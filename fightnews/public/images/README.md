# Bilder in dieser App

## Beste Lösung für dieses Projekt

Für eine Lern- oder Portfolio-App ist die sauberste Lösung:

1. Lokale Bilder in diesem Ordner speichern.
2. In `news.service.ts` dann `imageUrl: '/images/dateiname.webp'` eintragen.
3. In `imageCredit` festhalten, woher das Bild kommt und welche Lizenz gilt.

## Generierte oder gestaltete Bilder

Generierte Bilder oder selbst gestaltete Cover sind gut für Symbolbilder wie:

- MMA Report
- Boxing Report
- Kickboxing Report
- Arena-Stimmung

Sie sind nicht ideal für echte Personen wie Conor McGregor, weil ein generiertes Bild schnell wie ein echtes Foto wirken kann. Das wäre für News irreführend.

Aktuell nutzt die App lokale Editorial-Cover wie `mma-report.svg`, `boxing-report.svg` und `kickboxing-report.svg`.
Das ist bewusst keine offizielle Logo-Nutzung.

## Bilder von Quellen ziehen

Bilder direkt von Webseiten wie UFC, ESPN oder Google Bilder einzubinden ist meistens keine gute Idee. Auch wenn nur die URL genutzt wird, erscheint das Bild auf deiner Website. Dafür brauchst du in der Regel eine Lizenz oder Erlaubnis.

## Empfehlung

- Echte Fighter: Wikimedia Commons, offizielle Media-Kits oder selbst lizenzierte Bilder.
- Allgemeine Kampfsportbilder: eigene Bilder, Pexels/Unsplash oder generierte Symbolbilder.
- Produktiv: Bilder lokal speichern, damit sie stabil laden und nicht plötzlich verschwinden.
