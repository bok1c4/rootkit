/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/13-zadatak5-izvrsilac.md, ai-log/21-zadatak7-izvrsilac.md,
 *     ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 5 iz plana; pregleda ga AI
 *     pregledač. Zadatak 7: izvezen broj, dodat obrnutiOpsezi iz Katalog.tsx, odbačene negativne
 *     cene, necela ocena i duplikati tipova. Zadatak 12: aktivniFilteri i obrnutiOpsezi primaju
 *     opcioni jezik.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled Zadatka 5: negativne cene, necela ocena i duplirani
 *     tipovi iz adrese bili su prihvaćeni, a obrnutiOpsezi je bio u prikazu bez testa; ispravljeno
 *     u Zadatku 7.
 */

import type { Filter } from '../models/modeli.ts'
import { recnici, type Jezik } from '../i18n/index.ts'
import { formatCene, formatDatuma } from './format.ts'

// Filter ↔ adresa. Ime parametra u adresi: naziv, opis, tip (ponovljen za svaki tip), grupa,
// datumOd, datumDo, cenaOd, cenaDo, minOcena, recenzija.

// Filter → upit bez početnog „?”. Prazne vrednosti se izostavljaju.
export function filterUAdresu(f: Filter): string {
  const p = new URLSearchParams()
  if (f.naziv) p.set('naziv', f.naziv)
  if (f.opis) p.set('opis', f.opis)
  for (const t of f.tipovi ?? []) p.append('tip', t)
  if (f.ciljnaGrupa) p.set('grupa', f.ciljnaGrupa)
  if (f.datumOd) p.set('datumOd', f.datumOd)
  if (f.datumDo) p.set('datumDo', f.datumDo)
  if (f.cenaOd !== undefined) p.set('cenaOd', String(f.cenaOd))
  if (f.cenaDo !== undefined) p.set('cenaDo', String(f.cenaDo))
  if (f.minOcena !== undefined) p.set('minOcena', String(f.minOcena))
  if (f.tekstRecenzije) p.set('recenzija', f.tekstRecenzije)
  return p.toString()
}

// Broj iz teksta; prazan tekst i „abc” nisu brojevi.
export function broj(tekst: string | null): number | undefined {
  if (tekst === null || tekst.trim() === '') return undefined
  const n = Number(tekst)
  return Number.isFinite(n) ? n : undefined
}

// Datum samo u obliku YYYY-MM-DD.
function datum(tekst: string | null): string | undefined {
  return tekst !== null && /^\d{4}-\d{2}-\d{2}$/.test(tekst) ? tekst : undefined
}

// Upit (sa „?” ili bez) → filter. Neispravne vrednosti se ignorišu.
export function filterIzAdrese(upit: string): Filter {
  const p = new URLSearchParams(upit)
  const f: Filter = {}

  const naziv = p.get('naziv')
  if (naziv) f.naziv = naziv
  const opis = p.get('opis')
  if (opis) f.opis = opis
  const tipovi = [...new Set(p.getAll('tip').filter((t) => t !== ''))]
  if (tipovi.length > 0) f.tipovi = tipovi
  const grupa = p.get('grupa')
  if (grupa) f.ciljnaGrupa = grupa

  const datumOd = datum(p.get('datumOd'))
  if (datumOd) f.datumOd = datumOd
  const datumDo = datum(p.get('datumDo'))
  if (datumDo) f.datumDo = datumDo

  const cenaOd = broj(p.get('cenaOd'))
  if (cenaOd !== undefined && cenaOd >= 0) f.cenaOd = cenaOd
  const cenaDo = broj(p.get('cenaDo'))
  if (cenaDo !== undefined && cenaDo >= 0) f.cenaDo = cenaDo
  const minOcena = broj(p.get('minOcena'))
  if (minOcena !== undefined && Number.isInteger(minOcena) && minOcena >= 1 && minOcena <= 5) f.minOcena = minOcena

  const recenzija = p.get('recenzija')
  if (recenzija) f.tekstRecenzije = recenzija
  return f
}

