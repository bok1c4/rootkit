/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/05-zadatak3-izvrsilac.md, ai-log/07-zadatak3-ispravka1.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 3 prema planu; pregleda ga AI pregledač. Ispravljeno posle pregleda: polja se čuvaju očišćena od razmaka, prijava trimuje korisničko ime, korisničko ime se ne može menjati u profilu.
 * (4) Uočena ograničenja ili greške: pregled je našao da se korisničko ime čuvalo sa razmacima ("ana " se registruje, a "ana" ne može da se prijavi) i da je izmena imena u profilu kvarila vezu sa rezervacijama; ispravljeno; sitno, nije ispravljeno: email „a@@b.c” i telefon „+++++123456” prolaze proveru.
 */

import type { Korisnik } from '../models/modeli.ts'

type Greske = Record<string, string>
type Rezultat = { ok: true; korisnici: Korisnik[] } | { ok: false; greske: Greske }

// Proverava profil. Vraća objekat polje → poruka; prazan objekat znači da je sve ispravno.
// staroIme: trenutno korisničko ime pri izmeni profila (ono sme da ostane isto).
export function validirajKorisnika(k: Korisnik, postojeci: Korisnik[], staroIme?: string): Greske {
  const greske: Greske = {}

  if (k.ime.trim() === '') greske.ime = 'Unesite ime.'
  if (k.prezime.trim() === '') greske.prezime = 'Unesite prezime.'
  if (k.adresa.trim() === '') greske.adresa = 'Unesite adresu, na primer „Ulica 1, Beograd”.'

  const email = k.email.trim()
  const at = email.indexOf('@')
  const tacka = email.indexOf('.', at)
  if (email === '') greske.email = 'Unesite email u obliku ime@domen.rs.'
  else if (at < 1 || tacka < at + 2 || tacka === email.length - 1) {
    greske.email = 'Email nije ispravan. Unesite ga u obliku ime@domen.rs.'
  }

  const cifre = k.telefon.replace(/[^0-9]/g, '').length
  if (k.telefon.trim() === '') greske.telefon = 'Unesite telefon, na primer 064 123 4567.'
  else if (/[^0-9 +/-]/.test(k.telefon) || cifre < 6) {
    greske.telefon = 'Telefon mora imati najmanje 6 cifara (dozvoljeni su razmaci, +, / i -).'
  }

  if (k.omiljeneVrste.length === 0) greske.omiljeneVrste = 'Izaberite bar jednu omiljenu vrstu.'

  const ime = k.korisnickoIme.trim()
  if (ime === '') greske.korisnickoIme = 'Unesite korisničko ime.'
  else if (ime !== staroIme && postojeci.some((p) => p.korisnickoIme === ime)) {
    greske.korisnickoIme = 'To korisničko ime je zauzeto. Izaberite drugo.'
  }

  if (k.lozinka.trim() === '') greske.lozinka = 'Unesite lozinku od najmanje 6 znakova.'
  else if (k.lozinka.length < 6) greske.lozinka = 'Lozinka je prekratka. Unesite najmanje 6 znakova.'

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
    return { ok: false, greske: { korisnickoIme: 'Korisnik nije pronađen. Prijavite se ponovo.' } }
  }
  if (izmene.korisnickoIme.trim() !== korisnickoIme) {
    return { ok: false, greske: { korisnickoIme: 'Korisničko ime se ne može menjati.' } }
  }
  const greske = validirajKorisnika(izmene, korisnici, korisnickoIme)
  if (Object.keys(greske).length > 0) return { ok: false, greske }
  return { ok: true, korisnici: korisnici.map((k) => (k.korisnickoIme === korisnickoIme ? ocisti(izmene) : k)) }
}

/* REFLEKSIJA (autor, 50–100 reči): */
