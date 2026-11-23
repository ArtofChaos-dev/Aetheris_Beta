// Astronomy unit tests: real positions from astronomy-engine, checked against
// published ephemeris values (equinox/solstice instants, eclipse new/full
// moons, published retrograde stations). Tolerance ~1 degree as briefed.
// Applejack, Lead Development Agent (Art of Chaos), 2026-11-23
import { describe, expect, it } from 'vitest';
import {
  ascendantMidheaven,
  calculateLunarPhase,
  calculateNatalChart,
  eclipticLongitude,
  isRetrograde,
  localSiderealAngles,
  nextMoonQuarters,
  wholeSignHouse,
} from './astronomy';

const sep = (a: number, b: number) => {
  const d = Math.abs((((a - b) % 360) + 540) % 360 - 180);
  return d;
};

describe('Sun longitude vs published equinox/solstice instants', () => {
  // USNO / timeanddate published instants (UTC).
  const cases: [string, number][] = [
    ['2024-03-20T03:06:00Z', 0], // March equinox 2024
    ['2024-06-20T20:51:00Z', 90], // June solstice 2024
    ['2024-09-22T12:44:00Z', 180], // September equinox 2024
    ['2023-12-22T03:27:00Z', 270], // December solstice 2023
  ];
  it.each(cases)('%s -> %d deg', (iso, expected) => {
    expect(sep(eclipticLongitude('Sun', new Date(iso)), expected)).toBeLessThan(0.05);
  });

  it('J2000.0 apparent solar longitude is ~280.37 deg', () => {
    expect(sep(eclipticLongitude('Sun', new Date('2000-01-01T12:00:00Z')), 280.37)).toBeLessThan(0.1);
  });
});

describe('Moon longitude vs published eclipse syzygies', () => {
  it('2024-04-08 18:21 UTC new moon (total solar eclipse) at 19 deg 24 min Aries', () => {
    const d = new Date('2024-04-08T18:21:00Z');
    expect(sep(eclipticLongitude('Moon', d), 19.4)).toBeLessThan(1);
    expect(sep(eclipticLongitude('Moon', d), eclipticLongitude('Sun', d))).toBeLessThan(0.5);
  });
  it('2025-03-14 06:55 UTC full moon (total lunar eclipse) at 23 deg 57 min Virgo', () => {
    const d = new Date('2025-03-14T06:55:00Z');
    expect(sep(eclipticLongitude('Moon', d), 150 + 23.95)).toBeLessThan(1);
    expect(sep(eclipticLongitude('Moon', d), eclipticLongitude('Sun', d) + 180)).toBeLessThan(0.5);
  });
});

describe('retrograde motion is real, not idx % 3', () => {
  it('Mercury retrograde 2024-04-01..04-25: retro on 04-10, direct on 05-15', () => {
    expect(isRetrograde('Mercury', new Date('2024-04-10T00:00:00Z'))).toBe(true);
    expect(isRetrograde('Mercury', new Date('2024-05-15T00:00:00Z'))).toBe(false);
  });
  it('Jupiter retrograde 2024-10-09..2025-02-04: retro on 2024-12-01, direct on 2025-04-01', () => {
    expect(isRetrograde('Jupiter', new Date('2024-12-01T00:00:00Z'))).toBe(true);
    expect(isRetrograde('Jupiter', new Date('2025-04-01T00:00:00Z'))).toBe(false);
  });
  it('Mars retrograde 2024-12-06..2025-02-23: retro on 2025-01-12', () => {
    expect(isRetrograde('Mars', new Date('2025-01-12T00:00:00Z'))).toBe(true);
  });
  it('the Sun and Moon are never retrograde', () => {
    const d = new Date('2024-04-10T00:00:00Z');
    expect(isRetrograde('Sun', d)).toBe(false);
    expect(isRetrograde('Moon', d)).toBe(false);
  });
});

