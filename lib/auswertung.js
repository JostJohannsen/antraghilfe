/**
 * Serverseitige Auswertung: prüft Eingaben, berechnet Ergebnisse und trennt
 * kostenlosen Schnellcheck von der vollständigen (bezahlten) Auswertung.
 */
import { pruefeGenehmigungspflicht } from "./01-genehmigungspflicht.js";
import {
  schritt2_lichtraumprofil,
  schritt2_wurzelraumeingriff,
  schritt2_baumschaeden,
} from "./02-kategorielogik.js";

const WUCHSFORMEN = ["einzelbaum", "mehrstaemmig", "baumgruppe_reihe", "hecke"];
const KATEGORIEN = ["lichtraumprofil", "wurzelraum", "baumschaeden"];

export class EingabeFehler extends Error {}

const zahl = (v, name) => {
  if (v === undefined || v === null || v === "") return undefined;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0 || n > 10000) throw new EingabeFehler(`Ungültiger Wert: ${name}`);
  return n;
};

/** Normalisiert und prüft Eingaben; unbekannte Felder werden verworfen. */
export function pruefeEingaben(roh) {
  if (!roh || typeof roh !== "object") throw new EingabeFehler("Eingaben fehlen");
  const s1 = roh.schritt1 ?? {};
  if (!WUCHSFORMEN.includes(s1.wuchsform)) throw new EingabeFehler("Unbekannte Wuchsform");

  const schritt1 = {
    wuchsform: s1.wuchsform,
    ist_obstbaum: s1.ist_obstbaum === true,
    ist_walnuss_oder_esskastanie: s1.ist_walnuss_oder_esskastanie === true,
  };
  if (s1.ist_verkaufsware === true) schritt1.ist_verkaufsware = true;
  if (s1.wuchsform === "baumgruppe_reihe") schritt1.kronen_beruehren_sich = s1.kronen_beruehren_sich === true;
  const u = zahl(s1.stammumfang_cm, "Stammumfang");
  if (u !== undefined) schritt1.stammumfang_cm = u;
  const h = zahl(s1.hoehe_cm, "Höhe");
  if (h !== undefined) schritt1.hoehe_cm = h;
  if (s1.stammumfaenge_cm !== undefined) {
    if (!Array.isArray(s1.stammumfaenge_cm) || s1.stammumfaenge_cm.length > 30) throw new EingabeFehler("Ungültige Stammliste");
    schritt1.stammumfaenge_cm = s1.stammumfaenge_cm.map((x) => zahl(x, "Stammumfang")).filter((x) => x !== undefined);
  }

  let schritt2 = null;
  if (roh.schritt2) {
    const s2 = roh.schritt2;
    if (!KATEGORIEN.includes(s2.kategorie)) throw new EingabeFehler("Unbekannte Kategorie");
    schritt2 = { kategorie: s2.kategorie };
    if (s2.kategorie === "lichtraumprofil") {
      const g = s2.grund ?? (s2.anliegerpflicht === true ? "weg" : "anders");
      schritt2.grund = ["weg", "gebaeude", "formschnitt", "anders"].includes(g) ? g : "anders";
    }
    if (s2.kategorie === "wurzelraum") {
      schritt2.art = s2.art === "auffuellung" ? "auffuellung" : "grabung";
      schritt2.imWurzelbereich = s2.imWurzelbereich !== false;
    }
    if (s2.kategorie === "baumschaeden") {
      schritt2.entscheidung = ["faellung", "abgestorben", "gefahr"].includes(s2.entscheidung) ? s2.entscheidung : "untersuchung";
      if (s2.datum) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(s2.datum)) throw new EingabeFehler("Ungültiges Datum");
        schritt2.datum = s2.datum;
      }
    }
  }
  return { schritt1, schritt2 };
}

function berechneSchritt2(s2) {
  switch (s2.kategorie) {
    case "lichtraumprofil":
      return schritt2_lichtraumprofil(s2.grund);
    case "wurzelraum":
      return schritt2_wurzelraumeingriff(s2.art, s2.imWurzelbereich);
    case "baumschaeden":
      return schritt2_baumschaeden(s2.entscheidung, s2.datum ?? null);
  }
}

/** Vollständige Auswertung (nur nach Zahlung ausliefern). */
export function vollauswertung(eingaben) {
  const e = pruefeEingaben(eingaben);
  const schritt1 = pruefeGenehmigungspflicht(e.schritt1);
  const schritt2 = schritt1.geschuetzt && e.schritt2 ? berechneSchritt2(e.schritt2) : null;
  return { eingaben: e, schritt1, schritt2 };
}

/** Kostenloser Schnellcheck: Schritt 1 komplett, Schritt 2 nur das Kernergebnis. */
export function schnellcheck(eingaben) {
  const { eingaben: e, schritt1, schritt2 } = vollauswertung(eingaben);
  return {
    eingaben: e,
    schritt1: {
      geschuetzt: schritt1.geschuetzt,
      genehmigungspflichtig: schritt1.genehmigungspflichtig,
      ergebnis: schritt1.ergebnis,
      hinweise: schritt1.hinweise,
      konfidenz: schritt1.konfidenz,
      quelle: schritt1.quelle,
    },
    schritt2: schritt2
      ? {
          genehmigungspflichtig: schritt2.genehmigungspflichtig,
          konfidenz: schritt2.konfidenz,
          gesperrt: ["Auflagen, Ausnahmegründe und Gebühren", "Rechtsgrundlagen mit Fundstelle", "Ersatzpflanzungsrechner nach Wertpunkten", "Antragsentwurf"],
        }
      : null,
  };
}
