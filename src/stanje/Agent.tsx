/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/31-zadatak9-izvrsilac.md, ai-log/33-zadatak9-ispravka1.md,
 *     ai-log/40-zavrsni-ispravke.md, ai-log/42-zadatak11-izvrsilac.md,
 *     ai-log/44-zadatak11-ispravka1.md, ai-log/46-zadatak12-izvrsilac.md,
 *     ai-log/48-zadatak13-izvrsilac.md, ai-log/50-zadatak14-izvrsilac.md,
 *     ai-log/56-zavrsni-2-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 9 iz plana; pregleda ga AI
 *     pregledač. Ispravka 1 Zadatka 9: fokus se vraća i kad je otvarač body/nestao/onemogućen;
 *     ishod rezervacije (uspeh) ide u poruku. Završne ispravke: cekaPrijavuRef se uključuje samo za
 *     login_required iz potvrde. Zadatak 11: panel je otvoren po podrazumevanju (osim ako je
 *     zatvoren u ovoj kartici), indikator „nova poruka”. Ispravka 1: pozdrav se dodaje samo ako
 *     nema poruka (jednom i u StrictMode), otvorenRef se postavlja u efektu. Zadatak 12: okvirni
 *     tekstovi agenta (ishod rezervacije, prazan unos, greška, nastavak posle prijave) idu kroz
 *     rečnik. Zadatak 13: poruke pamte jezik na kome su napisane (PorukaAgenta.jezik); jezik se
 *     šalje agentu; pozdrav i greška na jeziku slanja. Zadatak 14: nazadIIspocetka se uvozi iz
 *     korak.ts umesto duplikata. Drugi završni pregled: automatska potvrda posle prijave šalje reč
 *     „da/yes” iz rečnika tekućeg jezika; ako je pozdrav jedina poruka, promena jezika ga zamenjuje
 *     pozdravom na novom jeziku.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled Zadatka 9: fokus se posle zatvaranja panela nije
 *     vraćao na dugme sudo; ispravljeno; sitno, nije ispravljeno: ref se piše tokom renderovanja,
 *     nepotrošena namera „Prijavi se” vratila bi kasniju prijavu na staru stranicu, a
 *     izvrsiNarudzbu je u fajlu prikaza.; Zadatak 12: najnovije.current se i dalje piše tokom
 *     renderovanja (samo otvorenRef je prebačen u efekat).
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Odgovor, Prilog, StanjeAgenta } from '../models/agent.ts'
import { ChatService, type Ishod } from '../services/ChatService.ts'
import { nazadIIspocetka, POCETNO_STANJE, pozdrav } from '../services/agent/korak.ts'
import { proveriDodavanje, tekstDodavanja } from '../services/rezervacije.ts'
import { postaviSudoZatvoren, sacuvajOllamu, sudoZatvoren, ucitajOllamu, type OllamaPodesavanja } from '../services/skladiste.ts'
import { useJezik } from './Jezik.tsx'
import { useStanje, type StanjeVrednost } from './Stanje.tsx'
import { agentRecnici, type Jezik, type Recnik } from '../i18n/index.ts'

// Id-jevi elemenata koje povezuju zaglavlje (dugme) i panel.
export const PANEL_ID = 'agent-panel'
export const SUDO_DUGME_ID = 'sudo-dugme'

export interface PorukaAgenta {
  id: number
  od: 'korisnik' | 'sudo' | 'sistem'
  tekst: string
  jezik: Jezik // jezik na kome je poruka napisana: stare poruke ostaju na njemu kad se jezik promeni
  odgovor?: Odgovor // kod poruka sudo: prilog i brzi odgovori
  uspeh?: boolean // kod create_order: da li je rezervacija zaista dodata
}

interface AgentVrednost {
  otvoren: boolean
  nova: boolean // stigao je odgovor dok je panel bio zatvoren
  poruke: PorukaAgenta[]
  stanjeAgenta: StanjeAgenta
  ceka: boolean
  podesavanja: OllamaPodesavanja
  otvori(): void
  zatvori(): void
  posalji(tekst: string): Promise<void>
  postaviPodesavanja(p: OllamaPodesavanja): void
}

