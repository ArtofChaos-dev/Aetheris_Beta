import * as Astronomy from 'astronomy-engine';
import { CelestialBody, PlanetaryAspect, LunarPhaseInfo, DailyInvocation } from '../types';

export const ZODIAC_SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer',
  'Leo', 'Virgo', 'Libra', 'Scorpio',
  'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
];

const PLANET_THEMES: Record<string, string> = {
  Sun: "core vitality and self-expression",
  Moon: "emotional needs and intuition",
  Mars: "drive, action, and boundaries",
  Mercury: "communication and mental clarity",
  Jupiter: "growth, optimism, and abundance",
  Venus: "relationships, harmony, and self-worth",
  Saturn: "discipline, structure, and responsibility",
  Uranus: "innovation, authenticity, and change",
  Neptune: "empathy, spirituality, and compassion",
  Pluto: "deep transformation and psychological power",
};

export function generateAspectGuidance(p1: string, p2: string, aspectType: string): string {
  const t1 = PLANET_THEMES[p1] || p1;
  const t2 = PLANET_THEMES[p2] || p2;

  switch (aspectType) {
    case 'Conjunction':
      return `Alignment of ${p1} and ${p2}. This fusion intensely concentrates your ${t1} alongside your ${t2}, requiring active focus to channel productively.`;
    case 'Sextile':
      return `${p1} Sextile ${p2}. An opportunity emerges connecting your ${t1} and ${t2}. This is favorable, but active work is required to make progress.`;
    case 'Square':
      return `Tension between ${p1} and ${p2}. This creates noticeable friction between your ${t1} and ${t2}. Use this discomfort as a catalyst for active personal growth.`;
    case 'Trine':
      return `${p1} Trine ${p2}. A natural alignment smoothly bridging your ${t1} with your ${t2}. This typically represents an automatic blessing and harmony.`;
    case 'Opposition':
      return `${p1} opposes ${p2}. You are pulled between ${t1} and ${t2}. This polarity requires deep discipline to balance. It is a good time to be guarded mentally.`;
    default:
      return `Interaction between ${p1} and ${p2}.`;
  }
}

export const QLIPHOTIC_SPHERES: Record<string, { sphere: string; ruler: string; signature: string; element: string }> = {
  Sun: { sphere: 'Physical Wellness', ruler: 'Vitality', signature: 'Energy & Radiant Health', element: 'Fire' },
  Moon: { sphere: 'Emotional Wellness', ruler: 'Intuition', signature: 'Emotional Balance & Flow', element: 'Water' },
  Mars: { sphere: 'Occupational Wellness', ruler: 'Action', signature: 'Motivation & Drive', element: 'Fire' },
  Mercury: { sphere: 'Intellectual Wellness', ruler: 'Communication', signature: 'Clarity & Sharpness', element: 'Air' },
  Jupiter: { sphere: 'Spiritual Wellness', ruler: 'Growth', signature: 'Expansion & Abundance', element: 'Water' },
  Venus: { sphere: 'Social Wellness', ruler: 'Harmony', signature: 'Connection & Relationships', element: 'Earth' },
  Saturn: { sphere: 'Physical Wellness', ruler: 'Discipline', signature: 'Structure & Endurance', element: 'Earth' },
  Uranus: { sphere: 'Mental Wellness', ruler: 'Innovation', signature: 'Creativity & Change', element: 'Air' },
  Neptune: { sphere: 'Environmental Wellness', ruler: 'Empathy', signature: 'Connection to Nature', element: 'Water' },
  Pluto: { sphere: 'Mental Wellness', ruler: 'Transformation', signature: 'Deep Personal Growth', element: 'Ether' },
};

// ---------------------------------------------------------------------------
// Real astronomy (B3, 2026-11-23). Positions come from astronomy-engine
// (MIT licence, https://github.com/cosinekitty/astronomy): geocentric,
// apparent, true ecliptic and equinox of date, i.e. the tropical zodiac.
// This replaces the earlier "pseudo-astronomical" seed and the `idx % 3`
// retrograde rule. Houses are whole-sign houses counted from the Ascendant.
// Applejack, Lead Development Agent (Art of Chaos)
// ---------------------------------------------------------------------------

