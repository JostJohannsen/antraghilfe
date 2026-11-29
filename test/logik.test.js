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

test("Wurzelraum: Grabung und Auffüllung genehmigungspflichtig", () => {
  assert.equal(schritt2_wurzelraumeingriff("grabung").genehmigungspflichtig, true);
  assert.equal(schritt2_wurzelraumeingriff("auffuellung").genehmigungspflichtig, true);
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
  assert.match(r.zeitraumHinweis, /Schonzeit/);
  assert.equal(schritt2_baumschaeden("faellung", null).zeitraumHinweis, null);
});
