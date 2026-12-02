/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/03-zadatak2-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 2 prema planu; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

// Mala slova, bez dijakritika (đ postaje d), bez viška razmaka.
export function normalizuj(s: string): string {
  return s
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/* REFLEKSIJA (autor, 50–100 reči): */
