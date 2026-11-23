// Tradition pack: Western Hermetic, with Hellenistic astrology (Ptolemy).
// Quotations: Ptolemy, Tetrabiblos, tr. J. M. Ashmand (1822), public domain.
// Descriptions and prompts are Art of Chaos's own words.
// Applejack, Lead Development Agent (Art of Chaos), 2026-11-23
import type { PackCard, Quote, TraditionPack } from './types';
import { WEEKDAY_RULERS } from '../utils/astronomy';

type Classical = 'Sun' | 'Moon' | 'Mercury' | 'Venus' | 'Mars' | 'Jupiter' | 'Saturn';
const CLASSICAL: Classical[] = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];

const TETRABIBLOS = 'tetrabiblos-ashmand';
const cite = 'Ptolemy, Tetrabiblos I.4 (tr. Ashmand, 1822)';

/** Ptolemy on the nature of each planet. Ashmand's wording; OCR slips corrected against the page scan. */
const PTOLEMY: Record<Classical, Quote> = {
  Sun: { text: 'The Sun is found to produce heat and moderate dryness.', cite, sourceId: TETRABIBLOS },
  Moon: { text: 'The Moon principally generates moisture; her proximity to the earth renders her highly capable of exciting damp vapours.', cite, sourceId: TETRABIBLOS },
  Saturn: { text: 'Saturn produces cold and dryness … But he is more effective in the production of cold than of dryness.', cite, sourceId: TETRABIBLOS },
  Mars: { text: 'Mars chiefly causes dryness, and is also strongly heating, by means of his own fiery nature, which is indicated by his colour.', cite, sourceId: TETRABIBLOS },
  Jupiter: { text: 'Jupiter revolves in an intermediate sphere between the extreme cold of Saturn and the burning heat of Mars, and has consequently a temperate influence.', cite, sourceId: TETRABIBLOS },
  Venus: { text: 'To Venus also the same temperate quality belongs, although it exists conversely.', cite, sourceId: TETRABIBLOS },
  Mercury: { text: 'Mercury sometimes produces dryness, and at other times moisture, and each with equal vigour.', cite, sourceId: TETRABIBLOS },
};

/** Traditional planetary metals. */
const METAL: Record<Classical, string> = {
  Sun: 'gold', Moon: 'silver', Mercury: 'quicksilver', Venus: 'copper', Mars: 'iron', Jupiter: 'tin', Saturn: 'lead',
};

/** Hermetic Qabalah (Western esoteric) sphere for each planet, with the usual English gloss. */
const SPHERE: Record<Classical, string> = {
  Saturn: 'Binah (Understanding)',
  Jupiter: 'Chesed (Mercy)',
  Mars: 'Geburah (Strength)',
  Sun: 'Tiphareth (Beauty)',
  Venus: 'Netzach (Victory)',
  Mercury: 'Hod (Splendour)',
  Moon: 'Yesod (Foundation)',
};

/** Domicile (house) rulers of the signs, Aries first. */
const DOMICILE: Classical[] = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];

const dayRuler = (now: Date): Classical => WEEKDAY_RULERS[now.getDay()] as Classical;
/** "the Sun", "the Moon", "Mars" ... for running text. */
const the = (p: Classical): string => (p === 'Sun' || p === 'Moon' ? `the ${p}` : p);
const weekday = (now: Date): string => now.toLocaleDateString('en-US', { weekday: 'long' });

