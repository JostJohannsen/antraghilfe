import { test } from "node:test";
import assert from "node:assert/strict";
import { pruefeGenehmigungspflicht } from "../lib/01-genehmigungspflicht.js";
import {
  schritt2_lichtraumprofil,
  schritt2_wurzelraumeingriff,
  schritt2_baumschaeden,
  liegtInSchonzeit,
} from "../lib/02-kategorielogik.js";

test("Einzelbaum: Schwelle 80 cm", () => {
  assert.equal(pruefeGenehmigungspflicht({ wuchsform: "einzelbaum", stammumfang_cm: 79 }).geschuetzt, false);
  assert.equal(pruefeGenehmigungspflicht({ wuchsform: "einzelbaum", stammumfang_cm: 80 }).geschuetzt, true);
});

test("Mehrstämmig: dickster Stamm ≥ 50 cm", () => {
  assert.equal(pruefeGenehmigungspflicht({ wuchsform: "mehrstaemmig", stammumfaenge_cm: [35, 49] }).geschuetzt, false);
  assert.equal(pruefeGenehmigungspflicht({ wuchsform: "mehrstaemmig", stammumfaenge_cm: [35, 55] }).geschuetzt, true);
  assert.equal(pruefeGenehmigungspflicht({ wuchsform: "mehrstaemmig", stammumfaenge_cm: [] }).geschuetzt, false);
});

test("Baumgruppe nach § 1 Abs. 1 Satz 1 Nr. 2: mind. 3 Bäume, Kronen berühren sich, einer ≥ 50 cm, betroffener ≥ 30 cm", () => {
  const f = (staemme, eigen, kronen = true) =>
    pruefeGenehmigungspflicht({ wuchsform: "baumgruppe_reihe", stammumfaenge_cm: staemme, stammumfang_cm: eigen, kronen_beruehren_sich: kronen }).geschuetzt;
  assert.equal(f([35, 55, 40], 30), true);
  assert.equal(f([35, 55, 40], 29), false);
  assert.equal(f([35, 45, 40], 35), false);
  assert.equal(f([35, 55], 35), false, "nur 2 Bäume");
  assert.equal(f([35, 55, 40], 35, false), false, "Kronen berühren sich nicht");
  assert.equal(f([35, 40], 85, false), true, "ab 80 cm als Einzelbaum geschützt");
});

test("Verkaufsware in Baumschulen ist nicht geschützt (§ 1 Abs. 3 Nr. 1)", () => {
  assert.equal(pruefeGenehmigungspflicht({ wuchsform: "einzelbaum", stammumfang_cm: 120, ist_verkaufsware: true }).geschuetzt, false);
});

test("Quellen mit genauer Fundstelle und Messhöhe 130 cm", () => {
  const r = pruefeGenehmigungspflicht({ wuchsform: "einzelbaum", stammumfang_cm: 90 });
  assert.match(r.quelle, /§ 1 Abs\. 1 Satz 1 Nr\. 1/);
  assert.ok(r.hinweise.some((h) => /130 cm/.test(h)));
  assert.ok(r.hinweise.some((h) => /§ 2/.test(h)));
});

test("Hecke: Schwelle 80 cm Höhe", () => {
  assert.equal(pruefeGenehmigungspflicht({ wuchsform: "hecke", hoehe_cm: 79 }).geschuetzt, false);
  assert.equal(pruefeGenehmigungspflicht({ wuchsform: "hecke", hoehe_cm: 80 }).geschuetzt, true);
});

test("Obstbaum nicht geschützt, Walnuss/Esskastanie schon", () => {
  assert.equal(pruefeGenehmigungspflicht({ wuchsform: "einzelbaum", stammumfang_cm: 120, ist_obstbaum: true }).geschuetzt, false);
  assert.equal(
    pruefeGenehmigungspflicht({ wuchsform: "einzelbaum", stammumfang_cm: 120, ist_obstbaum: true, ist_walnuss_oder_esskastanie: true }).geschuetzt,
    true,
  );
});