const MS_PER_DAY = 86400000;
const DEG = Math.PI / 180;

const norm360 = (deg: number): number => ((deg % 360) + 360) % 360;

/** Signed smallest difference b - a in degrees, in (-180, 180]. */
const angleDiff = (a: number, b: number): number => {
  const d = norm360(b - a);
  return d > 180 ? d - 360 : d;
};

export type ChartBodyName =
  | 'Sun' | 'Moon' | 'Mercury' | 'Venus' | 'Mars'
  | 'Jupiter' | 'Saturn' | 'Uranus' | 'Neptune' | 'Pluto';

/**
 * Apparent geocentric ecliptic longitude (tropical, true equinox of date),
 * in degrees [0, 360).
 */
export function eclipticLongitude(body: ChartBodyName, date: Date): number {
  if (body === 'Sun') return norm360(Astronomy.SunPosition(date).elon);
  if (body === 'Moon') return norm360(Astronomy.EclipticGeoMoon(date).lon);
  const vec = Astronomy.GeoVector(body as Astronomy.Body, date, true);
  return norm360(Astronomy.Ecliptic(vec).elon);
}

/**
 * True when the body's geocentric longitude is decreasing at `date`
 * (apparent retrograde motion). The Sun and Moon are never retrograde.
 */
export function isRetrograde(body: ChartBodyName, date: Date): boolean {
  if (body === 'Sun' || body === 'Moon') return false;
  const before = eclipticLongitude(body, new Date(date.getTime() - MS_PER_DAY / 2));
  const after = eclipticLongitude(body, new Date(date.getTime() + MS_PER_DAY / 2));
  return angleDiff(before, after) < 0;
}

/**
 * Ascendant and Midheaven longitudes from the local apparent sidereal angle
 * (RAMC), the true obliquity and the geographic latitude. Standard formulas:
 *   MC  = atan2(sin RAMC, cos RAMC * cos e)
 *   ASC = atan2(cos RAMC, -(sin RAMC * cos e + tan lat * sin e))
 */
export function ascendantMidheaven(ramcDeg: number, obliquityDeg: number, latDeg: number): { asc: number; mc: number } {
  const ramc = ramcDeg * DEG;
  const eps = obliquityDeg * DEG;
  const phi = latDeg * DEG;
  const mc = norm360(Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps)) / DEG);
  const asc = norm360(
    Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))) / DEG
  );
  return { asc, mc };
}

/** RAMC (degrees) and true obliquity (degrees) at `date` for east longitude `lonDeg`. */
export function localSiderealAngles(date: Date, lonDeg: number): { ramc: number; obliquity: number } {
  const gast = Astronomy.SiderealTime(date); // sidereal hours at Greenwich
  const ramc = norm360(gast * 15 + lonDeg);
  const obliquity = Astronomy.e_tilt(Astronomy.MakeTime(date)).tobl;
  return { ramc, obliquity };
}

export const signOf = (longitude: number): string => ZODIAC_SIGNS[Math.floor(norm360(longitude) / 30) % 12];

const toSignDegMin = (longitude: number): { sign: string; deg: number; min: number } => {
  const lon = norm360(longitude);
  const inSign = lon % 30;
  let deg = Math.floor(inSign);
  let min = Math.round((inSign - deg) * 60);
  if (min === 60) { deg += 1; min = 0; }
  if (deg === 30) return { sign: ZODIAC_SIGNS[(Math.floor(lon / 30) + 1) % 12], deg: 0, min };
  return { sign: ZODIAC_SIGNS[Math.floor(lon / 30) % 12], deg, min };
};

/** Whole-sign house (1-12) of a longitude, counted from the Ascendant's sign. */
export const wholeSignHouse = (longitude: number, ascLongitude: number): number =>
  ((Math.floor(norm360(longitude) / 30) - Math.floor(norm360(ascLongitude) / 30) + 12) % 12) + 1;

/** Birth date + time as entered (the app labels the time UTC). Falls back to noon. */
export function birthInstant(birthDateStr: string, birthTimeStr: string): Date {
  const time = /^\d{1,2}:\d{2}$/.test(birthTimeStr || '') ? birthTimeStr.padStart(5, '0') : '12:00';
  const d = new Date(`${birthDateStr}T${time}:00Z`);
  return isNaN(d.getTime()) ? new Date('2000-01-01T12:00:00Z') : d;
}

