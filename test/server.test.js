import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "../server.js";

let server, base;
before(async () => {
  server = createServer();
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

test("Startseite wird ausgeliefert", async () => {
  const r = await fetch(base + "/");
  assert.equal(r.status, 200);
  assert.match(r.headers.get("content-type"), /text\/html/);
  assert.match(await r.text(), /Antraghilfe Baumschutz Hamburg/);
});

test("JS-Module mit richtigem MIME-Typ", async () => {
  const r = await fetch(base + "/src/ui.js");
  assert.equal(r.status, 200);
  assert.match(r.headers.get("content-type"), /text\/javascript/);
});

test("Andere Dateien sind nicht erreichbar", async () => {
  for (const p of ["/package.json", "/server.js", "/.git/config", "/src/../package.json", "/%2e%2e/etc/passwd"]) {
    const r = await fetch(base + p);
    assert.equal(r.status, 404, p);
  }
});

test("Maßnahmenkatalog enthält Fundstellen und ausgewertet-Kennzeichen", async () => {
  const r = await fetch(base + "/api/massnahmenkatalog");
  assert.equal(r.status, 200);
  const k = await r.json();
  assert.ok(k.massnahmen.length >= 10);
  assert.ok(k.massnahmen.every((m) => m.ztv && m.titel && typeof m.ausgewertet === "boolean"));
  assert.ok(k.massnahmen.some((m) => m.ausgewertet === false));
});

test("Vorschau-Zugang: ohne VORSCHAU_CODE gesperrt, mit Code offen", async () => {
  const r1 = await fetch(base + "/api/ergebnis?vorschau=irgendwas123456");
  assert.equal(r1.status, 403);
  const s2 = createServer({ env: { VORSCHAU_CODE: "geheimer-test-code-1" } });
  await new Promise((r) => s2.listen(0, "127.0.0.1", r));
  const b2 = `http://127.0.0.1:${s2.address().port}`;
  assert.equal((await fetch(b2 + "/api/ergebnis?vorschau=falsch-falsch-falsch")).status, 403);
  const ok = await fetch(b2 + "/api/ergebnis?vorschau=geheimer-test-code-1");
  assert.equal(ok.status, 200);
  assert.match((await ok.json()).tarifName, /Vorschau/);
  s2.close();
});

test("Urlaubspause der Prüfstufe", async () => {
  const { pauseBis } = await import("../lib/tarife.js");
  const env = { PRUEFUNG_PAUSE_BIS: "2026-12-20" };
  assert.equal(pauseBis("pruefung", env, new Date("2026-12-10T12:00:00Z")), "20.12.2026");
  assert.equal(pauseBis("pruefung", env, new Date("2026-12-20T12:00:00Z")), null); // ab dem Tag buchbar
  assert.equal(pauseBis("antragspaket", env, new Date("2026-12-10T12:00:00Z")), null);
  assert.equal(pauseBis("pruefung", {}, new Date()), null);
  assert.equal(pauseBis("pruefung", { PRUEFUNG_PAUSE_BIS: "morgen" }, new Date()), null);
});

test("Wochengrenzen (Mo 00:00 deutsche Zeit)", async () => {
  const { wochenGrenzen, datumDe } = await import("../lib/tarife.js");
  // Montag 30.11.2026 12:00 Berlin (Winterzeit, UTC+1): Woche beginnt Mo 30.11. 00:00 = 29.11. 23:00 UTC
  const g = wochenGrenzen(new Date("2026-11-30T11:00:00Z"));
  assert.equal(new Date(g.start * 1000).toISOString(), "2026-11-29T23:00:00.000Z");
  assert.equal(new Date(g.naechste * 1000).toISOString(), "2026-12-06T23:00:00.000Z");
  assert.equal(datumDe(g.naechste), "07.12.2026");
  // Sonntag 06.12. 23:30 Berlin gehört noch zur selben Woche
  const g2 = wochenGrenzen(new Date("2026-12-06T22:30:00Z"));
  assert.equal(g2.start, g.start);
  // Sommerzeit: Montag 06.07.2026 00:00 Berlin = 05.07. 22:00 UTC
  const g3 = wochenGrenzen(new Date("2026-07-08T10:00:00Z"));
  assert.equal(new Date(g3.start * 1000).toISOString(), "2026-07-05T22:00:00.000Z");
});

test("Wochenkontingent: ausgebucht nach 15 Prüfungen", async () => {
  const jetzt = Math.floor(Date.now() / 1000);
  const sessions = Array.from({ length: 15 }, (_, i) => ({ id: `cs_test_${i}`, status: "complete", payment_status: "paid", created: jetzt, metadata: { tarif: "pruefung" } }));
  const fetchFn = async () => ({ ok: true, json: async () => ({ data: sessions, has_more: false }) });
  const s = createServer({ env: { STRIPE_SECRET_KEY: "sk_test_x", PREIS_PRUEFUNG_CENT: "8900" }, fetchFn });
  await new Promise((r) => s.listen(0, "127.0.0.1", r));
  const b = `http://127.0.0.1:${s.address().port}`;
  const t = await (await fetch(b + "/api/tarife")).json();
  assert.match(t.tarife.find((x) => x.id === "pruefung").ausgebuchtBis, /^\d{2}\.\d{2}\.\d{4}$/);
  const r = await fetch(b + "/api/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tarif: "pruefung", zustimmung: true, eingaben: { schritt1: { wuchsform: "einzelbaum", stammumfang_cm: 150 } } }) });
  assert.equal(r.status, 409);
  s.close();
});