export const hermeticPack: TraditionPack = {
  id: 'hermetic',
  name: 'Hermetic (with Hellenistic astrology)',
  kind: 'esoteric',
  about:
    'Western Hermeticism is an esoteric current that looks back to the Greek Hermetic writings of late antiquity. ' +
    'Here it is paired with Hellenistic astrology as Ptolemy set it out in the Tetrabiblos (2nd century): the seven ' +
    'classical planets, the planet that rules each day of the week, the tropical zodiac and whole-sign houses. ' +
    'The sphere names come from Hermetic Qabalah (Western esoteric), which is distinct from Jewish Kabbalah.',
  sources: [
    {
      id: TETRABIBLOS,
      title: "Ptolemy's Tetrabiblos, or Quadripartite",
      author: 'Claudius Ptolemy',
      translator: 'J. M. Ashmand',
      year: '1822',
      licence: 'Public domain (published 1822)',
      url: 'https://www.gutenberg.org/ebooks/70850',
      usedFor: 'Quotations on the nature of the planets (Book I, chapter 4)',
    },
    {
      id: 'astronomy-engine',
      title: 'Astronomy Engine',
      author: 'Don Cross',
      year: '2019-2025',
      licence: 'MIT licence',
      url: 'https://github.com/cosinekitty/astronomy',
      usedFor: 'Planet positions, retrogrades, Ascendant and Midheaven',
    },
  ],
  creditsLine: 'Planetary days, metals, domicile rulers, sect and the Hermetic Qabalah sphere names are traditional correspondences. Descriptions are Art of Chaos\'s own.',
  sensitivity: [
    'One path among equals; never the default or the base layer for other paths.',
    'Label the sphere names "Hermetic Qabalah (Western esoteric)", never "Kabbalah".',
    'No divine names in this pack, and nothing here is ever voiced by text-to-speech.',
    'Ptolemy is quoted as history; no predictions or health claims.',
  ],
  areas: {
    planetary: ({ now }) => {
      const p = dayRuler(now);
      return [
        {
          id: 'hermetic-day',
          heading: `${weekday(now)}: day of ${the(p)}`,
          lines: [
            `In the traditional planetary week each day belongs to one of the seven classical planets. Today belongs to ${the(p)}.`,
            `Metal: ${METAL[p]}. Hermetic Qabalah sphere: ${SPHERE[p]}.`,
          ],
          quotes: [PTOLEMY[p]],
        },
      ];
    },
    natal: ({ chart }) => {
      const ascSign = SIGNS.indexOf(chart.ascendant.sign);
      const ruler = DOMICILE[ascSign >= 0 ? ascSign : 0];
      const rulerBody = chart.bodies.find((b) => b.name === ruler);
      const cards: PackCard[] = [
        {
          id: 'hermetic-method',
          heading: 'How this chart is drawn',
          lines: [
            'Tropical zodiac (measured from the March equinox), as Ptolemy used it. Whole-sign houses: the sign rising at birth is the first house, the next sign the second, and so on.',
          ],
        },
        {
          id: 'hermetic-sect',
          heading: chart.isDayChart ? 'Sect: a day chart' : 'Sect: a night chart',
          lines: [
            chart.isDayChart
              ? 'The Sun was above the horizon at birth. Hellenistic astrologers call this a day chart, led by the Sun, with Jupiter and Saturn in the same sect.'
              : 'The Sun was below the horizon at birth. Hellenistic astrologers call this a night chart, led by the Moon, with Venus and Mars in the same sect.',
            'Mercury can belong to either sect.',
          ],
        },
        {
          id: 'hermetic-hour-marker',
          heading: `Rising sign: ${chart.ascendant.sign}`,
          lines: [
            `The rising sign (the "hour-marker") is ${chart.ascendant.sign}, the domicile of ${the(ruler)}.` +
              (rulerBody ? ` In this chart ${the(ruler)} is in ${rulerBody.sign}, in the ${ordinal(rulerBody.house)} house.` : ''),
          ],
          quotes: [PTOLEMY[ruler]],
        },
        {
          id: 'hermetic-seven',
          heading: 'The seven classical planets in this chart',
          lines: CLASSICAL.map((name) => {
            const b = chart.bodies.find((x) => x.name === name);
            if (!b) return name;
            return `${name}: ${b.sign} ${b.degree}°${String(b.minute).padStart(2, '0')}′, ${ordinal(b.house)} house${b.isRetrograde ? ', retrograde' : ''} · ${METAL[name]} · ${SPHERE[name]}`;
          }),
        },
      ];
      return cards;
    },
    meditation: ({ now }) => {
      const p = dayRuler(now);
      return [
        {
          id: 'hermetic-contemplation',
          heading: `Contemplation of the day's planet (${p})`,
          steps: [
            'Sit upright and comfortable. Let the breath settle at its own pace.',
            `Read Ptolemy's line on ${the(p)} below, slowly, twice.`,
            `Picture ${METAL[p]}, the metal of ${the(p)}, and the sphere ${SPHERE[p]}. Keep the image simple.`,
            'When the mind wanders, return to the image without judging the wandering.',
            'Close by naming, quietly, one place in your day where this planet\'s quality showed itself.',
          ],
          quotes: [PTOLEMY[p]],
        },
      ];
    },
    journal: ({ now, chart }) => {
      const p = dayRuler(now);
      const ascSign = SIGNS.indexOf(chart.ascendant.sign);
      const ruler = DOMICILE[ascSign >= 0 ? ascSign : 0];
      return [
        {
          id: 'hermetic-journal-day',
          heading: `Prompt for the day of ${the(p)}`,
          lines: [`Ptolemy describes ${the(p)} by its qualities. Where did you meet that quality today, in your work, your mood or the weather?`],
          quotes: [PTOLEMY[p]],
        },
        {
          id: 'hermetic-journal-ruler',
          heading: 'Prompt from your chart',
          lines: [`Your rising sign is ${chart.ascendant.sign}, ruled by ${the(ruler)}. Write about a time you acted in ${the(ruler)}'s manner, as Ptolemy describes it.`],
        },
      ];
    },
  },
  absent: {},
};

function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
