/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/13-zadatak5-izvrsilac.md, ai-log/15-zadatak6-izvrsilac.md,
 *     ai-log/17-zadatak6-ispravka1.md, ai-log/21-zadatak7-izvrsilac.md,
 *     ai-log/23-zadatak7-ispravka1.md, ai-log/40-zavrsni-ispravke.md,
 *     ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 5 iz plana; pregleda ga AI
 *     pregledač. Zadatak 6: gost pamti rezervaciju (zapamti) i ide na prijavu. Ispravka posle
 *     pregleda: razlog u zapamćenoj nameri, pravilo dodavanja iz rezervacije.ts. Zadatak 7:
 *     proveriKolicinu uvezen iz rezervacije.ts. Ispravka Zadatka 7: useModalniDijalog i
 *     PoljePreuzimanja. Završne ispravke: kad je biljka već u korpi, preuzimanje i napomena su
 *     onemogućeni uz vidljiv razlog. Zadatak 12: UI tekstovi prebačeni u rečnik (useJezik/t),
 *     prikaz na srpskom i engleskom.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled Zadatka 5: klik na pozadinu ne zatvara dijalog
 *     (prihvatljivo); pregled Zadatka 6: pravilo „najviše 99 po stavci” bilo je duplirano u
 *     dijalogu i pri povratku posle prijave; ispravljeno.
 */

import { useId, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { Biljka, Preuzimanje } from '../models/modeli.ts'
import { zapamti } from '../services/namera.ts'
import { poruka } from '../i18n/index.ts'
import { proveriDodavanje, proveriKolicinu, tekstDodavanja } from '../services/rezervacije.ts'
import { useJezik } from '../stanje/Jezik.tsx'
import { useStanje } from '../stanje/Stanje.tsx'
import PoljePreuzimanja from './PoljePreuzimanja.tsx'
import { useModalniDijalog } from './useModalniDijalog.ts'

interface Props {
  biljka: Biljka
  naZatvori: () => void
}

// Roditelj je montira kad korisnik klikne „Rezerviši” i skida je kad pozove naZatvori.
export default function DijalogRezervacije({ biljka, naZatvori }: Props) {
  const { aktivni, rezervacije, rezervisi, obavesti } = useStanje()
  const { jezik, t } = useJezik()
  const navigate = useNavigate()
  const location = useLocation()
  const { ref, naCancel } = useModalniDijalog(naZatvori) // Escape je isto što i „Odustani”
  const naslovId = useId()
  const kolicinaId = useId()
  const kolicinaGreskaId = useId()
  const napomenaId = useId()
  const razlogId = useId()

  const [kolicina, postaviKolicinu] = useState('1')
  const [preuzimanje, postaviPreuzimanje] = useState<Preuzimanje>('dostava')
  const [napomena, postaviNapomenu] = useState('')
  const [zbirPostojeca, postaviZbirPostojecu] = useState<number | null>(null) // u korpi već ima toliko, pa zbir prelazi 99

  // Ista biljka već u korpi kao „rezervisano”: rezervacija će samo povećati količinu.
  const trenutno = aktivni ? proveriDodavanje(rezervacije, aktivni.korisnickoIme, biljka.id, 1) : null
  const postojeca = trenutno?.povecava ? trenutno.postojeca : null

  const kljucGreske = proveriKolicinu(kolicina)
  const greskaKolicine =
    kljucGreske !== null ? poruka(t, kljucGreske) : zbirPostojeca !== null ? t.dijalozi.zbirGreska(zbirPostojeca, 99 - zbirPostojeca) : null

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
      postaviZbirPostojecu(d.postojeca)
      return
    }

    rezervisi(biljka.id, k, preuzimanje, napomena.trim())
    naZatvori()
    const tekst = tekstDodavanja(biljka.naziv, d, jezik)
    obavesti(tekst, { tekst: t.obavestenja.otvoriKorpu, na: () => navigate('/korpa') })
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
      onCancel={naCancel}
    >
      <form onSubmit={naSlanje} noValidate>
        <h2 id={naslovId}>{t.dijalozi.rezervacijaNaslov(biljka.naziv)}</h2>

        <div className="polje">
          <label htmlFor={kolicinaId}>{t.dijalozi.kolicina}</label>
          <input
            id={kolicinaId}
            type="number"
            min={1}
            max={99}
            step={1}
            value={kolicina}
            onChange={(e) => {
              postaviKolicinu(e.target.value)
              postaviZbirPostojecu(null)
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
          <p id={razlogId} className="mute">
            {t.dijalozi.vecUKorpi(postojeca)}
          </p>
        )}

        <PoljePreuzimanja
          vrednost={preuzimanje}
          naPromenu={postaviPreuzimanje}
          adresa={aktivni ? aktivni.adresa : null}
          onemoguceno={postojeca !== null}
          opisId={postojeca !== null ? razlogId : undefined}
        />

        <div className="polje">
          <label htmlFor={napomenaId}>{t.dijalozi.napomena}</label>
          <textarea
            id={napomenaId}
            rows={3}
            value={napomena}
            disabled={postojeca !== null}
            aria-describedby={postojeca !== null ? razlogId : undefined}
            onChange={(e) => postaviNapomenu(e.target.value)}
          />
        </div>

        <div className="potvrda-dugmad">
          <button type="button" className="sporedno" onClick={naZatvori}>
            {t.dijalozi.odustani}
          </button>
          <button type="submit">{t.dijalozi.rezervisi}</button>
        </div>
      </form>
    </dialog>
  )
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Ovaj dijalog otvara rezervaciju biljke iz kataloga, početne i stranice biljke. AI ga je pravio
 * kroz više zadataka; posle pregleda je pravilo „najviše 99 po stavci” izdvojeno u rezervacije.ts,
 * jer je bilo duplirano. Treba da razumem granu za gosta: rezervacija se pamti preko zapamti() i
 * izvršava je useNastavak tek posle prijave. Takođe, ako je biljka već u korpi, preuzimanje i
 * napomena su onemogućeni uz vidljiv razlog. Pre odbrane proveriti da li znam gde bih promenio
 * ograničenje od 99.
 */
