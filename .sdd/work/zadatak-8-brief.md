### Zadatak 8: Logika agenta

**Fajlovi:** `src/models/agent.ts`, `src/services/agent/pravila.ts`, `korak.ts`, `ollama.ts`, `src/services/ChatService.ts`, testovi uz `pravila` i `korak`.

**Daje sledećima:**

```ts
type Namera =
  | { intent: "greet" } | { intent: "help" } | { intent: "about_user" } | { intent: "back" } | { intent: "restart" }
  | { intent: "search"; filter: Filter } | { intent: "more" }
  | { intent: "order"; biljkaId?: number } | { intent: "quantity"; kolicina: number }
  | { intent: "pickup"; preuzimanje: Preuzimanje } | { intent: "confirm" } | { intent: "deny" }
  | { intent: "nlu_fallback" }
type Korak = "pocetak" | "pretraga" | "nar_biljka" | "nar_kolicina" | "nar_preuzimanje" | "nar_potvrda"
interface StanjeAgenta { korak: Korak; filter: Filter; pogoci: number[]; prikazano: number;
  nacrt: { biljkaId?: number; kolicina?: number; preuzimanje?: Preuzimanje } }
type Prilog = { tip: "plant_list"; biljke: Biljka[] } | { tip: "create_order"; biljkaId: number; kolicina: number; preuzimanje: Preuzimanje } | { tip: "login_required" }
interface Odgovor { tekst: string; prilog?: Prilog; brzi?: string[] }
POCETNO_STANJE: StanjeAgenta
pozdrav(): Odgovor                                                       // pozdravna poruka sa brzim odgovorima
prepoznajPravilima(poruka: string, stanje: StanjeAgenta, biljke: Biljka[]): Namera
sledeciKorak(stanje: StanjeAgenta, namera: Namera, biljke: Biljka[], prijavljen: boolean): { stanje: StanjeAgenta; odgovori: Odgovor[] }
prepoznajOllamom(poruka: string, stanje: StanjeAgenta, biljke: Biljka[], adresa: string, model: string): Promise<Namera>   // jedino mesto sa fetch
ChatService.handleUserInput(poruka: string, okolina: { stanje: StanjeAgenta; biljke: Biljka[]; prijavljen: boolean; ollama?: { adresa: string; model: string } }): Promise<{ stanje: StanjeAgenta; odgovori: Odgovor[]; upozorenje?: string }>
```

Pravila prepoznavanja (sve preko `normalizuj`): pozdravi → `greet`; „pomoć” → `help`; „nazad” → `back`; „ispočetka”, „reset” → `restart`; „još” → `more`; „da”, „potvrdi” → `confirm`; „ne”, „odustani” → `deny`; „ko sam ja”, „moj nalog” → `about_user`; „naruči”, „rezerviši”, „kupi” → `order` (sa `biljkaId` ako poruka sadrži naziv biljke, ili ako je u toku pretraga sa tačno jednim pogotkom); „dostava” / „lično” → `pickup`; u koraku `nar_kolicina` ceo broj 1–99 → `quantity`. Za pretragu se iz poruke izvlači filter: „do N” / „ispod N” → `cenaDo`, „od N” / „preko N” → `cenaOd`, naziv tipa ili ciljne grupe iz kataloga → `tipovi` / `ciljnaGrupa`, „ocena N” ili „bar N” → `minOcena`, godina „2026” → ceo taj datumski opseg, naziv biljke → `naziv`, „recenzij… <reč>” → `tekstRecenzije`, „opis <reč>” / „nega <reč>” → `opis`. Reči iz kataloga (naziv biljke, tip, ciljna grupa) prepoznaju se po osnovi, zbog padeža: poruka sadrži prvu reč naziva bez poslednjeg slova (najmanje 4 slova), pa „lavandu” pogađa „Lavanda”, a „početnike” pogađa „početnik”; kod višerečnih tipova traži se ceo izraz bez poslednjeg slova. U filter se upisuje vrednost iz kataloga (`naziv` kao normalizovana prva reč naziva, `tipovi` i `ciljnaGrupa` u izvornom obliku). Sam broj bez ključne reči ne znači ništa van koraka `nar_kolicina`. Ako se ništa ne prepozna → `nlu_fallback`. Prazna poruka → `nlu_fallback`.

Pravila `sledeciKorak`: `search` spaja novi filter sa postojećim, prikazuje do 3 pogotka kao `plant_list`, nudi „Još predloga” ako ih ima više, a bez pogodaka kaže koji kriterijum da se ublaži; `more` prikazuje sledeća 3; `order` → pita biljku ako nije poznata, pa količinu, pa preuzimanje, pa traži potvrdu sa sažetkom; `confirm` u `nar_potvrda` → ako korisnik nije prijavljen, prilog `login_required` i stanje ostaje, inače prilog `create_order` i povratak na `pocetak`; `deny` i `back` vraćaju korak unazad; `restart` → `POCETNO_STANJE` i pozdrav; `nlu_fallback` → „Nisam razumeo” sa brzim odgovorima za trenutni korak, stanje nepromenjeno; `about_user` → ime prijavljenog ili poziv na prijavu. Tekst uz svaku biljku sadrži naziv, kratak opis, tipove, ciljne grupe, datum proizvodnje, cenu sa rangom („1.290 RSD (srednji rang)”) i ocenu sa brojem ocena. Svaki odgovor ima bar jedan brzi odgovor.