const PHASE_NAMES: { upTo: number; name: string; affinity: string }[] = [
  { upTo: 0.03, name: 'New Moon (Dark Moon)', affinity: 'Deep Rest & Introspection' },
  { upTo: 0.22, name: 'Waxing Crescent', affinity: 'Building Habits & Gentle Momentum' },
  { upTo: 0.28, name: 'First Quarter', affinity: 'Overcoming Challenges & Action' },
  { upTo: 0.47, name: 'Waxing Gibbous', affinity: 'Refining Processes & Growth' },
  { upTo: 0.53, name: 'Full Moon', affinity: 'Peak Energy & Celebration of Results' },
  { upTo: 0.72, name: 'Waning Gibbous (Disseminating)', affinity: 'Gratitude & Sharing Knowledge' },
  { upTo: 0.78, name: 'Last Quarter', affinity: 'Releasing What No Longer Serves' },
  { upTo: 0.97, name: 'Waning Crescent (Balsamic)', affinity: 'Restoration & Healing' },
  { upTo: 1.01, name: 'New Moon (Dark Moon)', affinity: 'Deep Rest & Introspection' },
];

const isoDate = (d: Date): string => d.toISOString().split('T')[0];

/** Moon phase, illumination, sign and next new/full moon, from real positions. */
export function calculateLunarPhase(date: Date = new Date()): LunarPhaseInfo {
  const elongation = Astronomy.MoonPhase(date); // 0 new, 90 first quarter, 180 full, 270 last quarter
  const phaseDecimal = norm360(elongation) / 360;
  const phase = PHASE_NAMES.find((p) => phaseDecimal < p.upTo) ?? PHASE_NAMES[0];
  const illumination = Math.round(Astronomy.Illumination(Astronomy.Body.Moon, date).phase_fraction * 100);
  const nextNew = Astronomy.SearchMoonPhase(0, date, 40);
  const nextFull = Astronomy.SearchMoonPhase(180, date, 40);
  const prevNew = Astronomy.SearchMoonPhase(0, new Date(date.getTime() - 31 * MS_PER_DAY), 40);
  const ageDays = prevNew && prevNew.date.getTime() <= date.getTime()
    ? (date.getTime() - prevNew.date.getTime()) / MS_PER_DAY
    : phaseDecimal * 29.530588;

  return {
    phaseName: phase.name,
    illumination,
    ageDays: Math.round((ageDays % 29.530588) * 10) / 10,
    nextFullMoon: nextFull ? isoDate(nextFull.date) : '',
    nextNewMoon: nextNew ? isoDate(nextNew.date) : '',
    currentSign: signOf(eclipticLongitude('Moon', date)),
    esotericAffinity: phase.affinity,
  };
}

export interface MoonQuarterEvent {
  /** 0 new moon, 1 first quarter, 2 full moon, 3 last quarter */
  quarter: 0 | 1 | 2 | 3;
  date: Date;
}

/** The next `count` principal moon phases at or after `start`. */
export function nextMoonQuarters(start: Date, count: number): MoonQuarterEvent[] {
  const out: MoonQuarterEvent[] = [];
  let mq = Astronomy.SearchMoonQuarter(start);
  for (let i = 0; i < count; i++) {
    out.push({ quarter: mq.quarter as 0 | 1 | 2 | 3, date: mq.time.date });
    mq = Astronomy.NextMoonQuarter(mq);
  }
  return out;
}

export interface NatalChart {
  bodies: CelestialBody[];
  aspects: PlanetaryAspect[];
  ascendant: { sign: string; deg: number; min: number };
  midheaven: { sign: string; deg: number; min: number };
  ascLongitude: number;
  mcLongitude: number;
  /** True when the Sun is above the horizon at birth (a day chart, in Hellenistic terms). */
  isDayChart: boolean;
}

