// Importiere den Component-Decorator aus Angular
// Der @Component-Decorator definiert eine Angular-Komponente
import { Component } from '@angular/core';

// Importiere RouterOutlet - das ist ein spezielles Element, das routed Komponenten anzeigt
// Es funktioniert wie ein "Platzhalter" für Seiten, die vom Router angesteuert werden
import { RouterOutlet } from '@angular/router';

/**
 * AppComponent - Die Haupt-Komponente der Anwendung
 *
 * Das ist wie das "Gerüst" der ganzen App:
 * - Selector: 'app-root' ist der HTML-Tag <app-root></app-root> in der index.html
 * - standalone: true bedeutet, dass diese Komponente keine NgModule braucht (modernstes Angular)
 * - imports: [RouterOutlet] - wir brauchen RouterOutlet, um die Navigation zu unterstützen
 * - templateUrl: 'app.component.html' - die HTML-Datei für diese Komponente
 * - styleUrl: 'app.component.css' - die CSS-Datei für diese Komponente
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  // Der Titel der Anwendung - wird wahrscheinlich im Header angezeigt
  title = 'fightnews';
}
