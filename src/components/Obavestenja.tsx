/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/09-zadatak4-izvrsilac.md, ai-log/11-zadatak4-ispravka1.md,
 *     ai-log/46-zadatak12-izvrsilac.md, ai-log/56-zavrsni-2-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 4 prema planu; pregleda ga AI
 *     pregledač. Ispravljeno posle pregleda: tajmer staje dok je obaveštenje pod mišem ili fokusom.
 *     Zadatak 12: UI tekstovi prebačeni u rečnik (useJezik/t), prikaz na srpskom i engleskom. Drugi
 *     završni pregled: promenljiva tajmera više ne zaklanja t iz rečnika.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled je našao da tajmer od 6 s ne staje za „Poništi” kod
 *     korisnika tastature; ispravljeno; sitno, nije ispravljeno: pauzirano obaveštenje ostaje dok
 *     je fokus u njemu; već prikazana obaveštenja zadržavaju jezik na kome su nastala kad se jezik
 *     promeni.
 */

import { useEffect, useState } from 'react'
import { useJezik } from '../stanje/Jezik.tsx'
import { useObavestenja, type Obavestenje } from '../stanje/Stanje.tsx'

const TRAJANJE_MS = 6000

function Stavka({ o, zatvori }: { o: Obavestenje; zatvori: (id: string) => void }) {
  // Nestaje posle 6 s, ali odbrojavanje stoji dok je pod mišem ili fokusom i kreće ispočetka kad se napusti.
  const { t } = useJezik()
  const [pauza, postaviPauzu] = useState(false)
  useEffect(() => {
    if (pauza) return
    const tajmer = setTimeout(() => zatvori(o.id), TRAJANJE_MS)
    return () => clearTimeout(tajmer)
  }, [o.id, zatvori, pauza])

  return (
    <div
      className="obavestenje"
      onMouseEnter={() => postaviPauzu(true)}
      onMouseLeave={() => postaviPauzu(false)}
      onFocus={() => postaviPauzu(true)}
      onBlur={() => postaviPauzu(false)}
    >
      <span>{o.tekst}</span>
      {o.akcija && (
        <button
          type="button"
          className="obavestenje-akcija"
          onClick={() => {
            o.akcija?.na()
            zatvori(o.id)
          }}
        >
          {o.akcija.tekst}
        </button>
      )}
      <button type="button" className="obavestenje-zatvori" aria-label={t.obavestenja.zatvori} onClick={() => zatvori(o.id)}>
        <span aria-hidden="true">×</span>
      </button>
    </div>
  )
}

// Montira se jednom u rasporedu. Kontejner je uvek u stranici, da čitač ekrana primeti nove poruke.
export default function Obavestenja() {
  const { lista, zatvori } = useObavestenja()
  return (
    <div className="obavestenja" role="status">
      {lista.map((o) => (
        <Stavka key={o.id} o={o} zatvori={zatvori} />
      ))}
    </div>
  )
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Komponenta prikazuje obaveštenja (toast) koja nestaju posle 6 sekundi. AI ju je napisao u Zadatku
 * 4; posle pregleda tajmer staje dok je obaveštenje pod mišem ili fokusom, da bi korisnik tastature
 * stigao do „Poništi”. Treba da razumem useEffect sa cleanup funkcijom: svaka promena pauze briše
 * stari setTimeout i pokreće novi. Kontejner sa role="status" je uvek u stranici da čitač ekrana
 * primeti nove poruke. Pre odbrane da proverim kako bih promenio trajanje (TRAJANJE_MS) i objasnim
 * ograničenje jezika starih poruka.
 */
