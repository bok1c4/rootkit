/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 12 (srpska i engleska verzija):
 *     engleski prevod tekstova biljaka iz biljke.ts; pregleda ga AI pregledač.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

// Engleski tekstovi biljaka, po id-u. Tekstovi recenzija idu istim redosledom kao u biljke.ts
// (autor, datum i ocena se ne prevode, pa se uzimaju iz srpskih podataka).
export interface PrevodBiljke {
  naziv: string
  opis: string
  sadnja: string
  nega: string[]
  recenzije: string[]
}

export const BILJKE_EN: Record<number, PrevodBiljke> = {
  1: {
    naziv: 'Snake plant (Sansevieria)',
    opis: 'A case that never fails: upright, tough leaves that keep working even when you forget about them (in plain words: a very hardy plant that tolerates shade and rare watering).',
    sadnja: 'Plant in a pot with a drainage hole and light cactus soil. The pot may be snug.',
    nega: ['Water when the soil is completely dry, about every 2–3 weeks.', 'Wipe dust off the leaves with a damp cloth.'],
    recenzije: [
      'It has stood in a windowless corner for two months and looks the same as on day one.',
      'I forgot to water it for three weeks and nothing happened to it.',
      'The perfect office plant with no upkeep at all.',
    ],
  },
  2: {
    naziv: 'ZZ plant (Zamioculcas)',
    opis: 'A processor that never overheats: glossy, dark green leaves on thick stems that store water (in plain words: a forgiving plant that puts up with shade and forgotten watering).',
    sadnja: 'Plant in a wide pot with well-draining soil. The underground part is fleshy, so do not bury it too deep.',
    nega: ['Water every 2–3 weeks, only when the soil is dry.', 'Do not leave water in the saucer.', 'Wipe the leaves with a cloth from time to time.'],
    recenzije: [
      'A big glossy leaf, but after I moved it to an office with neon light it turned yellow.',
      'It costs more than it is worth and grows very slowly.',
    ],
  },
  3: {
    naziv: 'Pothos (Epipremnum)',
    opis: 'A cable that threads itself through the room: long green vines hanging from a shelf or a monitor (in plain words: a trailing plant that grows fast and is easy to propagate).',
    sadnja: 'Plant in ordinary houseplant soil. Let the vines hang down or train them up a stick.',
    nega: ['Water when the top layer of soil dries out, about once a week.', 'Trim long vines and root the cuttings in a glass of water.'],
    recenzije: [
      'It hangs from the shelf above my monitor and grows like crazy.',
      'It propagates easily, I already have three pots.',
      'Good for beginners, it forgives mistakes.',
    ],
  },
  4: {
    naziv: 'Aloe vera',
    opis: 'A spare battery: fleshy leaves full of water for long periods without watering (in plain words: a succulent that likes dry air and a sunny window).',
    sadnja: 'Plant in a clay pot with cactus soil; clay draws off excess moisture.',
    nega: ['Water once every two weeks, and once a month in winter.', 'Keep on a bright windowsill; avoid cold drafts.'],
    recenzije: [
      'Beautiful, and it loves the radiator it stands next to.',
      'I gave it to a friend who never had a plant, and it is alive.',
    ],
  },
  5: {
    naziv: 'Zebra haworthia (Haworthia)',
    opis: 'The microcontroller of plants: a small rosette of thick leaves with white stripes that fits in your hand (in plain words: a tiny succulent for any desk).',
    sadnja: 'Plant in a shallow pot with sandy soil. Do not cover the rosette with soil.',
    nega: ['Water every 2–3 weeks, after the soil has dried out completely.', 'Do not keep it in strong midday sun.'],
    recenzije: [
      'It fits next to the keyboard and takes no space.',
      'Small and cute, great for the price.',
    ],
  },
  6: {
    naziv: 'Pincushion cactus (Mammillaria)',
    opis: 'A spiky heatsink: a round cactus covered in tiny spines that can bloom in a ring of flowers (in plain words: the cactus that asks for the least attention).',
    sadnja: 'Plant in a clay pot with a mix of sand and cactus soil.',
    nega: ['Water once every 3–4 weeks in summer, hardly at all in winter.', 'Keep on a sunny windowsill.'],
    recenzije: [
      'It bloomed as early as December, I was thrilled.',
      'I water it when I remember, and it is still alive.',
    ],
  },
  7: {
    naziv: 'Lavender (Lavandula)',
    opis: 'A fragrant heatsink for the garden: a grey-green shrub with purple flowers that attract bees (in plain words: a garden plant that loves sun and dries out well).',
    sadnja: 'Plant in a sunny spot with well-draining soil, about 40 cm apart.',
    nega: ['Water moderately, only in dry spells.', 'After flowering, cut back by a third of its height.'],
    recenzije: [
      'The whole terrace smells nice and the bees are on it all the time.',
      'It needs a lot of sun; on my shaded terrace it wilted.',
    ],
  },
  8: {
    naziv: 'Rosemary (Rosmarinus)',
    opis: 'Green antivirus software: a shrub of needle-like leaves with a strong scent, also used in the kitchen (in plain words: a garden herb).',
    sadnja: 'Plant in a sunny spot in sandy soil; a larger pot on a terrace works too.',
    nega: ['Water when the soil dries out, about once a week.', 'Trim the twigs regularly, it makes the plant bushier.'],
    recenzije: [
      'A fragrant plant, I use it in the kitchen every day.',
      'It grows well on the terrace, it only needs a lot of sun.',
      'It even survived the scorching summer.',
    ],
  },
  9: {
    naziv: 'Peace lily (Spathiphyllum)',
    opis: 'A health indicator: dark green leaves and a white flower, and the leaves droop when it is thirsty (in plain words: the plant that tells you itself when it needs water).',
    sadnja: 'Plant in rich, loose houseplant soil and feed it regularly.',
    nega: ['Water as soon as the leaves start to droop, about twice a week.', 'Mist the leaves with water now and then.', 'Keep away from direct sun.'],
    recenzije: [
      'As soon as it droops I know it is time to water. It recovers overnight.',
      'It blooms beautifully even in an office without a window.',
    ],
  },
  10: {
    naziv: 'Tulips (cut flowers)',
    opis: 'A temporary device: a bouquet of ten freshly cut tulips, with no roots or pot (in plain words: cut flowers that last about ten days in a vase).',
    sadnja: 'Not planted. Cut the stems at an angle and put them in a vase with cold water.',
    nega: ['Change the water every day.', 'Keep away from radiators and sun.', 'Remove wilted flowers.'],
    recenzije: [
      'A lovely bouquet, it arrived fresh and lasted almost two weeks.',
      'Bought as a birthday gift, but they wilted after four days.',
    ],
  },
  11: {
    naziv: 'Moth orchid (Phalaenopsis)',
    opis: 'A flagship model: long stems with large flowers that last for months (in plain words: an orchid that is watered by soaking its roots).',
    sadnja: 'Plant in a transparent pot with tree bark, not in ordinary soil.',
    nega: ['Soak the roots in water for 10 minutes once a week.', 'Keep in a bright place without direct sun.', 'After flowering, cut off the dried stem.'],
    recenzije: [
      'It has been blooming for three months, my colleagues complained that I keep staring at it.',
      'More demanding than the description says, the flowers fell off after a month.',
    ],
  },
  12: {
    naziv: 'Rubber plant (Ficus elastica)',
    opis: 'A big monitor on a stand: large, leathery, dark green leaves that almost double as room decoration (in plain words: an indoor tree that loves light and having its leaves wiped).',
    sadnja: 'Plant in a large pot with rich soil; repot every two years.',
    nega: ['Water when the top few centimetres of soil dry out, about once a week.', 'Wipe the leaves with a damp cloth.', 'Do not move it around often.'],
    recenzije: [
      'I rearranged my office around this plant and it looks great.',
      'A big leaf, it needs light, but it is worth it.',
      'It grows fast, it has already reached my ceiling.',
    ],
  },
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovde su engleski tekstovi biljaka (naziv, opis, sadnja, nega, recenzije) po id-u biljke. AI
 * izvršilac ih je preveo iz biljke.ts u Zadatku 12, a pregledač nije uočio greške. Treba da razumem
 * da se prevode samo tekstovi, a sve ostalo (cena, tipovi, autor, datum, ocena) ostaje iz srpskih
 * podataka, pa recenzije moraju ići istim redosledom kao u biljke.ts. Pre odbrane treba da pročitam
 * prevode i uverim se da se slažu sa srpskim opisima.
 */
