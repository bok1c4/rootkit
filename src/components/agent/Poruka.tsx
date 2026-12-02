/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/31-zadatak9-izvrsilac.md, ai-log/33-zadatak9-ispravka1.md,
 *     ai-log/46-zadatak12-izvrsilac.md, ai-log/48-zadatak13-izvrsilac.md,
 *     ai-log/50-zadatak14-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 9 iz plana; pregleda ga AI
 *     pregledač. Ispravka 1 Zadatka 9: „Otvori korpu” samo kad je rezervacija uspela; „Prijavi se”
 *     pamti trenutnu stranicu. Zadatak 12: UI tekstovi prebačeni u rečnik (useJezik/t), prikaz na
 *     srpskom i engleskom. Zadatak 13: kartica i uvod koriste jezik poruke, pa stara poruka ostaje
 *     na jeziku na kome je napisana. Zadatak 14: omotač poruke ima lang jezika poruke, a tekst
 *     linka „otvori biljku” je iz rečnika tog jezika.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled Zadatka 9: posle prijave iz panela korisnik je
 *     završavao na /profil, a „Otvori korpu” se prikazivao i kad rezervacija nije uspela;
 *     ispravljeno; sitno, nije ispravljeno: uvod() izdvaja blokove biljaka poređenjem teksta
 *     (krhko, bez testa).
 */

import { Link, useLocation } from 'react-router-dom'
import type { Biljka } from '../../models/modeli.ts'
import { zapamti } from '../../services/namera.ts'
import { blokBiljke, redoviBiljke } from '../../services/agent/korak.ts'
import { recnici, type Jezik } from '../../i18n/index.ts'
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
function uvod(tekst: string, biljke: Biljka[], jezik: Jezik): string {
  const blokovi = biljke.map((b) => blokBiljke(b, jezik)).join('\n\n')
  return tekst.endsWith(blokovi) ? tekst.slice(0, tekst.length - blokovi.length).trimEnd() : tekst
}

// Redovi kartice su na jeziku poruke (ne interfejsa), da stara poruka ostane onakva kakva je napisana.
function Kartica({ biljka, jezik }: { biljka: Biljka; jezik: Jezik }) {
  const [naziv, ...ostalo] = redoviBiljke(biljka, jezik)
  return (
    <li className="agent-kartica">
      <b>{naziv}</b>
      {ostalo.map((red) => (
        <div key={red}>{red}</div>
      ))}
      <Link to={`/biljka/${biljka.id}`}>
        {recnici[jezik].agent.otvoriBiljku}<span className="samo-citac">: {naziv}</span>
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
  const tekst = prilog?.tip === 'plant_list' ? uvod(poruka.tekst, prilog.biljke, poruka.jezik) : poruka.tekst
  const brzi = poslednja ? poruka.odgovor?.brzi : undefined

  return (
    <div className={`agent-poruka agent-${poruka.od}`} lang={recnici[poruka.jezik].htmlLang}>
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
            <Kartica key={b.id} biljka={b} jezik={poruka.jezik} />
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
/* REFLEKSIJA (autor, 50–100 reči):
 * Poruka crta jedan red razgovora sa sudo agentom: tekst, kartice biljaka, veze „Otvori korpu” i
 * „Prijavi se” i brze odgovore. AI je ispravio da se „Otvori korpu” prikazuje samo kad je
 * rezervacija uspela i da „Prijavi se” pamti trenutnu stranicu. Treba da razumem da komponenta samo
 * prikazuje odgovor kao podatak, bez dangerouslySetInnerHTML. Funkcija uvod() odvaja uvod od
 * blokova biljaka poređenjem teksta, što je krhko i bez testa, pa to moram da proverim.
 */
