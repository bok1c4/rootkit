/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/15-zadatak6-izvrsilac.md, ai-log/17-zadatak6-ispravka1.md,
 *     ai-log/19-zadatak6-ispravka2.md, ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 6 iz plana; pregleda ga AI
 *     pregledač. Ispravljeno posle pregleda: namera se više ne vezuje za router state, a pravilo
 *     dodavanja je u rezervacije.ts. Ispravka 2 posle pregleda: dodata OBJASNJENJA_REGISTRACIJA.
 *     Zadatak 12: objašnjenja prijave premeštena u rečnik, tekstovi kroz t.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled je našao da se rezervacija gubi ako gost na prijavu
 *     stigne bez router state-a; ispravljeno; na registraciji je objašnjenje glasilo „Prijavite
 *     se”; ispravljeno; sitno, nije ispravljeno: nepotrošena namera izvršila bi se i pri mnogo
 *     kasnijoj prijavi.
 */

import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { uzmi } from '../services/namera.ts'
import { proveriDodavanje, tekstDodavanja } from '../services/rezervacije.ts'
import { useJezik } from '../stanje/Jezik.tsx'
import { useStanje } from '../stanje/Stanje.tsx'

// Koristi je Prijava i Registracija. Čim postoji prijavljen korisnik:
//  1. uzmi() vadi zapamćenu nameru (i briše je iz sessionStorage),
//  2. ako je u njoj rezervacija, izvršava se OVDE, u efektu: tek posle renderovanja u kom je
//     aktivni korisnik već postavljen, pa rezervisi() vidi pravo stanje (Ruling R22),
//  3. korisnik se vraća na putanju sa koje je krenuo (ili na podrazumevanu).
// Ref „obradjeno” sprečava dvostruko izvršavanje (React StrictMode pokreće efekat dvaput).
export function useNastavak(podrazumevano: string) {
  const { aktivni, rezervacije, biljke, rezervisi, obavesti } = useStanje()
  const { jezik, t } = useJezik()
  const navigate = useNavigate()
  const obradjeno = useRef(false)

  useEffect(() => {
    if (aktivni === null || obradjeno.current) return
    obradjeno.current = true

    const namera = uzmi()
    const r = namera?.rezervacija
    const biljka = r ? biljke.find((b) => b.id === r.biljkaId) : undefined

    if (r && biljka) {
      const d = proveriDodavanje(rezervacije, aktivni.korisnickoIme, r.biljkaId, r.kolicina)
      if (d.moze) {
        rezervisi(r.biljkaId, r.kolicina, r.preuzimanje, r.napomena)
        obavesti(tekstDodavanja(biljka.naziv, d, jezik), { tekst: t.obavestenja.otvoriKorpu, na: () => navigate('/korpa') })
      } else {
        obavesti(t.obavestenja.nijeDodata(biljka.naziv, d.postojeca))
      }
    }

    navigate(namera?.putanja ?? podrazumevano, { replace: true })
  }, [aktivni, biljke, rezervacije, rezervisi, obavesti, navigate, podrazumevano, jezik, t])
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Hook koriste Prijava i Registracija: čim postoji prijavljen korisnik, izvršava zapamćenu
 * rezervaciju gosta i vraća ga na stranicu sa koje je krenuo. AI ga je napisao u Zadatku 6; pregled
 * je našao da se rezervacija gubi kad nema router state-a, pa se namera sada čuva u sessionStorage.
 * Treba da razumem zašto se izvršava u efektu i zašto ref obradjeno štiti od dvostrukog izvršavanja
 * u StrictMode-u. Pre odbrane proveriti neispravljeno: stara namera bi se izvršila i pri mnogo
 * kasnijoj prijavi.
 */
