# Rootkit: priprema za odbranu

Svi putevi su relativni u odnosu na folder projekta. Aplikacija je React + Vite + TypeScript; podaci su u pregledaču (`localStorage`), nema servera.

## 1. Stavka zadatka → fajl i funkcija

| Stavka zadatka | Gde je u kodu |
|---|---|
| najmanje 10 biljaka | `src/data/biljke.ts` (niz `BILJKE`, 12 biljaka, svaka sa 2–4 recenzije); izvozi ga `src/services/PlantService.ts` |
| pretraga po 7 kriterijuma, svaki posebno | logika: `filtriraj(biljke, filter)` u `src/services/PlantService.ts` (jedan `if` po kriterijumu); oblik filtera: `Filter` u `src/models/modeli.ts`; polja: `src/components/Filteri.tsx`; filter ↔ adresa: `filterUAdresu`, `filterIzAdrese`, `aktivniFilteri`, `obrnutiOpsezi` u `src/services/filterUrl.ts`; ekran: `src/views/Katalog.tsx` |
| ručni pregled i izbor | `src/views/Katalog.tsx`, `src/views/Pocetna.tsx` (tri najbolje ocenjene), `src/components/KarticaBiljke.tsx` |
| prikaz svih polja biljke i recenzija | `src/views/BiljkaStrana.tsx`; `prosecnaOcena`, `brojOcena`, `rangCene`, `TEKST_SVETLA`, `TEKST_VODE` u `PlantService.ts`; `src/components/Ocena.tsx` i `Merac.tsx` |
| rezervacija | dijalog: `src/components/DijalogRezervacije.tsx` → `rezervisi` iz `src/stanje/Stanje.tsx` → reducer u `src/services/stanje.ts` → `rezervisi` i `proveriDodavanje` u `src/services/rezervacije.ts` |
| obaveštenje o rezervaciji | `obavesti(tekst, akcija)` u `Stanje.tsx`; crta ga `src/components/Obavestenja.tsx` (6 s, staje pod mišem i fokusom; veza „Otvori korpu”) |
| korpa sa svim podacima i ukupnom cenom | `src/views/Korpa.tsx` (tri grupe po statusu) i `src/components/StavkaKorpe.tsx` (jedna stavka); zbir: `ukupno` u `rezervacije.ts` |
| izmena „rezervisano” | `izmeni` u `rezervacije.ts` (menja samo ako je status „rezervisano”); dijalog `src/components/DijalogIzmene.tsx`; otkazivanje: `otkazi` |
| brisanje „pristiglo” | `obrisi` u `rezervacije.ts` (briše samo „pristiglo”); potvrda: `src/components/Potvrda.tsx`; „Poništi”: `vratiObrisano` u `stanje.ts` |
| ocena samo za „pristiglo” | `oceni` u `rezervacije.ts` (samo „pristiglo”, samo jednom, 1–5); dijalog `src/components/DijalogOcene.tsx`; ocena ide i u recenzije biljke pod „Ime P.” (`oceni` u `Stanje.tsx`) |
| profil sa svim podacima, izmena | `src/views/Profil.tsx`, `src/components/FormaKorisnika.tsx`; `izmeniProfil`, `validirajKorisnika` u `src/services/UserService.ts` |
| prijava ili registracija pre rezervacije i korpe | `src/views/Prijava.tsx`, `src/views/Registracija.tsx`; `prijavi`, `registruj` u `UserService.ts`; zaštita stranica: `src/components/Zasticeno.tsx`; pamćenje namere gosta: `zapamti`, `uzmi`, `procitaj` u `src/services/namera.ts`; povratak i dovršavanje rezervacije: `src/components/useNastavak.ts` |
| agent: svaki ekran, pozdrav, pretraga, link, naručivanje | ulaz `ChatService.handleUserInput` u `src/services/ChatService.ts`; prepoznavanje `prepoznajPravilima` u `src/services/agent/pravila.ts`; Ollama `prepoznajOllamom` u `src/services/agent/ollama.ts`; odluka `sledeciKorak` u `src/services/agent/korak.ts`; panel: `src/components/agent/Panel.tsx`, `Poruka.tsx`, `Podesavanja.tsx`; stanje razgovora: `src/stanje/Agent.tsx` |

