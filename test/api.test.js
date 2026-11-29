import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "../server.js";

const EINGABEN = {
  schritt1: { wuchsform: "einzelbaum", stammumfang_cm: 120 },
  schritt2: { kategorie: "baumschaeden", entscheidung: "faellung", datum: "2027-01-15" },
};

// Nachgebildetes Stripe: merkt sich Sessions, Zahlstatus steuerbar
const sessions = new Map();
const stripeAufrufe = [];
async function fakeStripe(url, init) {
  stripeAufrufe.push({ url, init });
  if (init?.method === "POST" && url.endsWith("/checkout/sessions")) {
    const p = new URLSearchParams(init.body);
    const id = `cs_test_${sessions.size + 1}abc`;
    sessions.set(id, {
      id,
      url: `https://checkout.stripe.com/c/pay/${id}`,
      payment_status: "unpaid",
      metadata: { tarif: p.get("metadata[tarif]"), eingaben: p.get("metadata[eingaben]") },
    });
    return new Response(JSON.stringify(sessions.get(id)), { status: 200 });
  }
  const id = url.split("/").pop();
  if (sessions.has(id)) return new Response(JSON.stringify(sessions.get(id)), { status: 200 });
  return new Response(JSON.stringify({ error: { message: "No such session" } }), { status: 404 });
}

function starte(env) {
  const server = createServer({ env, fetchFn: fakeStripe });
  return new Promise((r) => server.listen(0, "127.0.0.1", () => r({ server, base: `http://127.0.0.1:${server.address().port}` })));
}

const post = (base, pfad, body) =>
  fetch(base + pfad, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

let aktiv, inaktiv;
before(async () => {
  aktiv = await starte({ STRIPE_SECRET_KEY: "sk_test_x", PREIS_ANTRAGSPAKET_CENT: "2900", PREIS_PRUEFUNG_CENT: "8900", PUBLIC_URL: "https://beispiel.test" });
  inaktiv = await starte({});
});
after(() => { aktiv.server.close(); inaktiv.server.close(); });

test("Tarife: drei Stufen, Preise nur aus Konfiguration", async () => {
  const a = await (await fetch(aktiv.base + "/api/tarife")).json();
  assert.equal(a.bezahlungAktiv, true);
  assert.deepEqual(a.tarife.map((t) => [t.id, t.preisCent]), [["schnellcheck", 0], ["antragspaket", 2900], ["pruefung", 8900]]);
  const i = await (await fetch(inaktiv.base + "/api/tarife")).json();
  assert.equal(i.bezahlungAktiv, false);
  assert.equal(i.tarife[1].preisCent, null);
});

test("Schnellcheck liefert Kernergebnis, aber keine Bezahlinhalte", async () => {
  const r = await (await post(aktiv.base, "/api/schnellcheck", { eingaben: EINGABEN })).json();
  assert.equal(r.schritt1.geschuetzt, true);
  assert.equal(r.schritt2.genehmigungspflichtig, true);
  const text = JSON.stringify(r);
  assert.doesNotMatch(text, /zusatzauflagen|§ 6|§ 39|Wertpunkte der Anlage/);
});

test("Schnellcheck lehnt ungültige Eingaben ab", async () => {
  assert.equal((await post(aktiv.base, "/api/schnellcheck", { eingaben: { schritt1: { wuchsform: "x" } } })).status, 400);
  assert.equal((await post(aktiv.base, "/api/schnellcheck", { eingaben: { schritt1: { wuchsform: "einzelbaum", stammumfang_cm: "abc" } } })).status, 400);
});

test("Checkout ohne Zustimmung wird abgelehnt", async () => {
  const r = await post(aktiv.base, "/api/checkout", { tarif: "antragspaket", eingaben: EINGABEN });
  assert.equal(r.status, 400);
});

test("Checkout ohne Stripe-Schlüssel: Bezahlung nicht freigeschaltet", async () => {
  const r = await post(inaktiv.base, "/api/checkout", { tarif: "antragspaket", eingaben: EINGABEN, zustimmung: true });
  assert.equal(r.status, 503);
});

test("Kompletter Ablauf: Checkout → unbezahlt gesperrt → bezahlt freigeschaltet", async () => {
  const r = await post(aktiv.base, "/api/checkout", { tarif: "antragspaket", eingaben: EINGABEN, zustimmung: true });
  assert.equal(r.status, 200);
  const { url } = await r.json();
  assert.match(url, /^https:\/\/checkout\.stripe\.com\//);

  const anfrage = stripeAufrufe.at(-1);
  const p = new URLSearchParams(anfrage.init.body);
  assert.equal(p.get("line_items[0][price_data][unit_amount]"), "2900");
  assert.equal(p.get("line_items[0][price_data][currency]"), "eur");
  assert.equal(p.get("success_url"), "https://beispiel.test/?session_id={CHECKOUT_SESSION_ID}");
  assert.equal(anfrage.init.headers.Authorization, "Bearer sk_test_x");

  const id = [...sessions.keys()].at(-1);
  assert.equal((await fetch(`${aktiv.base}/api/ergebnis?session_id=${id}`)).status, 402);

  sessions.get(id).payment_status = "paid";
  const voll = await (await fetch(`${aktiv.base}/api/ergebnis?session_id=${id}`)).json();
  assert.equal(voll.tarif, "antragspaket");
  assert.ok(voll.schritt2.zusatzauflagen.length > 0);
  assert.match(voll.schritt2.quelle, /§§ 6–8 und Anlage BaumschutzVO/);
});

test("Ergebnis mit unbekannter oder manipulierter Session-ID", async () => {
  assert.equal((await fetch(`${aktiv.base}/api/ergebnis?session_id=cs_test_gibtsnicht`)).status, 404);
  assert.equal((await fetch(`${aktiv.base}/api/ergebnis?session_id=../../v1/customers`)).status, 404);
});

test("Logik-Dateien sind nicht öffentlich abrufbar", async () => {
  for (const p of ["/lib/02-kategorielogik.js", "/lib/stripe.js", "/server.js"]) {
    assert.equal((await fetch(aktiv.base + p)).status, 404, p);
  }
  assert.equal((await fetch(aktiv.base + "/rechtliches.html")).status, 200);
});
