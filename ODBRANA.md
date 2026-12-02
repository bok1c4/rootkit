# Rootkit: priprema za odbranu

Svi putevi su relativni u odnosu na folder projekta. Aplikacija je React + Vite + TypeScript; podaci su u pregledaču (`localStorage`), nema servera. Aplikacija ima srpsku i englesku verziju (odeljak 11), a pet recepata izmena u odeljku 5 dopunjeno je šestim.

Napomena o prolazima (odeljci 6 i 7): proveravani su skriptom `scripts/snimci.mjs`, probama nad pravim katalogom i u pregledaču, na stanju od 2. 12. 2026. Autor treba sam da ponovi prolaz pre odbrane, jer ocena „radi” ovde znači „proverio je alat”, a ne „autor je to video”.

## 1. Stavka zadatka → fajl i funkcija

| Stavka zadatka | Gde je u kodu |
|---|---|
| najmanje 10 biljaka | `src/data/biljke.ts` (niz `BILJKE`, 12 biljaka, svaka sa 2–4 recenzije); izvozi ga `src/services/PlantService.ts` |
| pretraga po 7 kriterijuma, svaki posebno | logika: `filtriraj(biljke, filter)` u `src/services/PlantService.ts` (jedan `if` po kriterijumu); `filtrirajBiljke` u istom fajlu je ista pretraga, ali naziv traži na srpskom i engleskom (koristi je agent); oblik filtera: `Filter` u `src/models/modeli.ts`; polja: `src/components/Filteri.tsx`; filter ↔ adresa: `filterUAdresu`, `filterIzAdrese`, `aktivniFilteri`, `obrnutiOpsezi` u `src/services/filterUrl.ts`; ekran: `src/views/Katalog.tsx` |
| ručni pregled i izbor | `src/views/Katalog.tsx`, `src/views/Pocetna.tsx` (tri najbolje ocenjene), `src/components/KarticaBiljke.tsx` |
| prikaz svih polja biljke i recenzija | `src/views/BiljkaStrana.tsx`; `prosecnaOcena`, `brojOcena`, `rangCene` u `PlantService.ts`; tekstovi nivoa svetla i vode su u rečnicima (`biljka.tekstSvetla`, `biljka.tekstVode` u `src/i18n/sr.ts` i `en.ts`); `src/components/Ocena.tsx` i `Merac.tsx` |
| rezervacija | dijalog: `src/components/DijalogRezervacije.tsx` → `rezervisi` iz `src/stanje/Stanje.tsx` → reducer u `src/services/stanje.ts` → `rezervisi` i `proveriDodavanje` u `src/services/rezervacije.ts` |
| obaveštenje o rezervaciji | `obavesti(tekst, akcija)` u `Stanje.tsx`; crta ga `src/components/Obavestenja.tsx` (6 s, staje pod mišem i fokusom; veza „Otvori korpu”) |
| korpa sa svim podacima i ukupnom cenom | `src/views/Korpa.tsx` (tri grupe po statusu) i `src/components/StavkaKorpe.tsx` (jedna stavka); zbir: `ukupno` u `rezervacije.ts` |
| izmena „rezervisano” | `izmeni` u `rezervacije.ts` (menja samo ako je status „rezervisano”); dijalog `src/components/DijalogIzmene.tsx`; otkazivanje: `otkazi` |
| brisanje „pristiglo” | `obrisi` u `rezervacije.ts` (briše samo „pristiglo”); potvrda: `src/components/Potvrda.tsx`; „Poništi”: `vratiObrisano` u `stanje.ts` |
| ocena samo za „pristiglo” | `oceni` u `rezervacije.ts` (samo „pristiglo”, samo jednom, 1–5); dijalog `src/components/DijalogOcene.tsx`; ocena ide i u recenzije biljke pod „Ime P.” (`oceni` u `Stanje.tsx`) |
| demo nalozi (četiri) | `src/data/demo.ts` (`DEMO_KORISNICI`, `DEMO_REZERVACIJE`); dopuna starih podataka `dopuniDemoNalozima` i opis korpe `opisKorpe` u `src/services/demoNalozi.ts`; lista sa dugmetom „Popuni nalog” u `src/views/Prijava.tsx` (odeljak 9) |
| srpska i engleska verzija | `src/i18n/` (rečnici `sr.ts`, `en.ts`, `agent.sr.ts`, `agent.en.ts`, `index.ts`), `src/stanje/Jezik.tsx`, prekidač u `src/components/Zaglavlje.tsx`, `src/data/biljke.en.ts`, `src/services/biljkeNaJeziku.ts` (odeljak 11) |
| profil sa svim podacima, izmena | `src/views/Profil.tsx`, `src/components/FormaKorisnika.tsx`; `izmeniProfil`, `validirajKorisnika` u `src/services/UserService.ts` |
| prijava ili registracija pre rezervacije i korpe | `src/views/Prijava.tsx`, `src/views/Registracija.tsx`; `prijavi`, `registruj` u `UserService.ts`; zaštita stranica: `src/components/Zasticeno.tsx`; pamćenje namere gosta: `zapamti`, `uzmi`, `procitaj` u `src/services/namera.ts`; povratak i dovršavanje rezervacije: `src/components/useNastavak.ts` |
| agent: svaki ekran, pozdrav, pretraga, link, naručivanje | (otvoren po podrazumevanju i indikator stanja: odeljak 10) ulaz `ChatService.handleUserInput` u `src/services/ChatService.ts`; prepoznavanje `prepoznajPravilima` u `src/services/agent/pravila.ts`; Ollama `prepoznajOllamom` u `src/services/agent/ollama.ts`; odluka `sledeciKorak` u `src/services/agent/korak.ts`; panel: `src/components/agent/Panel.tsx`, `Poruka.tsx`, `Podesavanja.tsx`; stanje razgovora: `src/stanje/Agent.tsx` |

