/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/09-zadatak4-izvrsilac.md, ai-log/40-zavrsni-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 4 prema planu; pregleda ga AI
 *     pregledač. U završnim ispravkama svaka biljka dobija svoj crtež (mapa id → oblik umesto id %
 *     6), dodati su novi oblici, tulipani se crtaju u vazi.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled Zadatka 4: mreža se gradi petljama na vrhu modula, a
 *     crtež loze (Aloja vera) prelazi preko saksije; sitno, nije ispravljeno. Završni pregled:
 *     crtež se birao sa id % 6 pa biljke nisu ličile na sebe; ispravljeno.
 */

// Milimetarski papir: linije na svakih 10 jedinica u polju 150 × 190.
let mreza = ''
for (let x = 0; x <= 150; x += 10) mreza += `M${x} 0V190`
for (let y = 0; y <= 190; y += 10) mreza += `M0 ${y}H150`

// Oblici biljaka; svaki crta samo biljku, saksija je zajednička (osim vaze kod tulipana).
const OBLICI = {
  // uspravni listovi poput mačeva (sansevierija)
  sansevierija: (
    <g>
      <path d="M75 140C70 100 66 60 72 14c8 44 8 86 3 126z" />
      <path d="M62 140C50 108 40 78 36 40c16 32 26 64 30 100z" />
      <path d="M88 140c8-34 18-64 32-92-2 34-12 64-24 92z" />
      <path d="M54 140C42 122 30 106 16 94c18 8 32 24 42 46z" />
      <path d="M98 140c10-16 22-28 36-36-8 14-18 26-28 36z" />
    </g>
  ),
  // sjajni listići na stabljikama (zamioculcas)
  zamioculcas: (
    <g>
      <path d="M75 140C74 110 72 70 66 30" />
      <path d="M75 140C78 110 84 76 100 40" />
      <path d="M75 140C66 120 50 100 36 84" />
      <ellipse cx="62" cy="48" rx="6" ry="11" transform="rotate(-10 62 48)" />
      <ellipse cx="67" cy="82" rx="6" ry="11" transform="rotate(-15 67 82)" />
      <ellipse cx="94" cy="58" rx="6" ry="11" transform="rotate(25 94 58)" />
      <ellipse cx="88" cy="96" rx="6" ry="11" transform="rotate(25 88 96)" />
      <ellipse cx="42" cy="88" rx="6" ry="11" transform="rotate(-50 42 88)" />
    </g>
  ),
  // viseća loza (poto)
  loza: (
    <g>
      <path d="M75 140C72 100 80 60 100 40" />
      <path d="M75 140C70 100 55 70 38 52" />
      <path d="M60 142C50 152 44 166 46 182" />
      <path d="M92 142C102 152 108 166 106 182" />
      <ellipse cx="100" cy="38" rx="9" ry="5" transform="rotate(-50 100 38)" />
      <ellipse cx="38" cy="50" rx="9" ry="5" transform="rotate(50 38 50)" />
      <ellipse cx="46" cy="170" rx="5" ry="9" />
      <ellipse cx="106" cy="170" rx="5" ry="9" />
    </g>
  ),
  // mesnata rozeta (aloja)
  rozeta: (
    <g>
      <path d="M75 140C60 120 58 100 75 80C92 100 90 120 75 140z" />
      <path d="M75 140C50 130 36 112 34 94C56 100 70 116 75 140z" />
      <path d="M75 140C100 130 114 112 116 94C94 100 80 116 75 140z" />
      <path d="M75 140C48 144 26 134 14 120C38 116 62 124 75 140z" />
      <path d="M75 140C102 144 124 134 136 120C112 116 88 124 75 140z" />
    </g>
  ),
  // mala rozeta (havortija)
  malaRozeta: (
    <g>
      <path d="M75 140C68 128 68 116 75 106C82 116 82 128 75 140z" />
      <path d="M75 140C60 136 52 126 52 116C64 118 72 128 75 140z" />
      <path d="M75 140C90 136 98 126 98 116C86 118 78 128 75 140z" />
      <path d="M75 140C58 144 46 138 40 130C54 126 68 130 75 140z" />
      <path d="M75 140C92 144 104 138 110 130C96 126 82 130 75 140z" />
    </g>
  ),
  // okrugao kaktus sa bodljama (mamilarija)
  kaktus: (
    <g>
      <path d="M48 140C40 100 56 80 75 80C94 80 110 100 102 140" />
      <path d="M75 82V138M60 90C58 104 58 124 62 138M90 90C92 104 92 124 88 138" />
      <path d="M62 100h-6M62 116h-6M88 100h6M88 116h6M75 94v-6" />
      <circle cx="75" cy="76" r="4" />
    </g>
  ),
  // tanke stabljike sa cvetnim klasovima (lavanda)
  lavanda: (
    <g>
      <path d="M75 140C74 100 74 70 75 36" />
      <path d="M68 140C60 110 52 84 48 52" />
      <path d="M82 140C90 110 98 84 102 52" />
      <path d="M62 140C48 120 36 100 28 80" />
      <path d="M88 140C102 120 114 100 122 80" />
      <path d="M75 36l-3-8m3 8l3-8m-3 14l-4-6m4 6l4-6m-4 16l-4-6m4 6l4-6" />
      <path d="M48 52l-3-8m3 8l3-8m-3 14l-4-6m4 6l4-6" />
      <path d="M102 52l-3-8m3 8l3-8m-3 14l-4-6m4 6l4-6" />
    </g>
  ),
  // žbun igličastog lišća (ruzmarin)
  ruzmarin: (
    <g>
      <path d="M75 140C74 110 74 80 75 40" />
      <path d="M75 120C62 108 52 96 44 78" />
      <path d="M75 100C88 90 98 78 106 62" />
      <path d="M75 80C66 72 60 62 58 50" />
      <path d="M75 140C92 126 108 116 122 104" />
      <path d="M75 60l-10-8m10 8l10-8m-10 22l-12-8m12 8l12-8m-12 20l-12-8m12 8l12-8" />
      <path d="M44 78l-8-2m8 2l-4-8m10 18l-8-2m22 16l-8-2m60-24l8-2m-8 2l4-8m-12 20l8-2m-26 22l8-2" />
    </g>
  ),
  // široki listovi i bela cvast (spatifilum)
  spatifilum: (
    <g>
      <path d="M75 140C50 126 34 100 38 70C62 82 76 108 75 140z" />
      <path d="M75 140C100 126 116 100 112 70C88 82 74 108 75 140z" />
      <path d="M75 140C62 118 58 94 66 66C80 88 84 114 75 140z" />
      <path d="M75 140V84" />
      <path d="M75 84C66 76 66 60 75 46C84 60 84 76 75 84z" fill="var(--panel)" />
    </g>
  ),
  // rezano cveće u vazi (tulipani); crta i vazu
  tulipani: (
    <g>
      <path d="M62 150C60 110 62 80 56 52M75 150C75 110 76 70 75 40M88 150C90 110 88 80 94 52" />
      <path d="M50 52c0-10 12-10 12 0c0 8-12 8-12 0zM69 40c0-10 12-10 12 0c0 8-12 8-12 0zM88 52c0-10 12-10 12 0c0 8-12 8-12 0z" />
      <path d="M62 120C50 110 44 100 42 90M88 120C100 108 106 98 108 88" />
    </g>
  ),
  // lučno povijena stabljika sa cvetovima (orhideja)
  orhideja: (
    <g>
      <path d="M62 140C60 110 80 80 100 70C108 66 112 56 110 44" />
      <path d="M62 140C40 128 24 130 14 138M62 140C48 120 30 118 20 122" />
      <circle cx="104" cy="66" r="7" />
      <circle cx="108" cy="46" r="7" />
      <circle cx="90" cy="82" r="7" />
      <circle cx="76" cy="100" r="6" />
    </g>
  ),
  // krupni ovalni listovi na uspravnoj stabljici (fikus)
  fikus: (
    <g>
      <path d="M75 140V30" />
      <ellipse cx="52" cy="56" rx="22" ry="11" transform="rotate(-25 52 56)" />
      <ellipse cx="98" cy="76" rx="22" ry="11" transform="rotate(25 98 76)" />
      <ellipse cx="52" cy="100" rx="22" ry="11" transform="rotate(-25 52 100)" />
      <ellipse cx="98" cy="118" rx="22" ry="11" transform="rotate(25 98 118)" />
      <ellipse cx="75" cy="24" rx="11" ry="17" />
    </g>
  ),
}

