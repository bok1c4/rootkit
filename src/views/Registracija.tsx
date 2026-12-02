/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/15-zadatak6-izvrsilac.md, ai-log/17-zadatak6-ispravka1.md,
 *     ai-log/19-zadatak6-ispravka2.md, ai-log/21-zadatak7-izvrsilac.md,
 *     ai-log/37-zadatak10-ispravka1.md, ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 6 iz plana; pregleda ga AI
 *     pregledač. Ispravljeno posle pregleda: objašnjenje se čita iz zapamćene namere, ne iz router
 *     state-a. Ispravka 2 posle pregleda: objašnjenje u rečima registracije. Zadatak 7: uvoz
 *     useState sa ostalim React uvozima, uklonjen dupli prazan red. Ispravka Zadatka 10: useNaslov
 *     (naslov kartice pregledača). Zadatak 12: UI tekstovi prebačeni u rečnik (useJezik/t), prikaz
 *     na srpskom i engleskom.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled je našao da se namera gubi kad gost stigne na prijavu
 *     bez router state-a; ispravljeno; nisu uočena dalja ograničenja
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import FormaKorisnika from '../components/FormaKorisnika.tsx'
import { useNastavak } from '../components/useNastavak.ts'
import { useNaslov } from '../components/useNaslov.ts'
import { procitaj } from '../services/namera.ts'
import type { Korisnik } from '../models/modeli.ts'
import { useJezik } from '../stanje/Jezik.tsx'
import { useStanje } from '../stanje/Stanje.tsx'

const PRAZAN_KORISNIK: Korisnik = {
  ime: '',
  prezime: '',
  email: '',
  telefon: '',
  adresa: '',
  omiljeneVrste: [],
  korisnickoIme: '',
  lozinka: '',
}

export default function Registracija() {
  const { registracija, obavesti } = useStanje()
  const { t } = useJezik()
  useNaslov(t.naslovi.registracija)

  // Registracija ujedno prijavljuje; povratak i rezervacija rade se u useNastavak (isto kao posle prijave).
  useNastavak('/profil')

  const [razlog] = useState(() => procitaj()?.razlog)

  return (
    <div className="forma-uska">
      <h1>{t.registracija.naslov}</h1>
      {razlog && <p className="objasnjenje">{t.registracija.objasnjenja[razlog]}</p>}
      <p className="mute">{t.registracija.saPoljaObavezna}</p>
      <FormaKorisnika
        pocetno={PRAZAN_KORISNIK}
        tekstDugmeta={t.registracija.dugme}
        naSlanje={(k) => {
          const greske = registracija(k)
          if (Object.keys(greske).length === 0) obavesti(t.obavestenja.nalogNapravljen(k.ime.trim()))
          return greske
        }}
      />
      <p>
        {t.registracija.imateNalog}{' '}
        <Link to="/prijava">{t.registracija.prijaviteSe}</Link>
      </p>
    </div>
  )
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Stranica za registraciju koristi FormaKorisnika sa praznim korisnikom i odmah prijavljuje novog
 * korisnika. AI ju je napisao u Zadatku 6; pregled je našao da se namera gubi bez router state-a,
 * pa se razlog čita iz zapamćene namere, a objašnjenje je u rečima registracije. Treba da razumem
 * da naSlanje vraća objekat grešaka (prazan znači uspeh) i da povratak i rezervaciju radi
 * useNastavak. Pre odbrane proveriti ko dodeljuje prvi id novom korisniku i šta validacija radi sa
 * zauzetim imenom.
 */