describe('Ascendant / Midheaven', () => {
  it('equator, RAMC 0: MC 0 Aries, ASC 0 Cancer', () => {
    const { asc, mc } = ascendantMidheaven(0, 23.44, 0);
    expect(sep(mc, 0)).toBeLessThan(1e-9);
    expect(sep(asc, 90)).toBeLessThan(1e-9);
  });
  it('equator, RAMC 90: MC 0 Cancer, ASC 0 Libra', () => {
    const { asc, mc } = ascendantMidheaven(90, 23.44, 0);
    expect(sep(mc, 90)).toBeLessThan(1e-9);
    expect(sep(asc, 180)).toBeLessThan(1e-9);
  });

  // The Ascendant must be the ecliptic point on the eastern horizon.
  const horizonCheck = (iso: string, lat: number, lon: number) => {
    const date = new Date(iso);
    const { ramc, obliquity } = localSiderealAngles(date, lon);
    const { asc } = ascendantMidheaven(ramc, obliquity, lat);
    const e = obliquity * Math.PI / 180;
    const l = asc * Math.PI / 180;
    const ra = Math.atan2(Math.sin(l) * Math.cos(e), Math.cos(l));
    const dec = Math.asin(Math.sin(e) * Math.sin(l));
    const H = ramc * Math.PI / 180 - ra;
    const phi = lat * Math.PI / 180;
    const alt = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H));
    return { altDeg: alt * 180 / Math.PI, east: Math.sin(H) < 0 };
  };
  it.each([
    ['1996-10-31T03:33:00Z', 31.2001, 29.9187],
    ['2024-06-20T20:51:00Z', 40.71, -74.0],
    ['1985-01-15T09:00:00Z', -33.87, 151.21],
    ['2010-07-01T00:00:00Z', 60.17, 24.94],
  ])('ASC sits on the eastern horizon (%s, %d, %d)', (iso, lat, lon) => {
    const r = horizonCheck(iso as string, lat as number, lon as number);
    expect(Math.abs(r.altDeg)).toBeLessThan(1e-6);
    expect(r.east).toBe(true);
  });
});

describe('natal chart', () => {
  const chart = calculateNatalChart('2024-04-08', '18:21', 40.71, -74.0);
  it('uses real positions (Sun and Moon conjunct at the 2024 eclipse)', () => {
    const sun = chart.bodies.find((b) => b.name === 'Sun')!;
    const moon = chart.bodies.find((b) => b.name === 'Moon')!;
    expect(sun.sign).toBe('Aries');
    expect(moon.sign).toBe('Aries');
    expect(sun.degree).toBe(19);
    expect(chart.aspects.some((a) => a.planet1 === 'Sun' && a.planet2 === 'Moon' && a.aspectType === 'Conjunction')).toBe(true);
  });
  it('the eclipse was visible in New York, so it is a day chart', () => {
    expect(chart.isDayChart).toBe(true);
  });
  it('houses are whole-sign from the Ascendant', () => {
    for (const b of chart.bodies) expect(b.house).toBe(wholeSignHouse(b.longitude!, chart.ascLongitude));
    expect(wholeSignHouse(5, 3)).toBe(1);
    expect(wholeSignHouse(35, 355)).toBe(3);
  });
  it('the default placeholder birth data computes without errors', () => {
    const c = calculateNatalChart('1996-10-31', '03:33', 31.2001, 29.9187);
    expect(c.bodies).toHaveLength(10);
    expect(c.bodies.find((b) => b.name === 'Sun')!.sign).toBe('Scorpio');
  });
  it('bad input falls back instead of throwing', () => {
    expect(() => calculateNatalChart('', '', NaN, NaN)).not.toThrow();
  });
});

describe('lunar phase', () => {
  it('full moon on 2025-03-14 eclipse', () => {
    const l = calculateLunarPhase(new Date('2025-03-14T06:55:00Z'));
    expect(l.phaseName).toBe('Full Moon');
    expect(l.illumination).toBeGreaterThanOrEqual(99);
    expect(l.currentSign).toBe('Virgo');
  });
  it('next new moon after 2024-04-01 is 2024-04-08', () => {
    expect(calculateLunarPhase(new Date('2024-04-01T00:00:00Z')).nextNewMoon).toBe('2024-04-08');
  });
  it('moon quarters come in order 0,1,2,3', () => {
    const q = nextMoonQuarters(new Date('2024-04-01T00:00:00Z'), 5);
    expect(q[0].quarter).toBe(3); // last quarter 2024-04-02
    expect(q[1].quarter).toBe(0); // new moon 2024-04-08
    expect(q[1].date.toISOString().slice(0, 10)).toBe('2024-04-08');
  });
});