## 2. Kako radi agent

**Dva koraka.** `ChatService.handleUserInput(poruka, okolina)` (isti naziv i oblik kao na vežbama) radi ovo:

1. **Prepoznavač** pretvara poruku u nameru, na primer `{ intent: 'search', filter: { cenaDo: 1000 } }`. Podrazumevano to radi `prepoznajPravilima(poruka, stanje, biljke)`: ključne reči, cele reči ili osnove reči (zbog padeža), godina je datum samo ako je 2020–2035 (pravilo R34), a broj iza kog stoji „din”, „dinara” ili „rsd” ili ispred kog stoji „ispod”/„preko” (engleski „under”/„over”) je uvek cena, pa je „do 2000” cena, a „do 2026” datum. Pravila razumeju srpski i engleski unos bez obzira na izabrani jezik interfejsa.
2. **Čista funkcija** `sledeciKorak(stanje, namera, biljke, prijavljen, ime, jezik)` vraća `{ stanje, odgovori }`. Svi tekstovi koje sudo piše uzimaju se iz rečnika agenta (`src/i18n/agent.sr.ts`, `agent.en.ts`) na jeziku interfejsa u trenutku slanja. Odgovor je podatak (tekst, prilog tipa `plant_list` ili `create_order` ili `login_required`, i brzi odgovori); `Poruka.tsx` ga crta, bez `dangerouslySetInnerHTML`.

Rezervaciju ne pravi `sledeciKorak`: on samo vrati prilog `create_order`, a `Agent.tsx` ga izvrši tačno jednom kad odgovor stigne (`izvrsiNarudzbu`), preko istih funkcija kao dijalog rezervacije.

**Ograničenje oba jezika.** Nazivi biljaka, tipovi, ciljne grupe i brojevi (cena, ocena, godina) rade na oba jezika, bez obzira na jezik interfejsa. Slobodne reči iz opisa i recenzija („opis zalivanje”, „recenzija poklon”, „description watering”) porede se samo sa tekstovima na jeziku interfejsa: engleska reč pronalazi englesku recenziju samo dok je interfejs na engleskom. To je namerno prihvaćeno ograničenje, jer tekstovi opisa i recenzija postoje po jezicima.

**Zašto pravila, a ne Ollama.** Pravila rade bez ikakvog servera i daju isti odgovor svaki put, pa prototip ne zavisi od mreže ni od nepredvidivog modela na odbrani. Zadatak dozvoljava „unapred definisano stablo dijaloga”. Oblik sa vežbi je zadržan: Ollama je zamenljiv prepoznavač sa istim potpisom, koji vraća istu vrstu rezultata (nameru).

**Kako se uključuje Ollama.** U panelu agenta zupčanik otvara „Podešavanja agenta”. Upiše se „Model”, pa se označi „Koristi Ollamu” (prekidač je isključen dok je model prazan, i razlog piše pored). „Adresa servera” je podrazumevano `http://localhost:11434` (lokalna Ollama); adresa profesorovog servera nije upisana nigde u kodu ni u dokumentima. Podešavanja se čuvaju u `localStorage` pod ključem `rootkit_ollama`. Kad je uključena, Ollama se pita samo za poruke koje pravila nisu razumela (`nlu_fallback`).

**Šta se dešava kad Ollama ne radi.** `prepoznajOllamom` baca grešku ako nema odgovora za 8 s, ako status nije 200, ako odgovor nije ispravan JSON, ako namera ne postoji ili ako `biljkaId` ne postoji. `ChatService` grešku hvata, sudo jednom kaže „Ollama nije odgovorila ispravno; nastavljam sa ugrađenim pravilima.” i razgovor se nastavlja pravilima. Model ne sme da potvrdi rezervaciju niti da zada količinu ili preuzimanje (takva namera se odbacuje); to rade samo pravila. Testovi koriste lažni `fetch` (`ollama.test.ts`).

## 3. Dve odluke koje profesor može da pita