// Poruke za opsege koji su okrenuti naopako („od” veće od „do”). Jednake granice nisu obrnute.
// Rečenice su u rečniku izabranog jezika (podrazumevano srpski).
export function obrnutiOpsezi(f: Filter, jezik: Jezik = 'sr'): string[] {
  const t = recnici[jezik].filteri
  const poruke: string[] = []
  if (f.cenaOd !== undefined && f.cenaDo !== undefined && f.cenaOd > f.cenaDo) {
    poruke.push(t.opsegCene(formatCene(f.cenaOd, jezik), formatCene(f.cenaDo, jezik)))
  }
  if (f.datumOd && f.datumDo && f.datumOd > f.datumDo) {
    poruke.push(t.opsegDatuma(formatDatuma(f.datumOd, jezik), formatDatuma(f.datumDo, jezik)))
  }
  return poruke
}

// Jedna oznaka aktivnog filtera: tekst za prikaz i filter koji ostaje kad se ona ukloni.
export interface AktivniFilter {
  tekst: string
  bez: Filter
}

// Filter bez jednog ključa.
function bezKljuca(f: Filter, kljuc: keyof Filter): Filter {
  const kopija = { ...f }
  delete kopija[kljuc]
  return kopija
}

// Oznake za sve zadate kriterijume; svaki tip je posebna oznaka. Tekst oznake je na izabranom jeziku
// (tip i ciljna grupa se prikazuju kroz rečnik oznaka), a `bez` ostaje filter sa srpskim ključevima.
export function aktivniFilteri(f: Filter, jezik: Jezik = 'sr'): AktivniFilter[] {
  const t = recnici[jezik]
  const o = t.filteri.oznake
  const lista: AktivniFilter[] = []
  if (f.naziv) lista.push({ tekst: `${o.naziv}: ${f.naziv}`, bez: bezKljuca(f, 'naziv') })
  if (f.opis) lista.push({ tekst: `${o.opis}: ${f.opis}`, bez: bezKljuca(f, 'opis') })
  for (const tip of f.tipovi ?? []) {
    const ostali = (f.tipovi ?? []).filter((x) => x !== tip)
    const bez = ostali.length > 0 ? { ...f, tipovi: ostali } : bezKljuca(f, 'tipovi')
    lista.push({ tekst: `${o.tip}: ${t.oznakeTipova[tip] ?? tip}`, bez })
  }
  if (f.ciljnaGrupa) lista.push({ tekst: `${o.grupa}: ${t.oznakeGrupa[f.ciljnaGrupa] ?? f.ciljnaGrupa}`, bez: bezKljuca(f, 'ciljnaGrupa') })
  if (f.datumOd) lista.push({ tekst: `${o.datumOd}: ${formatDatuma(f.datumOd, jezik)}`, bez: bezKljuca(f, 'datumOd') })
  if (f.datumDo) lista.push({ tekst: `${o.datumDo}: ${formatDatuma(f.datumDo, jezik)}`, bez: bezKljuca(f, 'datumDo') })
  if (f.cenaOd !== undefined) lista.push({ tekst: `${o.cenaOd}: ${formatCene(f.cenaOd, jezik)}`, bez: bezKljuca(f, 'cenaOd') })
  if (f.cenaDo !== undefined) lista.push({ tekst: `${o.cenaDo}: ${formatCene(f.cenaDo, jezik)}`, bez: bezKljuca(f, 'cenaDo') })
  if (f.minOcena !== undefined) lista.push({ tekst: `${o.minOcena}: ${f.minOcena}`, bez: bezKljuca(f, 'minOcena') })
  if (f.tekstRecenzije) lista.push({ tekst: `${o.recenzija}: ${f.tekstRecenzije}`, bez: bezKljuca(f, 'tekstRecenzije') })
  return lista
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovaj fajl pretvara Filter u adresu i nazad, a pretraga u katalogu zato živi u URL-u. AI ga je
 * napisao u Zadatku 5, a u Zadatku 7 su odbačene negativne cene, necela ocena i duplikati tipova, a
 * obrnutiOpsezi je izdvojen sa testom. Treba da razumem filterIzAdrese: svaka neispravna vrednost
 * se tiho ignoriše, pa ručno kucana adresa ne ruši stranicu. Zato dugme Nazad vraća prethodnu
 * pretragu. Pre odbrane treba da probam nekoliko pokvarenih adresa.
 */