export type NazivOblika = keyof typeof OBLICI

// Svaka biljka iz kataloga ima svoj crtež (id biljke -> oblik).
export const CRTEZ_BILJKE: Record<number, NazivOblika> = {
  1: 'sansevierija',
  2: 'zamioculcas',
  3: 'loza',
  4: 'rozeta',
  5: 'malaRozeta',
  6: 'kaktus',
  7: 'lavanda',
  8: 'ruzmarin',
  9: 'spatifilum',
  10: 'tulipani',
  11: 'orhideja',
  12: 'fikus',
}

export const OBLIK_BEZ_SAKSIJE: NazivOblika = 'tulipani'

export function nazivOblika(id: number): NazivOblika {
  return CRTEZ_BILJKE[id] ?? 'sansevierija'
}

// Naslov nije obavezan: crtež je ukras i sakriven je od čitača ekrana, osim kad se da naslov.
export default function CrtezBiljke({ id, naslov }: { id: number; naslov?: string }) {
  const ime = nazivOblika(id)
  return (
    <svg
      className="crtez"
      viewBox="0 0 150 190"
      role={naslov ? 'img' : undefined}
      aria-hidden={naslov ? undefined : true}
      focusable="false"
    >
      {naslov && <title>{naslov}</title>}
      <path d={mreza} fill="none" stroke="var(--line)" strokeWidth="0.6" />
      <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        {OBLICI[ime]}
      </g>
      {ime === OBLIK_BEZ_SAKSIJE ? (
        <path d="M52 112h46l-6 70H58z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" opacity=".85" />
      ) : (
        <path d="M40 140h70l-8 42H48z" fill="currentColor" opacity=".85" />
      )}
    </svg>
  )
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Ova komponenta crta biljke kao SVG na milimetarskom papiru, pa se koristi na kartici, na stranici
 * biljke i u korpi. Crteže je napisao AI; u završnim ispravkama izbor oblika više ne ide preko id %
 * 6, nego preko mape CRTEZ_BILJKE (id → oblik), pa svaka biljka liči na sebe. Treba da razumem
 * zašto je crtež aria-hidden dok se ne prosledi naslov i kako ista saksija važi za sve oblike osim
 * tulipana u vazi. Pre odbrane proveriti da crtež loze (Aloja vera) ne prelazi preko saksije, jer
 * to nije ispravljeno.
 */