test("Unbekannte Wuchsform wirft Fehler", () => {
  assert.throws(() => pruefeGenehmigungspflicht({ wuchsform: "strauch" }));
});

test("Freistellungen nach § 5: Gebäude (Nr. 4), Formschnitt (Nr. 1), abgestorben (Nr. 3), Gefahr (Nr. 12)", () => {
  assert.equal(schritt2_lichtraumprofil("gebaeude").genehmigungspflichtig, false);
  assert.match(schritt2_lichtraumprofil("gebaeude").quelle, /§ 5 Nr\. 4/);
  assert.equal(schritt2_lichtraumprofil("formschnitt").genehmigungspflichtig, false);
  assert.equal(schritt2_lichtraumprofil("anders").genehmigungspflichtig, true);
  assert.equal(schritt2_baumschaeden("abgestorben").genehmigungspflichtig, false);
  assert.match(schritt2_baumschaeden("abgestorben").quelle, /§ 5 Nr\. 3/);
  const g = schritt2_baumschaeden("gefahr");
  assert.equal(g.genehmigungspflichtig, false);
  assert.ok(g.zusatzauflagen.some((a) => /anzeigen/.test(a)));
});

test("Gebührenrahmen aus Umweltgebührenordnung", () => {
  assert.ok(schritt2_baumschaeden("faellung").zusatzauflagen.some((a) => /25 bis 2\.000 €/.test(a)));
});

test("Lichtraumprofil nur bei Anliegerpflicht freigestellt", () => {
  assert.equal(schritt2_lichtraumprofil(true).genehmigungspflichtig, false);
  assert.equal(schritt2_lichtraumprofil(false).genehmigungspflichtig, true);
});

test("Wurzelraum: Grabung und Auffüllung im Wurzelbereich genehmigungspflichtig", () => {
  assert.equal(schritt2_wurzelraumeingriff("grabung").genehmigungspflichtig, true);
  assert.equal(schritt2_wurzelraumeingriff("auffuellung").genehmigungspflichtig, true);
});

test("Wurzelraum: außerhalb Kronentraufe + 1,5 m keine Störung nach § 4 Abs. 2", () => {
  assert.equal(schritt2_wurzelraumeingriff("grabung", false).genehmigungspflichtig, false);
});

test("Grabung: verbindliche Abstandsregel nach DIN 18920:2026-06 (4-facher Umfang, mind. 2,50 m)", () => {
  const text = schritt2_wurzelraumeingriff("grabung").zusatzauflagen.join(" ");
  assert.match(text, /4-facher Stammumfang/);
  assert.match(text, /2,50 m/);
  assert.match(text, /7\.5\.1/);
  assert.doesNotMatch(text, /1,5-fach/);
});

test("Auffüllung: kein unbelegter 20-cm-Freibetrag", () => {
  assert.doesNotMatch(JSON.stringify(schritt2_wurzelraumeingriff("auffuellung")), /20-cm/);
});

test("Fällung: Sperrzeit mit Quelle § 39 Abs. 5 BNatSchG", () => {
  assert.match(schritt2_baumschaeden("faellung", "2027-05-01").zeitraumHinweis, /§ 39 Abs\. 5 BNatSchG/);
});

test("Schonzeit 1. März – 30. September", () => {
  assert.equal(liegtInSchonzeit("2027-02-28"), false);
  assert.equal(liegtInSchonzeit("2027-03-01"), true);
  assert.equal(liegtInSchonzeit("2027-09-30"), true);
  assert.equal(liegtInSchonzeit("2027-10-01"), false);
});

test("Baumschäden: Untersuchung ohne Antrag, Fällung mit Zeitraumhinweis", () => {
  assert.equal(schritt2_baumschaeden("untersuchung").genehmigungspflichtig, null);
  const r = schritt2_baumschaeden("faellung", "2027-04-15");
  assert.equal(r.genehmigungspflichtig, true);
  assert.match(r.zeitraumHinweis, /1\. März und 30\. September/);
  assert.equal(schritt2_baumschaeden("faellung", null).zeitraumHinweis, null);
});
