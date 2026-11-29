/**
 * Schritt 2 – Kategorielogik für geschützte Bäume (HmbBaumSchVO 2023).
 *
 * Konfidenzstufen:
 *   "sicher"           – direkt aus dem Verordnungstext
 *   "grundsatz_sicher" – Grundsatz belegt, Details aus eigener Praxis/Fachwissen
 *   "unsicher"         – fachlich nicht gesichert
 *
 * Quellenbasis: siehe 00-README-quellenbasis.md
 * Inhalt unverändert übernommen aus dem Artifact
 * „Genehmigungsprüfung Baumschutz Hamburg“ (Stand 2026-11-29).
 */

export function schritt2_lichtraumprofil(erfuelltAnliegerpflicht) {
  if (erfuelltAnliegerpflicht) {
    return {
      genehmigungspflichtig: false,
      ergebnis: "Freigestellt nach § 5 Nr. 2 HmbBaumSchVO — Rückschnitt zur Erfüllung der Anliegerpflicht nach § 23 Abs. 5 Hamburgisches Wegegesetz.",
      konfidenz: "sicher",
      hinweis: "Die Verordnung kennt keine Unterscheidung „öffentlich/privat“ — maßgeblich ist allein, ob eine Anliegerpflicht nach dem Wegegesetz besteht. Im Zweifel beim zuständigen Bezirksamt/LSBG nachfragen, ob die Pflicht hier greift.",
      quelle: "HmbBaumSchVO 2023, amtlicher Verordnungstext, § 5 Nr. 2 (HmbGVBl. Nr. 10/2023, S. 81)",
    };
  }
  return {
    genehmigungspflichtig: true,
    ergebnis: "Nicht freigestellt — ohne Bezug zu einer Anliegerpflicht nach § 23 Abs. 5 Wegegesetz ist der Rückschnitt genehmigungspflichtig nach § 6.",
    konfidenz: "sicher",
    hinweis: "§ 5 HmbBaumSchVO enthält keinen allgemeinen Lichtraumprofil-Freibrief — nur der enge Fall der gesetzlichen Anliegerpflicht ist freigestellt.",
    quelle: "HmbBaumSchVO 2023, amtlicher Verordnungstext, § 5 (HmbGVBl. Nr. 10/2023, S. 81)",
  };
}

/** @param {"grabung"|"auffuellung"} art */
export function schritt2_wurzelraumeingriff(art) {
  if (art === "grabung") {
    return {
      genehmigungspflichtig: true,
      ergebnis: "Genehmigung nach § 6 erforderlich.",
      zusatzauflagen: [
        "ggf. Wurzelvorhang bei Abgrabungen im Traufbereich (Mindestabstand: 4× Stammumfang, min. 2,50 m)",
        "artenschutzrechtliche Vorprüfung nach § 44 BNatSchG, bei mehreren Bäumen je Standort einzeln",
      ],
      konfidenz: "grundsatz_sicher",
      quelle: "eigene frühere Anträge + allgemeines Fachwissen (nicht Gutachten-markiert)",
    };
  }
  return {
    genehmigungspflichtig: true,
    ergebnis: "Genehmigung nach § 6 erforderlich — OHNE Bagatellgrenze, auch bei geringer Schichtdicke.",
    hinweis: "§ 4 Abs. 2 Satz 3 Nr. 1 HmbBaumSchVO listet Aufschüttungen explizit als verbotene Störung. Ein 20-cm-Wert aus DIN/FLL ist nur ein Ausführungsstandard für bereits genehmigte Maßnahmen, kein Freibetrag.",
    konfidenz: "sicher",
    quelle: "HmbBaumSchVO Gesetzestext (amtliches Werk)",
  };
}

/** Schonzeit 1. März – 30. September (Monat 3–9). */
export function liegtInSchonzeit(datumIso) {
  // Datum als lokales Kalenderdatum lesen (kein UTC-Versatz bei "YYYY-MM-DD").
  const monat = Number(String(datumIso).slice(5, 7));
  return monat >= 3 && monat <= 9;
}

/**
 * @param {"untersuchung"|"faellung"} entscheidung
 * @param {string|null} [datumIso] geplantes Fälldatum, Format YYYY-MM-DD
 */
export function schritt2_baumschaeden(entscheidung, datumIso) {
  if (entscheidung === "untersuchung") {
    return {
      genehmigungspflichtig: null,
      ergebnis: "Kein Genehmigungsantrag in diesem Schritt — zunächst Untersuchungsauftrag (z. B. Zugversuch/SIA-Methode, Schalltomographie).",
      naechsterSchritt: "Je nach Untersuchungsergebnis: Erhalt mit Maßnahmen oder Fällantrag.",
      konfidenz: "grundsatz_sicher",
      quelle: "allgemeine Methodennamen, Branchenstandard",
    };
  }
  let zeitraumHinweis = null;
  if (datumIso) {
    zeitraumHinweis = liegtInSchonzeit(datumIso)
      ? "Geplantes Datum liegt in der Schonzeit (1. März–30. September) — regulär nicht zulässig, nur mit Ausnahme im Einzelfall."
      : "Geplantes Datum liegt in der zulässigen Fällzeit (Oktober–Februar).";
  }
  return {
    genehmigungspflichtig: true,
    ergebnis: "Genehmigung nach § 6 erforderlich.",
    zeitraumHinweis,
    zusatzauflagen: [
      "Ersatzpflanzungspflicht nach Wertpunkte-System (Baumtyp, Stammumfang, Kronendurchmesser, Zustand) — HmbGVBl. Nr. 10/2023",
      "Gebührenrahmen nicht verlässlich bekannt — Gebührenordnung des Bezirksamts separat prüfen",
    ],
    konfidenz: "grundsatz_sicher",
    quelle: "HmbBaumSchVO Gesetzestext (amtliches Werk)",
  };
}