const PLANET_CONFIGS: { name: ChartBodyName; symbol: string; archetype: string }[] = [
  { name: 'Sun', symbol: '☉', archetype: 'Radiant Vitality & Core Strength' },
  { name: 'Moon', symbol: '☽', archetype: 'Emotional Flow & Intuition' },
  { name: 'Mars', symbol: '♂', archetype: 'Decisive Action & Motivation' },
  { name: 'Mercury', symbol: '☿', archetype: 'Clear Communication & Learning' },
  { name: 'Jupiter', symbol: '♃', archetype: 'Abundance & Spiritual Growth' },
  { name: 'Venus', symbol: '♀', archetype: 'Social Harmony & Connection' },
  { name: 'Saturn', symbol: '♄', archetype: 'Discipline & Enduring Structure' },
  { name: 'Uranus', symbol: '♅', archetype: 'Innovation & Creative Change' },
  { name: 'Neptune', symbol: '♆', archetype: 'Empathy & Environmental Awareness' },
  { name: 'Pluto', symbol: '♇', archetype: 'Profound Transformation & Depth' },
];

const ASPECTS: { type: PlanetaryAspect['aspectType']; angle: number; orb: number; intensity: PlanetaryAspect['intensity'] }[] = [
  { type: 'Conjunction', angle: 0, orb: 8, intensity: 'Extreme' },
  { type: 'Square', angle: 90, orb: 7, intensity: 'High' },
  { type: 'Opposition', angle: 180, orb: 8, intensity: 'High' },
  { type: 'Trine', angle: 120, orb: 6, intensity: 'Moderate' },
  { type: 'Sextile', angle: 60, orb: 4, intensity: 'Subtle' },
];

/** Natal chart from birth inputs: real positions, tropical zodiac, whole-sign houses. */
export function calculateNatalChart(birthDateStr: string, birthTimeStr: string, lat = 40.71, lon = -74.00): NatalChart {
  const date = birthInstant(birthDateStr, birthTimeStr);
  const safeLat = Math.max(-66, Math.min(66, Number.isFinite(lat) ? lat : 0));
  const safeLon = Number.isFinite(lon) ? lon : 0;

  const { ramc, obliquity } = localSiderealAngles(date, safeLon);
  const { asc, mc } = ascendantMidheaven(ramc, obliquity, safeLat);

  const bodies: CelestialBody[] = PLANET_CONFIGS.map((p) => {
    const longitude = eclipticLongitude(p.name, date);
    const pos = toSignDegMin(longitude);
    const qlData = QLIPHOTIC_SPHERES[p.name];
    return {
      name: p.name,
      symbol: p.symbol,
      sign: pos.sign,
      degree: pos.deg,
      minute: pos.min,
      longitude,
      house: wholeSignHouse(longitude, asc),
      archetype: p.archetype,
      qliphoticSphere: qlData?.sphere || 'Wellness Dimension',
      darkSignature: qlData?.signature || 'Positive Resonance',
      isRetrograde: isRetrograde(p.name, date),
    };
  });

  const aspects: PlanetaryAspect[] = [];
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const b1 = bodies[i];
      const b2 = bodies[j];
      const sep = Math.abs(angleDiff(b1.longitude!, b2.longitude!));
      const hit = ASPECTS.find((a) => Math.abs(sep - a.angle) <= a.orb);
      if (hit) {
        aspects.push({
          planet1: b1.name,
          planet2: b2.name,
          aspectType: hit.type,
          orb: Math.round(Math.abs(sep - hit.angle) * 10) / 10,
          intensity: hit.intensity,
          esotericMeaning: generateAspectGuidance(b1.name, b2.name, hit.type),
        });
      }
    }
  }

  const observer = new Astronomy.Observer(safeLat, safeLon, 0);
  const sunEq = Astronomy.Equator(Astronomy.Body.Sun, date, observer, true, true);
  const sunAltitude = Astronomy.Horizon(date, observer, sunEq.ra, sunEq.dec).altitude;
  return {
    bodies,
    aspects,
    ascendant: toSignDegMin(asc),
    midheaven: toSignDegMin(mc),
    ascLongitude: asc,
    mcLongitude: mc,
    isDayChart: sunAltitude > 0,
  };
}

/** Chaldean planet ruling each weekday (0 = Sunday). */
export const WEEKDAY_RULERS: ChartBodyName[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];

