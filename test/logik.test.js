import { test } from "node:test";
import assert from "node:assert/strict";
import { pruefeGenehmigungspflicht } from "../src/01-genehmigungspflicht.js";
import {
  schritt2_lichtraumprofil,
  schritt2_wurzelraumeingriff,
  schritt2_baumschaeden,
  liegtInSchonzeit,
} from "../src/02-kategorielogik.js";

test("Einzelbaum: Schwelle 80 cm", () => {
  assert.equal(pruefeGenehmigungspflicht({ wuchsform: "einzelbaum", stammumfang_cm: 79 }).geschuetzt, false);
  assert.equal(pruefeGenehmigungspflicht({ wuchsform: "einzelbaum", stammumfang_cm: 80 }).geschuetzt, true);
});

test("Mehrstämmig: dickster Stamm ≥ 50 cm", () => {
  assert.equal(pruefeGenehmigungspflicht({ wuchsform: "mehrstaemmig", stammumfaenge_cm: [35, 49] }).geschuetzt, false);
  assert.equal(pruefeGenehmigungspflicht({ wuchsform: "mehrstaemmig", stammumfaenge_cm: [35, 55] }).geschuetzt, true);
  assert.equal(pruefeGenehmigungspflicht({ wuchsform: "mehrstaemmig", stammumfaenge_cm: [] }).geschuetzt, false);
});

test("Baumgruppe: ein Baum ≥ 50 cm und geprüfter Baum ≥ 30 cm", () => {
  const f = (staemme, eigen) =>
    pruefeGenehmigungspflicht({ wuchsform: "baumgruppe_reihe", stammumfaenge_cm: staemme, stammumfang_cm: eigen }).geschuetzt;
  assert.equal(f([35, 55], 30), true);
  assert.equal(f([35, 55], 29), false);
  assert.equal(f([35, 45], 35), false);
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
  assert.match(r.zeitraumHinweis, /1\. März–30\. September/);
  assert.equal(schritt2_baumschaeden("faellung", null).zeitraumHinweis, null);
});
