/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/09-zadatak4-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 4 prema planu; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: pregled Zadatka 4: mreža se gradi petljama na vrhu modula, a crtež loze (Aloja vera) prelazi preko saksije; sitno, nije ispravljeno.
 */

import type { ReactNode } from 'react'

// Milimetarski papir: linije na svakih 10 jedinica u polju 150 × 190.
let mreza = ''
for (let x = 0; x <= 150; x += 10) mreza += `M${x} 0V190`
for (let y = 0; y <= 190; y += 10) mreza += `M0 ${y}H150`

// Šest oblika biljke; svaki crta samo listove, saksija je zajednička.
const OBLICI: ReactNode[] = [
  // 0: uspravni listovi (sansevierija)
  <g key="sansevierija">
    <path d="M75 140C70 100 66 60 72 14c8 44 8 86 3 126z" />
    <path d="M62 140C50 108 40 78 36 40c16 32 26 64 30 100z" />
    <path d="M88 140c8-34 18-64 32-92-2 34-12 64-24 92z" />
    <path d="M54 140C42 122 30 106 16 94c18 8 32 24 42 46z" />
    <path d="M98 140c10-16 22-28 36-36-8 14-18 26-28 36z" />
  </g>,
  // 1: kaktus
  <g key="kaktus">
    <path d="M65 140V60a10 10 0 0 1 20 0V140" />
    <path d="M65 112H52a8 8 0 0 1-8-8V84" />
    <path d="M85 98h13a8 8 0 0 0 8-8V70" />
  </g>,
  // 2: rozeta (sukulent)
  <g key="rozeta">
    <path d="M75 140C60 120 58 100 75 80C92 100 90 120 75 140z" />
    <path d="M75 140C50 130 36 112 34 94C56 100 70 116 75 140z" />
    <path d="M75 140C100 130 114 112 116 94C94 100 80 116 75 140z" />
    <path d="M75 140C48 144 26 134 14 120C38 116 62 124 75 140z" />
    <path d="M75 140C102 144 124 134 136 120C112 116 88 124 75 140z" />
  </g>,
  // 3: stabljika sa okruglim listovima
  <g key="okrugli">
    <path d="M75 140C75 110 74 80 76 36" />
    <ellipse cx="58" cy="62" rx="15" ry="8" transform="rotate(-30 58 62)" />
    <ellipse cx="94" cy="80" rx="15" ry="8" transform="rotate(30 94 80)" />
    <ellipse cx="56" cy="102" rx="15" ry="8" transform="rotate(-30 56 102)" />
    <ellipse cx="96" cy="118" rx="15" ry="8" transform="rotate(30 96 118)" />
    <ellipse cx="76" cy="30" rx="8" ry="15" />
  </g>,
  // 4: viseća loza
  <g key="loza">
    <path d="M75 140C72 100 80 60 100 40" />
    <path d="M75 140C70 100 55 70 38 52" />
    <path d="M60 142C50 152 44 166 46 182" />
    <path d="M92 142C102 152 108 166 106 182" />
    <ellipse cx="100" cy="38" rx="9" ry="5" transform="rotate(-50 100 38)" />
    <ellipse cx="38" cy="50" rx="9" ry="5" transform="rotate(50 38 50)" />
    <ellipse cx="46" cy="170" rx="5" ry="9" />
    <ellipse cx="106" cy="170" rx="5" ry="9" />
  </g>,
  // 5: visoka biljka sa lepezom listova (palma)
  <g key="palma">
    <path d="M75 140V62" />
    <path d="M75 62C55 50 38 54 24 72" />
    <path d="M75 62C95 50 112 54 126 72" />
    <path d="M75 62C62 42 56 28 58 10" />
    <path d="M75 62C88 42 94 28 92 10" />
    <path d="M75 62C66 50 50 40 32 38" />
    <path d="M75 62C84 50 100 40 118 38" />
  </g>,
]

// Naslov nije obavezan: crtež je ukras i sakriven je od čitača ekrana, osim kad se da naslov.
export default function CrtezBiljke({ id, naslov }: { id: number; naslov?: string }) {
  const oblik = OBLICI[id % OBLICI.length]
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
        {oblik}
      </g>
      <path d="M40 140h70l-8 42H48z" fill="currentColor" opacity=".85" />
    </svg>
  )
}
/* REFLEKSIJA (autor, 50–100 reči): */