## 2. Kako radi agent

**Dva koraka.** `ChatService.handleUserInput(poruka, okolina)` (isti naziv i oblik kao na vežbama) radi ovo:

1. **Prepoznavač** pretvara poruku u nameru, na primer `{ intent: 'search', filter: { cenaDo: 1000 } }`. Podrazumevano to radi `prepoznajPravilima(poruka, stanje, biljke)`: ključne reči, cele reči ili osnove reči (zbog padeža), godina 2000–2099 je datum, a ne cena.
2. **Čista funkcija** `sledeciKorak(stanje, namera, biljke, prijavljen, ime)` vraća `{ stanje, odgovori }`. Odgovor je podatak (tekst, prilog tipa `plant_list` ili `create_order` ili `login_required`, i brzi odgovori); `Poruka.tsx` ga crta, bez `dangerouslySetInnerHTML`.

Rezervaciju ne pravi `sledeciKorak`: on samo vrati prilog `create_order`, a `Agent.tsx` ga izvrši tačno jednom kad odgovor stigne (`izvrsiNarudzbu`), preko istih funkcija kao dijalog rezervacije.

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
- **Testovi:** Vitest, 140 testova nad čistom logikom; React komponente se proveravaju u pregledaču.

## 5. Pet izmena koje profesor može da zatraži

**1. Novi kriterijum pretrage** (na primer: „najviše N nivoa svetla”).
- `src/models/modeli.ts`: u `Filter` dodati `maxSvetlo?: number`.
- `src/services/PlantService.ts`, u `filtriraj` jedan red: `if (f.maxSvetlo !== undefined && b.spec.svetlo > f.maxSvetlo) return false`.
- `src/services/filterUrl.ts`: `filterUAdresu` (`if (f.maxSvetlo !== undefined) p.set('maxSvetlo', String(f.maxSvetlo))`), `filterIzAdrese` (čitanje preko `broj`) i `aktivniFilteri` (oznaka „Svetlo do: N”).
- `src/components/Filteri.tsx`: polje u `Nacrt`, u `izFiltera` i `uFilter`, i jedan `<select>` sa `<label>`.
- Test: nova provera u `PlantService.test.ts`.

**2. Novi status korpe** (na primer „poslato” posle „rezervisano”).
- `src/models/modeli.ts`: `Status` dobija `'poslato'`.
- `src/services/rezervacije.ts`: nova funkcija po uzoru na `oznaciPristiglo`: `promeni(sve, id, (r) => r.status === 'rezervisano', (r) => ({ ...r, status: 'poslato' }))`; ako se status računa u zbiru, menja se `ukupno`.
- `src/services/skladiste.ts`: `jeRezervacija` mora da prihvati novi status, inače se sačuvane rezervacije odbacuju.
- `src/components/StatusOznaka.tsx`: znak za novi status; `src/styles.css`: klasa `.status-poslato`.
- `src/views/Korpa.tsx`: nova stavka u nizu `GRUPE`; `src/components/StavkaKorpe.tsx`: koja dugmad važe za novi status.

**3. Drugi rangovi cene.**
- `src/services/PlantService.ts`, funkcija `rangCene`: pragovi su `1000` i `2500`; menja se samo ona (kartice, stranica biljke i agent je pozivaju).
- Test: granične vrednosti u `PlantService.test.ts`; tekst o rangovima u `DIZAJN.md` i ovde.

**4. Nova namera agenta** (na primer pitanje „radno vreme”).
- `src/models/agent.ts`: u `Namera` dodati `{ intent: 'hours' }`.
- `src/services/agent/pravila.ts`, u `prepoznajPravilima` pre pretrage: `if (imaRec(rec, 'radno', 'vreme')) return { intent: 'hours' }`.
- `src/services/agent/korak.ts`, u `switch` funkcije `sledeciKorak`: `case 'hours': return bezPromene(stanje, biljke, 'Radimo svakog dana od 9 do 17. ')`.
- `src/services/agent/ollama.ts`: dodati `'hours'` u `BEZ_PARAMETARA` i u `OPIS_NAMERA`, da je i Ollama zna.
- Test: po jedan slučaj u `pravila.test.ts` i `korak.test.ts`.

