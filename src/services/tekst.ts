/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/03-zadatak2-izvrsilac.md, ai-log/05-zadatak3-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 2 prema planu; pregleda ga AI
 *     pregledač. U Zadatku 3 regularni izraz za dijakritike zapisan escape sekvencama.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled Zadatka 2: regularni izraz sa doslovnim kombinujućim
 *     znacima; ispravljeno u Zadatku 3.
 */

// Mala slova, bez dijakritika (đ postaje d), bez viška razmaka.
export function normalizuj(s: string): string {
  return s
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Ova jedna funkcija, normalizuj, pretvara tekst u mala slova bez dijakritika i viška razmaka, pa
 * pretraga nalazi „sansevierija” i „Šansevierija” isto. AI ju je napisao u Zadatku 2, a u pregledu
 * je regularni izraz sa doslovnim kombinujućim znacima zamenjen escape sekvencama. Treba da razumem
 * zašto se „đ” menja posebno: normalize('NFD') ga ne razlaže. Pre odbrane treba da probam „č”, „ć”
 * i „đ” u pretrazi.
 */
