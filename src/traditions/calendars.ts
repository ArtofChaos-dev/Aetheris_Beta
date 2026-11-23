// Calendar helpers used by the tradition packs (pure functions, unit-tested).
// - Western church year: Easter by the Gregorian computus (the "anonymous
//   Gregorian algorithm", Meeus), then the seasons and principal feasts.
// - Uposatha days: Theravada observance days on the new, full and half
//   moons, from astronomy-engine's moon quarters.
// Applejack, Lead Development Agent (Art of Chaos), 2026-11-23
import { nextMoonQuarters } from '../utils/astronomy';

const DAY = 86400000;

/** Local calendar date at midnight (no time-of-day). */
export const dateOnly = (d: Date): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const sameDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const daysBetween = (a: Date, b: Date): number => Math.round((dateOnly(b).getTime() - dateOnly(a).getTime()) / DAY);

/** Western (Gregorian) Easter Sunday, local date. */
export function westernEaster(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3 = March, 4 = April
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

/** First Sunday of Advent: the fourth Sunday before Christmas (27 Nov - 3 Dec). */
export function adventSunday(year: number): Date {
  const christmas = new Date(year, 11, 25);
  const back = christmas.getDay() === 0 ? 7 : christmas.getDay();
  return addDays(christmas, -back - 21);
}

/** Baptism of the Lord: the Sunday after 6 January (ends the Christmas season). */
function baptismOfTheLord(year: number): Date {
  const epiphany = new Date(year, 0, 6);
  return addDays(epiphany, 7 - epiphany.getDay());
}

export interface LiturgicalDay {
  season: 'Advent' | 'Christmas' | 'Ordinary Time' | 'Lent' | 'Holy Week' | 'Easter';
  feast?: string;
}

const FIXED_FEASTS: [number, number, string][] = [
  [0, 1, 'Mary, Mother of God (Octave of Christmas)'],
  [0, 6, 'The Epiphany'],
  [1, 2, 'The Presentation of the Lord'],
  [2, 25, 'The Annunciation'],
  [5, 24, 'The Birth of John the Baptist'],
  [7, 6, 'The Transfiguration'],
  [10, 1, 'All Saints'],
  [10, 2, 'All Souls'],
  [11, 25, 'Christmas Day'],
];

/** Season and principal feast for a local date, by the Western church calendar. */
export function liturgicalDay(date: Date): LiturgicalDay {
  const d = dateOnly(date);
  const y = d.getFullYear();
  const easter = westernEaster(y);
  const ashWednesday = addDays(easter, -46);
  const palmSunday = addDays(easter, -7);
  const pentecost = addDays(easter, 49);
  const advent = adventSunday(y);
  const fromEaster = daysBetween(easter, d);

  const movable: [number, string][] = [
    [-46, 'Ash Wednesday'],
    [-7, 'Palm Sunday'],
    [-3, 'Holy Thursday'],
    [-2, 'Good Friday'],
    [-1, 'Holy Saturday'],
    [0, 'Easter Sunday'],
    [39, 'The Ascension'],
    [49, 'Pentecost'],
    [56, 'Trinity Sunday'],
  ];
  let feast = movable.find(([n]) => n === fromEaster)?.[1];
  if (!feast && sameDay(d, addDays(advent, -7))) feast = 'Christ the King';
  if (!feast) feast = FIXED_FEASTS.find(([m, day]) => d.getMonth() === m && d.getDate() === day)?.[2];

  let season: LiturgicalDay['season'];
  if (d >= advent && d < new Date(y, 11, 25)) season = 'Advent';
  else if (d >= new Date(y, 11, 25) || d <= baptismOfTheLord(y)) season = 'Christmas';
  else if (d >= ashWednesday && d < palmSunday) season = 'Lent';
  else if (d >= palmSunday && d < easter) season = 'Holy Week';
  else if (d >= easter && d <= pentecost) season = 'Easter';
  else season = 'Ordinary Time';

  if (!feast && d.getDay() === 0) feast = `Sunday in ${season}`;
  return { season, feast };
}

export const MOON_QUARTER_NAMES = ['new moon', 'first-quarter (half) moon', 'full moon', 'last-quarter (half) moon'] as const;

export interface UposathaInfo {
  isToday: boolean;
  /** The uposatha today, or the next one. */
  date: Date;
  moon: (typeof MOON_QUARTER_NAMES)[number];
}

/**
 * Uposatha (observance) days fall on the new, full and half moons. Dated here by
 * the local calendar day of the astronomical phase; monasteries set the exact
 * day by their own calendars, which can differ by a day.
 */
export function uposatha(now: Date): UposathaInfo {
  const today = dateOnly(now);
  const quarters = nextMoonQuarters(today, 2);
  const first = quarters.find((q) => dateOnly(q.date) >= today) ?? quarters[0];
  return {
    isToday: sameDay(first.date, today),
    date: dateOnly(first.date),
    moon: MOON_QUARTER_NAMES[first.quarter],
  };
}
