/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/15-zadatak6-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 6 iz plana; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useId, useRef, useState, type FormEvent } from 'react'
import type { Korisnik } from '../models/modeli.ts'
import { sviTipovi } from '../services/PlantService.ts'
import { validirajKorisnika } from '../services/UserService.ts'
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
  const prefiks = useId()
  const [k, postaviK] = useState<Korisnik>(pocetno)
  const [dotaknuta, postaviDotaknuta] = useState<Record<string, boolean>>({})
  const [poslato, postaviPoslato] = useState(false)
  const [spoljne, postaviSpoljne] = useState<Greske>({})
  const polja = useRef<Record<string, HTMLElement | null>>({})

  // Greške se računaju iz trenutnog stanja; prikazuju se samo za polja koja su napuštena (ili posle slanja).
  const sve: Greske = { ...validirajKorisnika(k, korisnici, korisnickoImeSamoCitanje ? pocetno.korisnickoIme : undefined), ...spoljne }
  const prikaz = (ime: string): string | undefined => ((dotaknuta[ime] || poslato) && sve[ime]) || undefined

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

  const vrste = sviTipovi(biljke)
  const greskaVrsta = prikaz('omiljeneVrste')

  return (
    <form className="forma-korisnika" onSubmit={posalji} noValidate>
      <div className="dva">
        {polje('ime', 'Ime', 'text', 'given-name')}
        {polje('prezime', 'Prezime', 'text', 'family-name')}
      </div>
      {polje('email', 'Email', 'email', 'email')}
      {polje('telefon', 'Telefon', 'tel', 'tel')}
      {polje('adresa', 'Adresa', 'text', 'street-address')}

      <fieldset className="polje grupa" aria-describedby={greskaVrsta ? `${prefiks}-vrste-greska` : undefined}>
        <legend>Omiljene vrste</legend>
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
            {vrsta}
          </label>
        ))}
        {greskaVrsta && (
          <p id={`${prefiks}-vrste-greska`} className="greska">
            {greskaVrsta}
          </p>
        )}
      </fieldset>

      {polje('korisnickoIme', korisnickoImeSamoCitanje ? 'Korisničko ime (ne može se menjati)' : 'Korisničko ime', 'text', 'username', korisnickoImeSamoCitanje)}
      {polje('lozinka', 'Lozinka', 'password', korisnickoImeSamoCitanje ? 'current-password' : 'new-password')}

      <div className="potvrda-dugmad">
        {naOdustani && (
          <button type="button" className="sporedno" onClick={naOdustani}>
            Odustani
          </button>
        )}
        <button type="submit">{tekstDugmeta}</button>
      </div>
    </form>
  )
}

/* REFLEKSIJA (autor, 50–100 reči): */
