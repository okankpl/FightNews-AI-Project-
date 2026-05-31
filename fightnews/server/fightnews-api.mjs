import { createServer } from 'node:http';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Kleines Backend ohne Express: keine neuen npm-Pakete nötig.
// Aufgabe: Angular fragt /api/... ab, dieses Backend liefert frische oder gecachte Daten.

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const cacheDirectory = path.join(__dirname, 'cache');
const cacheFile = path.join(cacheDirectory, 'fight-data.json');

// Nach 12 Stunden wird beim nächsten Seitenaufruf neu aktualisiert.
const CACHE_TTL_MS = 12 * 60 * 60 * 1000;
const PORT = Number(process.env.FIGHTNEWS_API_PORT || 3000);

createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? '/', `http://${request.headers.host}`);

    // CORS erlaubt Angular auf localhost:4200, diese API auf localhost:3000 zu benutzen.
    setDefaultHeaders(response);

    if (request.method === 'OPTIONS') {
      response.writeHead(204);
      response.end();
      return;
    }

    if (!url.pathname.startsWith('/api')) {
      sendJson(response, 404, { error: 'Route nicht gefunden' });
      return;
    }

    const data = await getFreshData();

    if (url.pathname === '/api/health') {
      sendJson(response, 200, {
        ok: true,
        updatedAt: data.updatedAt,
        cacheTtlHours: CACHE_TTL_MS / 1000 / 60 / 60
      });
      return;
    }

    if (url.pathname === '/api/news') {
      sendJson(response, 200, data.news);
      return;
    }

    if (url.pathname.startsWith('/api/news/')) {
      const id = decodeURIComponent(url.pathname.replace('/api/news/', ''));
      const news = data.news.find(item => item.id === id);
      sendJson(response, news ? 200 : 404, news ?? { error: 'News nicht gefunden' });
      return;
    }

    if (url.pathname === '/api/fights') {
      sendJson(response, 200, data.fights);
      return;
    }

    if (url.pathname === '/api/fighters') {
      sendJson(response, 200, Object.keys(data.fighterProfiles).sort());
      return;
    }

    if (url.pathname === '/api/fighters/search') {
      const query = normalize(url.searchParams.get('term') ?? '');
      const fighters = Object.keys(data.fighterProfiles)
        .filter(name => normalize(name).includes(query))
        .sort();
      sendJson(response, 200, fighters);
      return;
    }

    if (url.pathname.startsWith('/api/fighters/') && url.pathname.endsWith('/fights')) {
      const fighterName = decodeURIComponent(
        url.pathname.replace('/api/fighters/', '').replace('/fights', '')
      );
      sendJson(response, 200, getFightsForFighter(data.fights, fighterName));
      return;
    }

    if (url.pathname.startsWith('/api/fighters/')) {
      const fighterName = decodeURIComponent(url.pathname.replace('/api/fighters/', ''));
      const fighter = data.fighterProfiles[fighterName];
      sendJson(response, fighter ? 200 : 404, fighter ?? { error: 'Kämpfer nicht gefunden' });
      return;
    }

    sendJson(response, 404, { error: 'Route nicht gefunden' });
  } catch (error) {
    console.error(error);
    sendJson(response, 500, { error: 'API-Fehler beim Laden der Daten' });
  }
}).listen(PORT, () => {
  console.log(`FightNews API läuft auf http://localhost:${PORT}`);
});

async function getFreshData() {
  const cached = await readCache();
  const cacheAge = cached ? Date.now() - new Date(cached.updatedAt).getTime() : Infinity;
  const localDataChanged = cached ? await isLocalDataNewerThanCache(cached.updatedAt) : false;

  // Wenn der Cache frisch genug ist, liefern wir ihn sofort zurück.
  if (cached && hasUsableData(cached) && cacheAge < CACHE_TTL_MS && !localDataChanged) {
    return cached;
  }

  const refreshed = await refreshData();

  await mkdir(cacheDirectory, { recursive: true });
  await writeFile(cacheFile, JSON.stringify(refreshed, null, 2), 'utf8');

  return refreshed;
}

async function isLocalDataNewerThanCache(cacheUpdatedAt) {
  const cacheTime = new Date(cacheUpdatedAt).getTime();
  const localDataFiles = [
    path.join(projectRoot, 'src/app/services/news.service.ts'),
    path.join(projectRoot, 'src/app/data/fighter-profiles.data.ts'),
    path.join(projectRoot, 'src/app/components/news-list/news-list.component.ts')
  ];

  const fileStats = await Promise.all(localDataFiles.map(file => stat(file)));

  return fileStats.some(fileStat => fileStat.mtimeMs > cacheTime);
}

async function readCache() {
  try {
    return JSON.parse(await readFile(cacheFile, 'utf8'));
  } catch {
    return undefined;
  }
}