export const DAILY_INVOCATIONS: DailyInvocation[] = [
  {
    dayOfWeek: 'Sunday',
    planet: 'Sun / Sorath / Belphegor',
    barbarousFormula: 'I am overflowing with boundless energy and radiant health.',
    invocationText: 'I welcome the light of a new week. My body is strong, my mind is clear, and my spirit is bright.',
    focusQlipha: 'Thagirion (Beauty of the Abyss)',
    hermeticFormula: 'YHVH ELOAH V\'DAAT',
    hermeticSphere: 'Tiphereth (Beauty)',
    martialCorrelation: 'Solar Iron Palm & Concentrated Centerline Strike'
  },
  {
    dayOfWeek: 'Monday',
    planet: 'Moon / Lilith / Gamaliel',
    barbarousFormula: 'I move with the fluid grace of the tides, trusting my inner wisdom.',
    invocationText: 'I embrace the changing currents of life. I am adaptable, intuitive, and deeply connected to my true self.',
    focusQlipha: 'Gamaliel (Astral Dream Weaver)',
    hermeticFormula: 'SHADDAI EL CHAI',
    hermeticSphere: 'Yesod (Foundation)',
    martialCorrelation: 'Fluid Evasion, Baguazhang Circle Walking & Rooting'
  },
  {
    dayOfWeek: 'Tuesday',
    planet: 'Mars / Asmodeus / Golachab',
    barbarousFormula: 'I am fearless, focused, and take decisive action towards my goals.',
    invocationText: 'I channel my inner fire into productive momentum. Obstacles are merely stepping stones on my path to victory.',
    focusQlipha: 'Golachab (Flaming Destruction)',
    hermeticFormula: 'ELOHIM GIBOR',
    hermeticSphere: 'Geburah (Severity)',
    martialCorrelation: 'Explosive Thrusts, Heavy Barbell Cleans & Penetrating Punches'
  },
  {
    dayOfWeek: 'Wednesday',
    planet: 'Mercury / Samael / Adrammelech',
    barbarousFormula: 'My mind is sharp, my words are true, and my communication is clear.',
    invocationText: 'I process information with lightning speed. I am present, perceptive, and articulate in all my interactions.',
    focusQlipha: 'Samael (Poison of Cunning Insight)',
    hermeticFormula: 'ELOHIM TZAQBAOTH',
    hermeticSphere: 'Hod (Glory)',
    martialCorrelation: 'Lightning Chain Punches & Instant Telemetric Recoil'
  },
  {
    dayOfWeek: 'Thursday',
    planet: 'Jupiter / Astaroth / Gha\'agsheblah',
    barbarousFormula: 'I am abundant, successful, and open to limitless possibilities.',
    invocationText: 'Sovereign majesty and unstoppable mass, enlarge the structural kinetic envelope. My posture commands the cardinal quarters.',
    focusQlipha: 'Gha\'agsheblah (Devourer of Boundaries)',
    hermeticFormula: 'EL',
    hermeticSphere: 'Chesed (Mercy)',
    martialCorrelation: 'Heavy Horse Stance (Ma Bu) & Barbell Overhead Holds'
  },
  {
    dayOfWeek: 'Friday',
    planet: 'Venus / Baal / A\'arab Zaraq',
    barbarousFormula: 'I am surrounded by love, beauty, and perfect balance.',
    invocationText: 'Primal harmony and serpentine sinew tension, weave the fascia into unbreakable organic armor.',
    focusQlipha: 'A\'arab Zaraq (Ravens of Dispersion)',
    hermeticFormula: 'YHVH TZAQBAOTH',
    hermeticSphere: 'Netzach (Victory)',
    martialCorrelation: 'Silk Reeling Qi-Gong (Chan Si Gong) & Joint Fortification'
  },
  {
    dayOfWeek: 'Saturday',
    planet: 'Saturn / Lucifuge / Satariel',
    barbarousFormula: 'I am grounded, patient, and committed to my long-term mastery.',
    invocationText: 'I build my life on a foundation of unshakeable discipline. Through consistent effort, I achieve enduring strength.',
    focusQlipha: 'Satariel (The Deep Concealer)',
    hermeticFormula: 'YHVH ELOHIM',
    hermeticSphere: 'Binah (Understanding)',
    martialCorrelation: 'Iron Shirt (Tie Bu Shan) & 6-ft Barbell Slow Isometric Lockouts'
  }
];
