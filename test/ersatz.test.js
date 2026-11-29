import { test } from "node:test";
import assert from "node:assert/strict";
import { berechneWertpunkte, ersatzbaeume, punkteMehrstaemmig, punkteStammumfang, punkteKrone } from "../lib/03-ersatzpflanzung.js";

test("Tabelle 1.2 und 1.3: Stufengrenzen", () => {
  assert.deepEqual([79, 80, 159, 160, 240, 320].map(punkteStammumfang), [1, 2, 2, 3, 4, 5]);
  assert.deepEqual([4.9, 5, 10, 15, 20].map(punkteKrone), [1, 2, 3, 4, 5]);
});

test("Mehrstämmig: dickster Stämmling + 1 je weiterem ab 80 cm, max. 4", () => {
  assert.equal(punkteMehrstaemmig([60, 55]), 1);
  assert.equal(punkteMehrstaemmig([90, 85, 60]), 3);
  assert.equal(punkteMehrstaemmig([250, 90, 90, 90]), 4);
});

test("Tabelle 2: Wertpunkte → Ersatzbäume", () => {
  const t = [[-1, 0], [4, 0], [5, 1], [7, 1], [8, 2], [10, 3], [12, 5], [14, 7], [16, 10], [18, 13], [20, 15], [22, 15]];
  for (const [wp, n] of t) assert.equal(ersatzbaeume(wp).anzahl, n, `${wp} WP`);
});

test("Beispiel: Laubbaum 180 cm, Krone 12 m, Zustand gut → 2+3+3+3 = 11 WP → 3 Ersatzbäume", () => {
  const r = berechneWertpunkte({ baumtyp: "laubbaum", stammumfang_cm: 180, kronendurchmesser_m: 12, zustand: "gut" });
  assert.equal(r.summe, 11);
  assert.equal(r.ersatzbaeume, 3);
});

test("Zustand sehr schlecht: bis dahin erreichte Punkte auf 5 begrenzt", () => {
  const r = berechneWertpunkte({ baumtyp: "laubbaum", stammumfang_cm: 250, kronendurchmesser_m: 16, zustand: "sehr_schlecht" });
  assert.equal(r.summe, 5);
  assert.equal(r.ersatzbaeume, 1);
});

test("Zu- und Abschläge werden auf ihre Höchstwerte begrenzt", () => {
  const r = berechneWertpunkte({ baumtyp: "laubbaum", stammumfang_cm: 100, kronendurchmesser_m: 6, zustand: "sehr_gut", zuschlag_ortsbild: 9, abschlag: 9 });
  assert.equal(r.summe, 2 + 2 + 2 + 4 + 2 - 4);
});
