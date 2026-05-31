import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NewsService } from '../../services/news.service';
import { FighterService } from '../../services/fighter.service';
import { News } from '../../models/news.model';
import { Fight, FighterProfile } from '../../models/fight.model';
import { fighterProfiles } from '../../data/fighter-profiles.data';
import { fightResults } from '../../data/fight-results.data';
import { NewsItemComponent } from '../news-item/news-item.component';

type FightCardView = {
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

// Hier werden spaeter lizenzierte oder selbst gepflegte Fighter-Fotos zentral verbunden.
// Wichtig: Die App hotlinkt bewusst nicht direkt von Tapology/News-Seiten, weil das
// rechtlich und technisch unsauber sein kann. Lege echte Bilder unter public/fighters ab.
const fighterImageMap: Record<string, string> = {
  // Beispiel, sobald du eine lizenzierte Datei hast:
  // 'Canelo Alvarez': '/fighters/canelo-alvarez.webp'
};

/**
 * Zeigt die komplette News-Übersicht.
 *
 * Diese Komponente hält zwei Ansichten:
 * 1. News
 * 2. Kampfkalender als aufklappbare Fightcards
 */
@Component({
  selector: 'app-news-list',
  standalone: true,
  imports: [CommonModule, FormsModule, NewsItemComponent],
  templateUrl: './news-list.component.html',
  styleUrl: './news-list.component.scss'
})
export class NewsListComponent implements OnInit {
  // Aktiver Reiter: Entweder die News-Karten oder der Kampfkalender.
  activeTab: 'news' | 'fights' = 'news';

  // Enthält alle News, die vom Service kommen.
  news: News[] = [];

  // Enthält nur die News, die nach dem aktuellen Filter sichtbar sein sollen.
  filteredNews: News[] = [];

  // Enthält bestätigte Kämpfe aus geprüften Quellen.
  // Wichtig: Gerüchte werden hier bewusst nicht eingetragen.
  fights: Fight[] = [
    {
      id: 'ufc-song-figueiredo',
      association: 'UFC',
      eventName: 'UFC Fight Night: Song vs Figueiredo',
      date: new Date('2026-05-30'),
      time: '07:00 EDT',
      location: 'Galaxy Arena, Macao',
      weightClass: 'Bantamgewicht',
      weightLimitKg: 61,
      status: 'Bestätigt',
      sourceName: 'UFC Event Page',
      sourceUrl: 'https://www.ufc.com/event/ufc-fight-night-may-30-2026?page=1',
      sourceNote: 'UFC listet Datum, Uhrzeit, Ort und Main Event. Fighterdaten aus UFC-Profilen und ESPN-Fightcenter gegengecheckt.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Song Yadong', heightCm: 173, weightKg: 62 },
        { name: 'Deiveson Figueiredo', heightCm: 165, weightKg: 63 }
      ]
    },
    {
      id: 'ufc-zhang-menifield',
      association: 'UFC',
      eventName: 'UFC Fight Night: Song vs Figueiredo',
      date: new Date('2026-05-30'),
      time: '07:00 EDT',
      location: 'Galaxy Arena, Macao',
      weightClass: 'Halbschwergewicht',
      weightLimitKg: 93,
      status: 'Bestätigt',
      sourceName: 'UFC Event Page',
      sourceUrl: 'https://www.ufc.com/event/ufc-fight-night-may-30-2026?page=1',
      sourceNote: 'UFC listet Zhang vs Menifield auf der Main Card. Fighterdaten aus offiziellen UFC-Profilen.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Zhang Mingyang', heightCm: 188, weightKg: 93 },
        { name: 'Alonzo Menifield', heightCm: 183, weightKg: 93 }
      ]
    },
    {
      id: 'ufc-pavlovich-teixeira',
      association: 'UFC',
      eventName: 'UFC Fight Night: Song vs Figueiredo',
      date: new Date('2026-05-30'),
      time: '07:00 EDT',
      location: 'Galaxy Arena, Macao',
      weightClass: 'Schwergewicht',
      weightLimitKg: 120,
      status: 'Bestätigt',
      sourceName: 'UFC Event Page',
      sourceUrl: 'https://www.ufc.com/event/ufc-fight-night-may-30-2026?page=1',
      sourceNote: 'UFC listet Pavlovich vs Teixeira auf der Main Card. Fighterdaten aus offiziellen UFC-Profilen.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Sergei Pavlovich', heightCm: 191, weightKg: 116 },
        { name: 'Tallison Teixeira', heightCm: 201, weightKg: 117 }
      ]
    },
    {
      id: 'ufc-asakura-smotherman',
      association: 'UFC',
      eventName: 'UFC Fight Night: Song vs Figueiredo',
      date: new Date('2026-05-30'),
      time: '07:00 EDT',
      location: 'Galaxy Arena, Macao',
      weightClass: 'Bantamgewicht',
      weightLimitKg: 61,
      status: 'Bestätigt',
      sourceName: 'UFC Event Page',
      sourceUrl: 'https://www.ufc.com/event/ufc-fight-night-may-30-2026?page=1',
      sourceNote: 'UFC listet Asakura vs Smotherman auf der Main Card. Fighterdaten aus offiziellen UFC-Profilen.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Kai Asakura', heightCm: 173, weightKg: 57 },
        { name: 'Cameron Smotherman', heightCm: 175, weightKg: 68 }
      ]
    },
    {
      id: 'ufc-matthews-harris',
      association: 'UFC',
      eventName: 'UFC Fight Night: Song vs Figueiredo',
      date: new Date('2026-05-30'),
      time: '07:00 EDT',
      location: 'Galaxy Arena, Macao',
      weightClass: 'Weltergewicht',
      weightLimitKg: 77,
      status: 'Bestätigt',
      sourceName: 'UFC Event Page',
      sourceUrl: 'https://www.ufc.com/event/ufc-fight-night-may-30-2026?page=1',
      sourceNote: 'UFC listet Matthews vs Harris auf der Main Card. Fighterdaten aus Profil-Cache und ESPN/UFC gegengecheckt.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Jake Matthews', weightKg: 77 },
        { name: 'Carlston Harris', weightKg: 77 }
      ]
    },
    {
      id: 'ufc-perez-sumudaerji',
      association: 'UFC',
      eventName: 'UFC Fight Night: Song vs Figueiredo',
      date: new Date('2026-05-30'),
      time: '07:00 EDT',
      location: 'Galaxy Arena, Macao',
      weightClass: 'Fliegengewicht',
      weightLimitKg: 57,
      status: 'Bestätigt',
      sourceName: 'UFC Event Page',
      sourceUrl: 'https://www.ufc.com/event/ufc-fight-night-may-30-2026?page=1',
      sourceNote: 'UFC listet Perez vs Sumudaerji auf der Main Card. Fighterdaten aus offiziellen UFC-Profilen.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Alex Perez', heightCm: 168, weightKg: 58 },
        { name: 'Sumudaerji', heightCm: 173, weightKg: 57 }
      ]
    },
    {
      id: 'ufc-yisaklee-dias',
      association: 'UFC',
      eventName: 'UFC Fight Night: Song vs Figueiredo',
      date: new Date('2026-05-30'),
      time: '04:00 EDT',
      location: 'Galaxy Arena, Macao',
      weightClass: 'Mittelgewicht',
      weightLimitKg: 84,
      status: 'Bestätigt',
      sourceName: 'UFC Event Page',
      sourceUrl: 'https://www.ufc.com/event/ufc-fight-night-may-30-2026?page=1',
      sourceNote: 'UFC listet Yi Sak Lee vs Luis Felipe Dias auf den Prelims; Startzeit laut UFC-Eventseite.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Yi Sak Lee', weightKg: 84 },
        { name: 'Luis Felipe Dias', weightKg: 84 }
      ]
    },
    {
      id: 'ufc-ding-henrique',
      association: 'UFC',
      eventName: 'UFC Fight Night: Song vs Figueiredo',
      date: new Date('2026-05-30'),
      time: '04:00 EDT',
      location: 'Galaxy Arena, Macao',
      weightClass: 'Weltergewicht',
      weightLimitKg: 77,
      status: 'Bestätigt',
      sourceName: 'UFC Event Page',
      sourceUrl: 'https://www.ufc.com/event/ufc-fight-night-may-30-2026?page=1',
      sourceNote: 'UFC listet Ding Meng vs José Henrique auf den Prelims; Startzeit laut UFC-Eventseite.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Ding Meng', weightKg: 77 },
        { name: 'José Henrique', weightKg: 77 }
      ]
    },
    {
      id: 'ufc-aoriqileng-haddon',
      association: 'UFC',
      eventName: 'UFC Fight Night: Song vs Figueiredo',
      date: new Date('2026-05-30'),
      time: '04:00 EDT',
      location: 'Galaxy Arena, Macao',
      weightClass: 'Bantamgewicht',
      weightLimitKg: 61,
      status: 'Bestätigt',
      sourceName: 'UFC Event Page',
      sourceUrl: 'https://www.ufc.com/event/ufc-fight-night-may-30-2026?page=1',
      sourceNote: 'UFC listet Aoriqileng vs Haddon auf den Prelims. Fighterdaten aus offiziellen UFC-Profilen.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Aoriqileng', heightCm: 170, weightKg: 61 },
        { name: 'Cody Haddon', heightCm: 170, weightKg: 61 }
      ]
    },
    {
      id: 'ufc-tsuruya-gurule',
      association: 'UFC',
      eventName: 'UFC Fight Night: Song vs Figueiredo',
      date: new Date('2026-05-30'),
      time: '04:00 EDT',
      location: 'Galaxy Arena, Macao',
      weightClass: 'Fliegengewicht',
      weightLimitKg: 57,
      status: 'Bestätigt',
      sourceName: 'UFC Event Page',
      sourceUrl: 'https://www.ufc.com/event/ufc-fight-night-may-30-2026?page=1',
      sourceNote: 'UFC listet Rei Tsuruya vs Luis Gurule auf den Prelims; Startzeit laut UFC-Eventseite.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Rei Tsuruya', weightKg: 57 },
        { name: 'Luis Gurule', weightKg: 57 }
      ]
    },
    {
      id: 'ufc-hill-xiong',
      association: 'UFC',
      eventName: 'UFC Fight Night: Song vs Figueiredo',
      date: new Date('2026-05-30'),
      time: '04:00 EDT',
      location: 'Galaxy Arena, Macao',
      weightClass: 'Strohgewicht',
      weightLimitKg: 52,
      status: 'Bestätigt',
      sourceName: 'UFC Event Page',
      sourceUrl: 'https://www.ufc.com/event/ufc-fight-night-may-30-2026?page=1',
      sourceNote: 'UFC listet Angela Hill vs Xiong Jingnan auf den Prelims; Startzeit laut UFC-Eventseite.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Angela Hill', weightKg: 52 },
        { name: 'Jingnan Xiong', weightKg: 52 }
      ]
    },
    {
      id: 'ufc-zhu-vera',
      association: 'UFC',
      eventName: 'UFC Fight Night: Song vs Figueiredo',
      date: new Date('2026-05-30'),
      time: '04:00 EDT',
      location: 'Galaxy Arena, Macao',
      weightClass: 'Federgewicht',
      weightLimitKg: 66,
      status: 'Bestätigt',
      sourceName: 'UFC Event Page',
      sourceUrl: 'https://www.ufc.com/event/ufc-fight-night-may-30-2026?page=1',
      sourceNote: 'UFC listet Zhu Kangjie vs Rodrigo Vera auf den Prelims; Startzeit laut UFC-Eventseite.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Zhu Kangjie', weightKg: 66 },
        { name: 'Rodrigo Vera', weightKg: 66 }
      ]
    },
    {
      id: 'ufc-lookboonmee-amorim',
      association: 'UFC',
      eventName: 'UFC Fight Night: Song vs Figueiredo',
      date: new Date('2026-05-30'),
      time: '04:00 EDT',
      location: 'Galaxy Arena, Macao',
      weightClass: 'Strohgewicht',
      weightLimitKg: 52,
      status: 'Bestätigt',
      sourceName: 'UFC Event Page',
      sourceUrl: 'https://www.ufc.com/event/ufc-fight-night-may-30-2026?page=1',
      sourceNote: 'UFC listet Lookboonmee vs Amorim auf den Prelims. Fighterdaten aus offiziellen UFC-Profilen.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Loma Lookboonmee', heightCm: 155, weightKg: 52 },
        { name: 'Jaqueline Amorim', heightCm: 160, weightKg: 53 }
      ]
    },
    {
      id: 'ufc-muhammad-bonfim',
      association: 'UFC',
      eventName: 'UFC Fight Night: Muhammad vs Bonfim',
      date: new Date('2026-06-06'),
      time: '20:00 EDT',
      location: 'Meta APEX, Las Vegas, USA',
      weightClass: 'Weltergewicht',
      weightLimitKg: 77,
      status: 'Bestätigt',
      sourceName: 'UFC Event Page',
      sourceUrl: 'https://www.ufc.com/event/ufc-fight-night-june-06-2026',
      sourceNote: 'UFC listet Datum, Uhrzeit, Ort und Main Event.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Belal Muhammad', heightCm: 180, weightKg: 77 },
        { name: 'Gabriel Bonfim', heightCm: 185, weightKg: 77 }
      ]
    },
    {
      id: 'ufc-allen-shahbazyan',
      association: 'UFC',
      eventName: 'UFC Fight Night: Muhammad vs Bonfim',
      date: new Date('2026-06-06'),
      time: '20:00 EDT',
      location: 'Meta APEX, Las Vegas, USA',
      weightClass: 'Mittelgewicht',
      weightLimitKg: 84,
      status: 'Bestätigt',
      sourceName: 'UFC Event Page',
      sourceUrl: 'https://www.ufc.com/event/ufc-fight-night-june-06-2026',
      sourceNote: 'UFC führt Allen vs Shahbazyan auf der Fight Card.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Brendan Allen', weightKg: 84 },
        { name: 'Edmen Shahbazyan', weightKg: 84 }
      ]
    },
    {
      id: 'ufc-mitchell-henry',
      association: 'UFC',
      eventName: 'UFC Fight Night: Muhammad vs Bonfim',
      date: new Date('2026-06-06'),
      time: '20:00 EDT',
      location: 'Meta APEX, Las Vegas, USA',
      weightClass: 'Bantamgewicht',
      weightLimitKg: 61,
      status: 'Bestätigt',
      sourceName: 'UFC Event Page',
      sourceUrl: 'https://www.ufc.com/event/ufc-fight-night-june-06-2026',
      sourceNote: 'UFC listet Mitchell vs Henry auf der Fight Card.',
      checkedAt: '27.05.2026',
      fighters: [
        { name: 'Bryce Mitchell', weightKg: 61 },
        { name: 'Victor Henry', weightKg: 61 }
      ]
    },
    {
      id: 'ufc-baraniewski-elekana',
      association: 'UFC',
      eventName: 'UFC Fight Night: Muhammad vs Bonfim',
      date: new Date('2026-06-06'),
      time: '20:00 EDT',
      location: 'Meta APEX, Las Vegas, USA',
      weightClass: 'Halbschwergewicht',
      weightLimitKg: 93,
      status: 'Bestätigt',
      sourceName: 'UFC Event Page',
      sourceUrl: 'https://www.ufc.com/event/ufc-fight-night-june-06-2026',
      sourceNote: 'UFC listet Iwo Baraniewski vs Billy Elekana auf der Fight Card.',
      checkedAt: '27.05.2026',
      fighters: [
        { name: 'Iwo Baraniewski', weightKg: 93 },
        { name: 'Billy Elekana', weightKg: 93 }
      ]
    },
    {
      id: 'ufc-rodriguez-schnell',
      association: 'UFC',
      eventName: 'UFC Fight Night: Muhammad vs Bonfim',
      date: new Date('2026-06-06'),
      time: '20:00 EDT',
      location: 'Meta APEX, Las Vegas, USA',
      weightClass: 'Fliegengewicht',
      weightLimitKg: 57,
      status: 'Bestätigt',
      sourceName: 'UFC Event Page',
      sourceUrl: 'https://www.ufc.com/event/ufc-fight-night-june-06-2026',
      sourceNote: 'UFC listet Imanol Rodriguez vs Matt Schnell auf der Fight Card.',
      checkedAt: '27.05.2026',
      fighters: [
        { name: 'Imanol Rodriguez', weightKg: 57 },
        { name: 'Matt Schnell', weightKg: 57 }
      ]
    },
    {
      id: 'ufc-silva-chairez',
      association: 'UFC',
      eventName: 'UFC Fight Night: Muhammad vs Bonfim',
      date: new Date('2026-06-06'),
      time: '20:00 EDT',
      location: 'Meta APEX, Las Vegas, USA',
      weightClass: 'Fliegengewicht',
      weightLimitKg: 57,
      status: 'Bestätigt',
      sourceName: 'UFC Event Page',
      sourceUrl: 'https://www.ufc.com/event/ufc-fight-night-june-06-2026',
      sourceNote: 'UFC listet Bruno Silva vs Edgar Chairez auf der Fight Card.',
      checkedAt: '27.05.2026',
      fighters: [
        { name: 'Bruno Silva', weightKg: 57 },
        { name: 'Edgar Chairez', weightKg: 57 }
      ]
    },
    {
      id: 'ufc-ziam-nolan',
      association: 'UFC',
      eventName: 'UFC Fight Night: Muhammad vs Bonfim',
      date: new Date('2026-06-06'),
      time: '17:00 EDT',
      location: 'Meta APEX, Las Vegas, USA',
      weightClass: 'Leichtgewicht',
      weightLimitKg: 70,
      status: 'Bestätigt',
      sourceName: 'UFC Event Page',
      sourceUrl: 'https://www.ufc.com/event/ufc-fight-night-june-06-2026',
      sourceNote: 'UFC listet Fares Ziam vs Tom Nolan auf der Fight Card.',
      checkedAt: '27.05.2026',
      fighters: [
        { name: 'Fares Ziam', weightKg: 70 },
        { name: 'Tom Nolan', weightKg: 70 }
      ]
    },
    {
      id: 'ufc-souza-carnelossi',
      association: 'UFC',
      eventName: 'UFC Fight Night: Muhammad vs Bonfim',
      date: new Date('2026-06-06'),
      time: '17:00 EDT',
      location: 'Meta APEX, Las Vegas, USA',
      weightClass: 'Strohgewicht',
      weightLimitKg: 52,
      status: 'Bestätigt',
      sourceName: 'UFC Event Page',
      sourceUrl: 'https://www.ufc.com/event/ufc-fight-night-june-06-2026',
      sourceNote: 'UFC listet Ketlen Souza vs Ariane Carnelossi auf der Fight Card.',
      checkedAt: '27.05.2026',
      fighters: [
        { name: 'Ketlen Souza', weightKg: 52 },
        { name: 'Ariane Carnelossi', weightKg: 52 }
      ]
    },
    {
      id: 'ufc-cachoeira-chandler',
      association: 'UFC',
      eventName: 'UFC Fight Night: Muhammad vs Bonfim',
      date: new Date('2026-06-06'),
      time: '17:00 EDT',
      location: 'Meta APEX, Las Vegas, USA',
      weightClass: 'Bantamgewicht',
      weightLimitKg: 61,
      status: 'Bestätigt',
      sourceName: 'UFC Event Page',
      sourceUrl: 'https://www.ufc.com/event/ufc-fight-night-june-06-2026',
      sourceNote: 'UFC listet Priscila Cachoeira vs Chelsea Chandler auf der Fight Card.',
      checkedAt: '27.05.2026',
      fighters: [
        { name: 'Priscila Cachoeira', weightKg: 61 },
        { name: 'Chelsea Chandler', weightKg: 61 }
      ]
    },
    {
      id: 'ufc-chaves-duben',
      association: 'UFC',
      eventName: 'UFC Fight Night: Muhammad vs Bonfim',
      date: new Date('2026-06-06'),
      time: '17:00 EDT',
      location: 'Meta APEX, Las Vegas, USA',
      weightClass: 'Fliegengewicht',
      weightLimitKg: 57,
      status: 'Bestätigt',
      sourceName: 'UFC Event Page',
      sourceUrl: 'https://www.ufc.com/event/ufc-fight-night-june-06-2026',
      sourceNote: 'UFC listet Jeisla Chaves vs Yuneisy Duben auf der Fight Card.',
      checkedAt: '27.05.2026',
      fighters: [
        { name: 'Jeisla Chaves', weightKg: 57 },
        { name: 'Yuneisy Duben', weightKg: 57 }
      ]
    },
    {
      id: 'oktagon-89-main',
      association: 'Oktagon',
      eventName: 'OKTAGON 89: Severino vs Zhumagulov',
      date: new Date('2026-06-06'),
      time: 'nicht angegeben',
      location: 'TIPOS ARÉNA, Bratislava',
      weightClass: 'Main Event',
      status: 'Bestätigt',
      sourceName: 'OKTAGON Events',
      sourceUrl: 'https://oktagonmma.com/en/events/',
      sourceNote: 'OKTAGON listet Eventname, Datum und Ort.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Igor Severino' },
        { name: 'Zhalgas Zhumagulov' }
      ]
    },
    {
      id: 'oktagon-89-todev-buday',
      association: 'Oktagon',
      eventName: 'OKTAGON 89: Severino vs Zhumagulov',
      date: new Date('2026-06-06'),
      time: '18:00',
      location: 'TIPOS ARÉNA, Bratislava',
      weightClass: 'Schwergewicht',
      weightLimitKg: 120,
      status: 'Bestätigt',
      sourceName: 'Sofascore OKTAGON 89',
      sourceUrl: 'https://www.sofascore.com/mma/oktagon-mma/fight-night/oktagon-89-severino-vs-zhumagulov/183145',
      sourceNote: 'Sofascore listet den Kampf auf der OKTAGON 89 Main Card.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Lazar Todev', weightKg: 120 },
        { name: 'Martin Buday', weightKg: 120 }
      ]
    },
    {
      id: 'oktagon-89-novotny-zvara',
      association: 'Oktagon',
      eventName: 'OKTAGON 89: Severino vs Zhumagulov',
      date: new Date('2026-06-06'),
      time: '18:00',
      location: 'TIPOS ARÉNA, Bratislava',
      weightClass: 'Mittelgewicht',
      weightLimitKg: 84,
      status: 'Bestätigt',
      sourceName: 'Sofascore OKTAGON 89',
      sourceUrl: 'https://www.sofascore.com/mma/oktagon-mma/fight-night/oktagon-89-severino-vs-zhumagulov/183145',
      sourceNote: 'Sofascore listet Novotný vs Zvara auf der OKTAGON 89 Fightcard.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Michal Novotný', weightKg: 84 },
        { name: 'Rastislav Zvara', weightKg: 84 }
      ]
    },
    {
      id: 'oktagon-89-rysavy-schordje',
      association: 'Oktagon',
      eventName: 'OKTAGON 89: Severino vs Zhumagulov',
      date: new Date('2026-06-06'),
      time: '18:00',
      location: 'TIPOS ARÉNA, Bratislava',
      weightClass: 'Federgewicht',
      weightLimitKg: 66,
      status: 'Bestätigt',
      sourceName: 'Sofascore OKTAGON 89',
      sourceUrl: 'https://www.sofascore.com/mma/oktagon-mma/fight-night/oktagon-89-severino-vs-zhumagulov/183145',
      sourceNote: 'Sofascore listet Ryšavý vs Schordje auf der OKTAGON 89 Fightcard.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Karol Ryšavý', weightKg: 66 },
        { name: 'Daniel Schordje', weightKg: 66 }
      ]
    },
    {
      id: 'oktagon-89-bartl-wittner',
      association: 'Oktagon',
      eventName: 'OKTAGON 89: Severino vs Zhumagulov',
      date: new Date('2026-06-06'),
      time: '18:00',
      location: 'TIPOS ARÉNA, Bratislava',
      weightClass: 'Weltergewicht',
      weightLimitKg: 77,
      status: 'Bestätigt',
      sourceName: 'Sofascore OKTAGON 89',
      sourceUrl: 'https://www.sofascore.com/mma/oktagon-mma/fight-night/oktagon-89-severino-vs-zhumagulov/183145',
      sourceNote: 'Sofascore listet Bartl vs Wittner auf der OKTAGON 89 Fightcard.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Marek Bartl', weightKg: 77 },
        { name: 'Jozef Wittner', weightKg: 77 }
      ]
    },
    {
      id: 'oktagon-89-depaepe-novak',
      association: 'Oktagon',
      eventName: 'OKTAGON 89: Severino vs Zhumagulov',
      date: new Date('2026-06-06'),
      time: '18:00',
      location: 'TIPOS ARÉNA, Bratislava',
      weightClass: 'Federgewicht',
      weightLimitKg: 66,
      status: 'Bestätigt',
      sourceName: 'Sofascore OKTAGON 89',
      sourceUrl: 'https://www.sofascore.com/mma/oktagon-mma/fight-night/oktagon-89-severino-vs-zhumagulov/183145',
      sourceNote: 'Sofascore listet De Paepe vs Novák auf der OKTAGON 89 Fightcard.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Ayton De Paepe', weightKg: 66 },
        { name: 'Marco Novák', weightKg: 66 }
      ]
    },
    {
      id: 'oktagon-89-mazuch-hosek',
      association: 'Oktagon',
      eventName: 'OKTAGON 89: Severino vs Zhumagulov',
      date: new Date('2026-06-06'),
      time: '18:00',
      location: 'TIPOS ARÉNA, Bratislava',
      weightClass: 'Mittelgewicht',
      weightLimitKg: 84,
      status: 'Bestätigt',
      sourceName: 'Sofascore OKTAGON 89',
      sourceUrl: 'https://www.sofascore.com/mma/oktagon-mma/fight-night/oktagon-89-severino-vs-zhumagulov/183145',
      sourceNote: 'Sofascore listet Mazuch vs Hošek auf der OKTAGON 89 Fightcard.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Marek Mazuch', weightKg: 84 },
        { name: 'David Hošek', weightKg: 84 }
      ]
    },
    {
      id: 'oktagon-89-pukac-manning',
      association: 'Oktagon',
      eventName: 'OKTAGON 89: Severino vs Zhumagulov',
      date: new Date('2026-06-06'),
      time: '18:00',
      location: 'TIPOS ARÉNA, Bratislava',
      weightClass: 'Mittelgewicht',
      weightLimitKg: 84,
      status: 'Bestätigt',
      sourceName: 'Sofascore OKTAGON 89',
      sourceUrl: 'https://www.sofascore.com/mma/oktagon-mma/fight-night/oktagon-89-severino-vs-zhumagulov/183145',
      sourceNote: 'Sofascore listet Pukač vs Manning auf der OKTAGON 89 Fightcard.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Robert Pukač', weightKg: 84 },
        { name: 'Brian Manning', weightKg: 84 }
      ]
    },
    {
      id: 'oktagon-89-paradeiser-grant',
      association: 'Oktagon',
      eventName: 'OKTAGON 89: Severino vs Zhumagulov',
      date: new Date('2026-06-06'),
      time: '18:00',
      location: 'TIPOS ARÉNA, Bratislava',
      weightClass: 'Weltergewicht',
      weightLimitKg: 77,
      status: 'Bestätigt',
      sourceName: 'Sofascore OKTAGON 89',
      sourceUrl: 'https://www.sofascore.com/mma/oktagon-mma/fight-night/oktagon-89-severino-vs-zhumagulov/183145',
      sourceNote: 'Sofascore listet Paradeiser vs Grant auf der OKTAGON 89 Fightcard.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Ronald Paradeiser', weightKg: 77 },
        { name: 'Jack Grant', weightKg: 77 }
      ]
    },
    {
      id: 'oktagon-89-uskrt-raska',
      association: 'Oktagon',
      eventName: 'OKTAGON 89: Severino vs Zhumagulov',
      date: new Date('2026-06-06'),
      time: '18:00',
      location: 'TIPOS ARÉNA, Bratislava',
      weightClass: 'Mittelgewicht',
      weightLimitKg: 84,
      status: 'Bestätigt',
      sourceName: 'Sofascore OKTAGON 89',
      sourceUrl: 'https://www.sofascore.com/mma/oktagon-mma/fight-night/oktagon-89-severino-vs-zhumagulov/183145',
      sourceNote: 'Sofascore listet Úškrt vs Raška auf der OKTAGON 89 Fightcard.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Radovan Úškrt', weightKg: 84 },
        { name: 'Ondřej Raška', weightKg: 84 }
      ]
    },
    {
      id: 'oktagon-89-vespaziani-palasz',
      association: 'Oktagon',
      eventName: 'OKTAGON 89: Severino vs Zhumagulov',
      date: new Date('2026-06-06'),
      time: '18:00',
      location: 'TIPOS ARÉNA, Bratislava',
      weightClass: 'Schwergewicht',
      weightLimitKg: 120,
      status: 'Bestätigt',
      sourceName: 'Sofascore OKTAGON 89',
      sourceUrl: 'https://www.sofascore.com/mma/oktagon-mma/fight-night/oktagon-89-severino-vs-zhumagulov/183145',
      sourceNote: 'Sofascore listet Vespaziani vs Palasz auf der OKTAGON 89 Fightcard.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Patrick Vespaziani', weightKg: 120 },
        { name: 'Adam Palasz', weightKg: 120 }
      ]
    },
    {
      id: 'oktagon-90-main',
      association: 'Oktagon',
      eventName: 'OKTAGON 90: Fleury vs Aras',
      date: new Date('2026-06-20'),
      time: 'nicht angegeben',
      location: 'Uber Arena, Berlin',
      weightClass: 'Main Event',
      status: 'Bestätigt',
      sourceName: 'OKTAGON Events',
      sourceUrl: 'https://oktagonmma.com/en/events/',
      sourceNote: 'OKTAGON listet Eventname, Datum und Ort.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Will Fleury', weightKg: 120 },
        { name: 'Kasim Aras', weightKg: 120 }
      ]
    },
    {
      id: 'oktagon-90-tba-01',
      association: 'Oktagon',
      eventName: 'OKTAGON 90: Fleury vs Aras',
      date: new Date('2026-06-20'),
      time: '16:00',
      location: 'Uber Arena, Berlin',
      weightClass: 'N/A',
      status: 'Teilnehmer bestätigt',
      sourceName: 'OKTAGON Event Page',
      sourceUrl: 'https://oktagonmma.com/cs/events/124/',
      sourceNote: 'OKTAGON hat die vollständige Fightcard noch nicht veröffentlicht; Slot als Platzhalter eingetragen.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'N/A' },
        { name: 'N/A' }
      ]
    },
    {
      id: 'oktagon-90-tba-02',
      association: 'Oktagon',
      eventName: 'OKTAGON 90: Fleury vs Aras',
      date: new Date('2026-06-20'),
      time: '16:00',
      location: 'Uber Arena, Berlin',
      weightClass: 'N/A',
      status: 'Teilnehmer bestätigt',
      sourceName: 'OKTAGON Event Page',
      sourceUrl: 'https://oktagonmma.com/cs/events/124/',
      sourceNote: 'OKTAGON hat die vollständige Fightcard noch nicht veröffentlicht; Slot als Platzhalter eingetragen.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'N/A' },
        { name: 'N/A' }
      ]
    },
    {
      id: 'oktagon-90-tba-03',
      association: 'Oktagon',
      eventName: 'OKTAGON 90: Fleury vs Aras',
      date: new Date('2026-06-20'),
      time: '16:00',
      location: 'Uber Arena, Berlin',
      weightClass: 'N/A',
      status: 'Teilnehmer bestätigt',
      sourceName: 'OKTAGON Event Page',
      sourceUrl: 'https://oktagonmma.com/cs/events/124/',
      sourceNote: 'OKTAGON hat die vollständige Fightcard noch nicht veröffentlicht; Slot als Platzhalter eingetragen.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'N/A' },
        { name: 'N/A' }
      ]
    },
    {
      id: 'oktagon-90-tba-04',
      association: 'Oktagon',
      eventName: 'OKTAGON 90: Fleury vs Aras',
      date: new Date('2026-06-20'),
      time: '16:00',
      location: 'Uber Arena, Berlin',
      weightClass: 'N/A',
      status: 'Teilnehmer bestätigt',
      sourceName: 'OKTAGON Event Page',
      sourceUrl: 'https://oktagonmma.com/cs/events/124/',
      sourceNote: 'OKTAGON hat die vollständige Fightcard noch nicht veröffentlicht; Slot als Platzhalter eingetragen.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'N/A' },
        { name: 'N/A' }
      ]
    },
    {
      id: 'oktagon-90-tba-05',
      association: 'Oktagon',
      eventName: 'OKTAGON 90: Fleury vs Aras',
      date: new Date('2026-06-20'),
      time: '16:00',
      location: 'Uber Arena, Berlin',
      weightClass: 'N/A',
      status: 'Teilnehmer bestätigt',
      sourceName: 'OKTAGON Event Page',
      sourceUrl: 'https://oktagonmma.com/cs/events/124/',
      sourceNote: 'OKTAGON hat die vollständige Fightcard noch nicht veröffentlicht; Slot als Platzhalter eingetragen.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'N/A' },
        { name: 'N/A' }
      ]
    },
    {
      id: 'oktagon-91-engizek-jotko',
      association: 'Oktagon',
      eventName: 'OKTAGON 91: Engizek vs Jotko 2',
      date: new Date('2026-07-11'),
      time: '16:00',
      location: 'Lanxess Arena, Köln',
      weightClass: 'Mittelgewicht',
      weightLimitKg: 84,
      status: 'Bestätigt',
      sourceName: 'OKTAGON Event Page',
      sourceUrl: 'https://oktagonmma.com/cs/events/oktagon-91-cologne/',
      sourceNote: 'OKTAGON listet Datum, Uhrzeit, Ort und Engizek vs Jotko 2. Fighterdaten mit Sofascore/Tapology gegengecheckt.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Kerim Engizek', heightCm: 183, weightKg: 84 },
        { name: 'Krzysztof Jotko', heightCm: 185, weightKg: 84 }
      ]
    },
    {
      id: 'oktagon-91-ayari-klinkhammer',
      association: 'Oktagon',
      eventName: 'OKTAGON 91: Engizek vs Jotko 2',
      date: new Date('2026-07-11'),
      time: '16:00',
      location: 'Lanxess Arena, Köln',
      weightClass: 'Weltergewicht',
      weightLimitKg: 77,
      status: 'Bestätigt',
      sourceName: 'OKTAGON Event Page',
      sourceUrl: 'https://oktagonmma.com/de/events/134/',
      sourceNote: 'OKTAGON nennt Ayari vs Klinkhammer für OKTAGON 91.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Jessin Ayari', weightKg: 77 },
        { name: 'Felix Klinkhammer', weightKg: 77 }
      ]
    },
    {
      id: 'oktagon-91-dulatov-tba',
      association: 'Oktagon',
      eventName: 'OKTAGON 91: Engizek vs Jotko 2',
      date: new Date('2026-07-11'),
      time: '16:00',
      location: 'Lanxess Arena, Köln',
      weightClass: 'Weltergewicht',
      weightLimitKg: 77,
      status: 'Teilnehmer bestätigt',
      sourceName: 'OKTAGON Event Page',
      sourceUrl: 'https://oktagonmma.com/de/events/134/',
      sourceNote: 'OKTAGON nennt Tamerlan Dulatov für OKTAGON 91; Gegner noch nicht veröffentlicht.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Tamerlan Dulatov', weightKg: 77 },
        { name: 'N/A' }
      ]
    },
    {
      id: 'oktagon-91-akipa-kertesz',
      association: 'Oktagon',
      eventName: 'OKTAGON 91: Engizek vs Jotko 2',
      date: new Date('2026-07-11'),
      time: '16:00',
      location: 'Lanxess Arena, Köln',
      weightClass: 'Weltergewicht',
      weightLimitKg: 77,
      status: 'Bestätigt',
      sourceName: 'OKTAGON Event Page',
      sourceUrl: 'https://oktagonmma.com/de/events/134/',
      sourceNote: 'OKTAGON nennt Akipa vs Kertész für OKTAGON 91.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Cihad Akipa', weightKg: 77 },
        { name: 'Máté Kertész', weightKg: 77 }
      ]
    },
    {
      id: 'oktagon-91-kalejaiye-doussis',
      association: 'Oktagon',
      eventName: 'OKTAGON 91: Engizek vs Jotko 2',
      date: new Date('2026-07-11'),
      time: '16:00',
      location: 'Lanxess Arena, Köln',
      weightClass: 'Schwergewicht',
      weightLimitKg: 120,
      status: 'Bestätigt',
      sourceName: 'OKTAGON Event Page',
      sourceUrl: 'https://oktagonmma.com/de/events/134/',
      sourceNote: 'OKTAGON nennt Kalejaiye vs Doussis für OKTAGON 91.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Olutobi Kalejaiye', weightKg: 120 },
        { name: 'Marc Doussis', weightKg: 120 }
      ]
    },
    {
      id: 'oktagon-91-tagner-hamras',
      association: 'Oktagon',
      eventName: 'OKTAGON 91: Engizek vs Jotko 2',
      date: new Date('2026-07-11'),
      time: '16:00',
      location: 'Lanxess Arena, Köln',
      weightClass: 'Weltergewicht',
      weightLimitKg: 77,
      status: 'Bestätigt',
      sourceName: 'OKTAGON Event Page',
      sourceUrl: 'https://oktagonmma.com/de/events/134/',
      sourceNote: 'OKTAGON nennt Tagner vs Hamras für OKTAGON 91.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Iwan Tagner', weightKg: 77 },
        { name: 'Maiwand Hamras', weightKg: 77 }
      ]
    },
    {
      id: 'oktagon-91-tba-01',
      association: 'Oktagon',
      eventName: 'OKTAGON 91: Engizek vs Jotko 2',
      date: new Date('2026-07-11'),
      time: '16:00',
      location: 'Lanxess Arena, Köln',
      weightClass: 'N/A',
      status: 'Teilnehmer bestätigt',
      sourceName: 'OKTAGON Event Page',
      sourceUrl: 'https://oktagonmma.com/de/events/134/',
      sourceNote: 'Noch nicht veröffentlichter Fightcard-Slot als N/A eingetragen.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'N/A' },
        { name: 'N/A' }
      ]
    },
    {
      id: 'oktagon-91-tba-02',
      association: 'Oktagon',
      eventName: 'OKTAGON 91: Engizek vs Jotko 2',
      date: new Date('2026-07-11'),
      time: '16:00',
      location: 'Lanxess Arena, Köln',
      weightClass: 'N/A',
      status: 'Teilnehmer bestätigt',
      sourceName: 'OKTAGON Event Page',
      sourceUrl: 'https://oktagonmma.com/de/events/134/',
      sourceNote: 'Noch nicht veröffentlichter Fightcard-Slot als N/A eingetragen.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'N/A' },
        { name: 'N/A' }
      ]
    },
    {
      id: 'boxing-foster-ford',
      association: 'Boxen',
      eventName: "O'Shaquie Foster vs Raymond Ford",
      date: new Date('2026-05-30'),
      time: '00:00 EST',
      location: 'Houston, Texas',
      weightClass: 'Superfedergewicht',
      weightLimitKg: 59,
      status: 'Bestätigt',
      sourceName: 'BoxingScene Event Page',
      sourceUrl: 'https://www.boxingscene.com/events/oshaquie-foster-vs-raymond-ford',
      sourceNote: 'BoxingScene listet Eventdetails und Bout Card.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: "O'Shaquie Foster", heightCm: 174, weightKg: 59 },
        { name: 'Raymond Ford', heightCm: 168, weightKg: 59 }
      ]
    },
    {
      id: 'boxing-foster-sheehy',
      association: 'Boxen',
      eventName: "O'Shaquie Foster vs Raymond Ford",
      date: new Date('2026-05-30'),
      time: '00:00 EST',
      location: 'Houston, Texas',
      weightClass: 'Leichtgewicht',
      weightLimitKg: 61,
      status: 'Bestätigt',
      sourceName: 'BoxingScene Event Page',
      sourceUrl: 'https://www.boxingscene.com/events/oshaquie-foster-vs-raymond-ford',
      sourceNote: 'BoxingScene listet Sheehy vs Gonzalez Quiroz auf der Bout Card.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Charlie Sheehy' },
        { name: 'Jaret Gonzalez Quiroz' }
      ]
    },
    {
      id: 'boxing-foster-jones',
      association: 'Boxen',
      eventName: "O'Shaquie Foster vs Raymond Ford",
      date: new Date('2026-05-30'),
      time: '00:00 EST',
      location: 'Houston, Texas',
      weightClass: 'Weltergewicht',
      weightLimitKg: 67,
      status: 'Bestätigt',
      sourceName: 'BoxingScene Event Page',
      sourceUrl: 'https://www.boxingscene.com/events/oshaquie-foster-vs-raymond-ford',
      sourceNote: 'BoxingScene listet Jones vs Sanchez auf der Bout Card.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Omari Jones' },
        { name: 'Alan Sanchez' }
      ]
    },
    {
      id: 'boxing-bivol-eifert',
      association: 'Boxen',
      eventName: 'Dmitry Bivol vs Michael Eifert',
      date: new Date('2026-05-30'),
      time: '12:00 EST',
      location: 'Yekaterinburg, Russland',
      weightClass: 'Halbschwergewicht',
      weightLimitKg: 79,
      status: 'Bestätigt',
      sourceName: 'BoxingScene Schedule',
      sourceUrl: 'https://www.boxingscene.com/schedule',
      sourceNote: 'BoxingScene listet Kampf, Datum, Uhrzeit und Ort.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Dmitry Bivol', heightCm: 183, weightKg: 79 },
        { name: 'Michael Eifert', weightKg: 79 }
      ]
    },
    {
      id: 'boxing-bivol-tukov-papeschi',
      association: 'Boxen',
      eventName: 'Dmitry Bivol vs Michael Eifert',
      date: new Date('2026-05-30'),
      time: '12:00 EST',
      location: 'Yekaterinburg, Russland',
      weightClass: 'Mittelgewicht',
      status: 'Bestätigt',
      sourceName: 'Boxing News and Views',
      sourceUrl: 'https://www.boxingnewsandviews.com/2026/05/26/dmitry-bivol-vs-michael-eifert-fight-card/',
      sourceNote: 'Boxing News and Views listet Tukov vs Papeschi auf der Bivol/Eifert Undercard.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Vadim Tukov' },
        { name: 'Sebastian Horacio Papeschi' }
      ]
    },
    {
      id: 'boxing-bivol-shekhov-betancourt',
      association: 'Boxen',
      eventName: 'Dmitry Bivol vs Michael Eifert',
      date: new Date('2026-05-30'),
      time: '12:00 EST',
      location: 'Yekaterinburg, Russland',
      weightClass: 'Superbantamgewicht',
      status: 'Bestätigt',
      sourceName: 'Boxing News and Views',
      sourceUrl: 'https://www.boxingnewsandviews.com/2026/05/26/dmitry-bivol-vs-michael-eifert-fight-card/',
      sourceNote: 'Boxing News and Views listet Shekhov vs Betancourt auf der Bivol/Eifert Undercard.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Mukhammad Shekhov' },
        { name: 'Yerni Betancourt' }
      ]
    },
    {
      id: 'boxing-bivol-lubkovich-king',
      association: 'Boxen',
      eventName: 'Dmitry Bivol vs Michael Eifert',
      date: new Date('2026-05-30'),
      time: '12:00 EST',
      location: 'Yekaterinburg, Russland',
      weightClass: 'Weltergewicht',
      status: 'Bestätigt',
      sourceName: 'Boxing News and Views',
      sourceUrl: 'https://www.boxingnewsandviews.com/2026/05/26/dmitry-bivol-vs-michael-eifert-fight-card/',
      sourceNote: 'Boxing News and Views listet Lubkovich vs King auf der Bivol/Eifert Undercard.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Sergey Lubkovich' },
        { name: 'Michael King' }
      ]
    },
    {
      id: 'boxing-bivol-zon-garcia',
      association: 'Boxen',
      eventName: 'Dmitry Bivol vs Michael Eifert',
      date: new Date('2026-05-30'),
      time: '12:00 EST',
      location: 'Yekaterinburg, Russland',
      weightClass: 'Supermittelgewicht',
      status: 'Bestätigt',
      sourceName: 'Boxing News and Views',
      sourceUrl: 'https://www.boxingnewsandviews.com/2026/05/26/dmitry-bivol-vs-michael-eifert-fight-card/',
      sourceNote: 'Boxing News and Views listet Zon vs Garcia auf der Bivol/Eifert Undercard.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Nikita Zon' },
        { name: 'Nahuel Garcia' }
      ]
    },
    {
      id: 'boxing-bivol-shumkov-barreda',
      association: 'Boxen',
      eventName: 'Dmitry Bivol vs Michael Eifert',
      date: new Date('2026-05-30'),
      time: '12:00 EST',
      location: 'Yekaterinburg, Russland',
      weightClass: 'Federgewicht',
      status: 'Bestätigt',
      sourceName: 'Boxing News and Views',
      sourceUrl: 'https://www.boxingnewsandviews.com/2026/05/26/dmitry-bivol-vs-michael-eifert-fight-card/',
      sourceNote: 'Boxing News and Views listet Shumkov vs Barreda auf der Bivol/Eifert Undercard.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Vsevolod Shumkov' },
        { name: 'Christian Olivo Barreda' }
      ]
    },
    {
      id: 'boxing-bivol-ataev-rouzi',
      association: 'Boxen',
      eventName: 'Dmitry Bivol vs Michael Eifert',
      date: new Date('2026-05-30'),
      time: '12:00 EST',
      location: 'Yekaterinburg, Russland',
      weightClass: 'Halbschwergewicht',
      weightLimitKg: 79,
      status: 'Bestätigt',
      sourceName: 'Boxing News and Views',
      sourceUrl: 'https://www.boxingnewsandviews.com/2026/05/26/dmitry-bivol-vs-michael-eifert-fight-card/',
      sourceNote: 'Boxing News and Views listet Ataev vs Rouzi auf der Bivol/Eifert Undercard.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Sharabutdin Ataev', weightKg: 79 },
        { name: 'Saipaier Rouzi', weightKg: 79 }
      ]
    },
    {
      id: 'boxing-bivol-khachatryan-ogansiyan',
      association: 'Boxen',
      eventName: 'Dmitry Bivol vs Michael Eifert',
      date: new Date('2026-05-30'),
      time: '12:00 EST',
      location: 'Yekaterinburg, Russland',
      weightClass: 'Superleichtgewicht',
      status: 'Bestätigt',
      sourceName: 'Boxing News and Views',
      sourceUrl: 'https://www.boxingnewsandviews.com/2026/05/26/dmitry-bivol-vs-michael-eifert-fight-card/',
      sourceNote: 'Boxing News and Views listet Khachatryan vs Oganisyan auf der Bivol/Eifert Undercard.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Gor Khachatryan' },
        { name: 'Valery Oganisyan' }
      ]
    },
    {
      id: 'boxing-bivol-mishechkin-misiura',
      association: 'Boxen',
      eventName: 'Dmitry Bivol vs Michael Eifert',
      date: new Date('2026-05-30'),
      time: '12:00 EST',
      location: 'Yekaterinburg, Russland',
      weightClass: 'Supermittelgewicht',
      status: 'Bestätigt',
      sourceName: 'Boxing News and Views',
      sourceUrl: 'https://www.boxingnewsandviews.com/2026/05/26/dmitry-bivol-vs-michael-eifert-fight-card/',
      sourceNote: 'Boxing News and Views listet Mishechkin vs Misiura auf der Bivol/Eifert Undercard.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Konstantin Mishechkin' },
        { name: 'Oleg Misiura' }
      ]
    },
    {
      id: 'boxing-bivol-dotsenko-nasrullaev',
      association: 'Boxen',
      eventName: 'Dmitry Bivol vs Michael Eifert',
      date: new Date('2026-05-30'),
      time: '12:00 EST',
      location: 'Yekaterinburg, Russland',
      weightClass: 'Superweltergewicht',
      status: 'Bestätigt',
      sourceName: 'Boxing News and Views',
      sourceUrl: 'https://www.boxingnewsandviews.com/2026/05/26/dmitry-bivol-vs-michael-eifert-fight-card/',
      sourceNote: 'Boxing News and Views listet Dotsenko vs Nasrullaev auf der Bivol/Eifert Undercard.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Matvey Dotsenko' },
        { name: 'Shugaib Nasrullaev' }
      ]
    },
    {
      id: 'boxing-bivol-manzhuev-skobenko',
      association: 'Boxen',
      eventName: 'Dmitry Bivol vs Michael Eifert',
      date: new Date('2026-05-30'),
      time: '12:00 EST',
      location: 'Yekaterinburg, Russland',
      weightClass: 'Schwergewicht',
      status: 'Bestätigt',
      sourceName: 'Boxing News and Views',
      sourceUrl: 'https://www.boxingnewsandviews.com/2026/05/26/dmitry-bivol-vs-michael-eifert-fight-card/',
      sourceNote: 'Boxing News and Views listet Manzhuev vs Skobenko auf der Bivol/Eifert Undercard.',
      checkedAt: '31.05.2026',
      fighters: [
        { name: 'Sergey Manzhuev' },
        { name: 'German Skobenko' }
      ]
    },
    {
      id: 'boxing-azim-claggett',
      association: 'Boxen',
      eventName: 'Adam Azim vs Steve Claggett',
      date: new Date('2026-05-30'),
      time: '00:00',
      location: 'London, United Kingdom',
      weightClass: 'Superleichtgewicht',
      weightLimitKg: 64,
      status: 'Bestätigt',
      sourceName: 'BoxingScene Schedule',
      sourceUrl: 'https://www.boxingscene.com/schedule',
      sourceNote: 'BoxingScene listet Kampf, Datum und Ort.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Adam Azim' },
        { name: 'Steve Claggett' }
      ]
    },
    {
      id: 'boxing-canelo-mbilli',
      association: 'Boxen',
      eventName: 'Canelo Alvarez vs Christian Mbilli',
      date: new Date('2026-09-12'),
      time: 'nicht angegeben',
      location: 'Riyadh, Saudi-Arabien',
      weightClass: 'Supermittelgewicht',
      weightLimitKg: 76,
      status: 'Bestätigt',
      sourceName: 'Sky Sports',
      sourceUrl: 'https://www.skysports.com/boxing/news/12040/13544900/canelo-alvarez-mexican-superstar-will-return-on-september-12-to-fight-christian-mbilli-for-wbc-super-middleweight-championship',
      sourceNote: 'Sky Sports berichtet Datum, Ort und WBC-Supermittelgewichts-Titelkampf.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Canelo Alvarez', heightCm: 171, weightKg: 76 },
        { name: 'Christian Mbilli', heightCm: 174, weightKg: 76 }
      ]
    },
    {
      id: 'glory-kromah-cvjeticanin',
      association: 'Glory',
      eventName: 'GLORY COLLISION 9',
      date: new Date('2026-06-13'),
      time: 'Main Card 16:30 GMT',
      location: 'Ahoy Arena, Rotterdam',
      weightClass: 'Schwergewicht',
      status: 'Bestätigt',
      sourceName: 'GLORY Collision 9',
      sourceUrl: 'https://glorykickboxing.com/events/collision-9',
      sourceNote: 'GLORY listet Kromah vs Cvjetićanin als Heavyweight World Title Fight.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Mory Kromah', weightKg: 104 },
        { name: 'Milos Cvjetićanin' }
      ]
    },
    {
      id: 'glory-plazibat-bouzid',
      association: 'Glory',
      eventName: 'GLORY COLLISION 9',
      date: new Date('2026-06-13'),
      time: 'Main Card 16:30 GMT',
      location: 'Ahoy Arena, Rotterdam',
      weightClass: 'Schwergewicht',
      status: 'Bestätigt',
      sourceName: 'GLORY Collision 9',
      sourceUrl: 'https://glorykickboxing.com/events/collision-9',
      sourceNote: 'GLORY listet Plazibat vs Bouzid auf der Main Card.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Antonio Plazibat', heightCm: 194, weightKg: 108 },
        { name: 'Anis Bouzid' }
      ]
    },
    {
      id: 'glory-boapeah-vakhitov',
      association: 'Glory',
      eventName: 'GLORY COLLISION 9',
      date: new Date('2026-06-13'),
      time: 'Main Card 16:30 GMT',
      location: 'Ahoy Arena, Rotterdam',
      weightClass: 'Halbschwergewicht',
      weightLimitKg: 95,
      status: 'Bestätigt',
      sourceName: 'GLORY Collision 9',
      sourceUrl: 'https://glorykickboxing.com/events/collision-9',
      sourceNote: 'GLORY listet Boapeah vs Vakhitov als Light Heavyweight Quarterfinal.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Michael Boapeah', heightCm: 185, weightKg: 90 },
        { name: 'Artem Vakhitov' }
      ]
    },
    {
      id: 'glory-tavares-wisse',
      association: 'Glory',
      eventName: 'GLORY COLLISION 9',
      date: new Date('2026-06-13'),
      time: 'Main Card 16:30 GMT',
      location: 'Ahoy Arena, Rotterdam',
      weightClass: 'Halbschwergewicht',
      weightLimitKg: 95,
      status: 'Bestätigt',
      sourceName: 'GLORY Collision 9',
      sourceUrl: 'https://glorykickboxing.com/events/collision-9',
      sourceNote: 'GLORY listet Tavares vs Wisse als Light Heavyweight Quarterfinal.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Luis Tavares', weightKg: 95 },
        { name: 'Donovan Wisse', heightCm: 188, weightKg: 85 }
      ]
    },
    {
      id: 'glory-rajabzadeh-touchassie',
      association: 'Glory',
      eventName: 'GLORY COLLISION 9',
      date: new Date('2026-06-13'),
      time: 'Main Card 16:30 GMT',
      location: 'Ahoy Arena, Rotterdam',
      weightClass: 'Halbschwergewicht',
      weightLimitKg: 95,
      status: 'Bestätigt',
      sourceName: 'GLORY Collision 9',
      sourceUrl: 'https://glorykickboxing.com/events/collision-9',
      sourceNote: 'GLORY listet Rajabzadeh vs Touchassie als Light Heavyweight Quarterfinal.',
      checkedAt: '26.05.2026',
      fighters: [
        { name: 'Bahram Rajabzadeh', heightCm: 187, weightKg: 99 },
        { name: 'Mohamed Touchassie' }
      ]
    }
  ];

  // Enthält nur die Kämpfe, die nach dem aktuellen Filter sichtbar sein sollen.
  filteredFights: Fight[] = [];

  // Merkt sich, welche Fightcards aufgeklappt sind.
  expandedFightCardIds = new Set<string>();

  // Suchbegriff fuer News, Fighter, Events, Orte und Gewichtsklassen.
  searchTerm = '';

  // Der aktuell ausgewählte Filter. "all" bedeutet: keine Kategorie einschränken.
  selectedCategory: 'all' | 'UFC' | 'Oktagon' | 'Boxen' | 'Glory' = 'all';

  // as const sorgt dafür, dass TypeScript diese Werte als feste Auswahl versteht.
  categories = ['all', 'UFC', 'Oktagon', 'Boxen', 'Glory'] as const;

  // Angular gibt uns die Services automatisch über Dependency Injection.
  constructor(
    private newsService: NewsService,
    private fighterService: FighterService
  ) { }

  // ngOnInit läuft einmal, sobald die Komponente geladen wurde.
  ngOnInit(): void {
    this.loadNews();
    this.loadFights();
  }

  // Lädt alle News und setzt danach direkt den aktuellen Filter.
  loadNews(): void {
    this.newsService.getNews().subscribe(data => {
      this.news = data;
      this.applyFilter();
    });
  }

  // Lädt den Kampfkalender vom Backend; lokaler Stand bleibt Fallback.
  loadFights(): void {
    this.fighterService.getAllFights().subscribe(fights => {
      if (fights.length > 0) {
        this.fights = fights;
      }

      this.applyFilter();
    });
  }

  // Wechselt zwischen den Reitern "News" und "Kämpfe".
  setTab(tab: typeof this.activeTab): void {
    this.activeTab = tab;
  }

  // Wird durch die Filter-Buttons im Template ausgelöst.
  setCategory(category: typeof this.selectedCategory): void {
    this.selectedCategory = category;
    this.applyFilter();
  }

  // Aktualisiert News und Kämpfe anhand des ausgewählten Filters.
  applyFilter(): void {
    this.filteredNews = this.news.filter(newsItem => {
      const categoryMatches = this.selectedCategory === 'all' || newsItem.category === this.selectedCategory;
      return categoryMatches && this.matchesNewsSearch(newsItem);
    });

    // Erst werden die Fighterdaten aus dem lokalen Cache ergänzt.
    // Danach filtert die Ansicht nach Verband/Kategorie.
    const fightsWithProfiles = this.fights.map(fight => this.addCachedFighterProfiles(fight));

    // Bei Fightcards filtert die Suche spaeter ganze Events, nicht einzelne Bouts.
    this.filteredFights = fightsWithProfiles.filter(
      fight => this.selectedCategory === 'all' || fight.association === this.selectedCategory
    );
  }

  // Gruppiert einzelne Kämpfe nach Event, damit die Ansicht wie echte Fightcards wirkt.
  get fightCards(): FightCardView[] {
    const cards = new Map<string, FightCardView>();

    this.filteredFights.forEach(fight => {
      const cardId = `${fight.association}-${fight.eventName}-${fight.date.toISOString()}`;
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

    const fullCards = Array.from(cards.values());

    // Die Suche blendet komplette Fightcards ein oder aus.
    // So bleibt z.B. UFC Macau vollstaendig, auch wenn man nur "Song" sucht.
    const visibleCards = fullCards.filter(card => this.matchesFightCardSearch(card));

    // Sortiert die Events chronologisch, damit der Kampfkalender wie ein echter Kalender lesbar ist.
    return visibleCards.sort(
      (firstCard, secondCard) => firstCard.date.getTime() - secondCard.date.getTime()
    );
  }

  // Öffnet oder schließt eine Fightcard.
  toggleFightCard(cardId: string): void {
    if (this.expandedFightCardIds.has(cardId)) {
      this.expandedFightCardIds.delete(cardId);
    } else {
      this.expandedFightCardIds.add(cardId);
    }
  }

  // Prüft, ob eine Fightcard gerade aufgeklappt ist.
  isFightCardExpanded(cardId: string): boolean {
    return this.expandedFightCardIds.has(cardId);
  }

  /**
   * Erzeugt Initialen aus dem Kämpfernamen.
   *
   * Diese Initialen werden als Fallback angezeigt, wenn kein Bild vorhanden ist
   * (z.B. wegen fehlender Lizenzierung).
   *
   * Beispiele:
   * - "Islam Makhachev" → "IM"
   * - "Canelo Alvarez" → "CA"
   */
  getFighterInitials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0])
      .join('')
      .toUpperCase();
  }

  /**
   * Liefert ein Kämpfer-Bild oder undefined, wenn keines verfügbar ist.
   *
   * Priorität:
   * 1. Direktes Bild im Kampf-Objekt (directImageUrl)
   * 2. Zentral gepflegte lizenzierte Bilder (fighterImageMap)
   * 3. undefined = Fallback zu Initialen im Avatar
   *
   * WICHTIG: Diese App lädt NICHT automatisch Bilder von Tapology/News-Seiten,
   * weil das urheberrechtlich und technisch probl ematisch sein kann.
   * Verwende nur echte lizenzierte oder selbst erstellte Bilder.
   */
  getFighterImageUrl(fighterName: string, directImageUrl?: string): string | undefined {
    return directImageUrl ?? fighterImageMap[fighterName];
  }

  /**
   * Gibt die URL zum Verband-Icon zurück (UFC, Oktagon, Boxen, Glory).
   *
   * Nutzt die neuen PNG-Bilder (Oktagon für UFC/Oktagon, Ring für Boxen/Glory).
   */
  getAssociationIconUrl(association: Fight['association']): string {
    const associationIcons: Record<Fight['association'], string> = {
      'UFC': '/images/octagon.png',
      'Oktagon': '/images/octagon.png',
      'Boxen': '/images/boxing-ring.png',
      'Glory': '/images/boxing-ring.png'
    };
    return associationIcons[association];
  }

  /**
   * Prüft, ob ein Kämpfer Daten hat (Alter, Größe, Gewicht).
   *
   * Das Template benutzt das, um entweder die Daten anzuzeigen
   * oder eine "Daten offen"-Nachricht zu zeigen.
   */
  hasFighterFacts(fighter: Fight['fighters'][number]): boolean {
    return Boolean(fighter.birthDate || fighter.heightCm || fighter.weightKg);
  }

  getFightResultBadge(fight: Fight, fighter: FighterProfile): 'W' | 'L' | 'NC' | undefined {
    if (!fight.result) {
      return undefined;
    }

    if (!fight.result.winnerName) {
      return 'NC';
    }

    return fight.result.winnerName === fighter.name ? 'W' : 'L';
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

  getFightResultLabel(fight: Fight, fighter: FighterProfile): string {
    const badge = this.getFightResultBadge(fight, fighter);

    if (badge === 'W') {
      return `${fighter.name} hat gewonnen`;
    }

    if (badge === 'L') {
      return `${fighter.name} hat verloren`;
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

    return details.join(' · ');
  }

  /**
   * Berechnet das Alter aus dem Geburtsdatum.
   *
   * Das ist bewusst hier und nicht in den Daten:
   * Ein Geburtsdatum bleibt immer richtig, ein fest gespeichertes Alter nicht.
   */
  getFighterAge(fighter: Fight['fighters'][number]): number | undefined {
    if (!fighter.birthDate) {
      return undefined;
    }

    const today = new Date();
    const birthDate = new Date(fighter.birthDate);
    let age = today.getFullYear() - birthDate.getFullYear();
    const hadBirthdayThisYear =
      today.getMonth() > birthDate.getMonth() ||
      (today.getMonth() === birthDate.getMonth() && today.getDate() >= birthDate.getDate());

    if (!hadBirthdayThisYear) {
      age--;
    }

    return age;
  }

  /**
   * Verbindet die Namen aus der Fightcard mit dem lokalen Fighter-Cache.
   *
   * Reihenfolge ist wichtig:
   * - Cache liefert Grunddaten wie Geburtsdatum und Größe.
   * - Werte direkt im Kampf überschreiben den Cache, falls ein Kampf ein spezielles Gewicht hat.
   */
  private addCachedFighterProfiles(fight: Fight): Fight {
    return {
      ...fight,
      result: fight.result ?? fightResults[fight.id],
      fighters: [
        this.mergeFighterProfile(fight.fighters[0]),
        this.mergeFighterProfile(fight.fighters[1])
      ]
    };
  }

  /**
   * Mischt einen einzelnen Kämpfer mit seinem gespeicherten Profil.
   */
  private mergeFighterProfile(fighter: FighterProfile): FighterProfile {
    return {
      ...fighterProfiles[fighter.name],
      ...fighter
    };
  }

  /**
   * Normalisiert Text für die Suchfunktion.
   *
   * Macht Groß-/Kleinschreibung irrelevant und entfernt führende/nachfolgende Leerzeichen.
   * So findet man "Islam Makhachev" auch wenn man "islam makhachev" eingibt.
   */
  private normalize(value: string): string {
    return value.toLowerCase().trim();
  }

  // Prueft, ob eine News zum Suchbegriff passt.
  private matchesNewsSearch(newsItem: News): boolean {
    const query = this.normalize(this.searchTerm);

    if (!query) {
      return true;
    }

    const searchableText = [
      newsItem.title,
      newsItem.description,
      newsItem.content,
      newsItem.location,
      newsItem.category,
      ...newsItem.fighters
    ].join(' ');

    return this.normalize(searchableText).includes(query);
  }

  // Prueft, ob eine ganze Fightcard zum Suchbegriff passt.
  private matchesFightCardSearch(card: FightCardView): boolean {
    const query = this.normalize(this.searchTerm);

    if (!query) {
      return true;
    }

    const searchableText = [
      card.eventName,
      card.association,
      card.location,
      card.sourceName,
      ...card.bouts.flatMap(fight => [
        fight.weightClass,
        fight.sourceNote,
        ...fight.fighters.map(fighter => fighter.name)
      ])
    ].join(' ');

    return this.normalize(searchableText).includes(query);
  }
}

