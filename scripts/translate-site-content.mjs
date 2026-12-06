import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const cachePath = resolve('.cache/site-translations.json');
let cache = {};
try { cache = JSON.parse(await readFile(cachePath, 'utf8')); } catch {}
await mkdir(resolve('.cache'), { recursive: true });
const saveCache = () => writeFile(cachePath, JSON.stringify(cache, null, 2), 'utf8');

function identityDescription(source, translated) {
  const words = { Male: 'Homme', Female: 'Femme', Small: 'Petite', Medium: 'Moyenne', Slim: 'Mince', Heavy: 'Forte', Large: 'Forte', Athletic: 'Athlétique', Unknown: 'Non renseigné', 'Med-to-Large': 'Moyenne à forte' };
  if (/^(Male|Female) /.test(source) && !source.includes('\n')) {
    return source.replace(/\b(Med-to-Large|Male|Female|Small|Medium|Slim|Heavy|Large|Athletic|Unknown)\b/g, value => words[value]);
  }
  if (!source.startsWith('Sex: ')) return translated;
  const labels = { Sex: 'Sexe', Height: 'Taille', Weight: 'Poids', Build: 'Corpulence', 'D.O.B.': 'Date de naissance' };
  const identity = source.split('\n\n')[0].split(' · ').map(part => {
    const index = part.indexOf(':');
    const label = part.slice(0, index);
    const value = part.slice(index + 1).trim();
    return `${labels[label] || label} : ${words[value] || value}`;
  }).join(' · ');
  return `${identity}\n\n${translated.split('\n\n').slice(1).join('\n\n')}`;
}

export async function translate(text, from, to) {
  if (!text?.trim()) return text || '';
  const key = `${from}:${to}:${text}`;
  if (cache[key]) return cache[key];
  // Keep requests small, preserving the original paragraph boundaries.
  if (text.length > 3500) {
    const parts = text.match(/[\s\S]{1,3000}(?:\s|$)/g);
    if (!parts || parts.join('') !== text) throw new Error('Unable to split source text safely');
    const output = [];
    for (const part of parts) output.push(await translate(part, from, to));
    return cache[key] = output.join(' ');
  }
  const url = new URL('https://translate.googleapis.com/translate_a/single');
  url.search = new URLSearchParams({ client: 'gtx', sl: from, tl: to, dt: 't', q: text });
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
      if (!response.ok) throw new Error(`Translation HTTP ${response.status}`);
      const body = await response.json();
      const result = body[0]?.map(segment => segment[0] || '').join('');
      if (!result?.trim()) throw new Error('Empty translation');
      return cache[key] = result;
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
    }
  }
}

async function translateMissions() {
  await import(pathToFileURL(resolve('assets/js/wiki-mission-data.js')));
  const source = globalThis.WIKI_MISSION_DATA;
  const result = {};
  const jobs = [];
  const fields = ['brief', 'synopsis', 'objectives', 'calls', 'media', 'mapNotes', 'story', 'mediaTranscript'];
  for (const [title, mission] of Object.entries(source)) {
    const translated = result[title] = {};
    const enqueue = (target, key, text) => jobs.push(async () => { target[key] = await translate(text, 'en', 'fr'); });
    for (const field of fields) enqueue(translated, field, mission[field] || '');
    translated.faction = mission.faction; // Official organization names.
    for (const type of ['civilians', 'suspects', 'evidence']) {
      translated[type] = (mission[type] || []).map(item => {
        const record = { ...item };
        jobs.push(async () => { record.desc = identityDescription(item.desc, await translate(item.desc, 'en', 'fr')); });
        if (type === 'evidence') enqueue(record, 'name', item.name);
        return record;
      });
    }
  }
  let next = 0;
  let done = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (next < jobs.length) {
      const job = jobs[next++];
      await job();
      if (++done % 25 === 0) { await saveCache(); process.stdout.write(`${done}/${jobs.length}\n`); }
    }
  }));
  await saveCache();
  await writeFile(resolve('assets/js/mission-translations.js'), `// French translations of the English wiki text. Original source and attribution: wiki-mission-data.js.\n// Generated translations; review terminology against the official game localization.\nglobalThis.MISSION_TRANSLATIONS = ${JSON.stringify(result, null, 2)};\n`, 'utf8');
  process.stdout.write(`Translated ${Object.keys(result).length} missions.\n`);
}

if (process.argv[2] === '--missions') await translateMissions();