**5. Drugo trajanje obaveštenja.**
- `src/components/Obavestenja.tsx`: konstanta `TRAJANJE_MS = 6000` (promeniti vrednost). Ako treba da se obaveštenje ne gasi samo, ukloniti `setTimeout` u efektu; dugme „×” ostaje.

## 6. Prolaz kroz stavke zadatka (gost i prijavljen korisnik)

Prolaz je urađen na izgrađenoj aplikaciji (`vite preview`, Chrome bez prozora, skripta pod `scripts/`), uz snimke u `docs/snimci/`. Ocena „radi” znači da sam to video u prolazu; u koloni je dokaz. Ekrani se pominju po broju snimka (na primer „snimak 06” je `docs/snimci/06-dijalog-rezervacije.png`).

| Stavka zadatka | Kao gost | Kao prijavljen korisnik (demo) |
|---|---|---|
| najmanje 10 biljaka | **radi.** Katalog prikazuje 12 kartica („Pronađeno: 12 biljaka”, snimak 02). | **radi.** Isto: 12 kartica. |
| pretraga po 7 kriterijuma, odvojeno | **radi.** Svaki kriterijum posebno daje podskup: naziv „lavanda” 1; opis „radijator” 1; tip „baštenska” 2; ciljna grupa „poklon” 8; datum 1. 1.–31. 3. 2026. 6; cena 1.000–2.500 RSD 4; najmanja ocena 5 daje 0 (ocena 4 daje 12); tekst recenzije „kancelariju” 3. Dva kriterijuma zajedno sužavaju (sobna + kancelarija: 5). Obrnut opseg cene (od 3.000 do 500) daje poruku „Opseg cene je obrnut…”, a ne grešku. Kontrole (snimak 03) pišu filter u adresu. | **radi.** Isti kod, ne zavisi od prijave; kartice imaju „Rezerviši” (snimak u 07). |
| ručni pregled i izbor | **radi.** Početna ima tri najbolje ocenjene biljke (snimak 01); „Detalji” otvara stranicu biljke; brza pretraga u zaglavlju vodi na `/katalog?naziv=orhid`. | **radi.** Isto; „Rezerviši” sa kartice daje obaveštenje „Rezervisano: Sansevierija × 1” sa „Otvori korpu”, broj uz Korpu postaje 1. |
| prikaz svih polja biljke i recenzija | **radi.** Stranica biljke 1 ima šifru modela, naziv, tipove, ciljne grupe, datum proizvodnje, cenu i rang, ocenu, specifikaciju („Zalivanje: na 2–3 nedelje”), sadnju, negu i tri recenzije (snimak 05). | **radi.** Ocena koju je korisnik dao pojavila se kao recenzija „Demo K.” i prosek je 4,7 → 4,8 (4 ocene). |
| rezervacija, obaveštenje, ulazak u korpu | **radi.** „Rezerviši” (količina 3, biljka 8) vodi na prijavu sa tekstom „Prijavite se da dovršite rezervaciju” (snimak 08); posle prijave se vraća na `/biljka/8`, javljaju se „Prijavljeni ste.” i „Rezervisano: Ruzmarin × 3”, u korpi je tačno jedna stavka Ruzmarin i `sessionStorage` je prazan. Preko agenta: potvrda bez prijave daje vezu „Prijavi se” (snimak 20). | **radi.** Dijalog (snimak 06) → obaveštenje u uglu sa „Otvori korpu” (snimak 07), broj uz Korpu raste (1 → 2). Preko agenta: „naruči poto” → 1 → lično → da daje „Rezervisano: Poto × 1. Stavka je u korpi sa statusom „rezervisano”.” i broj u korpi je 1 (snimak 19 pokazuje korak potvrde). |
| korpa sa svim podacima i ukupnom cenom | **radi.** `/korpa` šalje na prijavu sa „Prijavite se da vidite korpu.”; broja u korpi nema u zaglavlju. | **radi.** Snimak 12: svaka stavka ima naziv, opis sa „Prikaži sve”, tip, ciljnu grupu, datum, cenu, količinu, iznos, preuzimanje, napomenu, status, ocenu. „Ukupno za rezervisano: 1.580 RSD” (2 × 790); posle izmene količine na 5: 3.950 RSD; posle otkazivanja: 0 RSD. |
| izmena „rezervisano”, brisanje „pristiglo” | **radi** (zaštićeno). Gost ne stiže do korpe. | **radi.** Dugmad po grupama: rezervisano — Izmeni, Otkaži, „demo: označi kao pristiglo”; pristiglo — Oceni, Obriši; otkazano — nijedno. Količina 0 daje „Unesite ceo broj od 1 do 99.”; količina 5 se čuva uz „Izmenjeno: Poto × 5”. Obriši traži potvrdu (snimak 15), daje „Obrisano iz korpe: Sansevierija” sa „Poništi”, koje vraća stavku (Pristiglo (1)). „demo: označi” premešta stavku u Pristiglo (2). |
| ocena samo za „pristiglo” | **radi** (zaštićeno). | **radi.** „Oceni” postoji samo u grupi Pristiglo; „Sačuvaj ocenu” je isključeno dok se ne izabere ocena, a razlog piše ispod („Izaberite ocenu od 1 do 5…”, snimak 14); posle ocene 5 stiže „Ocena sačuvana: Sansevierija · 5 / 5” i dugme „Oceni” nestaje. Rezervisana stavka kaže „moguća kad biljka stigne”, otkazana „—”. |
| profil sa svim podacima, izmena | **radi.** `/profil` šalje na prijavu sa „Prijavite se da vidite profil.” | **radi.** Snimak 10: ime, prezime, email, telefon, adresa, omiljene vrste, korisničko ime, lozinka (tačkice). Izmena telefona (snimak 11) → „Profil je sačuvan.” i novi broj se vidi u pregledu; korisničko ime je samo za čitanje. |
| prijava ili registracija pre rezervacije i korpe | **radi.** Prijava (snimak 08) i registracija sa greškama pored polja (snimak 09: neispravan email, prazna polja, kratka lozinka). Prijava ili registracija vraćaju korisnika na započetu radnju. Pokvaren `localStorage` (`rootkit_rezervacije = "{pokvareno"`) ne ruši aplikaciju: katalog ima 12 kartica. | **radi.** „Odjavi se” vodi na početnu sa „Odjavljeni ste.”; tek registrovan korisnik vidi praznu korpu (snimak 16). |
| agent sa svakog ekrana, pozdrav, pretraga, link, naručivanje | **radi.** Pozdrav sa brzim odgovorima (snimak 17). „malo svetla” daje „Tražim: tip malo svetla. Našao sam 5 biljaka. Prikazujem prve 3” sa vezama `/biljka/1`, `/biljka/2`, `/biljka/3`. Nerazumljiv unos („asdf qwer”) daje „Nisam razumeo…” sa istim brzim odgovorima; „nazad” na početku kaže „Već ste na početku”; „ispočetka” vraća pozdrav; „Pomoć” objašnjava. Escape zatvara panel, Ctrl+K ga otvara sa sačuvanim razgovorom (11 poruka). Panel se otvara na svih sedam ruta (provera u Zadatku 9). | **radi.** Pretraga i veze kao gore; naručivanje do kraja ubacuje stavku u korpu (vidi red „rezervacija”); snimci 18 i 19. |

