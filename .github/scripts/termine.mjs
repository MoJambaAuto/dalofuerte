// Reads the public culture calendar of the Cabildo de Fuerteventura and writes daten/termine.json, the dates behind the
// page "Was ist los auf Fuerteventura?". Facts only: title, time, place, price and links. No descriptions, no pictures.
// Runs in GitHub Actions (.github/workflows/termine.yml) without any package to install.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

export const origin = 'https://culturafuerteventura.es';
const api = origin + '/wp-json/tribe/events/v1/events';
const agent = 'Mozilla/5.0 (compatible; terminabruf/0.1)';
const day = 864e5;

const named = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' };
/** Plain text of a field: no tags, entities as characters, single spaces, at most `max` characters. */
export const plain = (value, max = 160) => {
  const text = String(value ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(?:#(\d{1,7})|#x([\da-f]{1,6})|([a-z]+));/gi, (all, decimal, hex, name) => {
      if (name) return named[name.toLowerCase()] ?? all;
      const code = decimal ? Number(decimal) : parseInt(hex, 16);
      return code > 31 && code <= 0x10ffff ? String.fromCodePoint(code) : ' ';
    })
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > max ? text.slice(0, max - 1).trimEnd() + '…' : text;
};

const moment = value => {
  const match = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}):\d{2}$/.exec(value ?? '');
  return match && !Number.isNaN(Date.parse(match[1])) ? { date: match[1], time: match[2] } : null;
};

/** The times on the source are island times as printed on the poster, so they stay as they are, without a time zone.
 * Returns null for an entry that has no valid date or does not link to its own official page. */
export const readEvent = raw => {
  const start = moment(raw?.start_date);
  const end = moment(raw?.end_date) ?? start;
  const url = String(raw?.url ?? '');
  const title = plain(raw?.title);
  if (!start || !title || end.date < start.date) return null;
  if (!/^https:\/\/culturafuerteventura\.es\/evento\/[\w%-]+\/(?:\d{4}-\d{2}-\d{2}\/)?$/.test(url))
    return null;
  const venue = Array.isArray(raw.venue) ? null : raw.venue;
  const text = String(raw.description ?? '');
  const ticket = /https:\/\/(?:www\.)?ecoentradas\.com\/elegir(?:sesion|zona)\/[\w-]+/.exec(text);
  const prices = (raw.cost_details?.values ?? []).map(Number).filter(price => price >= 0);
  const timed = !raw.all_day;
  return {
    id: 'c' + Number(raw.id),
    title,
    start: start.date,
    ...(timed ? { from: start.time } : {}),
    ...(end.date > start.date ? { end: end.date } : {}),
    ...(timed && end.date === start.date && end.time > start.time ? { to: end.time } : {}),
    ...(plain(venue?.venue) ? { venue: plain(venue.venue, 80) } : {}),
    ...(plain(venue?.city) ? { town: plain(venue.city, 40) } : {}),
    ...(prices.length ? { price: Math.min(...prices) } : {}),
    ...(prices.length && Math.max(...prices) > Math.min(...prices)
      ? { upTo: Math.max(...prices) }
      : {}),
    cat: (raw.categories ?? []).map(category => plain(category?.slug, 30)).filter(Boolean),
    ...(/aforo completo|(?:entradas|localidades) agotadas/i.test(plain(text, 1e5))
      ? { full: true }
      : {}),
    url,
    ...(ticket ? { tickets: ticket[0] } : {}),
  };
};

const last = event => event.end ?? event.start;
/** The list for the site: current and coming dates, each once, earliest first. */
export const readList = (raw, today) =>
  [
    ...new Map(
      raw
        .map(readEvent)
        .filter(Boolean)
        .map(event => [event.id, event]),
    ).values(),
  ]
    .filter(event => last(event) >= today)
    .sort((a, b) =>
      (a.start + (a.from ?? '') + a.id).localeCompare(b.start + (b.from ?? '') + b.id),
    );

/** A source that suddenly lost more than half of its dates is more likely broken than empty. Such a list only counts
 * once the published one is three days old. */
export const believable = (before, events, now) => {
  const coming = (before?.termine ?? []).filter(
    event => last(event) >= now.toISOString().slice(0, 10),
  );
  return events.length * 2 >= coming.length || now - Date.parse(before.stand) > 3 * day;
};

/** Text of the file, or null when nothing changed and the last check is younger than 6 hours, so that both
 * runs of a day publish when they looked. */
export const nextFile = (before, events, now) => {
  const same = JSON.stringify(before?.termine) === JSON.stringify(events);
  if (same && now - Date.parse(before.stand) < 6 * 36e5) return null;
  const stand = now.toISOString().slice(0, 16) + 'Z';
  const lines = events.map(event => '  ' + JSON.stringify(event)).join(',\n');
  return `{\n "stand": "${stand}",\n "quelle": "${origin}/eventos/",\n "termine": [\n${lines}\n ]\n}\n`;
};

/** Asks from the day before: the source leaves out everything that ends on the day it is given, and a concert would
 * disappear on the very day it takes place. readList drops what is over. */
export const address = (now, page) =>
  `${api}?per_page=50&ends_after=${new Date(now - day).toISOString().slice(0, 10)}&page=${page}`;

async function load(now) {
  const events = [];
  for (let page = 1, pages = 1; page <= pages && page <= 10; page++) {
    const answer = await fetch(address(now, page), {
      headers: { accept: 'application/json', 'user-agent': agent },
      signal: AbortSignal.timeout(30_000),
    });
    if (!answer.ok) throw new Error('HTTP ' + answer.status);
    const body = await answer.json();
    if (!Array.isArray(body.events)) throw new Error('no list of events');
    events.push(...body.events);
    pages = Number(body.total_pages) || 1;
  }
  return events;
}

async function main(file) {
  const now = new Date();
  const before = await readFile(file, 'utf8').then(JSON.parse, () => null);
  const age = before ? (now - Date.parse(before.stand)) / day : Infinity;
  try {
    const events = readList(await load(now), now.toISOString().slice(0, 10));
    if (!events.length) throw new Error('empty list');
    if (!believable(before, events, now)) throw new Error('only ' + events.length + ' dates left');
    const text = nextFile(before, events, now);
    if (text) {
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, text);
    }
    console.log(events.length + ' dates, ' + (text ? 'file written' : 'nothing new'));
    for (const event of events) console.log(event.start, event.from ?? '     ', event.title);
  } catch (error) {
    // One failed visit is normal. The published dates stay, and the page hides past ones on its own.
    console.log('::warning::' + String(error?.message ?? error).slice(0, 200));
    if (age > 7) {
      console.log('::error::The published dates are older than seven days.');
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await main(process.argv[2] ?? 'daten/termine.json');
