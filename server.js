// Webserver der Antraghilfe (ohne Abhängigkeiten).
// Start: npm start – Port aus PORT, sonst 3000.
//
// Umgebungsvariablen (Railway → Variables):
//   STRIPE_SECRET_KEY         sk_test_… / sk_live_…  (ohne: Bezahlstufen deaktiviert)
//   PREIS_ANTRAGSPAKET_CENT   Preis Antragspaket in Cent
//   PREIS_PRUEFUNG_CENT       Preis Antrag + Sachverständigenprüfung in Cent
//   PRUEFUNG_PAUSE_BIS        optional JJJJ-MM-TT: Prüfstufe bis dahin nicht buchbar (Urlaub)
//   PRUEFUNG_MAX_PRO_WOCHE    optional, Standard 15: Prüfungen je Kalenderwoche
//   PREISE_INKL_MWST          "ja" (Standard) | "nein" (Kleinunternehmer)
//   PUBLIC_URL                z. B. https://antraghilfe-production.up.railway.app
//   KONTAKT_EMAIL             Empfänger für Prüfaufträge (Stufe 3)
import { timingSafeEqual } from "node:crypto";
import { katalog } from "./lib/massnahmenkatalog.js";
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { schnellcheck, vollauswertung, pruefeEingaben, EingabeFehler } from "./lib/auswertung.js";
import { TARIFE, preisCent, tarifUebersicht, pauseBis, wochenGrenzen, wochenLimit, datumDe } from "./lib/tarife.js";
import { stripeAktiv, checkoutAnlegen, sessionAbrufen, buchungenZaehlen } from "./lib/stripe.js";
import { berechneWertpunkte } from "./lib/03-ersatzpflanzung.js";

const ROOT = fileURLToPath(new URL(".", import.meta.url));

// Nur diese Dateien bzw. Ordner werden statisch ausgeliefert (lib/ bleibt serverseitig).
const ERLAUBT = ["index.html", "rechtliches.html", `src${sep}`];

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

const SICHERHEIT = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
};

function json(res, status, daten) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...SICHERHEIT });
  res.end(JSON.stringify(daten));
}

async function leseJson(req, max = 20_000) {
  let roh = "";
  for await (const teil of req) {
    roh += teil;
    if (roh.length > max) throw new EingabeFehler("Anfrage zu groß");
  }
  try {
    return JSON.parse(roh || "{}");
  } catch {
    throw new EingabeFehler("Ungültiges JSON");
  }
}

function basisUrl(req, env) {
  if (env.PUBLIC_URL) return env.PUBLIC_URL.replace(/\/+$/, "");
  const proto = (req.headers["x-forwarded-proto"] ?? "http").split(",")[0].trim();
  return `${proto}://${req.headers.host}`;
}


// Wochenkontingent der Prüfstufe. Zählt über die Stripe-Sessions der laufenden Woche (kurz zwischengespeichert).
let kontingentCache = { bis: 0, wert: null };
async function pruefungKontingent(env, fetchFn, { frisch = false } = {}) {
  if (!stripeAktiv(env)) return { voll: false };
  const jetzt = Date.now();
  if (!frisch && kontingentCache.wert && kontingentCache.bis > jetzt) return kontingentCache.wert;
  const { start, naechste } = wochenGrenzen();
  const max = wochenLimit(env);
  let wert;
  try {
    const n = await buchungenZaehlen("pruefung", start, { env, fetchFn });
    wert = { voll: n >= max, ab: n >= max ? datumDe(naechste) : null };
  } catch {
    return { voll: false }; // Stripe nicht erreichbar: nicht sperren, Zahlung scheitert dann ohnehin sichtbar
  }
  kontingentCache = { bis: jetzt + 60_000, wert };
  return wert;
}

