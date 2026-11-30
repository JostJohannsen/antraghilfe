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
