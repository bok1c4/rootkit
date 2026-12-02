/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/15-zadatak6-izvrsilac.md, ai-log/37-zadatak10-ispravka1.md,
 *     ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 6 iz plana; pregleda ga AI
 *     pregledač. Ispravka Zadatka 10: useNaslov (naslov kartice pregledača). Zadatak 12: UI
 *     tekstovi prebačeni u rečnik (useJezik/t), prikaz na srpskom i engleskom.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import FormaKorisnika from '../components/FormaKorisnika.tsx'
import { useNaslov } from '../components/useNaslov.ts'
import { oznakaTipa } from '../i18n/index.ts'
import { useJezik } from '../stanje/Jezik.tsx'
import { useStanje } from '../stanje/Stanje.tsx'

export default function Profil() {
  const { aktivni, izmenaProfila, odjava, obavesti } = useStanje()
  const navigate = useNavigate()
  const { t } = useJezik()
  const [izmena, postaviIzmenu] = useState(false)
  useNaslov(t.naslovi.profil)

  // <Zasticeno> ne propušta goste, ali tip kaže da aktivni može biti null.
  if (aktivni === null) return null

  function odjaviSe() {
    navigate('/') // prvo napuštamo zaštićenu stranicu, da je <Zasticeno> ne vrati na prijavu
    odjava()
    obavesti(t.obavestenja.odjavljeni)
  }

  return (
    <div className="forma-uska">
      <h1>{t.profil.naslov}</h1>
      {izmena ? (
        <FormaKorisnika
          pocetno={aktivni}
          tekstDugmeta={t.profil.sacuvaj}
          korisnickoImeSamoCitanje
          naOdustani={() => postaviIzmenu(false)}
          naSlanje={(k) => {
            const greske = izmenaProfila(k)
            if (Object.keys(greske).length === 0) {
              obavesti(t.obavestenja.profilSacuvan)
              postaviIzmenu(false)
            }
            return greske
          }}
        />
      ) : (
        <>
          <dl className="pregled">
            <dt>{t.profil.ime}</dt>
            <dd>{aktivni.ime}</dd>
            <dt>{t.profil.prezime}</dt>
            <dd>{aktivni.prezime}</dd>
            <dt>{t.profil.email}</dt>
            <dd>{aktivni.email}</dd>
            <dt>{t.profil.telefon}</dt>
            <dd>{aktivni.telefon}</dd>
            <dt>{t.profil.adresa}</dt>
            <dd>{aktivni.adresa}</dd>
            <dt>{t.profil.omiljeneVrste}</dt>
            <dd>{aktivni.omiljeneVrste.map((v) => oznakaTipa(t, v)).join(', ')}</dd>
            <dt>{t.profil.korisnickoIme}</dt>
            <dd>{aktivni.korisnickoIme}</dd>
            <dt>{t.profil.lozinka}</dt>
            <dd>{'•'.repeat(aktivni.lozinka.length)}</dd>
          </dl>
          <div className="potvrda-dugmad">
            <button type="button" onClick={() => postaviIzmenu(true)}>
              {t.profil.izmeni}
            </button>
            <button type="button" className="sporedno" onClick={odjaviSe}>
              {t.profil.odjaviSe}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Profil prikazuje podatke prijavljenog korisnika i omogućava izmenu preko FormaKorisnika, uz
 * odjavu. AI ga je napisao u Zadatku 6, bez uočenih ograničenja. Treba da razumem redosled u
 * odjaviSe(): prvo navigate('/'), pa odjava(), da Zasticeno ne bi vratio na prijavu. Korisničko ime
 * je samo za čitanje (R19), jer njime se vezuju rezervacije. Lozinka se prikazuje kao tačkice. Pre
 * odbrane da proverim da li bih znao da dodam novo polje profila kroz model, validaciju i prikaz.
 */