## 7. Prolaz kroz heuristike H1–H10

| | Heuristika | Primer sa ekrana | Ocena |
|---|---|---|---|
| H1 | vidljivost stanja | Broj uz „Korpa” u zaglavlju raste posle rezervacije (snimak 07, 1 → 2); statusi imaju boju, znak i reč („● rezervisano”, „✓ pristiglo”, „✕ otkazano”, snimak 12); aktivni filteri se vide kao oznake sa „×” (snimak 03); obaveštenje posle svake radnje (rezervacija, izmena, otkazivanje, ocena, profil). | **radi** |
| H2 | jezik korisnika | Uz tehnički izraz stoji običan: „Zalivanje: na 2–3 nedelje”, „malo svetla (dalje od prozora ili senovit ugao)” (snimak 05); opisi sadrže „(običnim jezikom: …)”; „rang cene: viši”. | **radi** |
| H3 | kontrola i sloboda | „Poništi” posle brisanja vraća stavku (proba: Pristiglo (0) → (1)); „Odustani” u svakom dijalogu i Escape; agent: „nazad”, „ispočetka”; Escape zatvara panel, a razgovor ostaje (11 poruka posle ponovnog otvaranja). | **radi** |
| H4 | doslednost | Jedna komponenta `Ocena` (kartica, stranica biljke, dijalog ocene), `StatusOznaka` (korpa), `Potvrda` (otkazivanje, brisanje, vraćanje demo podataka), `Obavestenja` (sve potvrde); isti stil dugmadi i dijaloga (snimci 06, 13, 14, 15). | **radi** |
| H5 | sprečavanje grešaka | Provera polja pri unosu (snimak 09); potvrda za brisanje i otkazivanje (snimak 15: „Da li da obrišem iz korpe…”); „Sačuvaj ocenu” isključeno uz vidljiv razlog (snimak 14); količina 0 daje poruku, a gost ne može da rezerviše bez prijave. | **radi** |
| H6 | prepoznavanje umesto pamćenja | Brzi odgovori agenta („Nađi biljku”, „Naruči biljku”, „Pomoć”, snimak 17; „Da”, „Ne”, „nazad”, snimak 19); oznake filtera; putanja „Katalog / Zamioculcas” (snimak 07 i 05). | **radi** |
| H7 | fleksibilnost | Brza pretraga u zaglavlju (`/katalog?naziv=orhid`); prečica Ctrl+K za sudo; rezervacija i sa kartice u katalogu i sa stranice biljke (snimak 06). | **radi** |
| H8 | minimalizam | Specifikacija kao tabela sa merom (snimak 05); opis skraćen uz „Prikaži sve” (snimak 12); duži tekstovi u odeljcima „Uputstvo za održavanje” i „Recenzije kupaca”. | **radi** |
| H9 | poruke o greškama | Pored polja: „Email nije ispravan. Unesite ga u obliku ime@domen.rs.” (snimak 09); „Unesite ceo broj od 1 do 99.”; prazna pretraga navodi kriterijume i predlaže šta da se ukloni (snimak 04); obrnut opseg cene objašnjava šta da se zameni. | **radi** |
| H10 | pomoć | „Pomoć” kod agenta ispisuje šta sudo ume i kako se koristi „nazad” i „ispočetka”; kratka objašnjenja uz svaki filter („Deo naziva, na primer „sans”.”, snimak 02); okvir „Samo za demonstraciju” objašnjava dugme u korpi (snimak 12). | **radi** |

### Otvoreno

- **Polje „Do” za datum proizvodnje u filterima izlazi iz okvira filtera** na širini 1280 (snimci 02 i 03: desna ivica polja je van kartice „Pretraga”). Funkcija radi; pokvaren je samo izgled (`src/styles.css`, pravilo `.dva`: kolone `1fr 1fr` ne smeju da budu uže od polja za datum; verovatan lek je `minmax(0, 1fr)` i `min-width: 0` na polju). Nije ispravljeno, jer ovaj zadatak ne menja kod aplikacije.
- Na Profilu su dugmad „Izmeni” i „Odjavi se” poravnata desno u odnosu na kolonu sa podacima (snimak 10). Sitnica u izgledu.

## 8. Kako se pokreće

```
npm install
npm run dev        # http://localhost:5173
npm test           # Vitest, čista logika
npm run build      # izgrađena verzija u dist/
npm run snimci     # ponovo pravi docs/snimci/*.png (traži instaliran Chrome)
```

Demo nalog je ispisan na stranici prijave: korisničko ime `demo`, lozinka `demo123` (dugme „Popuni”). „Vrati demo podatke” u podnožju briše sve izmene i vraća početno stanje.