async function refreshData() {
  // Optional: Wenn später eine echte Daten-API vorhanden ist, kann sie über
  // FIGHTNEWS_DATA_URL angebunden werden. Keys bleiben dabei im Backend/.env.
  const externalDataUrl = process.env.FIGHTNEWS_DATA_URL;

  if (externalDataUrl) {
    try {
      const externalResponse = await fetch(externalDataUrl);
      if (externalResponse.ok) {
        const externalData = await externalResponse.json();
        return normalizeSnapshot(externalData);
      }
    } catch (error) {
      console.warn('Externe Daten konnten nicht geladen werden, nutze lokalen Fallback.', error);
    }
  }

  // Fallback: Nimmt den gepflegten Projektstand aus den Angular-Dateien.
  return normalizeSnapshot(await buildLocalSnapshot());
}

async function buildLocalSnapshot() {
  const [newsSource, fighterSource, fightSource] = await Promise.all([
    readFile(path.join(projectRoot, 'src/app/services/news.service.ts'), 'utf8'),
    readFile(path.join(projectRoot, 'src/app/data/fighter-profiles.data.ts'), 'utf8'),
    readFile(path.join(projectRoot, 'src/app/components/news-list/news-list.component.ts'), 'utf8')
  ]);

  const news = evaluateLocalLiteral(extractAssignedLiteral(newsSource, 'private mockNews'));
  const fighterProfiles = evaluateLocalLiteral(extractAssignedLiteral(fighterSource, 'fighterProfiles'));
  const fights = evaluateLocalLiteral(extractAssignedLiteral(fightSource, 'fights: Fight[]'));

  return { news, fighterProfiles, fights };
}

function extractAssignedLiteral(source, marker) {
  const markerIndex = source.indexOf(marker);
  if (markerIndex === -1) {
    throw new Error(`Marker nicht gefunden: ${marker}`);
  }

  // Erst nach dem Gleichheitszeichen suchen, damit TypeScript-Typen wie News[]
  // nicht mit dem echten Array-Literal verwechselt werden.
  const assignmentIndex = source.indexOf('=', markerIndex);
  if (assignmentIndex === -1) {
    throw new Error(`Zuweisung nicht gefunden: ${marker}`);
  }

  const arrayStart = source.indexOf('[', assignmentIndex);
  const objectStart = source.indexOf('{', assignmentIndex);
  const start = arrayStart === -1 ? objectStart : objectStart === -1 ? arrayStart : Math.min(arrayStart, objectStart);

  return source.slice(start, findMatchingBracket(source, start) + 1);
}

function hasUsableData(snapshot) {
  return Boolean(
    Array.isArray(snapshot.news) &&
    snapshot.news.length > 0 &&
    Array.isArray(snapshot.fights) &&
    snapshot.fights.length > 0 &&
    snapshot.fighterProfiles &&
    Object.keys(snapshot.fighterProfiles).length > 0
  );
}

function findMatchingBracket(source, start) {
  const opener = source[start];
  const closer = opener === '[' ? ']' : '}';
  let depth = 0;
  let quote;
  let escaped = false;

  for (let index = start; index < source.length; index++) {
    const character = source[index];

    if (quote) {
      if (escaped) {
        escaped = false;
      } else if (character === '\\') {
        escaped = true;
      } else if (character === quote) {
        quote = undefined;
      }
      continue;
    }

    if (character === '\'' || character === '"' || character === '`') {
      quote = character;
      continue;
    }

    if (character === opener) depth++;
    if (character === closer) depth--;
    if (depth === 0) return index;
  }

  throw new Error('Klammer-Ende nicht gefunden');
}

function evaluateLocalLiteral(literal) {
  // Die Quelle ist lokaler Projektcode. Damit können wir bestehende TS-Daten
  // weiterverwenden, ohne sie doppelt als JSON pflegen zu müssen.
  return Function(`return (${literal});`)();
}

function normalizeSnapshot(snapshot) {
  const fights = snapshot.fights.map(fight => ({
    ...fight,
    date: toIsoString(fight.date),
    fighters: fight.fighters.map(fighter => mergeFighterProfile(snapshot.fighterProfiles, fighter))
  }));

  return {
    updatedAt: new Date().toISOString(),
    news: snapshot.news.map(item => ({
      ...item,
      publishedAt: toIsoString(item.publishedAt)
    })),
    fighterProfiles: snapshot.fighterProfiles,
    fights
  };
}

function mergeFighterProfile(fighterProfiles, fighter) {
  return {
    ...(fighterProfiles[fighter.name] ?? {}),
    ...fighter
  };
}

function getFightsForFighter(fights, fighterName) {
  return fights
    .filter(fight => fight.fighters.some(fighter => fighter.name === fighterName))
    .sort((first, second) => new Date(first.date).getTime() - new Date(second.date).getTime());
}

function toIsoString(value) {
  return value instanceof Date ? value.toISOString() : value;
}

function normalize(value) {
  return value.toLowerCase().trim();
}

function setDefaultHeaders(response) {
  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  response.setHeader('Cache-Control', 'no-store');
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(payload));
}
