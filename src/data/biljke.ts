/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/03-zadatak2-izvrsilac.md, ai-log/05-zadatak3-izvrsilac.md,
 *     ai-log/40-zavrsni-ispravke.md, ai-log/48-zadatak13-izvrsilac.md,
 *     ai-log/52-zadatak14-ispravka1.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 2 prema planu (12 biljaka,
 *     opisi i recenzije su izmišljeni za prototip); pregleda ga AI pregledač. U Zadatku 3
 *     ispravljena nega Havortije i Tulipana (usklađena sa nivoom vode) i tekst recenzije Mamilarije
 *     (usklađen sa datumom). U završnim ispravkama promenjene su ocene i tekstovi nekoliko
 *     recenzija (Zamioculcas, Tulipani, Orhideja, Lavanda) da prosečne ocene variraju, i tip
 *     „sezona” je preimenovan u „sezonska”. Zadatak 13, sitne ispravke Zadatka 12: mnozina.ts
 *     premešten u src/services; jezik dokumenta je sr-Latn; temperatura i visina tri biljke su
 *     neutralne za jezik; TEKST_SVETLA/TEKST_VODE uklonjeni iz PlantService.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled Zadatka 2: nega Havortije i Tulipana nije se slagala
 *     sa nivoom vode, a recenzija Mamilarije sa datumom; ispravljeno u Zadatku 3; Zadatak 12
 *     (provera u pregledaču): temperatura i visina tri biljke ostale su na srpskom u engleskoj
 *     verziji; ispravljeno neutralnim tekstom.
 */

import type { Biljka } from '../models/modeli.ts'

