/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/05-zadatak3-izvrsilac.md, ai-log/07-zadatak3-ispravka1.md,
 *     ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 3 prema planu; pregleda ga AI
 *     pregledač. Ispravljeno posle pregleda: polja se čuvaju očišćena od razmaka, prijava trimuje
 *     korisničko ime, korisničko ime se ne može menjati u profilu. Zadatak 12: validacija vraća
 *     ključeve grešaka, a ne rečenice.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled je našao da se korisničko ime čuvalo sa razmacima
 *     ("ana " se registruje, a "ana" ne može da se prijavi) i da je izmena imena u profilu kvarila
 *     vezu sa rezervacijama; ispravljeno; sitno, nije ispravljeno: email „a@@b.c” i telefon
 *     „+++++123456” prolaze proveru.
 */

import type { Korisnik } from '../models/modeli.ts'

type Greske = Record<string, string>
type Rezultat = { ok: true; korisnici: Korisnik[] } | { ok: false; greske: Greske }

// Proverava profil. Vraća objekat polje → KLJUČ greške (npr. „emailOblik”); tekst ključa je u rečniku (i18n), pa se prikazuje na izabranom jeziku. Prazan objekat znači da je sve ispravno.
// staroIme: trenutno korisničko ime pri izmeni profila (ono sme da ostane isto).
export function validirajKorisnika(k: Korisnik, postojeci: Korisnik[], staroIme?: string): Greske {
  const greske: Greske = {}

  if (k.ime.trim() === '') greske.ime = 'imeObavezno'
  if (k.prezime.trim() === '') greske.prezime = 'prezimeObavezno'
  if (k.adresa.trim() === '') greske.adresa = 'adresaObavezna'

  const email = k.email.trim()
  const at = email.indexOf('@')
  const tacka = email.indexOf('.', at)
  if (email === '') greske.email = 'emailPrazan'
  else if (at < 1 || tacka < at + 2 || tacka === email.length - 1) {
    greske.email = 'emailOblik'
  }

  const cifre = k.telefon.replace(/[^0-9]/g, '').length
  if (k.telefon.trim() === '') greske.telefon = 'telefonPrazan'
  else if (/[^0-9 +/-]/.test(k.telefon) || cifre < 6) {
    greske.telefon = 'telefonOblik'
  }

  if (k.omiljeneVrste.length === 0) greske.omiljeneVrste = 'vrsteObavezne'

  const ime = k.korisnickoIme.trim()
  if (ime === '') greske.korisnickoIme = 'korisnickoImePrazno'
  else if (ime !== staroIme && postojeci.some((p) => p.korisnickoIme === ime)) {
    greske.korisnickoIme = 'korisnickoImeZauzeto'
  }

  if (k.lozinka.trim() === '') greske.lozinka = 'lozinkaPrazna'
  else if (k.lozinka.length < 6) greske.lozinka = 'lozinkaKratka'

  return greske
}

// Tekstualna polja se čuvaju bez razmaka na krajevima (lozinka se ne menja).
function ocisti(k: Korisnik): Korisnik {
  return {
    ...k,
    ime: k.ime.trim(),
    prezime: k.prezime.trim(),
    email: k.email.trim(),
    telefon: k.telefon.trim(),
    adresa: k.adresa.trim(),
    korisnickoIme: k.korisnickoIme.trim(),
  }
}

export function registruj(korisnici: Korisnik[], novi: Korisnik): Rezultat {
  const greske = validirajKorisnika(novi, korisnici)
  if (Object.keys(greske).length > 0) return { ok: false, greske }
  return { ok: true, korisnici: [...korisnici, ocisti(novi)] }
}

// Vraća korisnika ako se ime i lozinka poklapaju, inače null.
export function prijavi(korisnici: Korisnik[], korisnickoIme: string, lozinka: string): Korisnik | null {
  return korisnici.find((k) => k.korisnickoIme === korisnickoIme.trim() && k.lozinka === lozinka) ?? null
}

// Zamenjuje korisnika sa datim korisničkim imenom izmenjenim podacima. Korisničko ime se ne menja (na njega se vezuju rezervacije i prijava).
export function izmeniProfil(korisnici: Korisnik[], korisnickoIme: string, izmene: Korisnik): Rezultat {
  if (!korisnici.some((k) => k.korisnickoIme === korisnickoIme)) {
    return { ok: false, greske: { korisnickoIme: 'korisnikNijePronadjen' } }
  }
  if (izmene.korisnickoIme.trim() !== korisnickoIme) {
    return { ok: false, greske: { korisnickoIme: 'korisnickoImeSeNeMenja' } }
  }
  const greske = validirajKorisnika(izmene, korisnici, korisnickoIme)
  if (Object.keys(greske).length > 0) return { ok: false, greske }
  return { ok: true, korisnici: korisnici.map((k) => (k.korisnickoIme === korisnickoIme ? ocisti(izmene) : k)) }
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovde su čiste funkcije za korisnike: validacija, registracija, prijava i izmena profila. Pregled
 * je našao da se korisničko ime čuvalo sa razmacima i da izmena imena u profilu kvari vezu sa
 * rezervacijama, pa se polja čiste i ime se ne menja. Treba da razumem da validirajKorisnika vraća
 * ključeve grešaka, a ne rečenice, pa rečnik bira jezik. Poznato je da email „a@@b.c” i telefon
 * „+++++123456” prolaze proveru, što treba da popravim ili obrazložim.
 */
