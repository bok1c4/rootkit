### Zadatak 9: Panel agenta

**Fajlovi:** `src/components/agent/Panel.tsx`, `Poruka.tsx`, `Podesavanja.tsx`, `agent.css`; `src/stanje/Agent.tsx`; izmene `Zaglavlje.tsx`, `BiljkaStrana.tsx`, `Pocetna.tsx`, `App.tsx`.

- [ ] Panel sa desne strane, stil pravca A (tamna podloga, font fiksne širine, `sudo>` ispred poruka agenta, `$` ispred korisnikovih). Otvara se dugmetom sudo u zaglavlju, sa „Pitaj sudo” i prečicom Ctrl+K; zatvara se dugmetom i tasterom Escape; fokus ide u polje za unos pri otvaranju i vraća se na dugme pri zatvaranju. Sadržaj stranice ostaje upotrebljiv dok je panel otvoren.
- [ ] Razgovor (poruke i `StanjeAgenta`) živi u kontekstu `Agent.tsx`: preživljava prelazak između stranica i prijavu, gubi se osvežavanjem i na „Vrati demo podatke”. Prvo otvaranje prikazuje `pozdrav()`.
- [ ] Prilog `plant_list`: kartice u poruci sa svim podacima iz odgovora i linkom „otvori biljku” na `/biljka/:id` (panel ostaje otvoren). `create_order`: poziva `rezervisi` iz stanja i prikazuje potvrdu sa linkom „Otvori korpu”. `login_required`: link „Prijavi se”; posle prijave sudo sam nastavlja od potvrde.
- [ ] Brzi odgovori kao dugmad ispod poslednje poruke; klik šalje taj tekst. Novi odgovor pomera prikaz na dno; oblast poruka ima `aria-live="polite"`. Dok se čeka Ollama: „sudo razmišlja…” i onemogućeno slanje.
- [ ] Podešavanja (zupčanik u panelu): prekidač „Koristi Ollamu”, polja adresa (podrazumevano `http://localhost:11434`) i model (bez podrazumevane vrednosti; prekidač se ne može uključiti dok je prazno); čuva se u `localStorage` pod `rootkit_ollama`; uz prekidač objašnjenje da se tada poruke šalju tom serveru. `upozorenje` se prikazuje jednom, kao sistemska poruka.
- [ ] Commit.

**Provera u pregledaču:** pretraga po svakom od 7 kriterijuma kroz razgovor, i kucanjem i brzim odgovorima; link otvara biljku; naručivanje kao prijavljen i kao gost; panel radi na svih 7 stranica; cela radnja samo tastaturom.

---

