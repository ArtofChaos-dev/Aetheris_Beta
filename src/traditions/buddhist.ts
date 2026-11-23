// Tradition pack: Buddhist (Theravada roots).
// Quotations: Bhikkhu Sujato's translations on SuttaCentral, dedicated to the
// public domain (CC0 1.0; licence recorded in suttacentral/bilara-data
// _publication-v2.json for MN, SNP and AN). Descriptions are our own words.
// Respect rules: no scoring or levels of attainment, no Buddha images as
// decoration, no mantras from other traditions, no health claims.
// Applejack, Lead Development Agent (Art of Chaos), 2026-11-23
import type { Quote, TraditionPack } from './types';
import { uposatha } from './calendars';

const SC_LICENCE = 'CC0 1.0 (public domain dedication)';
const q = (text: string, cite: string, sourceId: string): Quote => ({ text, cite, sourceId });

const MN118 = 'sc-mn118';
const SNP18 = 'sc-snp1.8';
const MN131 = 'sc-mn131';
const AN841 = 'sc-an8.41';
const MANI = 'trad-om-mani-padme-hum';

const fmt = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

export const buddhistPack: TraditionPack = {
  id: 'buddhist',
  name: 'Buddhist (Theravāda roots)',
  kind: 'religion',
  about:
    'Theravāda is the Buddhist tradition of Sri Lanka and much of Southeast Asia, which keeps the early discourses in the Pali language. ' +
    'This path offers two practices those discourses teach, mindfulness of breathing and loving-kindness (mettā), a simple walking practice, ' +
    'and the uposatha observance days set by the moon. The quotations are Bhikkhu Sujato\'s English translations. ' +
    'It also shows one traditional mantra from Tibetan and Mahāyāna Buddhism, a different lineage, labelled as such.',
  sources: [
    {
      id: MN118,
      title: 'Mindfulness of Breathing (Ānāpānassatisutta, MN 118)',
      author: 'Pali Canon',
      translator: 'Bhikkhu Sujato (SuttaCentral)',
      year: '2018',
      licence: SC_LICENCE,
      url: 'https://suttacentral.net/mn118/en/sujato',
      usedFor: 'Mindfulness of breathing: the first four steps',
    },
    {
      id: SNP18,
      title: 'The Discourse on Love (Mettasutta, Snp 1.8)',
      author: 'Pali Canon',
      translator: 'Bhikkhu Sujato (SuttaCentral)',
      year: '2021',
      licence: SC_LICENCE,
      url: 'https://suttacentral.net/snp1.8/en/sujato',
      usedFor: 'Loving-kindness practice',
    },
    {
      id: MN131,
      title: 'One Fine Night (Bhaddekarattasutta, MN 131)',
      author: 'Pali Canon',
      translator: 'Bhikkhu Sujato (SuttaCentral)',
      year: '2018',
      licence: SC_LICENCE,
      url: 'https://suttacentral.net/mn131/en/sujato',
      usedFor: 'Journal reflection',
    },
    {
      id: AN841,
      title: 'The Sabbath With Eight Factors, In Brief (AN 8.41)',
      author: 'Pali Canon',
      translator: 'Bhikkhu Sujato (SuttaCentral)',
      year: '2018',
      licence: SC_LICENCE,
      url: 'https://suttacentral.net/an8.41/en/sujato',
      usedFor: 'Uposatha (observance day) reflection',
    },
    {
      id: MANI,
      title: 'Oṃ maṇi padme hūṃ, mantra of Avalokiteśvara (Chenrezig)',
      author: 'Traditional (Tibetan and Mahāyāna Buddhism)',
      year: 'Traditional',
      licence: 'Public domain (traditional mantra)',
      url: 'https://en.wikipedia.org/wiki/Om_mani_padme_hum',
      usedFor: 'Shown as text only, in its standard form',
    },
  ],
  creditsLine: 'Translations by Bhikkhu Sujato, SuttaCentral, dedicated to the public domain (CC0). Oṃ maṇi padme hūṃ is a traditional mantra (public domain). Descriptions are Art of Chaos\'s own.',
  sensitivity: [
    'No scoring, streaks or levels of meditation or attainment.',
    'No Buddha images as decoration; no mantras from non-Buddhist traditions; "Zen" is not a mood word.',
    'Uposatha dates are astronomical; local monasteries keep their own calendars.',
    'Oṃ maṇi padme hūṃ is Tibetan / Mahāyāna, not Theravāda: say so plainly; text only, never voiced by TTS; no claims of effects or power; standard form (no added syllables).',
    'A reader from a sangha is welcome (nice to have, not blocking).',
  ],
  areas: {
    planetary: ({ now }) => {
      const u = uposatha(now);
      return [
        {
          id: 'buddhist-uposatha',
          heading: u.isToday ? `Today is an uposatha day (${u.moon})` : `Next uposatha day: ${fmt(u.date)}`,
          lines: [
            u.isToday ? `Today's ${u.moon} marks an observance day.` : `It falls on the ${u.moon}.`,
            'Uposatha days fall on the new moon, the full moon and the two half moons. Many lay Buddhists keep extra precepts on these days, and many monasteries hold recitations and teachings.',
            'Dates here follow the astronomical phase in your time zone. Monasteries set the day by their own calendars, which can differ by a day.',
          ],
          quotes: [
            q('I, too, for this day and night will give up lying. I’ll speak the truth and stick to the truth.', 'AN 8.41 (tr. Sujato), the fourth factor', AN841),
          ],
        },
      ];
    },
    meditation: () => [
      {
        id: 'buddhist-anapanasati',
        heading: 'Mindfulness of breathing (ānāpānasati)',
        steps: [
          'Find a quiet place. Sit with the body upright, cross-legged or on a chair.',
          'Breathe naturally. There is no special pattern to follow and nothing to force.',
          'Know each breath as it is: long or short, heavy or light.',
          'Let the awareness include the whole body as it breathes, and let the body grow calm.',
        ],
        quotes: [
          q('It’s when a mendicant—gone to a wilderness, or to the root of a tree, or to an empty hut—sits down cross-legged, sets their body straight, and brings mindfulness to the present.', 'MN 118 (tr. Sujato)', MN118),
          q('Just mindful, they breathe in. Mindful, they breathe out.', 'MN 118 (tr. Sujato)', MN118),
          q('Breathing in heavily they know: ‘I’m breathing in heavily.’ Breathing out heavily they know: ‘I’m breathing out heavily.’', 'MN 118 (tr. Sujato)', MN118),
          q('They practice like this: ‘I’ll breathe in experiencing the whole body.’ They practice like this: ‘I’ll breathe out experiencing the whole body.’', 'MN 118 (tr. Sujato)', MN118),
          q('They practice like this: ‘I’ll breathe in stilling the physical process.’ They practice like this: ‘I’ll breathe out stilling the physical process.’', 'MN 118 (tr. Sujato)', MN118),
        ],
        lines: ['The discourse goes on with three more sets of four steps. This path shows the first set only.'],
      },
      {
        id: 'buddhist-metta',
        heading: 'Loving-kindness (mettā)',
        steps: [
          'Sit comfortably and let the body settle.',
          'Read the verses below slowly. Let their wish, "may all beings be happy", be the object of attention.',
          'Let the wish widen in every direction, near and far, without leaving anyone out.',
          'If the mind wanders, come back to the wish. There is nothing to reach or to measure.',
        ],
        quotes: [
          q('May they be happy and safe! / May all beings be happy!', 'Snp 1.8 (tr. Sujato)', SNP18),
          q('With love for the whole world, / unfold a boundless heart: / above, below, all round, / unconstricted, without enmity or foe.', 'Snp 1.8 (tr. Sujato)', SNP18),
          q('When standing, walking, sitting, / or lying down while yet unweary, / keep this ever in mind;', 'Snp 1.8 (tr. Sujato)', SNP18),
        ],
      },
      {
        id: 'buddhist-mani-mantra',
        heading: 'Oṃ maṇi padme hūṃ (Tibetan and Mahāyāna Buddhism)',
        lines: [
          'This is the traditional mantra of Avalokiteśvara (Chenrezig in Tibetan), the bodhisattva of compassion. It is recited, written and carved across Tibetan and other Mahāyāna Buddhist traditions.',
          'It comes from a different Buddhist lineage from the Theravāda discourses quoted on this path, and it is not part of those Pali texts.',
          'Shown here as text only. The app does not read it aloud. Teachers in these lineages give the fuller instruction for its use.',
        ],
        quotes: [q('Oṃ maṇi padme hūṃ', 'Traditional mantra of Avalokiteśvara (Tibetan / Mahāyāna Buddhism)', MANI)],
      },
      {
        id: 'buddhist-walking',
        heading: 'Walking meditation',
        steps: [
          'Choose a short, clear path: ten to twenty paces is enough.',
          'Walk at an easy, slow pace, knowing each step as it happens.',
          'At the end of the path, stop, stand for a breath, turn, and walk back.',
          'Keep the eyes lowered and the attention on walking. If it drifts, return to the next step.',
        ],
      },
    ],
    journal: ({ now }) => {
      const u = uposatha(now);
      return [
        {
          id: 'buddhist-journal-present',
          heading: 'Reflection: the present',
          lines: ['What did you notice today just as it was, without running back to the past or ahead to the future?'],
          quotes: [
            q('Don’t run back to the past, / don’t anticipate the future. / What’s past is left behind, / the future has not arrived; / and any present phenomenon / you clearly discern in every case.', 'MN 131 (tr. Sujato)', MN131),
          ],
        },
        {
          id: 'buddhist-journal-uposatha',
          heading: u.isToday ? 'Reflection for the uposatha' : 'Reflection: one precept',
          lines: ['Choose one precept to keep in mind for a day and a night. Write how it went, without grading yourself.'],
        },
      ];
    },
  },
  absent: {
    natal: 'This tradition doesn\'t use birth charts, so there is nothing for this path on this tab.',
  },
};