**Zašto postoji „demo: označi kao pristiglo”.** Zadatak dozvoljava brisanje i ocenjivanje samo stavki u statusu „pristiglo”, ali prototip nema server ni pravu dostavu, pa nijedna stavka ne bi mogla da postane „pristiglo” i te dve funkcije se ne bi mogle pokazati. Zato uz svaku „rezervisanu” stavku stoji kontrola jasno označena kao demonstracija (`oznaciPristiglo` u `rezervacije.ts`). Demo nalog ima i gotove stavke u sva tri statusa.

**Zašto zbir samo za „rezervisano”.** Ukupna cena je ono što je još zadržano za korisnika. „Pristiglo” je već stiglo, a „otkazano” ne važi, pa ni jedno ne ulazi u zbir. Oznaka glasi „Ukupno za rezervisano” i ispod stoji objašnjenje. Pravilo je u jednoj funkciji, `ukupno` u `rezervacije.ts`, i ima test.

## 4. Razlike u odnosu na vežbe

- **React umesto Vue.** Funkcijske komponente i hook-ovi umesto Vue komponenti; `react-router-dom` umesto Vue Router-a; `useState` i `useReducer` umesto `ref`; JSX umesto šablona (nema `v-html`, ni `dangerouslySetInnerHTML`).
- **Isti raspored.** `src/models/` (tipovi), `src/services/` (`PlantService`, `UserService`, `ChatService`), `src/views/` (stranice), `src/components/`.
- **Servisi** su moduli sa funkcijama, bez klasa. `PlantService` ima metode nalik `MovieService` (sve biljke, jedna po id-u, pretraga), ali nad lokalnim podacima, jer profesorov API daje filmove.
- **Zajedničko stanje** drži jedan kontekst (`src/stanje/Stanje.tsx`) sa `useReducer`; sam reducer je čista funkcija u `src/services/stanje.ts`, pa se testira. Čuvanje u `localStorage` radi samo `src/services/skladiste.ts`.
- **Čisti servisi:** bez `localStorage`, `Date.now`, `Math.random`, `fetch`; vreme i id dobijaju kao argumente. Izuzeci su `skladiste.ts`, `ollama.ts` i `namera.ts`.
- **Testovi:** Vitest, 220 testova u 20 fajlova nad čistom logikom (`npm test`); React komponente se proveravaju u pregledaču.

## 5. Šest izmena koje profesor može da zatraži

**1. Novi kriterijum pretrage** (na primer: „najviše N nivoa svetla”). Kriterijum mora da se doda na šest mesta: model, filter, adresa, polje, agent i rečnici.
- `src/models/modeli.ts`: u `Filter` dodati `maxSvetlo?: number`.
- `src/services/PlantService.ts`, u `filtriraj` jedan red: `if (f.maxSvetlo !== undefined && b.spec.svetlo > f.maxSvetlo) return false`.
- `src/services/filterUrl.ts`: `filterUAdresu` (`if (f.maxSvetlo !== undefined) p.set('maxSvetlo', String(f.maxSvetlo))`), `filterIzAdrese` (čitanje preko `broj`) i `aktivniFilteri` (oznaka „Svetlo do: N”).
- `src/components/Filteri.tsx`: polje u `Nacrt`, u `izFiltera` i `uFilter`, i jedan `<select>` sa `<label>`.
- Agent: `src/services/agent/korak.ts` — u `oznakaKriterijuma` (tabela `oznake`, jedan red po polju filtera) dodati oznaku kriterijuma za poruku „nema pogodaka”, a u `opisiFilter` jedan `else if` koji ispisuje kriterijum u „Tražim: …” (rečenica iz rečnika agenta, `filter.maxSvetlo(n)`); `src/services/agent/pravila.ts`: pravilo koje iz teksta izvlači vrednost; `src/services/agent/ollama.ts`: `ocistiFilter` mora da pusti novo polje (broj u dozvoljenom opsegu), a opis filtera u upitu da ga pominje.
- Rečnici: `src/i18n/sr.ts` i `en.ts` (oznaka polja u `filteri`, oznaka aktivnog filtera u `filteri.oznake`) i `agent.sr.ts` / `agent.en.ts` (`kriterijum`, `filter`, brzi odgovor u `brziKriterijumi`). Tip `Recnik = typeof sr` natera da oba jezika imaju isti ključ: kompajler javlja ako jedan fali.
- Test: nova provera u `PlantService.test.ts`, po jedan slučaj u `filterUrl.test.ts`, `pravila.test.ts` i `korak.test.ts`.

