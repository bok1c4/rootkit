/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/35-zadatak10-izvrsilac.md, ai-log/37-zadatak10-ispravka1.md,
 *     ai-log/42-zadatak11-izvrsilac.md, ai-log/50-zadatak14-izvrsilac.md,
 *     ai-log/52-zadatak14-ispravka1.md, ai-log/56-zavrsni-2-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Skriptu je generisao AI izvršilac u Zadatku 10 prema planu (odluka R11:
 *     samo Node, bez npm paketa); pregleda je AI pregledač. Pokretanje i izgled snimaka proverio je
 *     izvršilac gledanjem svakog PNG fajla. Ispravka Zadatka 10: greške gradnje su vidljive,
 *     putanja do Chrome-a se može zadati promenljivom CHROME_PUTANJA. Zadatak 11: stranice se
 *     snimaju sa zatvorenim panelom sudo (sessionStorage), a sudo snimci ga otvaraju; nije ponovo
 *     pokrenuto. Zadatak 14: tekstovi dugmadi i polja dolaze iz rečnika interfejsa (src/i18n, Node
 *     26 čita .ts direktno), pa skripta radi na oba jezika; dodati snimci na engleskom (21, 22 i
 *     docs/snimci/en/) i provera čiste konzole (Runtime.consoleAPICalled, Runtime.exceptionThrown,
 *     Log.entryAdded) na svim stranicama oba jezika. Drugi završni pregled (R39): osnovna adresa
 *     uključuje /rootkit.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: skripta zavisi od ključeva rečnika (ako se ključ preimenuje,
 *     treba je ažurirati), od Node-a koji čita .ts fajlove i od putanje do instaliranog Chrome-a.
 */

// Pravi 22 snimka ekrana u docs/snimci/ i 3 engleska u docs/snimci/en/, pa proverava da konzola ostaje čista na svim stranicama oba jezika. Koristi samo ugrađene module Node-a:
// pokreće `vite preview`, pokreće Chrome bez prozora i razgovara sa njim preko DevTools protokola (WebSocket).
// Pokretanje: npm run snimci

import { spawn, execSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

// Tekstovi dugmadi i polja se traže u istim rečnicima koje koristi aplikacija (Node 26 izvršava .ts fajlove).
import { recnici, agentRecnici } from '../src/i18n/index.ts'

const KOREN = join(dirname(fileURLToPath(import.meta.url)), '..')
const IZLAZ = join(KOREN, 'docs', 'snimci')
const IZLAZ_EN = join(IZLAZ, 'en')
const CHROME = process.env.CHROME_PUTANJA ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const SERVER_PORT = 4173
const CHROME_PORT = 9223
const OSNOVA = `http://localhost:${SERVER_PORT}/rootkit` // aplikacija je izgrađena za /rootkit/ (Vite base)
const SIRINA = 1280
const VISINA = 900

const cekaj = (ms) => new Promise((r) => setTimeout(r, ms))

// Zaustavlja proces i sve što je on pokrenuo (na Windowsu ne postoji „kill grupe”).
function ubij(proces) {
  if (!proces?.pid) return
  try {
    execSync(`taskkill /pid ${proces.pid} /T /F`, { stdio: 'ignore' })
  } catch {
    // proces je već završen
  }
}

async function cekajServer(url, pokusaja = 60) {
  for (let i = 0; i < pokusaja; i++) {
    try {
      const r = await fetch(url)
      if (r.ok) return r
    } catch {
      // još ne radi
    }
    await cekaj(500)
  }
  throw new Error(`Server ne odgovara: ${url}`)
}

// ---------- DevTools protokol ----------

async function poveziSe(wsUrl) {
  const ws = new WebSocket(wsUrl)
  await new Promise((resolve, reject) => {
    ws.onopen = resolve
    ws.onerror = reject
  })
  let brojac = 0
  const cekaju = new Map()
  const slusaoci = []
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data)
    if (d.id && cekaju.has(d.id)) {
      const { resolve, reject } = cekaju.get(d.id)
      cekaju.delete(d.id)
      if (d.error) reject(new Error(`${d.error.message}`))
      else resolve(d.result)
    } else if (d.method) {
      slusaoci.forEach((s) => s(d))
    }
  }
  const posalji = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      const id = ++brojac
      cekaju.set(id, { resolve, reject })
      ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }))
    })
  return { posalji, slusaoci, zatvori: () => ws.close() }
}

