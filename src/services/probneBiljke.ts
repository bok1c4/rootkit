/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/03-zadatak2-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 2 prema planu; pregleda ga AI
 *     pregledač. Probne biljke za testove; koriste ih i testovi kasnijih zadataka.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import type { Biljka } from '../models/modeli.ts'

// Tri probne biljke za testove (nisu deo kataloga). Id-jevi: A=1, B=2, C=3.
export const A: Biljka = {
  id: 1,
  sifra: 'TST-01',
  naziv: 'Sansevierija',
  opis: 'Uspravno lišće, jako otporna biljka.',
  sadnja: 'Posaditi u laganu zemlju.',
  nega: ['Zaliti jednom nedeljno.'],
  tipovi: ['sobna', 'malo svetla'],
  ciljneGrupe: ['početnik'],
  datumProizvodnje: '2026-09-12',
  cena: 1290,
  spec: { svetlo: 2, voda: 2, temperatura: '15–30 °C', visina: '60 cm' },
  recenzije: [
    { autor: 'Ana P.', datum: '2026-10-01', ocena: 5, tekst: 'Super, raste pored kućišta.' },
    { autor: 'Marko J.', datum: '2026-10-05', ocena: 4, tekst: 'Lepa biljka.' },
  ],
}

export const B: Biljka = {
  id: 2,
  sifra: 'TST-02',
  naziv: 'Lavanda',
  opis: 'Mirisna baštenska biljka.',
  sadnja: 'Saditi na sunčano mesto.',
  nega: ['Orezati posle cvetanja.'],
  tipovi: ['baštenska'],
  ciljneGrupe: ['iskusan'],
  datumProizvodnje: '2026-04-01',
  cena: 890,
  spec: { svetlo: 5, voda: 2, temperatura: '5–30 °C', visina: '50 cm' },
  recenzije: [{ autor: 'Ivan S.', datum: '2026-05-01', ocena: 3, tekst: 'Prosečno.' }],
}

export const C: Biljka = {
  id: 3,
  sifra: 'TST-03',
  naziv: 'Kaktus',
  opis: 'Mali kaktus za sto.',
  sadnja: 'Posaditi u peskovitu zemlju.',
  nega: ['Sipati malo vode jednom mesečno.'],
  tipovi: ['sobna', 'retko zalivanje'],
  ciljneGrupe: ['poklon'],
  datumProizvodnje: '2025-11-20',
  cena: 2600,
  spec: { svetlo: 4, voda: 1, temperatura: '10–35 °C', visina: '20 cm' },
  recenzije: [],
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovde su tri probne biljke A, B i C koje koriste testovi, a nisu deo kataloga. AI ih je napisao u
 * Zadatku 2 i testovi kasnijih zadataka ih dele. Treba da razumem zašto testovi koriste svoje
 * podatke: rezultat testa ne sme da zavisi od toga da li neko izmeni pravi katalog. Biljka A ima
 * cenu 1290 i dve recenzije, pa se na njoj lako proverava prosek. Pre odbrane treba da znam koji
 * test koristi koju biljku.
 */
