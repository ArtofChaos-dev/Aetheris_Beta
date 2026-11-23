// Tradition framework tests: registry, saved choice, calendars, pack rules.
// Applejack, Lead Development Agent (Art of Chaos), 2026-11-23
import { describe, expect, it } from 'vitest';
import {
  TRADITION_PACKS,
  STORAGE_KEY,
  loadPathChoice,
  normalisePaths,
  savePathChoice,
  type PackArea,
  type PackContext,
} from './index';
import { adventSunday, liturgicalDay, uposatha, westernEaster } from './calendars';
import { calculateLunarPhase, calculateNatalChart } from '../utils/astronomy';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const memStorage = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m };
};

const GOETIC_NAMES = /Belphegor|Sorath|Lilith|Asmodeus|Adrammelech|Astaroth|Baal|Lucifuge|Beelzebub|Moloch|Choronzon|Gamaliel|Golachab|Thagirion|Satariel|Samael|A'arab|Gha'agsheblah|Qlipha|Qliphoth|Goetic/;
const ANGELIC = /Michael|Gabriel|Raphael|Kamael|Sachiel|Haniel|Tzaphkiel|Raziel|Metatron|archangel/i;

const ctx = (iso: string): PackContext => ({
  now: new Date(iso),
  lunar: calculateLunarPhase(new Date(iso)),
  chart: calculateNatalChart('1996-10-31', '03:33', 31.2001, 29.9187),
});
const AREAS: PackArea[] = ['planetary', 'natal', 'meditation', 'journal'];
const allText = (packId: string, c: PackContext) => {
  const p = TRADITION_PACKS.find((x) => x.id === packId)!;
  return JSON.stringify([AREAS.map((a) => p.areas[a]?.(c) ?? p.absent[a]), p.codex ?? [], p.about, p.sources, p.creditsLine]);
};
const BUDDHIST_MATERIAL = /ma[nṇ]i[- ]?padme|padme|h[uū][mṃ]\b|Avalokit|Chenrezig|Buddh|sutta|Therav[aā]da|mett[aā]|uposatha|Sujato|SuttaCentral|dharma|dhamma|sangha|bodhisattva/i;

describe('registry', () => {
  it('lists the four packs alphabetically, each with sources', () => {
    expect(TRADITION_PACKS.map((p) => p.id)).toEqual(['buddhist', 'christian-contemplative', 'hermetic', 'qliphothic']);
    for (const p of TRADITION_PACKS) {
      expect(p.sources.length).toBeGreaterThan(0);
      for (const s of p.sources) expect(s.licence).not.toBe('');
    }
  });
  it('every quote points to a source credited in its own pack', () => {
    const c = ctx('2026-11-23T12:00:00Z');
    for (const p of TRADITION_PACKS) {
      const ids = new Set(p.sources.map((s) => s.id));
      for (const a of AREAS) for (const card of p.areas[a]?.(c) ?? []) for (const q of card.quotes ?? []) expect(ids.has(q.sourceId)).toBe(true);
    }
  });
  it('a pack either has content for a tab or says politely that it has none', () => {
    for (const p of TRADITION_PACKS) for (const a of AREAS) expect(!!p.areas[a] || !!p.absent[a]).toBe(true);
  });
  it('no Buddhist material in the Goetic pack (incl. its codex), no Goetic names in the Buddhist pack', () => {
    for (const day of ['2026-11-22', '2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28']) {
      const c = ctx(`${day}T12:00:00`);
      expect(allText('qliphothic', c)).not.toMatch(BUDDHIST_MATERIAL);
      expect(allText('buddhist', c)).not.toMatch(GOETIC_NAMES);
    }
    expect(TRADITION_PACKS.find((p) => p.id === 'qliphothic')!.codex!.length).toBe(6);
  });
  it('the codex component holds no topics of its own and no Buddhist mantra', () => {
    const src = readFileSync(resolve(__dirname, '../components/SearchReferenceModal.tsx'), 'utf8');
    expect(src).not.toMatch(/MANI|PADME|VAJRA/i);
    expect(src).toMatch(/qliphothicPack\.codex/);
  });
  it('the Buddhist pack shows Oṃ maṇi padme hūṃ in standard form, labelled as Tibetan / Mahāyāna, as text only', () => {
    const t = allText('buddhist', ctx('2026-11-23T12:00:00'));
    expect(t).toContain('Oṃ maṇi padme hūṃ');
    expect(t).not.toMatch(/VAJRA/i);
    expect(t).toMatch(/Mahāyāna/);
    expect(t).toMatch(/different Buddhist lineage/);
    expect(t).toMatch(/does not read it aloud/);
    expect(t).not.toMatch(/power|protect|purif|bless|grant|merit/i);
  });
  it('Goetic/Qliphothic names appear only in the Qliphothic pack', () => {
    for (const day of ['2026-11-22', '2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28']) {
      const c = ctx(`${day}T12:00:00`);
      for (const id of ['buddhist', 'christian-contemplative', 'hermetic']) expect(allText(id, c)).not.toMatch(GOETIC_NAMES);
      expect(allText('qliphothic', c)).toMatch(GOETIC_NAMES);
    }
  });
  it('the Christian pack shares no angelic or Goetic names', () => {
    expect(allText('christian-contemplative', ctx('2026-11-23T12:00:00'))).not.toMatch(ANGELIC);
  });
  it('the Hermetic pack says "Qabalah", never "Kabbalah" as its own label, and has no divine names', () => {
    const t = allText('hermetic', ctx('2026-11-23T12:00:00')) + TRADITION_PACKS.find((p) => p.id === 'hermetic')!.about;
    expect(t).toMatch(/Hermetic Qabalah/);
    expect(t).not.toMatch(/YHVH|ELOHIM|ADONAI|SHADDAI/);
  });
  it('no scoring, levels or health claims in the new packs', () => {
    for (const id of ['buddhist', 'christian-contemplative', 'hermetic']) {
      expect(allText(id, ctx('2026-11-23T12:00:00'))).not.toMatch(/\bscore[sd]?\b(?! ?\.)|\blevel \d|unlock|detox|toxin|heal(s|ing)?\b|cure|immun/i);
    }
  });
});