**2. Novi status korpe** (na primer „poslato” posle „rezervisano”).
- `src/models/modeli.ts`: `Status` dobija `'poslato'`.
- `src/services/rezervacije.ts`: nova funkcija po uzoru na `oznaciPristiglo`: `promeni(sve, id, (r) => r.status === 'rezervisano', (r) => ({ ...r, status: 'poslato' }))`; ako se status računa u zbiru, menja se `ukupno`.
- `src/services/stanje.ts`: nov događaj u tipu `Dogadjaj` (na primer `posalji`) i njegov `case` u `reducer`; `src/stanje/Stanje.tsx`: funkcija konteksta koja šalje taj događaj (po uzoru na `oznaciPristiglo`) i njeno izlaganje kroz `StanjeVrednost`.
- `src/services/skladiste.ts`: `jeRezervacija` mora da prihvati novi status, inače se sačuvane rezervacije odbacuju.
- Rečnici: `statusi` i `korpa.grupe`, `korpa.praznaGrupa` u `src/i18n/sr.ts` i `en.ts` (tip `Status` u `Record<Status, string>` traži ključ), `statusBroj` za opis korpe.
- `src/components/StatusOznaka.tsx`: znak za novi status; `src/styles.css`: klasa `.status-poslato`.
- `src/views/Korpa.tsx`: nova stavka u nizu `GRUPE`; `src/components/StavkaKorpe.tsx`: koja dugmad važe za novi status.

**3. Drugi rangovi cene.**
- `src/services/PlantService.ts`, funkcija `rangCene`: pragovi su `1000` i `2500`; menja se samo ona (kartice, stranica biljke i agent je pozivaju).
- Test: granične vrednosti u `PlantService.test.ts`; tekst o rangovima u `DIZAJN.md` i ovde.

**4. Nova namera agenta** (na primer pitanje „radno vreme”).
- `src/models/agent.ts`: u `Namera` dodati `{ intent: 'hours' }`.
- `src/services/agent/pravila.ts`, u `prepoznajPravilima` pre pretrage: `if (imaRec(rec, 'radno', 'vreme', 'hours')) return { intent: 'hours' }` (srpske i engleske reči zajedno, jer pravila razumeju oba jezika).
- Rečnici agenta: u `src/i18n/agent.sr.ts` ključ `radnoVreme: 'Radimo svakog dana od 9 do 17. '`, a u `src/i18n/agent.en.ts` isti ključ `radnoVreme: 'We are open every day from 9 to 17. '` (tip `AgentRecnik` natera oba jezika da ga imaju; razmak na kraju je deo teksta, jer se iza njega dodaje pitanje za tekući korak).
- `src/services/agent/korak.ts`, u `switch` funkcije `sledeciKorak` (ima peti parametar `imeKorisnika` i šesti `jezik`, a `a` je `agentRecnici[jezik]`): `case 'hours': return bezPromene(stanje, biljke, jezik, a.radnoVreme)`. Potpis je `bezPromene(stanje, biljke, jezik, uvod)`; bez ovog `case` TypeScript javlja grešku, jer `switch` mora da pokrije sve namere.
- `src/services/agent/ollama.ts`: dodati `'hours'` u `BEZ_PARAMETARA` i u `OPIS_NAMERA`, da je i Ollama zna.
- Test: po jedan slučaj u `pravila.test.ts` i `korak.test.ts`.

**5. Drugo trajanje obaveštenja.**
- `src/components/Obavestenja.tsx`: konstanta `TRAJANJE_MS = 6000` (promeniti vrednost). Ako treba da se obaveštenje ne gasi samo, ukloniti `setTimeout` u efektu; dugme „×” ostaje.

**6. Treći jezik** (na primer nemački).
- `src/i18n/index.ts`: `Jezik = 'sr' | 'en' | 'de'`, `JEZICI`, i novi ključ u `recnici` i `agentRecnici`; kompajler zatim sam pokazuje svako mesto koje nedostaje.
- Nove datoteke `src/i18n/de.ts` (tip `Recnik`: isti ključevi kao `sr.ts`) i `agent.de.ts` (tip `AgentRecnik`); `htmlLang` je `'de'`.
- `src/data/biljke.de.ts` po uzoru na `biljke.en.ts` (naziv, opis, sadnja, nega i recenzije za svih 12 biljaka) i grana za `de` u `biljkeNaJeziku`.
- `src/stanje/Jezik.tsx` i `jeJezik` u `src/i18n/index.ts` (prihvaćeni jezici iz `localStorage`); `src/components/Zaglavlje.tsx`: treće dugme u prekidaču (`prekidac` u rečnicima daje nazive); `src/services/format.ts` (`formatCene`, `formatDatuma`) za jezičku oznaku formata.
- Agent: `pravila.ts` ključne reči za treći jezik (tamo su sada nizovi reči za srpski i engleski) i `src/services/agent/ollama.ts` (opis jezika u upitu).
- Test: `recnik.test.ts` (isti ključevi u svim rečnicima) i po jedan slučaj prepoznavanja u `pravila.test.ts`.

## 6. Prolaz kroz stavke zadatka (gost i prijavljen korisnik)

