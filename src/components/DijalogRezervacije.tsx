/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/13-zadatak5-izvrsilac.md, ai-log/15-zadatak6-izvrsilac.md, ai-log/17-zadatak6-ispravka1.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 5 iz plana; pregleda ga AI pregledač. Zadatak 6: gost pamti rezervaciju (zapamti) i ide na prijavu. Ispravka posle pregleda: razlog u zapamćenoj nameri, pravilo dodavanja iz rezervacije.ts.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { Biljka, Preuzimanje } from '../models/modeli.ts'
import { zapamti } from '../services/namera.ts'
import { proveriDodavanje, tekstDodavanja } from '../services/rezervacije.ts'
import { useStanje } from '../stanje/Stanje.tsx'

interface Props {
  biljka: Biljka
  naZatvori: () => void
}

// Količina: ceo broj od 1 do 99. Vraća poruku o grešci ili null.
function proveriKolicinu(tekst: string): string | null {
  const n = Number(tekst)
  if (tekst.trim() === '' || !Number.isInteger(n) || n < 1 || n > 99) return 'Unesite ceo broj od 1 do 99.'
  return null
}

// Roditelj je montira kad korisnik klikne „Rezerviši” i skida je kad pozove naZatvori.
export default function DijalogRezervacije({ biljka, naZatvori }: Props) {
  const { aktivni, rezervacije, rezervisi, obavesti } = useStanje()
  const navigate = useNavigate()
  const location = useLocation()
  const ref = useRef<HTMLDialogElement>(null)
  const naslovId = useId()
  const kolicinaId = useId()
  const kolicinaGreskaId = useId()
  const adresaId = useId()
  const napomenaId = useId()

  const [kolicina, postaviKolicinu] = useState('1')
  const [preuzimanje, postaviPreuzimanje] = useState<Preuzimanje>('dostava')
  const [napomena, postaviNapomenu] = useState('')
  const [zbirGreska, postaviZbirGresku] = useState<string | null>(null)

  // Ista biljka već u korpi kao „rezervisano”: rezervacija će samo povećati količinu.
  const trenutno = aktivni ? proveriDodavanje(rezervacije, aktivni.korisnickoIme, biljka.id, 1) : null
  const postojeca = trenutno?.povecava ? trenutno.postojeca : null

  useEffect(() => {
    const dijalog = ref.current
    if (!dijalog) return
    const otvorio = document.activeElement as HTMLElement | null // fokus se vraća na dugme koje je otvorilo dijalog
    if (!dijalog.open) dijalog.showModal()
    return () => {
      dijalog.close()
      otvorio?.focus()
    }
  }, [])

  const greskaKolicine = proveriKolicinu(kolicina) ?? zbirGreska

  function potvrdi() {
    if (proveriKolicinu(kolicina) !== null) return
    const k = Number(kolicina)

    if (!aktivni) {
      // Gost: pamtimo stranicu i popunjenu rezervaciju, pa na prijavu. Rezervaciju izvršava useNastavak posle prijave.
      zapamti({
        putanja: location.pathname + location.search,
        razlog: 'rezervacija',
        rezervacija: { biljkaId: biljka.id, kolicina: k, preuzimanje, napomena: napomena.trim() },
      })
      naZatvori()
      navigate('/prijava')
      return
    }

    const d = proveriDodavanje(rezervacije, aktivni.korisnickoIme, biljka.id, k)
    if (!d.moze) {
      postaviZbirGresku(`U korpi već imate ${d.postojeca}; ukupno može najviše 99. Unesite najviše ${99 - d.postojeca}.`)
      return
    }

    rezervisi(biljka.id, k, preuzimanje, napomena.trim())
    naZatvori()
    const tekst = tekstDodavanja(biljka.naziv, d)
    obavesti(tekst, { tekst: 'Otvori korpu', na: () => navigate('/korpa') })
  }

  function naSlanje(e: FormEvent) {
    e.preventDefault()
    potvrdi()
  }

  return (
    <dialog
      ref={ref}
      className="potvrda dijalog-rezervacije"
      aria-labelledby={naslovId}
      onCancel={(e) => {
        e.preventDefault() // Escape je isto što i „Odustani”
        naZatvori()
      }}
    >
      <form onSubmit={naSlanje} noValidate>
        <h2 id={naslovId}>Rezervacija: {biljka.naziv}</h2>

        <div className="polje">
          <label htmlFor={kolicinaId}>Količina</label>
          <input
            id={kolicinaId}
            type="number"
            min={1}
            max={99}
            step={1}
            value={kolicina}
            onChange={(e) => {
              postaviKolicinu(e.target.value)
              postaviZbirGresku(null)
            }}
            aria-invalid={greskaKolicine !== null}
            aria-describedby={greskaKolicine ? kolicinaGreskaId : undefined}
          />
          {greskaKolicine && (
            <p id={kolicinaGreskaId} className="greska" role="alert">
              {greskaKolicine}
            </p>
          )}
        </div>

        {postojeca && (
          <p className="mute">
            Ova biljka je već u korpi (× {postojeca}). Količina će se povećati; način preuzimanja i napomena ostaju kao u korpi.
          </p>
        )}

        <fieldset className="polje grupa" aria-describedby={adresaId}>
          <legend>Preuzimanje</legend>
          <label className="red">
            <input type="radio" name="preuzimanje" value="dostava" checked={preuzimanje === 'dostava'} onChange={() => postaviPreuzimanje('dostava')} />
            Dostava
          </label>
          <label className="red">
            <input type="radio" name="preuzimanje" value="licno" checked={preuzimanje === 'licno'} onChange={() => postaviPreuzimanje('licno')} />
            Lično preuzimanje
          </label>
          <p id={adresaId} className="mute">
            {preuzimanje === 'licno'
              ? 'Biljku preuzimate lično u prodavnici.'
              : aktivni
                ? `Adresa za dostavu (iz profila): ${aktivni.adresa}`
                : 'Adresa za dostavu se uzima iz profila posle prijave.'}
          </p>
        </fieldset>

        <div className="polje">
          <label htmlFor={napomenaId}>Napomena (nije obavezna)</label>
          <textarea id={napomenaId} rows={3} value={napomena} onChange={(e) => postaviNapomenu(e.target.value)} />
        </div>

        <div className="potvrda-dugmad">
          <button type="button" className="sporedno" onClick={naZatvori}>
            Odustani
          </button>
          <button type="submit">Rezerviši</button>
        </div>
      </form>
    </dialog>
  )
}
/* REFLEKSIJA (autor, 50–100 reči): */
