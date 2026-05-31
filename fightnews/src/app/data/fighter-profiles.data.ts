import { FighterProfile } from '../models/fight.model';

/**
 * Lokaler Fighter-Cache.
 *
 * Warum diese Datei existiert:
 * - Die Fightcard muss nicht bei jedem Kampf Alter, Größe und Gewicht neu eintragen.
 * - Wenn später eine API dazukommt, kann diese Datei als Fallback bleiben.
 * - birthDate ist besser als age, weil das Alter automatisch aktuell bleibt.
 *
 * Datenpflege:
 * - Nur Werte eintragen, die du aus einer verlässlichen Quelle geprüft hast.
 * - Gewicht ist hier das typische Kampfgewicht/Profilgewicht, nicht zwingend das Waage-Ergebnis.
 * - Fighter-Fotos bitte nur lokal eintragen, wenn du die Bildrechte geklärt hast.
 */
export const fighterProfiles: Record<string, FighterProfile> = {
  'Song Yadong': {
    name: 'Song Yadong',
    birthDate: '1997-12-02',
    heightCm: 173,
    weightKg: 62
  },
  'Deiveson Figueiredo': {
    name: 'Deiveson Figueiredo',
    birthDate: '1987-12-18',
    heightCm: 165,
    weightKg: 63
  },
  'Zhang Mingyang': {
    name: 'Zhang Mingyang',
    birthDate: '1998-07-16',
    heightCm: 188,
    weightKg: 93
  },
  'Alonzo Menifield': {
    name: 'Alonzo Menifield',
    birthDate: '1987-10-18',
    heightCm: 183,
    weightKg: 93
  },
  'Sergei Pavlovich': {
    name: 'Sergei Pavlovich',
    birthDate: '1992-05-13',
    heightCm: 191,
    weightKg: 116
  },
  'Tallison Teixeira': {
    name: 'Tallison Teixeira',
    birthDate: '1999-06-07',
    heightCm: 201,
    weightKg: 117
  },
  'Kai Asakura': {
    name: 'Kai Asakura',
    birthDate: '1993-10-31',
    heightCm: 173,
    weightKg: 57
  },
  'Cameron Smotherman': {
    name: 'Cameron Smotherman',
    birthDate: '1997-09-27',
    heightCm: 175,
    weightKg: 61
  },
  'Jake Matthews': {
    name: 'Jake Matthews',
    birthDate: '1994-08-19',
    heightCm: 182,
    weightKg: 77
  },
  'Carlston Harris': {
    name: 'Carlston Harris',
    birthDate: '1987-07-09',
    heightCm: 183,
    weightKg: 77
  },
  'Alex Perez': {
    name: 'Alex Perez',
    birthDate: '1992-03-21',
    heightCm: 168,
    weightKg: 57
  },
  'Sumudaerji': {
    name: 'Sumudaerji',
    birthDate: '1996-01-20',
    heightCm: 173,
    weightKg: 57
  },
  'Loma Lookboonmee': {
    name: 'Loma Lookboonmee',
    birthDate: '1996-01-18',
    heightCm: 155,
    weightKg: 52
  },
  'Jaqueline Amorim': {
    name: 'Jaqueline Amorim',
    birthDate: '1995-08-29',
    heightCm: 160,
    weightKg: 52
  },
  'Angela Hill': {
    name: 'Angela Hill',
    birthDate: '1985-01-12',
    heightCm: 160,
    weightKg: 52
  },
  'Xiong Jingnan': {
    name: 'Xiong Jingnan',
    birthDate: '1988-01-12',
    heightCm: 164,
    weightKg: 52
  },
  'Rei Tsuruya': {
    name: 'Rei Tsuruya',
    birthDate: '2002-06-22',
    heightCm: 165,
    weightKg: 57
  },
  'Aoriqileng': {
    name: 'Aoriqileng',
    birthDate: '1993-06-25',
    heightCm: 170,
    weightKg: 61
  },
  'Cody Haddon': {
    name: 'Cody Haddon',
    birthDate: '1998-09-04',
    heightCm: 170,
    weightKg: 61
  },
  'Belal Muhammad': {
    name: 'Belal Muhammad',
    birthDate: '1988-07-09',
    heightCm: 180,
    weightKg: 77
  },
  'Gabriel Bonfim': {
    name: 'Gabriel Bonfim',
    birthDate: '1997-08-20',
    heightCm: 185,
    weightKg: 77
  },
  'Brendan Allen': {
    name: 'Brendan Allen',
    birthDate: '1995-12-28',
    heightCm: 188,
    weightKg: 84
  },
  'Edmen Shahbazyan': {
    name: 'Edmen Shahbazyan',
    birthDate: '1997-11-20',
    heightCm: 188,
    weightKg: 84
  },
  'Bryce Mitchell': {
    name: 'Bryce Mitchell',
    birthDate: '1994-10-04',
    heightCm: 178,
    weightKg: 66
  },
  'Victor Henry': {
    name: 'Victor Henry',
    birthDate: '1987-05-04',
    heightCm: 170,
    weightKg: 61
  },
  'Matt Schnell': {
    name: 'Matt Schnell',
    birthDate: '1990-01-15',
    heightCm: 173,
    weightKg: 57
  },
  'Bruno Silva': {
    name: 'Bruno Silva',
    birthDate: '1990-03-16',
    heightCm: 163,
    weightKg: 57
  },
  'Edgar Chairez': {
    name: 'Edgar Chairez',
    birthDate: '1996-01-27',
    heightCm: 170,
    weightKg: 57
  },
  'Fares Ziam': {
    name: 'Fares Ziam',
    birthDate: '1997-03-21',
    heightCm: 185,
    weightKg: 70
  },
  'Kerim Engizek': {
    name: 'Kerim Engizek',
    birthDate: '1991-05-29',
    heightCm: 183,
    weightKg: 84
  },
  'Krzysztof Jotko': {
    name: 'Krzysztof Jotko',
    birthDate: '1989-08-19',
    heightCm: 185,
    weightKg: 84
  },
  "O'Shaquie Foster": {
    name: "O'Shaquie Foster",
    birthDate: '1993-09-17',
    heightCm: 174,
    weightKg: 59
  },
  'Raymond Ford': {
    name: 'Raymond Ford',
    birthDate: '1999-03-16',
    heightCm: 168,
    weightKg: 59
  },
  'Dmitry Bivol': {
    name: 'Dmitry Bivol',
    birthDate: '1990-12-18',
    heightCm: 183,
    weightKg: 79
  },
  'Michael Eifert': {
    name: 'Michael Eifert',
    birthDate: '1998-01-08',
    heightCm: 185,
    weightKg: 79
  },
  'Adam Azim': {
    name: 'Adam Azim',
    birthDate: '2002-07-21',
    heightCm: 178,
    weightKg: 64
  },
  'Steve Claggett': {
    name: 'Steve Claggett',
    birthDate: '1989-06-11',
    heightCm: 173,
    weightKg: 64
  },
  'Canelo Alvarez': {
    name: 'Canelo Alvarez',
    birthDate: '1990-07-18',
    heightCm: 171,
    weightKg: 76
  },
  'Christian Mbilli': {
    name: 'Christian Mbilli',
    birthDate: '1995-04-26',
    heightCm: 174,
    weightKg: 76
  },
  'Antonio Plazibat': {
    name: 'Antonio Plazibat',
    birthDate: '1993-12-12',
    heightCm: 194,
    weightKg: 108
  },
  'Bahram Rajabzadeh': {
    name: 'Bahram Rajabzadeh',
    birthDate: '1991-08-03',
    heightCm: 187,
    weightKg: 95
  },
  'Luis Tavares': {
    name: 'Luis Tavares',
    birthDate: '1991-09-08',
    heightCm: 185,
    weightKg: 95
  },
  'Donovan Wisse': {
    name: 'Donovan Wisse',
    birthDate: '1997-02-21',
    heightCm: 188,
    weightKg: 85
  },
  'Michael Boapeah': {
    name: 'Michael Boapeah',
    birthDate: '1999-01-12',
    heightCm: 185,
    weightKg: 90
  },
  'Artem Vakhitov': {
    name: 'Artem Vakhitov',
    birthDate: '1991-04-04',
    heightCm: 186,
    weightKg: 95
  },
  'Mory Kromah': {
    name: 'Mory Kromah',
    birthDate: '1999-08-18',
    weightKg: 104
  }
};