Prolaz je urađen na izgrađenoj aplikaciji (`vite preview`, Chrome bez prozora, skripta pod `scripts/`), uz snimke u `docs/snimci/`. Ocena „radi” znači da je to provereno u prolazu; u koloni je dokaz. Brojevi pogodaka i ocena (npr. 12, 6, 9) izračunati su skriptom nad kodom aplikacije 2. 12. 2026, a ponašanje ekrana provereno je na izgrađenoj aplikaciji (provera konzole: oba jezika, sve stranice, 0 grešaka). Autor treba sam da ponovi prolaz pre odbrane. Ekrani se pominju po broju snimka (na primer „snimak 06” je `docs/snimci/06-dijalog-rezervacije.png`).

| Stavka zadatka | Kao gost | Kao prijavljen korisnik (demo) |
|---|---|---|
| najmanje 10 biljaka | **radi.** Katalog prikazuje 12 kartica („Pronađeno: 12 biljaka”, snimak 02). | **radi.** Isto: 12 kartica. |
| pretraga po 7 kriterijuma, odvojeno | **radi.** Svaki kriterijum posebno daje podskup (na srpskom i na engleskom, snimci 21 i 22): naziv „lavanda” 1; opis „radijator” 1; tip „baštenska” 2; ciljna grupa „poklon” 8; datum 1. 1.–31. 3. 2026. 6; cena 1.000–2.500 RSD 4; najmanja ocena 5 daje 0, 4 daje 9, 3 daje 12; tekst recenzije „kancelariju” 3. Dva kriterijuma zajedno sužavaju (sobna + kancelarija: 5). Obrnut opseg cene (od 3.000 do 500) daje poruku „Opseg cene je obrnut…”, a ne grešku. Kontrole (snimak 03) pišu filter u adresu. | **radi.** Isti kod, ne zavisi od prijave; kartice imaju „Rezerviši” (snimak u 07). |
| ručni pregled i izbor | **radi.** Početna ima tri najbolje ocenjene biljke (snimak 01); „Detalji” otvara stranicu biljke; brza pretraga u zaglavlju vodi na `/katalog?naziv=orhid`. | **radi.** Isto; „Rezerviši” sa kartice daje obaveštenje „Rezervisano: Sansevierija × 1” sa „Otvori korpu”, broj uz Korpu postaje 1. |
| prikaz svih polja biljke i recenzija | **radi.** Stranica biljke 1 ima šifru modela, naziv, tipove, ciljne grupe, datum proizvodnje, cenu i rang, ocenu, specifikaciju („Zalivanje: na 2–3 nedelje”), sadnju, negu i tri recenzije (snimak 05). | **radi.** Ocena koju je korisnik dao pojavila se kao recenzija „Demo K.” i prosek je 4,7 → 4,8 (4 ocene; izračunato iz ocena 5, 4, 5 i nove 5). |
| rezervacija, obaveštenje, ulazak u korpu | **radi.** „Rezerviši” (količina 3, biljka 8) vodi na prijavu sa tekstom „Prijavite se da dovršite rezervaciju” (snimak 08); posle prijave se vraća na `/biljka/8`, javljaju se „Prijavljeni ste.” i „Rezervisano: Ruzmarin × 3”, u korpi je tačno jedna stavka Ruzmarin i `sessionStorage` je prazan. Preko agenta: potvrda bez prijave daje vezu „Prijavi se” (snimak 20). | **radi.** Dijalog (snimak 06) → obaveštenje u uglu sa „Otvori korpu” (snimak 07), broj uz Korpu raste (1 → 2). Preko agenta: „naruči poto” → 1 → lično → da daje „Rezervisano: Poto × 1. Stavka je u korpi sa statusom „rezervisano”.” i broj u korpi je 1 (snimak 19 pokazuje korak potvrde). |
| korpa sa svim podacima i ukupnom cenom | **radi.** `/korpa` šalje na prijavu sa „Prijavite se da vidite korpu.”; broja u korpi nema u zaglavlju. | **radi.** Snimak 12: svaka stavka ima naziv, opis sa „Prikaži sve”, tip, ciljnu grupu, datum, cenu, količinu, iznos, preuzimanje, napomenu, status, ocenu. „Ukupno za rezervisano: 1.580 RSD” (2 × 790); posle izmene količine na 5: 3.950 RSD; posle otkazivanja: 0 RSD. |
| izmena „rezervisano”, brisanje „pristiglo” | gost ne dolazi do ove funkcije (zaštićeno prijavom): korpa vodi na prijavu. | **radi.** Dugmad po grupama: rezervisano — Izmeni, Otkaži, „demo: označi kao pristiglo”; pristiglo — Oceni, Obriši; otkazano — nijedno. Količina 0 daje „Unesite ceo broj od 1 do 99.”; količina 5 se čuva uz „Izmenjeno: Poto × 5”. Obriši traži potvrdu (snimak 15), daje „Obrisano iz korpe: Sansevierija” sa „Poništi”, koje vraća stavku (Pristiglo (1)). „demo: označi” premešta stavku u Pristiglo (2). |
| ocena samo za „pristiglo” | gost ne dolazi do ove funkcije (zaštićeno prijavom). | **radi.** „Oceni” postoji samo u grupi Pristiglo; „Sačuvaj ocenu” je isključeno dok se ne izabere ocena, a razlog piše ispod („Izaberite ocenu od 1 do 5…”, snimak 14); posle ocene 5 stiže „Ocena sačuvana: Sansevierija · 5 / 5” i dugme „Oceni” nestaje. Rezervisana stavka kaže „moguća kad biljka stigne”, otkazana „—”. |
| profil sa svim podacima, izmena | **radi.** `/profil` šalje na prijavu sa „Prijavite se da vidite profil.” | **radi.** Snimak 10: ime, prezime, email, telefon, adresa, omiljene vrste, korisničko ime, lozinka (tačkice). Izmena telefona (snimak 11) → „Profil je sačuvan.” i novi broj se vidi u pregledu; korisničko ime je samo za čitanje. |
| prijava ili registracija pre rezervacije i korpe | **radi.** Prijava (snimak 08) i registracija sa greškama pored polja (snimak 09: neispravan email, prazna polja, kratka lozinka). Prijava ili registracija vraćaju korisnika na započetu radnju. Pokvaren `localStorage` (`rootkit_rezervacije = "{pokvareno"`) ne ruši aplikaciju: katalog ima 12 kartica. | **radi.** „Odjavi se” vodi na početnu sa „Odjavljeni ste.”; tek registrovan korisnik vidi praznu korpu (snimak 16). |
| agent sa svakog ekrana, pozdrav, pretraga, link, naručivanje | **radi.** Pozdrav sa brzim odgovorima (snimak 17). „malo svetla” daje „Tražim: tip malo svetla. Našao sam 5 biljaka. Prikazujem prve 3” sa vezama `/biljka/1`, `/biljka/2`, `/biljka/3`. Nerazumljiv unos („asdf qwer”) daje „Nisam razumeo…” sa istim brzim odgovorima; „nazad” na početku kaže „Već ste na početku”; „ispočetka” vraća pozdrav; „Pomoć” objašnjava. Panel je otvoren po podrazumevanju (snimak 17); Escape (kad je fokus u panelu) i „×” ga zatvaraju, Ctrl+K ga otvara sa sačuvanim razgovorom. Panel se otvara na svih sedam ruta (provera u Zadatku 9). | **radi.** Pretraga i veze kao gore; naručivanje do kraja ubacuje stavku u korpu (vidi red „rezervacija”); snimci 18 i 19. |

