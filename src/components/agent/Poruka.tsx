/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/31-zadatak9-izvrsilac.md, ai-log/33-zadatak9-ispravka1.md, ai-log/46-zadatak12-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 9 iz plana; pregleda ga AI pregledač. Ispravka 1 Zadatka 9: „Otvori korpu” samo kad je rezervacija uspela; „Prijavi se” pamti trenutnu stranicu. Zadatak 12: UI tekstovi prebačeni u rečnik (useJezik/t), prikaz na srpskom i engleskom.
 * (4) Uočena ograničenja ili greške: pregled Zadatka 9: posle prijave iz panela korisnik je završavao na /profil, a „Otvori korpu” se prikazivao i kad rezervacija nije uspela; ispravljeno; sitno, nije ispravljeno: uvod() izdvaja blokove biljaka poređenjem teksta (krhko, bez testa).
 */

import { Link, useLocation } from 'react-router-dom'
import type { Biljka } from '../../models/modeli.ts'
import { zapamti } from '../../services/namera.ts'
import { blokBiljke, redoviBiljke } from '../../services/agent/korak.ts'
import type { PorukaAgenta } from '../../stanje/Agent.tsx'
import { useJezik } from '../../stanje/Jezik.tsx'

interface Props {
  poruka: PorukaAgenta
  poslednja: boolean // brzi odgovori se prikazuju samo ispod poslednje poruke
  onemoguceno: boolean // dok se čeka odgovor
  naBrzi: (tekst: string) => void
}

const PREFIKS = { korisnik: '$', sudo: 'sudo>', sistem: '#' }

// Tekst odgovora sa biljkama je „uvod + blokovi biljaka”. Blokove crtaju kartice, pa se ovde ostavlja samo uvod.
function uvod(tekst: string, biljke: Biljka[]): string {
  const blokovi = biljke.map(blokBiljke).join('\n\n')
  return tekst.endsWith(blokovi) ? tekst.slice(0, tekst.length - blokovi.length).trimEnd() : tekst
}

function Kartica({ biljka }: { biljka: Biljka }) {
  const { t } = useJezik()
  const [naziv, ...ostalo] = redoviBiljke(biljka)
  return (
    <li className="agent-kartica">
      <b>{naziv}</b>
      {ostalo.map((red) => (
        <div key={red}>{red}</div>
      ))}
      <Link to={`/biljka/${biljka.id}`}>
        {t.agent.otvoriBiljku}<span className="samo-citac">: {naziv}</span>
      </Link>
    </li>
  )
}

// „Prijavi se” pamti stranicu na kojoj je korisnik (bez rezervacije), da ga prijava vrati ovamo. Isti mehanizam kao Zasticeno.
function zapamtiStranicu(putanja: string) {
  if (putanja.startsWith('/prijava') || putanja.startsWith('/registracija')) return
  zapamti({ putanja })
}

export default function Poruka({ poruka, poslednja, onemoguceno, naBrzi }: Props) {
  const lokacija = useLocation()
  const { t } = useJezik()
  const prilog = poruka.odgovor?.prilog
  const tekst = prilog?.tip === 'plant_list' ? uvod(poruka.tekst, prilog.biljke) : poruka.tekst
  const brzi = poslednja ? poruka.odgovor?.brzi : undefined

  return (
    <div className={`agent-poruka agent-${poruka.od}`}>
      <p className="agent-tekst">
        <span className="agent-prefiks" aria-hidden="true">
          {PREFIKS[poruka.od]}{' '}
        </span>
        <span className="samo-citac">{t.agent.citac[poruka.od]}</span>
        {tekst}
      </p>
      {prilog?.tip === 'plant_list' && (
        <ul className="agent-kartice">
          {prilog.biljke.map((b) => (
            <Kartica key={b.id} biljka={b} />
          ))}
        </ul>
      )}
      {prilog?.tip === 'create_order' && poruka.uspeh && (
        <p className="agent-veza">
          <Link to="/korpa">{t.agent.otvoriKorpu}</Link>
        </p>
      )}
      {prilog?.tip === 'login_required' && (
        <p className="agent-veza">
          <Link to="/prijava" onClick={() => zapamtiStranicu(lokacija.pathname + lokacija.search)}>
            {t.agent.prijaviSe}
          </Link>
        </p>
      )}
      {brzi && brzi.length > 0 && (
        <div className="agent-brzi">
          {brzi.map((b) => (
            <button key={b} type="button" className="sporedno" disabled={onemoguceno} onClick={() => naBrzi(b)}>
              {b}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
/* REFLEKSIJA (autor, 50–100 reči): */