export const BILJKE: Biljka[] = [
  {
    id: 1,
    sifra: 'SNS-01',
    naziv: 'Sansevierija',
    opis: 'Kućište bez kvara: uspravno, tvrdo lišće koje radi i kad je zaboravite (običnim jezikom: veoma otporna biljka koja podnosi senku i retko zalivanje).',
    sadnja: 'Posaditi u saksiju sa rupom na dnu i laganu zemlju za kaktuse. Saksija sme da bude tesna.',
    nega: ['Zaliti kad se zemlja potpuno osuši, otprilike na 2–3 nedelje.', 'Brisati prašinu sa lišća vlažnom krpom.'],
    tipovi: ['sobna', 'tropsko', 'malo svetla', 'retko zalivanje'],
    ciljneGrupe: ['početnik', 'soba bez sunca'],
    datumProizvodnje: '2026-03-14',
    cena: 1290,
    spec: { svetlo: 2, voda: 1, temperatura: '15–30 °C', visina: '50–70 cm' },
    recenzije: [
      { autor: 'Nikola P.', datum: '2026-05-02', ocena: 5, tekst: 'Stoji u ćošku bez prozora već dva meseca i izgleda isto kao prvog dana.' },
      { autor: 'Jelena M.', datum: '2026-06-11', ocena: 4, tekst: 'Zaboravila sam da je zalijem tri nedelje, nije joj ništa.' },
      { autor: 'Stefan R.', datum: '2026-07-19', ocena: 5, tekst: 'Prava biljka za kancelariju bez ikakvog održavanja.' },
    ],
  },
  {
    id: 2,
    sifra: 'ZMK-02',
    naziv: 'Zamioculcas',
    opis: 'Procesor koji se ne greje: sjajno, tamnozeleno lišće na debelim stabljikama koje čuvaju vodu (običnim jezikom: biljka koja prašta i sencu i zaboravljeno zalivanje).',
    sadnja: 'Posaditi u široku saksiju sa propusnom zemljom. Podzemni deo je mesnat, pa ga ne zakopavati prejako.',
    nega: ['Zaliti na 2–3 nedelje, tek kad je zemlja suva.', 'Ne ostavljati vodu u tacni.', 'Lišće povremeno obrisati krpom.'],
    tipovi: ['sobna', 'tropsko', 'malo svetla', 'retko zalivanje'],
    ciljneGrupe: ['kancelarija', 'soba bez sunca'],
    datumProizvodnje: '2025-11-08',
    cena: 2650,
    spec: { svetlo: 2, voda: 1, temperatura: '16–28 °C', visina: '60–90 cm' },
    recenzije: [
      { autor: 'Marija K.', datum: '2025-12-20', ocena: 3, tekst: 'Veliki sjajan list, ali posle premeštanja u kancelariju sa neonskim svetlom je požuteo.' },
      { autor: 'Dragan V.', datum: '2026-02-03', ocena: 3, tekst: 'Skuplja je nego što vredi, raste veoma sporo.' },
    ],
  },
  {
    id: 3,
    sifra: 'PTS-03',
    naziv: 'Poto',
    opis: 'Kabl koji se sam provlači: duge zelene vitice koje vise sa police ili monitora (običnim jezikom: puzavica koja brzo raste i lako se razmnožava).',
    sadnja: 'Posaditi u običnu zemlju za sobno bilje. Vitice se mogu pustiti da vise ili se vode uz štap.',
    nega: ['Zaliti kad se gornji sloj zemlje osuši, otprilike jednom nedeljno.', 'Orezati duge vitice, a odsečke zakoreniti u čaši vode.'],
    tipovi: ['sobna', 'tropsko', 'malo svetla'],
    ciljneGrupe: ['početnik', 'kancelarija'],
    datumProizvodnje: '2026-01-25',
    cena: 790,
    spec: { svetlo: 2, voda: 3, temperatura: '15–30 °C', visina: '30 cm–2 m' },
    recenzije: [
      { autor: 'Luka D.', datum: '2026-03-08', ocena: 5, tekst: 'Visi sa police iznad monitora i raste kao lud.' },
      { autor: 'Ana S.', datum: '2026-04-14', ocena: 4, tekst: 'Lako se razmnožava, već imam tri saksije.' },
      { autor: 'Milan T.', datum: '2026-05-30', ocena: 4, tekst: 'Dobra za početnike, oprašta greške.' },
    ],
  },
  {
    id: 4,
    sifra: 'ALV-04',
    naziv: 'Aloja vera',
    opis: 'Rezervna baterija: mesnato lišće puno vode za duge periode bez zalivanja (običnim jezikom: sukulent kome prija suv vazduh i sunčan prozor).',
    sadnja: 'Posaditi u saksiju od gline sa zemljom za kaktuse; glina odvodi višak vlage.',
    nega: ['Zaliti jednom u dve nedelje, a zimi jednom mesečno.', 'Držati na svetlom prozoru; izbegavati hladan promaj.'],
    tipovi: ['sobna', 'suv vazduh', 'retko zalivanje'],
    ciljneGrupe: ['početnik', 'poklon'],
    datumProizvodnje: '2026-02-17',
    cena: 690,
    spec: { svetlo: 4, voda: 2, temperatura: '13–30 °C', visina: '30–40 cm' },
    recenzije: [
      { autor: 'Sara B.', datum: '2026-04-02', ocena: 4, tekst: 'Prelepa i prija joj radijator pored kog stoji.' },
      { autor: 'Vuk L.', datum: '2026-05-21', ocena: 5, tekst: 'Poklonio sam je drugaru koji nikad nije imao biljku, živa je.' },
    ],
  },
  {
    id: 5,
    sifra: 'HVR-05',
    naziv: 'Havortija',
    opis: 'Mikrokontroler među biljkama: mala rozeta debelog lišća sa belim prugama koja staje u šaku (običnim jezikom: sitan sukulent za svaki sto).',
    sadnja: 'Posaditi u plitku saksiju sa peskovitom zemljom. Ne zasipati rozetu zemljom.',
    nega: ['Zaliti na 2–3 nedelje, posle potpunog sušenja zemlje.', 'Ne držati na jakom podnevnom suncu.'],
    tipovi: ['sobna', 'suv vazduh', 'malo svetla', 'retko zalivanje'],
    ciljneGrupe: ['kancelarija', 'početnik'],
    datumProizvodnje: '2026-04-09',
    cena: 590,
    spec: { svetlo: 3, voda: 1, temperatura: '10–30 °C', visina: '8–15 cm' },
    recenzije: [
      { autor: 'Petar N.', datum: '2026-05-18', ocena: 5, tekst: 'Staje pored tastature i ne zauzima mesto.' },
      { autor: 'Katarina Đ.', datum: '2026-06-27', ocena: 4, tekst: 'Mala, simpatična, za tu cenu odlična.' },
    ],
  },
  {
    id: 6,
    sifra: 'MML-06',
    naziv: 'Mamilarija',
    opis: 'Ježasti hladnjak: okrugao kaktus prekriven sitnim bodljama koji ume da procveta u prstenu cvetova (običnim jezikom: kaktus koji traži najmanje pažnje).',
    sadnja: 'Posaditi u glinenu saksiju sa mešavinom peska i zemlje za kaktuse.',
    nega: ['Zaliti jednom u 3–4 nedelje preko leta, zimi gotovo nikako.', 'Držati na sunčanom prozoru.'],
    tipovi: ['sobna', 'suv vazduh', 'retko zalivanje'],
    ciljneGrupe: ['početnik', 'poklon'],
    datumProizvodnje: '2025-10-30',
    cena: 940,
    spec: { svetlo: 5, voda: 1, temperatura: '8–32 °C', visina: '10–15 cm' },
    recenzije: [
      { autor: 'Ivana Z.', datum: '2025-12-12', ocena: 4, tekst: 'Procvetala je već u decembru, bila sam oduševljena.' },
      { autor: 'Bojan F.', datum: '2026-01-29', ocena: 5, tekst: 'Zalivam je kad se setim, i dalje živi.' },
    ],
  },
  {
    id: 7,
    sifra: 'LVN-07',
    naziv: 'Lavanda',
    opis: 'Mirisni hladnjak za baštu: sivozeleni žbun sa ljubičastim cvetovima koji privlače pčele (običnim jezikom: baštenska biljka koja voli sunce i dobro se suši).',
    sadnja: 'Saditi na sunčano mesto sa propusnom zemljom, na razmaku od oko 40 cm.',
    nega: ['Zalivati umereno, samo u sušnim periodima.', 'Posle cvetanja orezati do trećine visine.'],
    tipovi: ['baštenska', 'sezonska'],
    ciljneGrupe: ['iskusan', 'poklon'],
    datumProizvodnje: '2026-04-01',
    cena: 890,
    spec: { svetlo: 5, voda: 2, temperatura: '-15–35 °C', visina: '40–60 cm' },
    recenzije: [
      { autor: 'Mirjana C.', datum: '2026-06-05', ocena: 4, tekst: 'Cela terasa miriše, pčele su stalno na njoj.' },
      { autor: 'Dejan A.', datum: '2026-07-14', ocena: 3, tekst: 'Zahteva mnogo sunca, na terasi sa senkom mi je uvenula.' },
    ],
  },
  {
    id: 8,
    sifra: 'RZM-08',
    naziv: 'Ruzmarin',
    opis: 'Zeleni zaštitni softver: žbun igličastog lišća jakog mirisa koji se koristi i u kuhinji (običnim jezikom: baštenska začinska biljka).',
    sadnja: 'Saditi na sunčano mesto u peskovitu zemlju; može i u veću saksiju na terasi.',
    nega: ['Zaliti kad se zemlja osuši, otprilike jednom nedeljno.', 'Redovno kratiti grančice, to ga čini gušćim.'],
    tipovi: ['baštenska', 'sezonska'],
    ciljneGrupe: ['iskusan', 'poklon'],
    datumProizvodnje: '2026-03-02',
    cena: 1150,
    spec: { svetlo: 5, voda: 3, temperatura: '-10–35 °C', visina: '60–100 cm' },
    recenzije: [
      { autor: 'Aleksandar G.', datum: '2026-05-10', ocena: 5, tekst: 'Mirisna biljka, koristim je u kuhinji svaki dan.' },
      { autor: 'Tamara O.', datum: '2026-06-22', ocena: 4, tekst: 'Dobro raste na terasi, samo traži mnogo sunca.' },
      { autor: 'Nemanja I.', datum: '2026-08-08', ocena: 4, tekst: 'Preživela je i vrelo leto.' },
    ],
  },
  {
    id: 9,
    sifra: 'SPT-09',
    naziv: 'Spatifilum',
    opis: 'Indikator zdravlja: tamnozelene liske i bela cvast, a lišće klone kad je žedna (običnim jezikom: mirovni cvet, biljka koja sama javlja kad treba zalivanje).',
    sadnja: 'Posaditi u bogatu, rastresitu zemlju za sobno bilje i redovno prihranjivati.',
    nega: ['Zaliti čim lišće počne da klone, otprilike dvaput nedeljno.', 'Povremeno poprskati lišće vodom.', 'Držati dalje od direktnog sunca.'],
    tipovi: ['sobna', 'tropsko', 'malo svetla'],
    ciljneGrupe: ['kancelarija', 'soba bez sunca', 'poklon'],
    datumProizvodnje: '2026-02-05',
    cena: 1390,
    spec: { svetlo: 2, voda: 4, temperatura: '18–28 °C', visina: '40–60 cm' },
    recenzije: [
      { autor: 'Sofija M.', datum: '2026-03-21', ocena: 5, tekst: 'Čim klone, znam da je vreme za zalivanje. Preko noći se oporavi.' },
      { autor: 'Uroš Š.', datum: '2026-04-30', ocena: 4, tekst: 'Divno cveta i u kancelariji bez prozora.' },
    ],
  },
  {
    id: 10,
    sifra: 'RZC-10',
    naziv: 'Tulipani (rezano cveće)',
    opis: 'Privremeni uređaj: buket od deset sveže ubranih tulipana, bez korena i saksije (običnim jezikom: rezano cveće koje stoji u vazi desetak dana).',
    sadnja: 'Ne sadi se. Stabljike iseći pod kosim uglom i staviti u vazu sa hladnom vodom.',
    nega: ['Menjati vodu svakog dana.', 'Držati dalje od radijatora i sunca.', 'Odstraniti uvelo cveće.'],
    tipovi: ['rezano cveće', 'sezonska'],
    ciljneGrupe: ['poklon'],
    datumProizvodnje: '2026-03-20',
    cena: 1490,
    spec: { svetlo: 3, voda: 5, temperatura: '10–20 °C', visina: '35–45 cm' },
    recenzije: [
      { autor: 'Jovana R.', datum: '2026-03-25', ocena: 4, tekst: 'Lep buket, stigao svež i izdržao skoro dve nedelje.' },
      { autor: 'Filip K.', datum: '2026-04-02', ocena: 2, tekst: 'Kupljen kao poklon za rođendan, ali su uvenuli posle četiri dana.' },
    ],
  },
  {
    id: 11,
    sifra: 'ORH-11',
    naziv: 'Orhideja Falenopsis',
    opis: 'Vrhunski model: duge grane sa velikim cvetovima koji traju mesecima (običnim jezikom: orhideja koja se zaliva potapanjem korena).',
    sadnja: 'Posaditi u providnu saksiju sa korom drveta, ne u običnu zemlju.',
    nega: ['Potopiti koren u vodu na 10 minuta jednom nedeljno.', 'Držati na svetlom mestu bez direktnog sunca.', 'Posle cvetanja odseći osušenu stabljiku.'],
    tipovi: ['sobna', 'tropsko'],
    ciljneGrupe: ['poklon', 'iskusan'],
    datumProizvodnje: '2025-12-12',
    cena: 2790,
    spec: { svetlo: 3, voda: 3, temperatura: '18–27 °C', visina: '40–60 cm' },
    recenzije: [
      { autor: 'Biljana V.', datum: '2026-02-14', ocena: 5, tekst: 'Cveta već tri meseca, kolege se bunile što je stalno gledam.' },
      { autor: 'Rade S.', datum: '2026-03-18', ocena: 3, tekst: 'Zahtevnija nego što piše u opisu, cvetovi su mi opali posle mesec dana.' },
    ],
  },
  {
    id: 12,
    sifra: 'FKS-12',
    naziv: 'Fikus elastika',
    opis: 'Veliki ekran na stalku: krupno, kožasto, tamnozeleno lišće koje je skoro kao ukras sobe (običnim jezikom: sobno drvo koje voli svetlo i redovno brisanje lišća).',
    sadnja: 'Posaditi u veliku saksiju sa bogatom zemljom; presađivati na dve godine.',
    nega: ['Zaliti kad se gornjih nekoliko centimetara zemlje osuši, oko jednom nedeljno.', 'Brisati lišće vlažnom krpom.', 'Ne pomerati često sa mesta.'],
    tipovi: ['sobna', 'tropsko'],
    ciljneGrupe: ['kancelarija', 'poklon'],
    datumProizvodnje: '2025-09-18',
    cena: 2990,
    spec: { svetlo: 4, voda: 3, temperatura: '16–28 °C', visina: '80–120 cm' },
    recenzije: [
      { autor: 'Miloš T.', datum: '2025-11-05', ocena: 5, tekst: 'Preuredio sam kancelariju oko ove biljke, izgleda sjajno.' },
      { autor: 'Dunja L.', datum: '2026-01-17', ocena: 4, tekst: 'Veliki list, traži svetlo, ali vredi.' },
      { autor: 'Pavle H.', datum: '2026-03-03', ocena: 5, tekst: 'Raste brzo, već mi je dosegla plafon.' },
    ],
  },
]

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovo je katalog od 12 biljaka, svaka predstavljena kao hardverska komponenta, sa specifikacijom i
 * recenzijama. AI ih je generisao, a opisi i recenzije su izmišljeni za prototip. U Zadatku 3
 * ispravljena je nega Havortije i Tulipana i recenzija Mamilarije, a kasnije ocene i tekstovi
 * nekoliko recenzija. Treba da razumem tip Biljka i kako nivoi svetla i vode (1 do 5) hrane filtere
 * i merače. Moram da proverim da su svi podaci dosledni i da se mogu opravdati kao izmišljeni.
 */