## 7. Prolaz kroz heuristike H1–H10

| | Heuristika | Primer sa ekrana | Ocena |
|---|---|---|---|
| H1 | vidljivost stanja | Indikator stanja agenta uz dugme „sudo” (spreman, razmišlja, nova poruka, snimak 17); broj uz „Korpa” u zaglavlju raste posle rezervacije (snimak 07, 1 → 2); statusi imaju boju, znak i reč („● rezervisano”, „✓ pristiglo”, „✕ otkazano”, snimak 12); aktivni filteri se vide kao oznake sa „×” (snimak 03); obaveštenje posle svake radnje (rezervacija, izmena, otkazivanje, ocena, profil). | **radi** |
| H2 | jezik korisnika | Uz tehnički izraz stoji običan: „Zalivanje: na 2–3 nedelje”, „malo svetla (dalje od prozora ili senovit ugao)” (snimak 05); opisi sadrže „(običnim jezikom: …)”; „rang cene: viši”. | **radi** |
| H3 | kontrola i sloboda | „Poništi” posle brisanja vraća stavku (proba: Pristiglo (0) → (1)); „Odustani” u svakom dijalogu i Escape; agent: „nazad”, „ispočetka”; Escape zatvara panel, a razgovor ostaje (11 poruka posle ponovnog otvaranja). | **radi** |
| H4 | doslednost | Isti rečnici za obe verzije (snimci 01 i 21: isti raspored na srpskom i engleskom); jedna komponenta `Ocena` (kartica, stranica biljke, dijalog ocene), `StatusOznaka` (korpa), `Potvrda` (otkazivanje, brisanje, vraćanje demo podataka), `Obavestenja` (sve potvrde); isti stil dugmadi i dijaloga (snimci 06, 13, 14, 15). | **radi** |
| H5 | sprečavanje grešaka | Provera polja pri unosu (snimak 09); potvrda za brisanje i otkazivanje (snimak 15: „Da li da obrišem iz korpe…”); „Sačuvaj ocenu” isključeno uz vidljiv razlog (snimak 14); količina 0 daje poruku, a gost ne može da rezerviše bez prijave. | **radi** |
| H6 | prepoznavanje umesto pamćenja | Brzi odgovori agenta („Nađi biljku”, „Naruči biljku”, „Pomoć”, snimak 17; „Da”, „Ne”, „nazad”, snimak 19); oznake filtera; putanja „Katalog / Zamioculcas” (snimak 07 i 05). | **radi** |
| H7 | fleksibilnost | Prekidač SR / EN i agent koji razume oba jezika (snimak 22); četiri demo naloga za brzu prijavu (snimak 08); brza pretraga u zaglavlju (`/katalog?naziv=orhid`); prečica Ctrl+K za sudo; rezervacija i sa kartice u katalogu i sa stranice biljke (snimak 06). | **radi** |
| H8 | minimalizam | Specifikacija kao tabela sa merom (snimak 05); opis skraćen uz „Prikaži sve” (snimak 12); duži tekstovi u odeljcima „Uputstvo za održavanje” i „Recenzije kupaca”. | **radi** |
| H9 | poruke o greškama | Pored polja: „Email nije ispravan. Unesite ga u obliku ime@domen.rs.” (snimak 09); „Unesite ceo broj od 1 do 99.”; prazna pretraga navodi kriterijume i predlaže šta da se ukloni (snimak 04); obrnut opseg cene objašnjava šta da se zameni. | **radi** |
| H10 | pomoć | „Pomoć” kod agenta pominje i prečicu Ctrl+K; „Pomoć” ispisuje šta sudo ume i kako se koristi „nazad” i „ispočetka”; kratka objašnjenja uz svaki filter („Deo naziva, na primer „sans”.”, snimak 02); okvir „Samo za demonstraciju” objašnjava dugme u korpi (snimak 12). | **radi** |

