// Tradition pack: Qliphothic / Goetic, the original Aetheris path.
// Michael's text is used AS IS: it is read straight from DAILY_INVOCATIONS
// (src/utils/astronomy.ts) and the codex topics (SearchReferenceModal) and is
// not rewritten here. The copyright check (B2b, Twilight) came back GO.
// Credits follow Research/aetheris-qliphoth-ip-check.md section 7.
// One equal choice among the paths; never preselected or the default.
// Applejack, Lead Development Agent (Art of Chaos), 2026-11-23
import type { CodexTopic, TraditionPack } from './types';
import { DAILY_INVOCATIONS, WEEKDAY_RULERS } from '../utils/astronomy';

// Codex topics: moved here unchanged from SearchReferenceModal.tsx, except that the
// Buddhist mantra once filed under Mercury / Thoth was removed (Michael, 2026-11-23);
// it now lives in the Buddhist pack as "Oṃ maṇi padme hūṃ".
const CODEX: CodexTopic[] = [
    { title: 'The Bornless Ritual (Akephalos)', category: 'INVOCATION', planet: 'Sun / Sol', formula: 'AEE-IOU-OEA-SABAOTH', desc: 'Ancient Greco-Egyptian rite of self-deification and true solar alignment.' },
    { title: 'Golachab Martial Surge (Fa Jin)', category: 'MARTIAL', planet: 'Mars / Samael', formula: 'GOLACHAB-SEKHMET-BARZAL', desc: 'Explosive Fa Jin discharge through rooted horse stance.' },
    { title: 'Choronzon 333 Veil Banishing', category: 'QLIPHOTH', planet: 'Saturn / Binah', formula: 'ZAZAS-ZAZAS-NASATANADA-ZAZAS', desc: 'A traditional banishing used to close a session.' },
    { title: 'Thaumiel Duality Transcendence', category: 'QLIPHOTH', planet: 'Pluto / Kether', formula: 'THAUMIEL-MOLOCH-LUCIFER', desc: 'Unifying polarized dualities into supreme unified awareness.' },
    { title: 'Prana Kumbhaka Lock', category: 'MEDITATION', planet: 'Mercury / Thoth', desc: 'A gentle breath pause, held only as long as it stays comfortable, to focus attention along the spine.' },
    { title: 'Hecate Trimorphis Crossroads', category: 'LUNAR', planet: 'Moon / Yesod', formula: 'HEKATE-PHOSPHOROS-ENODIA', desc: 'Navigating lunar transitions and void of course vectors.' },
];

const todays = (now: Date) => DAILY_INVOCATIONS[now.getDay()] || DAILY_INVOCATIONS[0];

