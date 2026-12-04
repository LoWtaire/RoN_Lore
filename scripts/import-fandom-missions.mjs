import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const titles = [
  'Thank You, Come Again', '23 Megabytes a Second', 'Twisted Nerve', 'The Spider', 'A Lethal Obsession',
  'Ides of March', 'Sinuous Trail', 'Ends of the Earth', 'Greased Palms', 'Valley of the Dolls', 'Elephant',
  'Rust Belt', 'Sins of the Father', 'Neon Tomb', 'Buy Cheap, Buy Twice', 'Carriers of the Vine', 'Relapse',
  'Hide and Seek', 'Dorms', 'Narcos', 'Lawmaker', 'Mirage at Sea', 'Leviathan', '3 Letter Triad',
  'Hunger Strike', 'Stolen Valor', 'No Good Deed', 'All Gods Burn', 'A New America'
];

const api = 'https://ready-or-not.fandom.com/api.php?action=parse&format=json&prop=wikitext%7Crevid&page=';

export function cleanWiki(value = '', preserveLines = false) {
  return String(value)
    .replace(/<ref[^>]*>[\s\S]*?<\/ref>|<ref[^/]*\/>/gi, '')
    .replace(/\{\{quote\s*\|\s*(?:quote|text)\s*=([\s\S]*?)\}\}/gi, (_, content) => content.split(/\|\s*source\s*=/i)[0])
    .replace(/\{\{[^{}]*\}\}/g, '')
    .replace(/\[\[(?:File|Image|Category):[^\]]*\]\]/gi, '')
    .replace(/\[\[\|[^\]]*\]\]/g, '')
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, target, label) => label || target)
    .replace(/\[https?:\/\/\S+\s+([^\]]+)\]/g, '$1')
    .replace(/^[\t ]*\{\|[^\n]*$/gm, '')
    .replace(/^[\t ]*\|[}-].*$/gm, '')
    .replace(/^[\t ]*[|!][\t ]*/gm, '')
    .replace(/'{2,5}/g, '')
    .replace(/<br\s*\/?>/gi, preserveLines ? '\n' : ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"')
    .replace(/^[*#:;]+[\t ]*/gm, preserveLines ? '• ' : '')
    .replace(/^={2,6}[\t ]*(.*?)[\t ]*={2,6}[\t ]*$/gm, '$1:')
    .replace(preserveLines ? /[^\S\n]+/g : /\s+/g, ' ')
    .replace(preserveLines ? /\n[\t ]+/g : /$^/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function field(text, name) {
  return cleanWiki(text.match(new RegExp(`\\|\\s*${name}\\s*=\\s*([\\s\\S]*?)(?=\\|\\s*\\w+\\s*=|\\n\\s*\\}\\})`, 'i'))?.[1] || '');
}

function extractTablePeople(text, caption) {
  const tables = [...text.matchAll(/\{\|class="fandom-table"([\s\S]*?)\n\|\}/g)]
    .map(match => match[1])
    .filter(table => new RegExp(`\\|\\+${caption}`, 'i').test(table));
  const people = [];
  for (const table of tables) {
    const rows = table.split(/\n\|-\s*\n/);
    if (!/colspan="5"/i.test(table)) {
      for (const row of rows.slice(1)) {
        const cells = row.trim().split(/\n\|(?![+-])/).map(cell => cleanWiki(cell.replace(/^\|/, ''), true));
        const name = cells[1];
        if (name && !people.some(person => person.name === name)) people.push({ name, desc: cells.slice(2).join(' ') });
      }
      continue;
    }
    for (let index = 0; index < rows.length; index += 1) {
      const nameMatch = rows[index].match(/\|colspan="5"\|(?:\[\[)?([^\]\n|]+)(?:\]\])?/i);
      if (!nameMatch || /^Name$/i.test(nameMatch[1])) continue;
      const name = cleanWiki(nameMatch[1]);
      const descriptionRow = rows[index + 2] || '';
      const physical = (rows[index + 1] || '').trim().split(/\n/).map(cell => cleanWiki(cell.replace(/^\|/, '')));
      const labels = ['Sex', 'Height', 'Weight', 'Build', 'D.O.B.'];
      const identity = physical.length === 5 ? physical.map((value, i) => `${labels[i]}: ${value}`).join(' · ') : '';
      const description = [identity, cleanWiki(descriptionRow.replace(/^\|colspan="5"\|/i, ''), true)].filter(Boolean).join('\n\n');
      if (name && !people.some(person => person.name === name)) people.push({ name, desc: description });
    }
  }
  return people;
}

export function section(text, heading) {
  return text.match(new RegExp(`^==\\s*${heading}\\s*==\\s*$([\\s\\S]*?)(?=^==[^=]|$(?![\\s\\S]))`, 'mi'))?.[1]?.trim() || '';
}

function extractEvidence(text) {
  const content = section(text, 'Evidence');
  return [...content.matchAll(/'''(.+?):'''\s*(?:<br\s*\/?>)?\s*([\s\S]*?)(?=\n\s*'''[^\n]+?:'''|$(?![\s\S]))/g)]
    .map(match => ({ name: cleanWiki(match[1]), desc: cleanWiki(match[2], true) }))
    .filter(item => item.name);
}

export function parseMission(title, text) {
  const quoteTemplate = text.match(/\{\{quote\s*\|[\s\S]*?\}\}/i)?.[0] || '';
  const quote = cleanWiki(quoteTemplate);
  const siteName = field(text, 'title1');
  const location = field(text, 'location');
  const date = field(text, 'date');
  const time = field(text, 'time');
  const caseName = field(text, 'casename');
  const faction = field(text, 'faction');
  const suspects = extractTablePeople(text, 'Suspects');
  const civilians = extractTablePeople(text, 'Civilians');
  const evidence = extractEvidence(text);
  const rawSuspects = text.match(/\|\s*suspect\s*=([\s\S]*?)(?=\|\s*\w+\s*=|\n\s*\}\})/i)?.[1] || '';
  const namedSuspects = rawSuspects.split(/\n\s*\*|<br\s*\/?>|,|\band\b/i).map(name => cleanWiki(name).replace(/^[*'"\s]+|['"\s]+$/g, '')).filter(name => name && !/unknown/i.test(name));
  namedSuspects.forEach(name => { if (!suspects.some(person => person.name.toLowerCase() === name.toLowerCase())) suspects.push({ name, desc: 'Identité signalée dans la fiche opérationnelle du wiki.' }); });
  const briefing = cleanWiki(section(text, 'Mission Brief(?:ing)?'), true);
  const brief = briefing || quote;
  return {
    siteName: siteName || title,
    caseName,
    faction,
    location: location || siteName,
    date,
    time,
    brief,
    synopsis: quote,
    objectives: cleanWiki(section(text, '(?:Mission )?Objectives'), true),
    calls: cleanWiki(section(text, '911 Call Transcript(?:s)?'), true),
    media: cleanWiki(section(text, 'Media'), true),
    mapNotes: cleanWiki(section(text, 'The Map'), true),
    story: cleanWiki(section(text, '(?:The )?Story'), true),
    mediaTranscript: cleanWiki(section(text, 'Media Transcript'), true),
    civilians,
    suspects,
    evidence,
    wikiUrl: `https://ready-or-not.fandom.com/wiki/${encodeURIComponent(title.replaceAll(' ', '_'))}`
  };
}

export async function importMissions() {
const result = {};
for (const title of titles) {
  const response = await fetch(`${api}${encodeURIComponent(title)}`, { headers: { 'User-Agent': 'RoN-Lore/1.0 content import' } });
  if (!response.ok) throw new Error(`${title}: HTTP ${response.status}`);
  const body = await response.json();
  const text = body.parse?.wikitext?.['*'];
  if (!text) throw new Error(`${title}: page without wikitext`);
  result[title] = parseMission(title, text);
  result[title].wikiRevision = body.parse.revid;
  process.stdout.write(`${title}\n`);
}

const banner = `// Imported from Ready or Not Wiki (Fandom), CC BY-SA; attribution and revision per mission.\n// Text cleaned from wiki markup, without truncation. No automatic translation.\n`;
await writeFile(resolve('assets/js/wiki-mission-data.js'), `${banner}globalThis.WIKI_MISSION_DATA = ${JSON.stringify(result, null, 2)};\n`, 'utf8');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await importMissions();