### Otvoreno

Nema otvorenih stavki. Poznato ograničenje: poruke agenta i obaveštenja koja su već prikazana ostaju na jeziku na kom su napisana kad se jezik promeni (odeljak 11). Posle prvog prolaza ispravljeno je: polje „Do” za datum više ne izlazi iz okvira filtera (kolone `.dva` sa `minmax(0, 1fr)`; provereno na 1280 i 900, sa panelom i bez), dugmad na Profilu su uz levu ivicu, a svaka stranica ima svoj naslov kartice („Katalog — Rootkit”, na stranici biljke naziv biljke).

## 8. Kako se pokreće

```
npm install
npm run dev        # http://localhost:5173
npm test           # Vitest, čista logika
npm run build      # izgrađena verzija u dist/
npm run preview    # služi dist/ na http://localhost:4173/rootkit/ (izgrađena verzija je za GitHub Pages pod /rootkit/; BrowserRouter ne radi preko file://)
npm run snimci     # ponovo pravi docs/snimci/*.png i en/*.png i proverava konzolu (traži instaliran Chrome)
```

`npm run dev` radi na adresi `/` (Vite osnova je `/rootkit/` samo za `build` i `preview`, odluka R39); posle `npm run build` skripta `scripts/404.mjs` kopira `dist/index.html` u `dist/404.html`, da GitHub Pages i direktan link poput `/rootkit/biljka/3` otvori aplikaciju umesto greške 404.

Demo nalozi su ispisani na stranici prijave (dugme „Popuni” pored naloga): `demo` / `demo123`, `marko` / `marko123`, `jelena` / `jelena123`, `stefan` / `stefan123`. „Vrati demo podatke” u podnožju briše sve izmene i vraća početno stanje.

## 9. Demo nalozi i dopuna starih podataka

Postoje četiri demo naloga (`src/data/demo.ts`, niz `DEMO_KORISNICI`, `demo` prvi): `demo` ima po jednu rezervaciju u sva tri statusa, `marko` rezervisanu i pristiglu (neocenjenu, pa se ocenjivanje može pokazati), `jelena` rezervisanu i otkazanu, a `stefan` nijednu (prazna korpa). Lozinka je ime + `123`. Svrha je da se na odbrani svaki ekran korpe pokaže bez dugog ručnog pripremanja.

Stranica prijave pravi listu naloga iz stanja aplikacije (ne iz fiksnog teksta), pa opis korpe uz svaki nalog (`opisKorpe` u `src/services/demoNalozi.ts`) odgovara stvarnom stanju. Dugme „Popuni” ima `aria-label` „Popuni nalog <ime>”.

**Dopuna starih podataka.** Ko je aplikaciju otvarao pre toga ima u `localStorage` samo nalog `demo`. Zato `ucitaj()` u `src/services/skladiste.ts` poziva `dopuniDemoNalozima(korisnici, rezervacije)`: dodaje demo naloge koji fale i njihove demo rezervacije, a za naloge koji već postoje ne vraća ništa (korisnik je rezervaciju možda namerno obrisao). Test: `demoNalozi.test.ts`. „Vrati demo podatke” briše sve i vraća sva četiri naloga.

## 10. sudo otvoren po podrazumevanju i indikator stanja

Panel agenta je pri pokretanju otvoren. Zatvaranje se pamti u `sessionStorage` pod `rootkit_sudo_zatvoren` (`sudoZatvoren`, `postaviSudoZatvoren` u `skladiste.ts`), pa ostaje zatvoren u toj kartici posle osvežavanja, a nova kartica ga ponovo otvara. Početno stanje `otvoren` je u `src/stanje/Agent.tsx`; fokus se prebacuje u polje samo kad korisnik sam otvori panel (ne pri učitavanju), da čitač ekrana ne počne od panela. Pozdrav se dodaje samo ako nema poruka (jednom, i u React StrictMode-u).

