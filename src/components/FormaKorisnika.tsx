/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/15-zadatak6-izvrsilac.md, ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 6 iz plana; pregleda ga AI
 *     pregledač. Zadatak 12: UI tekstovi prebačeni u rečnik (useJezik/t), prikaz na srpskom i
 *     engleskom.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useId, useRef, useState, type FormEvent } from 'react'
import type { Korisnik } from '../models/modeli.ts'
import { oznakaTipa, poredjajPoOznaci, poruka } from '../i18n/index.ts'
import { sviTipovi } from '../services/PlantService.ts'
import { validirajKorisnika } from '../services/UserService.ts'
import { useJezik } from '../stanje/Jezik.tsx'
import { useStanje } from '../stanje/Stanje.tsx'

type Greske = Record<string, string>

// Redosled polja je i redosled kojim se fokus traži prvo neispravno polje.
const REDOSLED = ['ime', 'prezime', 'email', 'telefon', 'adresa', 'omiljeneVrste', 'korisnickoIme', 'lozinka']

interface Props {
  pocetno: Korisnik
  tekstDugmeta: string
  // Prima ispravne podatke; vraća greške koje je našla služba (prazan objekat = uspelo).
  naSlanje: (k: Korisnik) => Greske
  naOdustani?: () => void
  // Profil: korisničko ime se prikazuje, ali se ne menja (R19).
  korisnickoImeSamoCitanje?: boolean
}

export default function FormaKorisnika({ pocetno, tekstDugmeta, naSlanje, naOdustani, korisnickoImeSamoCitanje }: Props) {
  const { korisnici, biljke } = useStanje()
  const { jezik, t } = useJezik()
  const prefiks = useId()
  const [k, postaviK] = useState<Korisnik>(pocetno)
  const [dotaknuta, postaviDotaknuta] = useState<Record<string, boolean>>({})
  const [poslato, postaviPoslato] = useState(false)
  const [spoljne, postaviSpoljne] = useState<Greske>({})
  const polja = useRef<Record<string, HTMLElement | null>>({})

  // Greške se računaju iz trenutnog stanja kao ključevi; prikazuju se (prevedene) samo za polja koja su napuštena (ili posle slanja).
  const sve: Greske = { ...validirajKorisnika(k, korisnici, korisnickoImeSamoCitanje ? pocetno.korisnickoIme : undefined), ...spoljne }
  const prikaz = (ime: string): string | undefined => {
    const kljuc = (dotaknuta[ime] || poslato) && sve[ime]
    return kljuc ? poruka(t, kljuc) : undefined
  }

  const promeni = (ime: keyof Korisnik, vrednost: string) => {
    postaviK({ ...k, [ime]: vrednost })
    postaviSpoljne({})
  }
  const napusti = (ime: string) => postaviDotaknuta({ ...dotaknuta, [ime]: true })

  function fokusirajPrvo(greske: Greske) {
    const prvo = REDOSLED.find((ime) => greske[ime])
    if (prvo) polja.current[prvo]?.focus()
  }

  function posalji(e: FormEvent) {
    e.preventDefault()
    postaviPoslato(true)
    const lokalne = validirajKorisnika(k, korisnici, korisnickoImeSamoCitanje ? pocetno.korisnickoIme : undefined)
    if (Object.keys(lokalne).length > 0) {
      fokusirajPrvo(lokalne)
      return
    }
    const sluzba = naSlanje(k)
    if (Object.keys(sluzba).length > 0) {
      postaviSpoljne(sluzba)
      fokusirajPrvo(sluzba)
    }
  }

  function prebaci(vrsta: string) {
    const nove = k.omiljeneVrste.includes(vrsta) ? k.omiljeneVrste.filter((v) => v !== vrsta) : [...k.omiljeneVrste, vrsta]
    postaviK({ ...k, omiljeneVrste: nove })
    postaviDotaknuta({ ...dotaknuta, omiljeneVrste: true })
  }

  // Jedno tekstualno polje: oznaka, unos i poruka o grešci pored polja.
  function polje(ime: keyof Korisnik & string, naslov: string, tip = 'text', autocomplete?: string, samoCitanje = false) {
    const id = `${prefiks}-${ime}`
    const greska = prikaz(ime)
    return (
      <div className="polje">
        <label htmlFor={id}>{naslov}</label>
        <input
          id={id}
          ref={(el) => {
            polja.current[ime] = el
          }}
          type={tip}
          value={k[ime] as string}
          readOnly={samoCitanje}
          autoComplete={autocomplete}
          onChange={(e) => promeni(ime, e.target.value)}
          onBlur={() => napusti(ime)}
          aria-invalid={greska !== undefined}
          aria-describedby={greska ? `${id}-greska` : undefined}
        />
        {greska && (
          <p id={`${id}-greska`} className="greska">
            {greska}
          </p>
        )}
      </div>
    )
  }

  const vrste = poredjajPoOznaci(sviTipovi(biljke), (k) => oznakaTipa(t, k), jezik)
  const greskaVrsta = prikaz('omiljeneVrste')

  return (
    <form className="forma-korisnika" onSubmit={posalji} noValidate>
      <div className="dva">
        {polje('ime', t.profil.ime, 'text', 'given-name')}
        {polje('prezime', t.profil.prezime, 'text', 'family-name')}
      </div>
      {polje('email', t.profil.email, 'email', 'email')}
      {polje('telefon', t.profil.telefon, 'tel', 'tel')}
      {polje('adresa', t.profil.adresa, 'text', 'street-address')}

      <fieldset className="polje grupa" aria-describedby={greskaVrsta ? `${prefiks}-vrste-greska` : undefined}>
        <legend>{t.profil.omiljeneVrste}</legend>
        {vrste.map((vrsta, i) => (
          <label key={vrsta} className="red">
            <input
              type="checkbox"
              ref={(el) => {
                if (i === 0) polja.current.omiljeneVrste = el
              }}
              checked={k.omiljeneVrste.includes(vrsta)}
              onChange={() => prebaci(vrsta)}
              aria-invalid={greskaVrsta !== undefined}
            />
            {oznakaTipa(t, vrsta)}
          </label>
        ))}
        {greskaVrsta && (
          <p id={`${prefiks}-vrste-greska`} className="greska">
            {greskaVrsta}
          </p>
        )}
      </fieldset>

      {polje('korisnickoIme', korisnickoImeSamoCitanje ? t.profil.korisnickoImeSamoCitanje : t.profil.korisnickoIme, 'text', 'username', korisnickoImeSamoCitanje)}
      {polje('lozinka', t.profil.lozinka, 'password', korisnickoImeSamoCitanje ? 'current-password' : 'new-password')}

      <div className="potvrda-dugmad">
        {naOdustani && (
          <button type="button" className="sporedno" onClick={naOdustani}>
            {t.profil.odustani}
          </button>
        )}
        <button type="submit">{tekstDugmeta}</button>
      </div>
    </form>
  )
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Zajednički obrazac za registraciju i izmenu profila. AI ga je napisao u Zadatku 6; kasnije su
 * tekstovi prebačeni u rečnik. Treba da razumem da validirajKorisnika() vraća ključeve grešaka, a
 * da se poruka prikazuje tek za polja koja su napuštena (onBlur) ili posle slanja, i da fokus ide
 * na prvo neispravno polje po nizu REDOSLED. Korisničko ime je samo za čitanje u profilu (R19). Pre
 * odbrane proveriti da li mogu da objasnim razliku između lokalnih grešaka i grešaka koje vrati
 * služba.
 */