// Pomoćne funkcije koje se ubacuju ispred svakog izraza izvršenog u stranici.
const POMOCNE = `
const norm = (s) => s.replace(/\\s+/g, ' ').trim();
const vidljiv = (e) => !!(e.offsetParent || e.getClientRects().length);
const koren = (sel) => (sel ? document.querySelector(sel) : document) ?? document;
const nadji = (tekst, sel = 'button,a', k = document) =>
  [...k.querySelectorAll(sel)].filter(vidljiv).find((e) => norm(e.textContent).startsWith(tekst));
const postavi = (el, v) => {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype
    : el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
  el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }));
};
const poOznaci = (tekst, k = document) =>
  [...k.querySelectorAll('label')].find((l) => norm(l.textContent) === tekst);
`

async function pokreni() {
  mkdirSync(IZLAZ_EN, { recursive: true })
  const profil = mkdtempSync(join(tmpdir(), 'rootkit-chrome-'))
  let server
  let chrome
  let veza
  try {
    if (!existsSync(CHROME)) throw new Error(`Chrome nije nađen: ${CHROME}`)

    console.log('Gradim aplikaciju…')
    execSync('npm run build', { cwd: KOREN, stdio: 'inherit' })
    server = spawn(`npx vite preview --port ${SERVER_PORT} --strictPort`, {
      cwd: KOREN,
      stdio: 'ignore',
      shell: true,
    })
    await cekajServer(`${OSNOVA}/`)

    chrome = spawn(
      CHROME,
      [
        '--headless=new',
        `--remote-debugging-port=${CHROME_PORT}`,
        `--user-data-dir=${profil}`,
        `--window-size=${SIRINA},${VISINA}`,
        '--no-first-run',
        '--disable-gpu',
        'about:blank',
      ],
      { stdio: 'ignore' },
    )
    const info = await (await cekajServer(`http://localhost:${CHROME_PORT}/json/version`)).json()
    veza = await poveziSe(info.webSocketDebuggerUrl)
    const { targetId } = await veza.posalji('Target.createTarget', { url: 'about:blank' })
    const { sessionId } = await veza.posalji('Target.attachToTarget', { targetId, flatten: true })
    const cdp = (m, p) => veza.posalji(m, p, sessionId)
    await cdp('Page.enable')
    await cdp('Runtime.enable')
    await cdp('Log.enable')
    // Sve greške iz konzole stranice, sa oznakom gde je nastala (vidi `kontekst`).
    const greske = []
    let kontekst = ''
    veza.slusaoci.push((d) => {
      if (d.sessionId !== sessionId) return
      if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') greske.push(`${kontekst}: console.error ${d.params.args.map((a) => a.value ?? a.description).join(' ')}`)
      if (d.method === 'Runtime.exceptionThrown') greske.push(`${kontekst}: izuzetak ${d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text}`)
      if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') greske.push(`${kontekst}: ${d.params.entry.text} ${d.params.entry.url ?? ''}`)
    })
    await cdp('Emulation.setScrollbarsHidden', { hidden: true }) // bez traka za klizanje na snimcima

    // ---------- radnje nad stranicom ----------

    // Izvršava izraz u stranici; ako vrati { greska }, prekida skriptu sa porukom.
    async function ev(izraz) {
      const r = await cdp('Runtime.evaluate', {
        expression: `(async () => { ${POMOCNE} ${izraz} })()`,
        awaitPromise: true,
        returnByValue: true,
      })
      if (r.exceptionDetails) throw new Error(`Greška u stranici: ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}\n${izraz}`)
      const v = r.result.value
      if (v && typeof v === 'object' && v.greska) throw new Error(`${v.greska}\n${izraz}`)
      return v
    }

    async function idi(putanja) {
      kontekst = `${J} ${putanja}`
      const ucitano = new Promise((resolve) => {
        const s = (d) => {
          if (d.method === 'Page.loadEventFired' && d.sessionId === sessionId) {
            veza.slusaoci.splice(veza.slusaoci.indexOf(s), 1)
            resolve()
          }
        }
        veza.slusaoci.push(s)
      })
      await cdp('Page.navigate', { url: OSNOVA + putanja })
      await ucitano
      for (let i = 0; i < 40; i++) {
        if (await ev(`return document.getElementById('root')?.children.length > 0`)) break
        await cekaj(100)
      }
      await cekaj(300)
    }

    // Jezik snimaka: 'sr' ili 'en'. Rečnici su isti kao u aplikaciji.
    let J = 'sr'
    const T = () => recnici[J]
    const A = () => agentRecnici[J]

    // Čisto stanje: obriše oba skladišta (aplikacija tada učitava demo podatke).
    // Panel sudo je podrazumevano otvoren, pa se pamti da je zatvoren: stranice se snimaju bez njega.
    async function reset() {
      await idi('/')
      await ev(`localStorage.clear(); sessionStorage.clear(); sessionStorage.setItem('rootkit_sudo_zatvoren', '1'); localStorage.setItem('rootkit_jezik', ${JSON.stringify(J)}); return true`)
      await idi('/')
    }

    // Otvara panel sudo samo ako je zatvoren (dugme sudo bi ga inače zatvorilo).
    async function otvoriSudo() {
      await ev(`const d = document.getElementById('sudo-dugme'); if (d.getAttribute('aria-expanded') !== 'true') d.click(); return true`)
      await cekaj(400)
    }

    const klikni = async (tekst, sel = 'button,a', koren = '') => {
      await ev(`const e = nadji(${JSON.stringify(tekst)}, ${JSON.stringify(sel)}, koren(${JSON.stringify(koren)}));
        if (!e) return { greska: 'Nema elementa: ' + ${JSON.stringify(tekst)} + ' u: ' + norm(document.body.innerText).slice(0, 400) };
        e.click(); return true`)
      await cekaj(400)
    }
    // Polje po tekstu oznake (tačno podudaranje) ili po kraju id-a ("sufiks:cenaDo").
    const upisi = async (polje, vrednost, koren = '') => {
      const nadjiPolje = polje.startsWith('#')
        ? `koren(${JSON.stringify(koren)}).querySelector('[id$="-${polje.slice(1)}"]')`
        : `(() => { const l = poOznaci(${JSON.stringify(polje)}, koren(${JSON.stringify(koren)})); return l && (l.control ?? l.querySelector('input,select,textarea')); })()`
      await ev(`const el = ${nadjiPolje}; if (!el) return { greska: 'Nema polja: ' + ${JSON.stringify(polje)} }; postavi(el, ${JSON.stringify(String(vrednost))}); return true`)
      await cekaj(100)
    }
    // Checkbox ili radio po tekstu oznake.
    const oznaci = async (tekst, koren = '') => {
      await ev(`const l = poOznaci(${JSON.stringify(tekst)}, koren(${JSON.stringify(koren)}));
        const el = l?.querySelector('input'); if (!el) return { greska: 'Nema izbora: ' + ${JSON.stringify(tekst)} }; el.click(); return true`)
      await cekaj(200)
    }

    async function snimi(ime, { puna = false, najvise = 1700 } = {}) {
      let visina = VISINA
      await cdp('Emulation.setDeviceMetricsOverride', { width: SIRINA, height: VISINA, deviceScaleFactor: 1, mobile: false })
      if (puna) {
        const sh = await ev(`return document.documentElement.scrollHeight`)
        visina = Math.min(Math.max(sh, VISINA), najvise)
        await cdp('Emulation.setDeviceMetricsOverride', { width: SIRINA, height: visina, deviceScaleFactor: 1, mobile: false })
        await cekaj(300)
      }
      const { data } = await cdp('Page.captureScreenshot', { format: 'png' })
      writeFileSync(join(IZLAZ, `${ime}.png`), Buffer.from(data, 'base64'))
      await cdp('Emulation.setDeviceMetricsOverride', { width: SIRINA, height: VISINA, deviceScaleFactor: 1, mobile: false })
      console.log(`  ${ime}.png (${SIRINA}×${visina})`)
    }

    // Prijava kroz sam interfejs: dugme „Popuni” pa „Prijavi se”.
    async function prijaviDemo() {
      await idi('/prijava')
      await ev(`const e = document.querySelector('button[aria-label="' + ${JSON.stringify(T().prijava.popuniNalog('demo'))} + '"]'); if (!e) return { greska: 'Nema dugmeta Popuni nalog demo' }; e.click(); return true`)
      await cekaj(200)
      await klikni(T().prijava.prijaviSe, 'button')
      await cekaj(500)
    }

    // Razgovor sa agentom: kuca poruku u polje i šalje.
    async function kazi(tekst) {
      await upisi(T().agent.poruka, tekst)
      await klikni(T().agent.posalji, 'button')
      for (let i = 0; i < 30; i++) {
        const radi = await ev(`return !!document.querySelector('.agent-ceka')`)
        if (!radi) break
        await cekaj(100)
      }
      await cekaj(500)
    }

    // Oznaka tipa „sobna” na jeziku snimaka (srpski: sobna, engleski: indoor).
    const sobna = () => T().oznakeTipova.sobna

    // Negativna kontrola slušača konzole (jednom): namerna greška na praznoj stranici mora biti uhvaćena, pa se zanemaruje.
    {
      kontekst = 'kontrola'
      await idi('/')
      const pre = greske.length
      await ev(`console.error('kontrola'); return true`)
      await cekaj(300)
      if (greske.length === pre) throw new Error('Slušač konzole nije uhvatio namernu grešku: provera konzole ne bi bila pouzdana.')
      greske.length = pre
      console.log('  kontrola slušača konzole: namerna greška je uhvaćena i zanemarena')
    }

    console.log('Snimam (srpski)…')

    // 01 početna
    await reset()
    await snimi('01-pocetna', { puna: true })

    // 02 katalog
    await idi('/katalog')
    await snimi('02-katalog', { puna: true, najvise: 1500 })

    // 03 katalog sa filterima: stvarne kontrole, pa „Primeni”
    await idi('/katalog')
    await oznaci(sobna())
    await upisi('#cenaDo', 1500)
    await upisi(T().filteri.minOcena, 4)
    await klikni(T().filteri.primeni, 'button')
    await snimi('03-katalog-filteri', { puna: true, najvise: 1500 })

    // 04 katalog bez rezultata
    await idi('/katalog')
    await upisi('#naziv', 'orhideja zlatna')
    await klikni(T().filteri.primeni, 'button')
    await snimi('04-katalog-bez-rezultata')

    // 05 biljka
    await idi('/biljka/1')
    await snimi('05-biljka', { puna: true, najvise: 1800 })

    // 06–07 dijalog rezervacije i obaveštenje (prijavljen demo korisnik; biljka 2 još nije u korpi)
    await prijaviDemo()
    await idi('/biljka/2')
    await klikni(T().biljka.rezervisi, 'button')
    await upisi(T().dijalozi.kolicina, 2, 'dialog[open]')
    await upisi(T().dijalozi.napomena, 'Ostaviti kod portira.', 'dialog[open]')
    await snimi('06-dijalog-rezervacije')
    await klikni(T().dijalozi.rezervisi, 'button', 'dialog[open]')
    await cekaj(300)
    await snimi('07-obavestenje-rezervacije')

    // 08 prijava: gost je kliknuo „Rezerviši”, pa je poslat na prijavu sa objašnjenjem (vidi se i lista demo naloga)
    await reset()
    await idi('/biljka/2')
    await klikni(T().biljka.rezervisi, 'button')
    await klikni(T().dijalozi.rezervisi, 'button', 'dialog[open]')
    await cekaj(500)
    await snimi('08-prijava', { puna: true, najvise: 1300 })

    // 09 registracija sa greškama: neispravan email i nepotpuna forma
    await reset()
    await idi('/registracija')
    await upisi(T().profil.ime, 'Mila')
    await upisi(T().profil.email, 'mila@')
    await upisi(T().profil.lozinka, 'abc')
    await klikni(T().registracija.dugme, 'button')
    await snimi('09-registracija-greske', { puna: true, najvise: 1500 })

    // 10–11 profil i izmena profila
    await prijaviDemo()
    await idi('/profil')
    await snimi('10-profil')
    await klikni(T().profil.izmeni, 'button')
    await snimi('11-izmena-profila', { puna: true, najvise: 1500 })

    // 12–15 korpa demo korisnika
    await idi('/korpa')
    await snimi('12-korpa', { puna: true, najvise: 2600 })
    await klikni(T().stavka.izmeni, 'button')
    await upisi(T().dijalozi.kolicina, 3, 'dialog[open]')
    await snimi('13-izmena-rezervacije')
    await klikni(T().dijalozi.odustani, 'button', 'dialog[open]')
    await klikni(T().stavka.oceni, 'button')
    await oznaci(`4${T().ocena.od5}`, 'dialog[open]')
    await upisi(T().dijalozi.komentar, 'Dobro uspeva uz monitor.', 'dialog[open]')
    await snimi('14-ocenjivanje')
    await klikni(T().dijalozi.odustani, 'button', 'dialog[open]')
    await klikni(T().stavka.obrisi, 'button')
    await snimi('15-potvrda-brisanja')

    // 16 prazna korpa: tek registrovan korisnik
    await reset()
    await idi('/registracija')
    await upisi(T().profil.ime, 'Mila')
    await upisi(T().profil.prezime, 'Jovanović')
    await upisi(T().profil.email, 'mila@primer.rs')
    await upisi(T().profil.telefon, '063 555 1234')
    await upisi(T().profil.adresa, 'Ulica 1, Novi Sad')
    await oznaci(sobna())
    await upisi(T().profil.korisnickoIme, 'mila')
    await upisi(T().profil.lozinka, 'lozinka1')
    await klikni(T().registracija.dugme, 'button')
    await cekaj(500)
    await idi('/korpa')
    await snimi('16-prazna-korpa')

    // 17 sudo pozdrav (u zaglavlju se vidi indikator stanja agenta, a panel je otvoren)
    await reset()
    await otvoriSudo()
    await cekaj(400)
    await snimi('17-sudo-pozdrav')

    // 18 sudo pretraga sa pogotkom
    await idi('/katalog')
    await otvoriSudo()
    await kazi('sobna do 1000')
    // prikaz počinje od pitanja korisnika, da se vidi i šta je pitano i početak odgovora
    await ev(`const k = [...document.querySelectorAll('.agent-korisnik')].pop(); k.scrollIntoView({ block: 'start' }); return true`)
    await cekaj(200)
    await snimi('18-sudo-pretraga')

    // 19 sudo naručivanje (prijavljen): do koraka potvrde
    await reset()
    await prijaviDemo()
    await idi('/katalog')
    await otvoriSudo()
    await kazi('naruči lavandu')
    await kazi('3')
    await klikni(A().brzi.dostava, 'button', '.agent-brzi')
    await snimi('19-sudo-narucivanje')

    // 20 sudo i prijava: gost na koraku potvrde dobija vezu „Prijavi se”
    await reset()
    await idi('/katalog')
    await otvoriSudo()
    await kazi('naruči lavandu')
    await kazi('3')
    await klikni(A().brzi.dostava, 'button', '.agent-brzi')
    await klikni(A().brzi.da, 'button', '.agent-brzi')
    await snimi('20-sudo-prijava')

    // ---------- engleska verzija ----------
    console.log('Snimam (engleski)…')
    J = 'en'

    // 21 katalog na engleskom (puna stranica, panel zatvoren) i engleski snimci za PORTFOLIO
    await reset()
    await snimi('en/01-home', { puna: true })
    await idi('/katalog')
    await snimi('21-katalog-en', { puna: true, najvise: 1500 })
    await oznaci(sobna())
    await upisi('#cenaDo', 1500)
    await upisi(T().filteri.minOcena, 4)
    await klikni(T().filteri.primeni, 'button')
    await snimi('en/02-catalogue-filters', { puna: true, najvise: 1500 })

    // 22 sudo na engleskom: pretraga rečenicom na engleskom
    await idi('/katalog')
    await otvoriSudo()
    await kazi('indoor under 1000')
    await ev(`const k = [...document.querySelectorAll('.agent-korisnik')].pop(); k.scrollIntoView({ block: 'start' }); return true`)
    await cekaj(200)
    await snimi('22-sudo-en')
    await snimi('en/03-sudo-search')

    console.log('Gotovo: 22 snimka u docs/snimci/ i 3 u docs/snimci/en/')

    // ---------- čista konzola ----------
    // Sve stranice na oba jezika na svežem serveru; greške iz konzole su prikupljene u `greske` od početka rada.
    console.log('Proveravam konzolu…')
    for (const jezik of ['sr', 'en']) {
      J = jezik
      await reset()
      for (const putanja of ['/', '/katalog', '/katalog?tip=sobna&cenaDo=1500&minOcena=4', '/katalog?cenaOd=3000&cenaDo=1000', '/katalog?naziv=orhideja+zlatna', '/biljka/1', '/biljka/12', '/biljka/999', '/prijava', '/registracija', '/korpa', '/profil', '/nepostoji']) {
        await idi(putanja)
      }
      await prijaviDemo()
      for (const putanja of ['/korpa', '/profil']) await idi(putanja)
      await klikni(T().profil.izmeni, 'button')
      await otvoriSudo()
      await kazi('sobna do 1000')
      await kazi('naruči lavandu')
      await kazi('3')
      await klikni(A().brzi.dostava, 'button', '.agent-brzi')
      await klikni(A().brzi.da, 'button', '.agent-brzi')
      await kazi('asdf')
      await ev(`document.getElementById('sudo-dugme').click(); return true`)
      await cekaj(300)
      console.log(`  ${jezik}: stranice i agent obiđeni`)
    }
    console.log(greske.length === 0 ? 'Konzola: čista (0 grešaka, oba jezika).' : `Konzola: ${greske.length} grešaka:\n  ${greske.join('\n  ')}`)
    if (greske.length > 0) process.exitCode = 1
  } finally {
    veza?.zatvori()
    ubij(chrome)
    ubij(server)
    await cekaj(800)
    try {
      rmSync(profil, { recursive: true, force: true })
    } catch {
      // Chrome još drži fajlove; privremeni folder ostaje u tmp
    }
  }
}

pokreni().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
/* REFLEKSIJA (autor, 50–100 reči):
 * Ova skripta pravi snimke ekrana za dokumentaciju: gradi aplikaciju, pokreće vite preview i Chrome
 * bez prozora, pa ga vodi preko DevTools protokola, bez dodatnih paketa. AI ju je napisao u Zadatku
 * 10, a posle proširio na engleski jezik i proveru čiste konzole. Treba da razumem kako se naredbe
 * šalju kroz WebSocket i kako se tekstovi dugmadi traže u istim rečnicima kao u aplikaciji.
 * Ograničenje iz bloka: skripta zavisi od ključeva rečnika i od instaliranog Chrome-a. Pre odbrane
 * treba da znam da je ne moram ponovo pokretati.
 */
