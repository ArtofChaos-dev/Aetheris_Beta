// Tradition pack: Christian contemplative.
// Kept fully separate from the Goetic and angelic material: nothing here
// imports, maps or renames anything from the Qliphothic/Goetic pack.
// Quotations: The Cloud of Unknowing, ed. Evelyn Underhill (2nd ed. 1922);
// The Spiritual Exercises of St. Ignatius, tr. Elder Mullan, S.J. (New York,
// 1914); Psalm 46:10, World English Bible. All public domain.
// No scoring or levels of prayer; no health claims; never voiced by TTS.
// Applejack, Lead Development Agent (Art of Chaos), 2026-11-23
import type { Quote, TraditionPack } from './types';
import { liturgicalDay } from './calendars';

const CLOUD = 'cloud-underhill-1922';
const MULLAN = 'exercises-mullan-1914';
const WEB = 'web-bible';
const q = (text: string, cite: string, sourceId: string): Quote => ({ text, cite, sourceId });

const CLOUD_CH7 = 'The Cloud of Unknowing, ch. 7 (ed. Underhill, 1922)';
const EXAMEN = 'Spiritual Exercises, Method for making the General Examen (tr. Mullan, 1914)';

export const christianContemplativePack: TraditionPack = {
  id: 'christian-contemplative',
  name: 'Christian contemplative',
  kind: 'religion',
  about:
    'Contemplative prayer is the quiet prayer of Christian monks, nuns and mystics: few words, or none, and attention resting on God. ' +
    'This path offers lectio divina (prayerful reading of Scripture), the one-word prayer described in The Cloud of Unknowing ' +
    '(an anonymous English work of the 14th century), and the daily Examen from the Spiritual Exercises of Ignatius of Loyola. ' +
    'It follows the Western church year.',
  sources: [
    {
      id: CLOUD,
      title: 'A Book of Contemplation the which is called The Cloud of Unknowing',
      author: 'Anonymous (14th century)',
      translator: 'Evelyn Underhill (editor), 2nd edition, London: John M. Watkins',
      year: '1922',
      licence: 'Public domain (published 1922; editor died 1941)',
      url: 'https://archive.org/details/bookofcontemplat00unde',
      usedFor: 'The one-word prayer (chapter 7)',
    },
    {
      id: MULLAN,
      title: 'The Spiritual Exercises of St. Ignatius of Loyola',
      author: 'Ignatius of Loyola',
      translator: 'Elder Mullan, S.J., New York: P. J. Kenedy & Sons',
      year: '1914',
      licence: 'Public domain (published in the US in 1914; translator died 1925)',
      url: 'https://archive.org/details/spiritualexercis00ignauoft',
      usedFor: 'The five points of the General Examen',
    },
    {
      id: WEB,
      title: 'World English Bible',
      author: 'eBible.org',
      year: '2000-2025',
      licence: 'Public domain',
      url: 'https://ebible.org/find/details.php?id=engwebp',
      usedFor: 'Psalm 46:10 for lectio divina',
    },
  ],
  creditsLine: 'Quotations from public-domain editions: Underhill (1922), Mullan (1914) and the World English Bible. The church calendar is computed (Western Easter by the Gregorian computus). Descriptions are Art of Chaos\'s own.',
  sensitivity: [
    'Fully separate from the Goetic and angelic material; no shared names or mappings.',
    'No scoring or levels of prayer.',
    'Nothing in this pack is voiced by text-to-speech.',
    'A reader (a pastor or spiritual director) is recommended before a wider release.',
  ],
  areas: {
    planetary: ({ now }) => {
      const day = liturgicalDay(now);
      return [
        {
          id: 'christian-season',
          heading: `Church year: ${day.season}`,
          lines: [
            day.feast ? `Today: ${day.feast}.` : `Today is a weekday in ${day.season}.`,
            'Dates follow the Western calendar (Catholic, Anglican, Lutheran and others). Orthodox churches date Easter by the Julian calendar, so their dates often differ.',
          ],
        },
      ];
    },
    meditation: () => [
      {
        id: 'christian-lectio',
        heading: 'Lectio divina (prayerful reading)',
        steps: [
          'Read (lectio): read the short passage below slowly, perhaps more than once.',
          'Reflect (meditatio): stay with a word or phrase that holds your attention.',
          'Respond (oratio): speak to God about it, in your own words.',
          'Rest (contemplatio): let the words fall away and rest quietly in God\'s presence.',
        ],
        quotes: [q('Be still, and know that I am God.', 'Psalm 46:10 (World English Bible)', WEB)],
      },
      {
        id: 'christian-one-word',
        heading: 'The one-word prayer (The Cloud of Unknowing)',
        steps: [
          'Sit quietly and turn your heart toward God.',
          'Choose one short word, such as GOD or LOVE, and hold it gently.',
          'When thoughts come, return to the word. Don\'t argue with the thoughts or follow them.',
          'The Cloud\'s author writes for people already used to prayer. Take it gently, and stop whenever you wish.',
        ],
        quotes: [
          q('… take thee but a little word of one syllable: for so it is better than of two, for ever the shorter it is the better it accordeth with the work of the Spirit. And such a word is this word GOD or this word LOVE.', CLOUD_CH7, CLOUD),
          q('And fasten this word to thine heart, so that it never go thence for thing that befalleth.', CLOUD_CH7, CLOUD),
        ],
      },
    ],
    journal: () => [
      {
        id: 'christian-examen',
        heading: 'The daily Examen',
        lines: [
          'Ignatius gives five points for a short review of the day. Write a line or two for each, in your own words. It is a prayer, not a score.',
        ],
        quotes: [
          q('The first Point is to give thanks to God our Lord for the benefits received.', EXAMEN, MULLAN),
          q('The second, to ask grace to know our sins and cast them out.', EXAMEN, MULLAN),
          q('The third, to ask account of our soul from the hour that we rose up to the present Examen, hour by hour, or period by period: and first as to thoughts, and then as to words, and then as to acts …', EXAMEN, MULLAN),
          q('The fourth, to ask pardon of God our Lord for the faults.', EXAMEN, MULLAN),
          q('The fifth, to purpose amendment with His grace.', EXAMEN, MULLAN),
        ],
      },
    ],
  },
  absent: {
    natal: 'Mainstream Christian practice doesn\'t use astrology, so there is nothing for this path on this tab.',
  },
};
