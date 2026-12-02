/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/31-zadatak9-izvrsilac.md, ai-log/42-zadatak11-izvrsilac.md,
 *     ai-log/44-zadatak11-ispravka1.md, ai-log/46-zadatak12-izvrsilac.md,
 *     ai-log/52-zadatak14-ispravka1.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 9 iz plana; pregleda ga AI
 *     pregledač. Zadatak 11: fokus u polje samo kad korisnik sam otvori panel (ne pri učitavanju).
 *     Ispravka 1: Escape zatvara panel samo kad je fokus u panelu. Zadatak 12: UI tekstovi
 *     prebačeni u rečnik (useJezik/t), prikaz na srpskom i engleskom.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: Zadatak 11: pri podrazumevano otvorenom panelu pozdrav se
 *     pojavljivao dvaput u StrictMode-u i Escape je zatvarao panel sa cele stranice; ispravljeno
 *     (pozdrav jednom; Escape samo kad je fokus u panelu, R36).
 */

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { PANEL_ID, useAgent } from '../../stanje/Agent.tsx'
import { useJezik } from '../../stanje/Jezik.tsx'
import Podesavanja from './Podesavanja.tsx'
import Poruka from './Poruka.tsx'
import './agent.css'

const PODESAVANJA_ID = 'agent-podesavanja'

export default function Panel() {
  const { otvoren, poruke, ceka, podesavanja, otvori, zatvori, posalji, postaviPodesavanja } = useAgent()
  const { t } = useJezik()
  const [unos, postaviUnos] = useState('')
  const [podOtvorena, postaviPodOtvorena] = useState(false)
  const ulaz = useRef<HTMLInputElement>(null)
  const oblast = useRef<HTMLDivElement>(null)
  const vratiFokus = useRef(false) // polje za unos se onemogući dok se čeka, pa mu se posle vraća fokus

  // Ctrl+K otvara panel (ili samo vraća fokus u polje), Escape ga zatvara samo kad je fokus u panelu.
  useEffect(() => {
    function naTaster(e: KeyboardEvent) {
      const dijalogOtvoren = document.querySelector('dialog[open]') !== null
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (dijalogOtvoren) return // iza modalnog dijaloga panel ne bi mogao da dobije fokus
        if (otvoren) ulaz.current?.focus()
        else otvori()
      } else if (e.key === 'Escape' && otvoren && !dijalogOtvoren && document.getElementById(PANEL_ID)?.contains(document.activeElement)) {
        zatvori()
      }
    }
    document.addEventListener('keydown', naTaster)
    return () => document.removeEventListener('keydown', naTaster)
  }, [otvoren, otvori, zatvori])

  // Kad korisnik otvori panel, fokus ide u polje za unos. Ako je panel otvoren već pri učitavanju, fokus ostaje na stranici.
  const bioOtvoren = useRef(otvoren)
  useEffect(() => {
    if (otvoren && !bioOtvoren.current) ulaz.current?.focus()
    bioOtvoren.current = otvoren
  }, [otvoren])

  // Novi odgovor pomera prikaz na dno.
  useEffect(() => {
    const o = oblast.current
    if (o) o.scrollTop = o.scrollHeight
  }, [poruke, ceka, otvoren])

  // Kad odgovor stigne, polje se ponovo omogućava i dobija fokus (ako je korisnik radio u panelu).
  useEffect(() => {
    if (!ceka && vratiFokus.current) {
      vratiFokus.current = false
      ulaz.current?.focus()
    }
  }, [ceka])

  function salji(tekst: string) {
    if (ceka) return
    vratiFokus.current = true
    void posalji(tekst)
  }

  function naSlanje(e: FormEvent) {
    e.preventDefault()
    salji(unos)
    postaviUnos('')
  }

  return (
    <aside id={PANEL_ID} className="agent-panel" aria-label={t.agent.oznaka} hidden={!otvoren}>
      <div className="agent-zaglavlje">
        <span className="agent-naslov">&gt;_ sudo</span>
        <button
          type="button"
          className="sporedno agent-ikona"
          aria-label={t.agent.podesavanja}
          aria-expanded={podOtvorena}
          aria-controls={PODESAVANJA_ID}
          onClick={() => postaviPodOtvorena(!podOtvorena)}
        >
          <span aria-hidden="true">⚙</span>
        </button>
        <button type="button" className="sporedno agent-ikona" aria-label={t.agent.zatvori} onClick={zatvori}>
          <span aria-hidden="true">×</span>
        </button>
      </div>

      {podOtvorena && <Podesavanja id={PODESAVANJA_ID} podesavanja={podesavanja} naPromenu={postaviPodesavanja} />}

      <div className="agent-poruke" ref={oblast} aria-live="polite">
        {poruke.map((p, i) => (
          <Poruka key={p.id} poruka={p} poslednja={i === poruke.length - 1} onemoguceno={ceka} naBrzi={salji} />
        ))}
        {ceka && <p className="agent-ceka">{t.agent.razmislja}</p>}
      </div>

      <form className="agent-unos" onSubmit={naSlanje}>
        <label htmlFor="agent-poruka" className="samo-citac">
          {t.agent.poruka}
        </label>
        <span className="agent-prefiks" aria-hidden="true">
          $
        </span>
        <input
          id="agent-poruka"
          ref={ulaz}
          type="text"
          autoComplete="off"
          value={unos}
          disabled={ceka}
          onChange={(e) => postaviUnos(e.target.value)}
        />
        <button type="submit" disabled={ceka}>
          {t.agent.posalji}
        </button>
      </form>
    </aside>
  )
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Panel je bočni terminal sa sudo agentom: poruke, polje za unos i dugme za podešavanja. AI ga je
 * napravio u Zadatku 9, a kasnije je ispravljeno da se pozdrav ne ponavlja u StrictMode-u i da
 * Escape zatvara panel samo kad je fokus u njemu. Moram da objasnim useEffect za Ctrl+K i Escape i
 * zašto se listener skida u povratnoj funkciji. Pre odbrane treba da probam sam da vratim fokus u
 * polje nakon odgovora i da vidim šta radi vratiFokus.
 */