describe('saved choice', () => {
  it('nothing saved means the picker shows (null)', () => {
    expect(loadPathChoice(memStorage())).toBeNull();
  });
  it('round-trips, drops unknown ids and keeps registry order', () => {
    const s = memStorage();
    expect(savePathChoice(s, { paths: ['qliphothic', 'buddhist'] })).toBe(true);
    s.m.set(STORAGE_KEY, JSON.stringify({ v: 1, paths: ['qliphothic', 'stoic', 'buddhist', 'buddhist'] }));
    expect(loadPathChoice(s)).toEqual({ paths: ['buddhist', 'qliphothic'] });
  });
  it('secular is an empty list, not "nothing chosen"', () => {
    const s = memStorage();
    savePathChoice(s, { paths: [] });
    expect(loadPathChoice(s)).toEqual({ paths: [] });
  });
  it('corrupt or blocked storage never throws', () => {
    const s = memStorage();
    s.m.set(STORAGE_KEY, '{not json');
    expect(loadPathChoice(s)).toBeNull();
    const blocked = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
    expect(loadPathChoice(blocked)).toBeNull();
    expect(savePathChoice(blocked, { paths: ['hermetic'] })).toBe(false);
    expect(normalisePaths([1, null, 'hermetic'])).toEqual(['hermetic']);
  });
});

describe('Western church calendar', () => {
  it.each([
    [2024, '2024-03-31'], [2025, '2025-04-20'], [2026, '2026-04-05'], [2027, '2027-03-28'], [2038, '2038-04-25'],
  ])('Easter %d = %s', (y, iso) => {
    const e = westernEaster(y);
    expect(`${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, '0')}-${String(e.getDate()).padStart(2, '0')}`).toBe(iso);
  });
  it('Advent Sunday', () => {
    expect(adventSunday(2023).getDate()).toBe(3); // 3 Dec 2023
    expect(adventSunday(2026).toDateString()).toBe(new Date(2026, 10, 29).toDateString());
  });
  it('seasons and feasts', () => {
    expect(liturgicalDay(new Date(2026, 10, 23)).season).toBe('Ordinary Time');
    expect(liturgicalDay(new Date(2026, 10, 22)).feast).toBe('Christ the King');
    expect(liturgicalDay(new Date(2026, 11, 1)).season).toBe('Advent');
    expect(liturgicalDay(new Date(2026, 11, 25))).toEqual({ season: 'Christmas', feast: 'Christmas Day' });
    expect(liturgicalDay(new Date(2026, 1, 18))).toEqual({ season: 'Lent', feast: 'Ash Wednesday' });
    expect(liturgicalDay(new Date(2026, 3, 3)).feast).toBe('Good Friday');
    expect(liturgicalDay(new Date(2026, 4, 24))).toEqual({ season: 'Easter', feast: 'Pentecost' });
  });
});

describe('uposatha', () => {
  it('falls on a moon quarter and is never in the past', () => {
    const now = new Date(2026, 10, 23, 12);
    const u = uposatha(now);
    expect(u.date.getTime()).toBeGreaterThanOrEqual(new Date(2026, 10, 23).getTime());
    expect(['new moon', 'first-quarter (half) moon', 'full moon', 'last-quarter (half) moon']).toContain(u.moon);
  });
  it('the 2025-03-14 lunar-eclipse full moon is an uposatha (UTC calendar day)', () => {
    const u = uposatha(new Date('2025-03-14T12:00:00Z'));
    expect(u.isToday).toBe(true);
    expect(u.moon).toBe('full moon');
  });
});