export const qliphothicPack: TraditionPack = {
  id: 'qliphothic',
  name: 'Qliphothic / Goetic',
  kind: 'esoteric',
  about:
    'The original path of Aetheris, from its author\'s own practice. It works with the Qliphoth, which Western esoteric writers describe ' +
    'as the averse side of the Qabalistic Tree, and pairs each planetary day with a Qliphothic sphere, Goetic spirit names, an ' +
    'affirmation and a martial drill.',
  contentNote: 'Contains occult material: Qliphothic sphere names and Goetic spirit names.',
  sources: [
    {
      id: 'golden-dawn',
      title: 'Knowledge lectures of the Hermetic Order of the Golden Dawn',
      author: 'Hermetic Order of the Golden Dawn',
      year: '1888-1900s',
      licence: 'Public domain',
      url: 'https://en.wikipedia.org/wiki/Qliphoth',
      usedFor: 'Glosses of the Qliphothic names',
    },
    {
      id: 'crowley-777',
      title: '777',
      author: 'Aleister Crowley',
      year: '1909',
      licence: 'Public domain (published 1909; author died 1947)',
      url: 'https://en.wikipedia.org/wiki/777_and_Other_Qabalistic_Writings_of_Aleister_Crowley',
      usedFor: 'Qlipha and arch-demon correspondences',
    },
    {
      id: 'vision-and-voice',
      title: 'The Vision and the Voice (The Equinox I:5)',
      author: 'Aleister Crowley',
      year: '1911',
      licence: 'Public domain (published 1911; author died 1947)',
      url: 'https://sacred-texts.com/oto/418/aetyr10.htm',
      usedFor: 'Choronzon material in the codex',
    },
    {
      id: 'pgm-v-goetia',
      title: 'Greek Magical Papyri (PGM V.96-172, tr. Goodwin 1852); The Goetia (Mathers/Crowley, 1904)',
      author: 'Anonymous; C. W. Goodwin; S. L. MacGregor Mathers and Aleister Crowley',
      year: '1852 / 1904',
      licence: 'Public domain',
      url: 'https://en.wikipedia.org/wiki/Bornless_Ritual',
      usedFor: 'The Bornless Ritual entry in the codex',
    },
    {
      id: 'agrippa',
      title: 'Three Books of Occult Philosophy',
      author: 'Heinrich Cornelius Agrippa',
      year: '1533',
      licence: 'Public domain',
      url: 'https://en.wikipedia.org/wiki/De_Occulta_Philosophia_libri_tres',
      usedFor: 'Planetary spirit names (e.g. Sorath)',
    },
    {
      id: 'waite-pkt',
      title: 'The Pictorial Key to the Tarot',
      author: 'A. E. Waite',
      year: '1910',
      licence: 'Public domain',
      url: 'https://sacred-texts.com/tarot/pkt/index.htm',
      usedFor: 'Tarot material (headset build)',
    },
    {
      id: 'connolly-enns',
      title: 'Enns: Demonolatry tradition, as popularized by S. Connolly',
      author: 'Demonolatry tradition; popularized by S. Connolly',
      year: '1999 onward',
      licence: 'Credited as a tradition; no text is taken from a specific book (no match was confirmed)',
      url: 'https://en.wikipedia.org/wiki/Demonolatry',
      usedFor: 'Chant formulas in the Goetic alchemical box (headset build)',
    },
  ],
  creditsLine:
    'Qliphothic and Goetic names and correspondences follow public-domain sources: the Golden Dawn knowledge lectures, Aleister Crowley\'s 777 (1909) ' +
    'and The Vision and the Voice (1911), the Greek Magical Papyri (PGM V), Agrippa\'s Three Books of Occult Philosophy and A. E. Waite\'s ' +
    'Pictorial Key to the Tarot (1910). Descriptions are Art of Chaos\'s own.',
  sensitivity: [
    'Selectable as one equal path; never preselected or the default.',
    'Goetic names appear only when this path is chosen (HUD, Journal, Natal, codex).',
    'Kept fully separate from the Christian contemplative pack.',
    'Text is the author\'s own, kept as is (IP check GO, 2026-11-23).',
  ],
  areas: {
    planetary: ({ now }) => {
      const inv = todays(now);
      return [
        {
          id: 'qliphothic-day',
          heading: `${inv.dayOfWeek}: ${inv.planet}`,
          lines: [`Qlipha: ${inv.focusQlipha}`, inv.invocationText, `Martial: ${inv.martialCorrelation}`],
        },
      ];
    },
    natal: ({ chart }) => [
      {
        id: 'qliphothic-natal',
        heading: 'Qliphothic correspondences in this chart',
        lines: WEEKDAY_RULERS.map((planet, day) => {
          const b = chart.bodies.find((x) => x.name === planet);
          const inv = DAILY_INVOCATIONS[day];
          return `${inv.planet}${b ? ` in ${b.sign}` : ''}: ${inv.focusQlipha}`;
        }),
      },
    ],
    journal: ({ now }) => {
      const inv = todays(now);
      return [
        {
          id: 'qliphothic-journal',
          heading: `${inv.dayOfWeek} formula`,
          lines: [`"${inv.barbarousFormula}"`, inv.invocationText, `Qlipha: ${inv.focusQlipha}`],
        },
      ];
    },
  },
  codex: CODEX,
  absent: {
    meditation: 'This path uses the respiration pacer above; it has no separate written practice in this demo.',
  },
};