const AgentKontekst = createContext<AgentVrednost | null>(null)

// Rezervacija koju je sudo upravo potvrdio: izvršava se jednom, kad stigne odgovor. Vraća tekst ishoda.
function izvrsiNarudzbu(
  prilog: Extract<Prilog, { tip: 'create_order' }>,
  s: StanjeVrednost,
  otvoriKorpu: () => void,
  t: Recnik,
  jezik: Jezik,
): { tekst: string; uspeh: boolean } {
  const biljka = s.biljke.find((b) => b.id === prilog.biljkaId)
  if (!biljka || !s.aktivni) return { tekst: t.agent.narudzbaNijePrijavljen, uspeh: false }
  const d = proveriDodavanje(s.rezervacije, s.aktivni.korisnickoIme, biljka.id, prilog.kolicina)
  if (!d.moze) return { tekst: t.obavestenja.nijeDodata(biljka.naziv, d.postojeca), uspeh: false }
  s.rezervisi(biljka.id, prilog.kolicina, prilog.preuzimanje, '')
  const tekst = tekstDodavanja(biljka.naziv, d, jezik)
  s.obavesti(tekst, { tekst: t.obavestenja.otvoriKorpu, na: otvoriKorpu })
  return { tekst: t.agent.narudzbaUspela(tekst), uspeh: true }
}

