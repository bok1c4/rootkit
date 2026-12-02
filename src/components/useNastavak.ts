/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/15-zadatak6-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 6 iz plana; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { uzmi } from '../services/namera.ts'
import { useStanje } from '../stanje/Stanje.tsx'

// Zašto je gost poslat na prijavu. Stoji u router state-u (ne u sessionStorage), pa ga prijava i registracija mogu prikazati.
export type Razlog = 'rezervacija' | 'korpa' | 'profil'

export const OBJASNJENJA: Record<Razlog, string> = {
  rezervacija: 'Prijavite se da dovršite rezervaciju.',
  korpa: 'Prijavite se da vidite korpu.',
  profil: 'Prijavite se da vidite profil.',
}

// Čita razlog iz router state-a; nepoznat ili nepostojeći razlog daje null.
export function razlogIzState(state: unknown): Razlog | null {
  const r = (state as { razlog?: unknown } | null)?.razlog
  return r === 'rezervacija' || r === 'korpa' || r === 'profil' ? r : null
}

// Koristi je Prijava i Registracija. Čim postoji prijavljen korisnik:
//  1. uzmi() vadi zapamćenu nameru (i briše je iz sessionStorage),
//  2. ako je u njoj rezervacija, izvršava se OVDE, u efektu: tek posle renderovanja u kom je
//     aktivni korisnik već postavljen, pa rezervisi() vidi pravo stanje (Ruling R22),
//  3. korisnik se vraća na putanju sa koje je krenuo (ili na podrazumevanu).
// Ref „obradjeno” sprečava dvostruko izvršavanje (React StrictMode pokreće efekat dvaput).
export function useNastavak(podrazumevano: string) {
  const { aktivni, rezervacije, biljke, rezervisi, obavesti } = useStanje()
  const navigate = useNavigate()
  const location = useLocation()
  const obradjeno = useRef(false)
  // Nameru poštujemo samo ako je korisnik na prijavu poslat sa razlogom; inače je zaostala pa se samo briše.
  const imaRazlog = razlogIzState(location.state) !== null

  useEffect(() => {
    if (aktivni === null || obradjeno.current) return
    obradjeno.current = true

    const z = uzmi()
    const namera = imaRazlog ? z : null
    const r = namera?.rezervacija
    const biljka = r ? biljke.find((b) => b.id === r.biljkaId) : undefined

    if (r && biljka) {
      const postojeca = rezervacije.find(
        (x) => x.korisnickoIme === aktivni.korisnickoIme && x.biljkaId === r.biljkaId && x.status === 'rezervisano',
      )
      if (postojeca && postojeca.kolicina + r.kolicina > 99) {
        obavesti(`Rezervacija nije dodata: ${biljka.naziv} već imate × ${postojeca.kolicina}, a ukupno može najviše 99.`)
      } else {
        rezervisi(r.biljkaId, r.kolicina, r.preuzimanje, r.napomena)
        const tekst = postojeca
          ? `Količina povećana: ${biljka.naziv} × ${postojeca.kolicina + r.kolicina} u korpi`
          : `Rezervisano: ${biljka.naziv} × ${r.kolicina}`
        obavesti(tekst, { tekst: 'Otvori korpu', na: () => navigate('/korpa') })
      }
    }

    navigate(namera?.putanja ?? podrazumevano, { replace: true })
  }, [aktivni, imaRazlog, biljke, rezervacije, rezervisi, obavesti, navigate, podrazumevano])
}

/* REFLEKSIJA (autor, 50–100 reči): */