**Indikator** je ikona terminala sa svetlom pored dugmeta „sudo” (`src/components/agent/Indikator.tsx`). Stanje računa čista funkcija `stanjeIndikatora` u `indikatorStanje.ts` (testirana): spreman (zeleno svetlo), razmišlja (šuplji žuti kružić koji pulsira, bez animacije uz `prefers-reduced-motion`), nova poruka (crvena tačka, samo dok je panel zatvoren) i oznaka „AI” kad je Ollama uključena. Stanje nije samo boja: `tekstStanja` daje reč („spreman”, „razmišlja”, „nova poruka”) za pristupačno ime dugmeta i `title` (sa prečicom Ctrl+K), a `role="status"` najavljuje novu poruku čitaču ekrana. Razmišlja i nova poruka u pregledaču nisu viđeni (pravila odgovaraju odmah): pokrivaju ih testovi `indikatorStanje.test.ts`.

## 11. Dvojezičnost (srpski i engleski)

- **Rečnici.** `src/i18n/sr.ts` je rečnik srpskog; tip `Recnik = typeof sr`, pa `en.ts` mora da ima iste ključeve (kompajler to proverava, a `recnik.test.ts` proverava i funkcije). Tekstovi sa brojem ili parametrom su funkcije (`statusBroj`, `stavka.otkazivanjePitanje`). Isto za agenta: `agent.sr.ts` i `agent.en.ts` (`AgentRecnik`). `src/stanje/Jezik.tsx` daje `useJezik()` → `{ jezik, t, promeni }`; izbor se pamti u `localStorage` pod `rootkit_jezik` (van `KLJUCEVI`, pa ga „Vrati demo podatke” ne menja), a `document.documentElement.lang` je `sr-Latn` ili `en`.
- **Podaci o biljkama.** `src/data/biljke.ts` je srpski, `biljke.en.ts` engleski (naziv, opis, sadnja, nega, tekstovi recenzija). `biljkeNaJeziku(biljke, jezik)` u `src/services/biljkeNaJeziku.ts` pravi listu na izabranom jeziku; `Stanje.tsx` izlaže već prevedene `biljke`. Recenzije koje su korisnici sami napisali ostaju na jeziku na kom su napisane.
- **Ključevi tipova i grupa.** U podacima, filteru i adresi tipovi i ciljne grupe ostaju srpski ključevi (`sobna`, `početnik`), a samo se prikazuju kroz `oznakeTipova` i `oznakeGrupe`. Zato isti filter u adresi (`?tip=sobna`) radi na oba jezika i adresa se ne menja kad se jezik prebaci.
- **Greške iz servisa** vraćaju ključeve (`emailOblik`, `kolicinaOpseg`…), a prikaz ih prevodi funkcijom `poruka(t, kljuc)`. Servisi tako ostaju čisti i bez teksta na jeziku.
- **Agent razume oba jezika uvek.** `pravila.ts` poznaje srpske i engleske reči i nazive biljaka na oba jezika (`sviNazivi`), bez obzira na jezik interfejsa; odgovara na jeziku interfejsa. Filter „naziv lavanda” važi i kad su biljke engleske (`filtrirajBiljke`).
- **Poruke ostaju na jeziku na kom su napisane.** `PorukaAgenta.jezik` pamti jezik slanja; `Poruka.tsx` crta karticu i uvod po tom jeziku i postavlja `lang` na poruci. Obaveštenja koja su već prikazana (ili čekaju) takođe ne menjaju jezik. To je namerno ograničenje, ne greška: prevođenje starih poruka bi tražilo da se čuva izvorni podatak umesto teksta.
- **Gde je granica.** Tekst koji unese korisnik (napomena, komentar ocene, adresa) se ne prevodi.

## 12. Zašto se korisničko ime ne menja u profilu

Zadatak kaže da se podaci profila mogu menjati. Menja se sve osim korisničkog imena; lozinka, ime, prezime, email, telefon, adresa i omiljene vrste su izmenjivi (snimak 11). Korisničko ime je ključ: rezervacije se vezuju za njega (`Rezervacija.korisnickoIme`) i aktivna prijava se čuva kao to ime. Promena imena bi tražila da se u istom koraku prepišu sve rezervacije i aktivna prijava, a prototip nema servera koji bi to uradio u jednoj transakciji. Ruling R19 (2. 12. 2026): ime ostaje fiksno i polje je označeno „Korisničko ime (ne može se menjati)”; R31 potvrđuje da je to svesna odluka. Ako se traži izmena: čista funkcija koja menja ime u listi korisnika, u rezervacijama i u `aktivni`, sa testom.

Ako profesor pita „zašto zadatak kaže da se profil menja, a ime ne”: ime je identifikator naloga, a ne podatak o osobi, kao što se ni ID broj korisnika ne menja u većini sistema.