`ChatService.handleUserInput`: bez `ollama` koristi pravila. Sa `ollama`: prvo pravila; ako daju `nlu_fallback`, pita Ollamu; ako Ollama ne odgovori za 8 s, vrati status koji nije 200 ili JSON koji nije ispravna `Namera` (nepoznat `intent`, `biljkaId` koji ne postoji), ostaje `nlu_fallback` i postavlja se `upozorenje`.

- [ ] Testovi (probne biljke A, B, C iz zadatka 2, id 1, 2, 3):

```ts
const p = (t: string, s = POCETNO_STANJE) => prepoznajPravilima(t, s, [A, B, C])
expect(p("Zdravo")).toEqual({ intent: "greet" }); expect(p("")).toEqual({ intent: "nlu_fallback" }); expect(p("asdf qwer")).toEqual({ intent: "nlu_fallback" })
expect(p("nešto do 1000 dinara")).toEqual({ intent: "search", filter: { cenaDo: 1000 } })
expect(p("sobna biljka za početnike")).toEqual({ intent: "search", filter: { tipovi: ["sobna"], ciljnaGrupa: "početnik" } })
expect(p("imate li lavandu")).toEqual({ intent: "search", filter: { naziv: "lavanda" } })
expect(p("ocena bar 4")).toEqual({ intent: "search", filter: { minOcena: 4 } })
expect(p("naruči kaktus")).toEqual({ intent: "order", biljkaId: 3 }); expect(p("ISPOČETKA")).toEqual({ intent: "restart" })
expect(p("2", { ...POCETNO_STANJE, korak: "nar_kolicina" })).toEqual({ intent: "quantity", kolicina: 2 })
expect(p("2")).toEqual({ intent: "nlu_fallback" })
const k = (s: StanjeAgenta, n: Namera, prijavljen = true) => sledeciKorak(s, n, [A, B, C], prijavljen)
const s1 = k(POCETNO_STANJE, { intent: "search", filter: { tipovi: ["sobna"] } })
expect(s1.stanje.korak).toBe("pretraga"); expect(s1.stanje.pogoci).toEqual([1, 3])
expect(s1.odgovori.at(-1)!.prilog).toMatchObject({ tip: "plant_list" }); expect(s1.odgovori.map(o => o.tekst).join(" ")).toContain("srednji rang")
const s2 = k(s1.stanje, { intent: "search", filter: { cenaDo: 2000 } }); expect(s2.stanje.pogoci).toEqual([1])
const s0 = k(s2.stanje, { intent: "search", filter: { minOcena: 5 } }); expect(s0.stanje.pogoci).toEqual([]); expect(s0.odgovori[0].prilog).toBeUndefined()
const f = k(s1.stanje, { intent: "nlu_fallback" }); expect(f.stanje).toEqual(s1.stanje); expect(f.odgovori[0].brzi!.length).toBeGreaterThan(0)
let n = k(POCETNO_STANJE, { intent: "order", biljkaId: 2 }); expect(n.stanje.korak).toBe("nar_kolicina")
n = k(n.stanje, { intent: "quantity", kolicina: 2 }); expect(n.stanje.korak).toBe("nar_preuzimanje")
n = k(n.stanje, { intent: "pickup", preuzimanje: "licno" }); expect(n.stanje.korak).toBe("nar_potvrda")
const gost = k(n.stanje, { intent: "confirm" }, false); expect(gost.odgovori.at(-1)!.prilog).toEqual({ tip: "login_required" }); expect(gost.stanje).toEqual(n.stanje)
const kraj = k(n.stanje, { intent: "confirm" }); expect(kraj.odgovori.at(-1)!.prilog).toEqual({ tip: "create_order", biljkaId: 2, kolicina: 2, preuzimanje: "licno" }); expect(kraj.stanje.korak).toBe("pocetak")
expect(k(n.stanje, { intent: "back" }).stanje.korak).toBe("nar_preuzimanje"); expect(k(n.stanje, { intent: "restart" }).stanje).toEqual(POCETNO_STANJE)
expect(k(POCETNO_STANJE, { intent: "order" }).stanje.korak).toBe("nar_biljka")
// ChatService bez Ollame
const r = await ChatService.handleUserInput("do 1000", { stanje: POCETNO_STANJE, biljke: [A, B, C], prijavljen: false })
expect(r.stanje.pogoci).toEqual([2]); expect(r.upozorenje).toBeUndefined()
```

- [ ] Test za Ollamu sa zamenjenim `fetch` (`vi.stubGlobal`): odgovor `{"response":"{\"intent\":\"order\",\"biljkaId\":2}"}` → namera `order` sa `biljkaId: 2`; odgovor `{"response":"nije json"}`, `biljkaId: 99`, status 500 i odbijen zahtev → svaki put `nlu_fallback` i postavljeno `upozorenje`.
- [ ] Implementirati; commit.

---