async function api(req, res, pfad, { env, fetchFn }) {
  const stripeOpts = { env, fetchFn };

  if (pfad === "/api/massnahmenkatalog" && req.method === "GET") {
    return json(res, 200, katalog());
  }

  if (pfad === "/api/tarife" && req.method === "GET") {
    const kont = await pruefungKontingent(env, fetchFn);
    const tarife = tarifUebersicht(env).map((t) => (t.id === "pruefung" ? { ...t, ausgebuchtBis: kont.voll ? kont.ab : null } : t));
    return json(res, 200, { tarife, bezahlungAktiv: stripeAktiv(env) });
  }

  if (pfad === "/api/schnellcheck" && req.method === "POST") {
    const body = await leseJson(req);
    return json(res, 200, schnellcheck(body.eingaben));
  }

  if (pfad === "/api/checkout" && req.method === "POST") {
    const body = await leseJson(req);
    const tarif = TARIFE[body.tarif];
    if (!tarif || tarif.kostenlos) throw new EingabeFehler("Unbekannter Tarif");
    if (body.zustimmung !== true) throw new EingabeFehler("Bitte AGB und Widerrufshinweis bestätigen");
    if (!stripeAktiv(env)) return json(res, 503, { fehler: "Die Bezahlung ist noch nicht freigeschaltet." });
    const pause = pauseBis(tarif.id, env);
    if (pause) return json(res, 409, { fehler: `Die Sachverständigen-Prüfung ist bis zum ${pause} pausiert. Bitte wählen Sie das Antragspaket oder buchen Sie ab diesem Datum.` });
    if (tarif.id === "pruefung") {
      const kont = await pruefungKontingent(env, fetchFn, { frisch: true });
      if (kont.voll) return json(res, 409, { fehler: `Die Sachverständigen-Prüfung ist diese Woche ausgebucht. Wieder buchbar ab ${kont.ab}. Das Antragspaket ist weiter verfügbar.` });
    }
    const preis = preisCent(tarif.id, env);
    if (!preis) return json(res, 503, { fehler: "Für diesen Tarif ist noch kein Preis hinterlegt." });
    const eingaben = pruefeEingaben(body.eingaben);
    if (JSON.stringify(eingaben).length > 480) throw new EingabeFehler("Zu viele Eingaben");
    const session = await checkoutAnlegen({ tarif, preisCent: preis, eingaben, basisUrl: basisUrl(req, env) }, stripeOpts);
    return json(res, 200, { url: session.url });
  }

  // Prüft eine Stripe-Session und liefert sie nur zurück, wenn sie bezahlt ist.
  async function bezahlteSession(id) {
    if (!stripeAktiv(env)) {
      json(res, 503, { fehler: "Die Bezahlung ist noch nicht freigeschaltet." });
      return null;
    }
    let session;
    try {
      session = await sessionAbrufen(id, stripeOpts);
    } catch {
      json(res, 404, { fehler: "Zahlung nicht gefunden." });
      return null;
    }
    if (session.payment_status !== "paid") {
      json(res, 402, { fehler: "Die Zahlung ist noch nicht abgeschlossen." });
      return null;
    }
    return session;
  }

  if (pfad === "/api/wertpunkte" && req.method === "POST") {
    const body = await leseJson(req);
    if (!(await bezahlteSession(String(body.session_id ?? "")))) return;
    try {
      return json(res, 200, berechneWertpunkte(body.baum ?? {}));
    } catch (e) {
      throw new EingabeFehler(e.message);
    }
  }

  if (pfad === "/api/ergebnis" && req.method === "GET") {
    const q = new URL(req.url, "http://x").searchParams;
    // Testzugang ohne Zahlung: nur aktiv, wenn VORSCHAU_CODE (mind. 12 Zeichen) gesetzt ist.
    const code = q.get("vorschau");
    if (code !== null) {
      const soll = env.VORSCHAU_CODE ?? "";
      const a = Buffer.from(code), b = Buffer.from(soll);
      if (soll.length < 12 || a.length !== b.length || !timingSafeEqual(a, b)) return json(res, 403, { fehler: "Kein Zugriff." });
      const ergebnis = vollauswertung({
        schritt1: { wuchsform: "einzelbaum", stammumfang_cm: 150 },
        schritt2: { kategorie: "baumschaeden", entscheidung: "faellung" },
      });
      return json(res, 200, { tarif: "antrag", tarifName: "Vorschau (Test, keine Zahlung)", ...ergebnis, kontaktEmail: null });
    }
    const id = q.get("session_id") ?? "";
    const session = await bezahlteSession(id);
    if (!session) return;
    const tarif = TARIFE[session.metadata?.tarif];
    if (!tarif) return json(res, 400, { fehler: "Unbekannter Tarif." });
    const ergebnis = vollauswertung(JSON.parse(session.metadata.eingaben));
    return json(res, 200, {
      tarif: tarif.id,
      tarifName: tarif.name,
      ...ergebnis,
      kontaktEmail: tarif.id === "pruefung" ? env.KONTAKT_EMAIL ?? null : null,
    });
  }

  return json(res, 404, { fehler: "Nicht gefunden" });
}

export function createServer({ env = process.env, fetchFn = fetch } = {}) {
  return http.createServer(async (req, res) => {
    let pfad;
    try {
      pfad = decodeURIComponent(new URL(req.url, "http://x").pathname);
    } catch {
      res.writeHead(400).end();
      return;
    }

    if (pfad.startsWith("/api/")) {
      try {
        await api(req, res, pfad, { env, fetchFn });
      } catch (err) {
        if (err instanceof EingabeFehler) json(res, 400, { fehler: err.message });
        else {
          console.error(err);
          json(res, 502, { fehler: "Vorübergehender Fehler. Bitte später erneut versuchen." });
        }
      }
      return;
    }

    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }
    if (pfad === "/" || pfad === "") pfad = "/index.html";
    const rel = normalize(pfad).replace(/^[/\\]+/, "");
    const erlaubt = !rel.includes("..") && ERLAUBT.some((e) => rel === e || (e.endsWith(sep) && rel.startsWith(e)));
    if (!erlaubt) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Nicht gefunden");
      return;
    }
    try {
      const daten = await readFile(join(ROOT, rel));
      res.writeHead(200, {
        "Content-Type": TYPES[extname(rel)] ?? "application/octet-stream",
        "Cache-Control": /\.(jpg|webp|png)$/.test(rel) ? "public, max-age=86400" : "no-cache",
        ...SICHERHEIT,
      });
      res.end(req.method === "HEAD" ? undefined : daten);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Nicht gefunden");
    }
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const port = Number(process.env.PORT) || 3000;
  createServer().listen(port, "0.0.0.0", () => {
    console.log(`Antraghilfe läuft auf Port ${port} – Bezahlung ${stripeAktiv() ? "aktiv" : "inaktiv"}`);
  });
}