export function AgentProvider({ children }: { children: ReactNode }) {
  const stanjeApp = useStanje()
  const { jezik, t } = useJezik()
  const navigate = useNavigate()
  const [otvoren, postaviOtvoren] = useState(() => !sudoZatvoren()) // otvoren po podrazumevanju
  const [nova, postaviNova] = useState(false)
  const [poruke, postaviPoruke] = useState<PorukaAgenta[]>([])
  const [stanjeAgenta, postaviStanjeAgenta] = useState<StanjeAgenta>(POCETNO_STANJE)
  const [ceka, postaviCeka] = useState(false)
  const [podesavanja, postaviPodesavanjaStanje] = useState(ucitajOllamu)

  // Funkcije ispod su stabilne (useCallback), pa najnovije vrednosti čitaju preko ref-ova.
  const najnovije = useRef({ stanjeApp, navigate, podesavanja, jezik, t })
  najnovije.current = { stanjeApp, navigate, podesavanja, jezik, t }
  const otvorenRef = useRef(otvoren) // da posalji() zna da li je panel otvoren kad odgovor stigne
  const stanjeRef = useRef(stanjeAgenta) // stanje razgovora, uvek najnovije (i usred asinhronog poziva)
  const cekaRef = useRef(false) // zaštita od slanja dok se čeka odgovor
  const brojac = useRef(0) // id-jevi poruka
  const upozorenoRef = useRef(false) // upozorenje Ollame se prikazuje samo jednom
  const cekaPrijavuRef = useRef(false) // poslednji odgovor je tražio prijavu: posle nje nastavljamo sami
  const otvorio = useRef<HTMLElement | null>(null) // element koji je otvorio panel
  const epohaRef = useRef(stanjeApp.demoEpoha)

  // Poruke dobijaju jezik u trenutku slanja (podrazumevano: sadašnji jezik interfejsa).
  const dodaj = useCallback((nove: Omit<PorukaAgenta, 'id' | 'jezik'>[], jezikPoruke: Jezik = najnovije.current.jezik) => {
    const sa = nove.map((p) => ({ ...p, jezik: jezikPoruke, id: ++brojac.current }))
    postaviPoruke((stare) => [...stare, ...sa])
  }, [])

  const otvori = useCallback(() => {
    const a = document.activeElement
    if (!document.getElementById(PANEL_ID)?.contains(a)) {
      // Pamti se samo pravi element; za body (ništa nije u fokusu) fokus će se vratiti na dugme sudo.
      otvorio.current = a instanceof HTMLElement && a !== document.body && a !== document.documentElement ? a : null
    }
    postaviOtvoren(true)
    postaviNova(false)
    postaviSudoZatvoren(false)
  }, [])

  // Zatvaranje: ako je fokus u panelu, vraća se na element koji ga je otvorio (ili na dugme sudo ako ga više nema).
  const zatvori = useCallback(() => {
    // Fokus u panelu ili na body (polje je bilo onemogućeno dok se čekalo): vraća se otvaraču, a bez njega na dugme sudo.
    const a = document.activeElement
    if (document.getElementById(PANEL_ID)?.contains(a) || a === document.body || a === null) {
      const el = otvorio.current
      const upotrebljiv = el && el.isConnected && !el.matches(':disabled')
      ;(upotrebljiv ? el : document.getElementById(SUDO_DUGME_ID))?.focus()
    }
    postaviOtvoren(false)
    postaviSudoZatvoren(true) // ostaje zatvoren do kraja kartice
  }, [])

  useEffect(() => {
    otvorenRef.current = otvoren
  }, [otvoren])

  // Prvo otvaranje (i otvaranje posle „Vrati demo podatke”) prikazuje pozdrav.
  // Pozdrav se dodaje samo ako još nema poruka, pa se ne udvostručuje ni kad React efekat pokrene dvaput (StrictMode).
  useEffect(() => {
    if (!otvoren) return
    const jezikPoruke = najnovije.current.jezik
    const p = pozdrav(jezikPoruke)
    postaviPoruke((stare) => (stare.length > 0 ? stare : [{ id: ++brojac.current, od: 'sudo', tekst: p.tekst, odgovor: p, jezik: jezikPoruke }]))
  }, [otvoren, poruke.length])

  // Ako je pozdrav jedina poruka, promena jezika ga zamenjuje pozdravom (i brzim odgovorima) na novom jeziku.
  // Prave poruke razgovora ostaju na jeziku na kome su napisane.
  useEffect(() => {
    postaviPoruke((stare) => {
      if (stare.length !== 1 || stare[0].od !== 'sudo' || stare[0].jezik === jezik) return stare
      const p = pozdrav(jezik)
      return [{ id: ++brojac.current, od: 'sudo', tekst: p.tekst, odgovor: p, jezik }]
    })
  }, [jezik])

  // „Vrati demo podatke” menja demoEpoha: razgovor počinje ispočetka (Ruling R10).
  useEffect(() => {
    if (epohaRef.current === stanjeApp.demoEpoha) return
    epohaRef.current = stanjeApp.demoEpoha
    stanjeRef.current = POCETNO_STANJE
    postaviStanjeAgenta(POCETNO_STANJE)
    postaviPoruke([])
    postaviNova(false)
    cekaRef.current = false
    postaviCeka(false)
    upozorenoRef.current = false
    cekaPrijavuRef.current = false
  }, [stanjeApp.demoEpoha])

  const posalji = useCallback(
    async (tekst: string) => {
      if (cekaRef.current) return
      cekaRef.current = true
      cekaPrijavuRef.current = false
      const epoha = epohaRef.current
      const jezikSlanja = najnovije.current.jezik // odgovor se piše na jeziku koji je bio izabran u trenutku slanja
      dodaj([{ od: 'korisnik', tekst: tekst.trim() === '' ? najnovije.current.t.agent.praznUnos : tekst }], jezikSlanja)
      postaviCeka(true)

      const { stanjeApp: s, podesavanja: pod } = najnovije.current
      let ishod: Ishod
      try {
        ishod = await ChatService.handleUserInput(tekst, {
          stanje: stanjeRef.current,
          biljke: s.biljke,
          prijavljen: s.aktivni !== null,
          ime: s.aktivni?.ime,
          jezik: jezikSlanja,
          ollama: pod.ukljuceno ? { adresa: pod.adresa.trim(), model: pod.model.trim() } : undefined,
        })
      } catch {
        // Ne bi trebalo da se desi (ChatService hvata greške Ollame), ali panel ne sme da ostane zaključan.
        ishod = { stanje: stanjeRef.current, odgovori: [{ tekst: najnovije.current.t.agent.greska, brzi: nazadIIspocetka(jezikSlanja) }] }
      }
      if (epohaRef.current !== epoha) return // za to vreme su vraćeni demo podaci: odgovor se odbacuje

      const nove: Omit<PorukaAgenta, 'id' | 'jezik'>[] = []
      if (ishod.upozorenje && !upozorenoRef.current) {
        upozorenoRef.current = true
        nove.push({ od: 'sistem', tekst: ishod.upozorenje })
      }
      // Stanje aplikacije se čita OVDE, posle await-a, da rezervacija vidi najnovije podatke.
      const sada = najnovije.current
      for (const odgovor of ishod.odgovori) {
        let tekstPoruke = odgovor.tekst
        let uspeh: boolean | undefined
        if (odgovor.prilog?.tip === 'create_order') {
          // Rezervacija se izvršava tačno ovde, jednom po prilogu: ne u renderovanju i ne u efektu.
          const ishodNarudzbe = izvrsiNarudzbu(odgovor.prilog, sada.stanjeApp, () => sada.navigate('/korpa'), sada.t, sada.jezik)
          tekstPoruke = ishodNarudzbe.tekst
          uspeh = ishodNarudzbe.uspeh
        }
        // Posle prijave sudo sam potvrđuje samo ako je prijava tražena pri potvrdi rezervacije (ne i za „ko sam ja”).
        if (odgovor.prilog?.tip === 'login_required' && odgovor.prilog.nastavi) cekaPrijavuRef.current = true
        nove.push({ od: 'sudo', tekst: tekstPoruke, odgovor, uspeh })
      }
      stanjeRef.current = ishod.stanje
      postaviStanjeAgenta(ishod.stanje)
      dodaj(nove, jezikSlanja)
      if (!otvorenRef.current && nove.length > 0) postaviNova(true)
      cekaRef.current = false
      postaviCeka(false)
    },
    [dodaj],
  )

  // Ruling R22: posle prijave sudo sam nastavlja od potvrde. Efekt se pokreće tek posle renderovanja
  // u kom je aktivni korisnik već postavljen, pa rezervisi() (preko ref-a) vidi pravog korisnika.
  // Zastavica cekaPrijavuRef se gasi pre slanja, pa se potvrda šalje tačno jednom.
  // Efekat živi u provajderu, iznad ruta: radi na kojoj god stranici korisnik da završi posle prijave.
  const aktivniIme = stanjeApp.aktivni?.korisnickoIme ?? null
  useEffect(() => {
    if (aktivniIme === null || !cekaPrijavuRef.current) return
    cekaPrijavuRef.current = false
    if (stanjeRef.current.korak !== 'nar_potvrda') return
    dodaj([{ od: 'sistem', tekst: najnovije.current.t.agent.nastavljam }])
    void posalji(agentRecnici[najnovije.current.jezik].brzi.da)
  }, [aktivniIme, posalji, dodaj])

  const postaviPodesavanja = useCallback((p: OllamaPodesavanja) => {
    postaviPodesavanjaStanje(p)
    sacuvajOllamu(p)
  }, [])

  const vrednost = useMemo<AgentVrednost>(
    () => ({ otvoren, nova, poruke, stanjeAgenta, ceka, podesavanja, otvori, zatvori, posalji, postaviPodesavanja }),
    [otvoren, nova, poruke, stanjeAgenta, ceka, podesavanja, otvori, zatvori, posalji, postaviPodesavanja],
  )

  return <AgentKontekst.Provider value={vrednost}>{children}</AgentKontekst.Provider>
}

export function useAgent(): AgentVrednost {
  const v = useContext(AgentKontekst)
  if (v === null) throw new Error('useAgent se mora koristiti unutar <AgentProvider>.')
  return v
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Ovo je drugi React kontekst, iznad ruta, pa razgovor sa sudo agentom preživljava promenu
 * stranice. AI ga je napisao u Zadatku 9; kasnije je ispravljeno da se fokus vraća na dugme sudo,
 * da se pozdrav ne udvostručuje u StrictMode-u i da se potvrda posle prijave šalje tačno jednom
 * preko cekaPrijavuRef. Treba da razumem zašto agent ne pravi rezervaciju, nego je izvrsiNarudzbu
 * izvršava jednom. Ref se još piše tokom renderovanja, što treba da proverim i objasnim.
 */
