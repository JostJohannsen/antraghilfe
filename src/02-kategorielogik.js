/**
 * Schritt 2 – Kategorielogik für geschützte Bäume (HmbBaumSchVO 2023).
 *
 * Konfidenzstufen:
 *   "sicher"           – direkt aus dem Verordnungstext
 *   "grundsatz_sicher" – Grundsatz belegt, Details aus eigener Praxis/Fachwissen
 *   "unsicher"         – fachlich nicht gesichert
 *
 * Quellenbasis: siehe 00-README-quellenbasis.md
 * Ausgangsstand: Artifact „Genehmigungsprüfung Baumschutz Hamburg“ (2026-11-29),
 * abgeglichen mit dem Skill „Fachbauleitung Baumschutz“ (Quellenstand 12.11.2026).
 */

export function schritt2_lichtraumprofil(erfuelltAnliegerpflicht) {
  if (erfuelltAnliegerpflicht) {
    return {
      genehmigungspflichtig: false,
      ergebnis: "Freigestellt nach § 5 Nr. 2 HmbBaumSchVO — Rückschnitt zur Erfüllung der Anliegerpflicht nach § 23 Abs. 5 Hamburgisches Wegegesetz.",
      konfidenz: "sicher",
      hinweis: "Die Verordnung kennt keine Unterscheidung „öffentlich/privat“ — maßgeblich ist allein, ob eine Anliegerpflicht nach dem Wegegesetz besteht. Im Zweifel beim zuständigen Bezirksamt/LSBG nachfragen, ob die Pflicht hier greift. Ausführung: lieber hochbinden als schneiden, Schnitte nur nach ZTV-Baumpflege; Lichtraumprofil i. d. R. 4,5 m über Fahrbahnen, 2,5 m über Gehwegen (Lichtenauer et al. 2023, Kap. 5.5.7, ab S. 135 – Seite nicht geprüft).",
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

/** Zu schützender Wurzelbereich nach § 4 Abs. 2 BaumschutzVO. */
export const WURZELBEREICH = Object.freeze({ baum_zuschlag_m: 1.5, hecke_zuschlag_m: 0.5 });

const QUELLE_DIN = "DIN 18920:2026-06";

/**
 * @param {"grabung"|"auffuellung"} art
 * @param {boolean} [imWurzelbereich=true] liegt der Eingriff innerhalb Kronentraufe + 1,5 m (Hecke + 0,5 m)?
 */
export function schritt2_wurzelraumeingriff(art, imWurzelbereich = true) {
  if (!imWurzelbereich) {
    return {
      genehmigungspflichtig: false,
      ergebnis: "Keine Störung des zu schützenden Wurzelbereichs im Sinne von § 4 Abs. 2 BaumschutzVO (außerhalb Kronentraufe + 1,5 m bzw. bei Hecken + 0,5 m).",
      hinweis: "Das allgemeine Verbot, geschützte Bäume zu beschädigen oder zu beeinträchtigen (§ 4 Abs. 1), gilt weiter. Der tatsächliche Wurzelbereich kann über die Kronentraufe hinausreichen (DIN 18920:2026-06, Abschn. 3.12).",
      konfidenz: "grundsatz_sicher",
      quelle: "§ 4 Abs. 1 und 2 BaumschutzVO (HmbGVBl. Nr. 10/2023, S. 81); DIN 18920:2026-06, Abschn. 3.12",
    };
  }
  if (art === "grabung") {
    return {
      genehmigungspflichtig: true,
      ergebnis: "Abgrabung im zu schützenden Wurzelbereich ist eine Störung nach § 4 Abs. 2 BaumschutzVO – Ausnahmegenehmigung nach § 6 erforderlich.",
      zusatzauflagen: [
        "Mindestabstand Wurzelanlauf ↔ Baugrube/Graben/Mulde: 4-facher Stammumfang (gemessen in 1,00 m Höhe), bei Bäumen unter 20 cm Stammdurchmesser mind. 2,50 m (DIN 18920:2026-06, Abschn. 7.5.1)",
        "Bei Unterschreitung des Mindestabstands: Standsicherheitsprüfung; ist der Verlust von Wurzeln ≥ 2 cm zu erwarten, Wurzelvorhang (Breite mind. 0,25 m, möglichst eine Vegetationsperiode vor Baubeginn) (DIN 18920:2026-06, Abschn. 7.5.2)",
        "Aushub nur durch Absaugen oder in Handarbeit; Grob- und Starkwurzeln ≥ 2 cm nicht durchtrennen; Leitungen möglichst grabenlos (DIN 18920:2026-06, Abschn. 7.5.1)",
        "artenschutzrechtliche Vorprüfung nach § 44 BNatSchG, bei mehreren Bäumen je Standort einzeln (eigene Praxis)",
      ],
      hinweis: "Bei Ver- und Entsorgungsleitungen: Rechtsanspruch nach § 6 Abs. 1 Nr. 2 (unvermeidbar), sonst Ermessen nach § 6 Abs. 2 Nr. 2. Leitungsunternehmen können nur nach § 6 Abs. 2 Nr. 2 beantragen (§ 6 Abs. 3) – Antrag daher ggf. über Eigentümer/Projektsteuerer stellen.",
      konfidenz: "sicher",
      quelle: "§§ 4 Abs. 2, 6 BaumschutzVO (HmbGVBl. Nr. 10/2023, S. 81); DIN 18920:2026-06, Abschn. 7.5.1/7.5.2",
    };
  }
  return {
    genehmigungspflichtig: true,
    ergebnis: "Aufschüttung im zu schützenden Wurzelbereich ist eine Störung nach § 4 Abs. 2 BaumschutzVO – Ausnahmegenehmigung nach § 6 erforderlich, auch bei geringer Schichtdicke.",
    hinweis: "Die Verordnung nennt Aufschüttungen ohne Mindestmaß. Wird eine Ausnahme erteilt: Ausführung nach DIN 18920:2026-06, Abschn. 7.4 (u. a. nur grobkörnige, luft- und wasserdurchlässige Böden; Vegetationstragschicht nicht näher als 1,00 m am Stammfuß).",
    konfidenz: "sicher",
    quelle: "§§ 4 Abs. 2, 6 BaumschutzVO (HmbGVBl. Nr. 10/2023, S. 81); DIN 18920:2026-06, Abschn. 7.4",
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
      quelle: "FLL-Baumkontrollrichtlinien 2020, Abschn. 5.1 und Kap. 6 (Eingehende Untersuchung bei Zweifeln nach Regelkontrolle); Methodennamen: Branchenstandard",
    };
  }
  let zeitraumHinweis = null;
  if (datumIso) {
    zeitraumHinweis = liegtInSchonzeit(datumIso)
      ? "Geplantes Datum liegt im Zeitraum 1. März–30. September (§ 39 Abs. 5 BNatSchG) — Fällung dann regulär nicht zulässig. Ob die Sperrzeit für den Standort gilt (Ausnahme u. a. für gärtnerisch genutzte Grundflächen), im Einzelfall prüfen; Artenschutz nach § 44 BNatSchG gilt ganzjährig."
      : "Geplantes Datum liegt außerhalb der Sperrzeit nach § 39 Abs. 5 BNatSchG (Oktober–Februar). Artenschutz nach § 44 BNatSchG gilt ganzjährig.";
  }
  return {
    genehmigungspflichtig: true,
    ergebnis: "Ausnahmegenehmigung nach § 6 BaumschutzVO erforderlich.",
    zeitraumHinweis,
    zusatzauflagen: [
      "Ersatzpflanzungspflicht nach Wertpunkte-System (Baumtyp, Stammumfang, Kronendurchmesser, Zustand) — HmbGVBl. Nr. 10/2023",
      "Antrag begründen mit Antragsgegenstand, Standort und Art des Baumes, Stammumfang, Kronendurchmesser, Grund und Zeitpunkt der Maßnahme sowie Umfang/Art/Standort der Ersatzpflanzung (§ 6 Abs. 4 BaumschutzVO)",
      "Gebührenrahmen nicht verlässlich bekannt — Gebührenordnung des Bezirksamts separat prüfen",
    ],
    konfidenz: "grundsatz_sicher",
    quelle: "§ 6 BaumschutzVO (HmbGVBl. Nr. 10/2023, S. 81); § 39 Abs. 5, § 44 BNatSchG (vgl. Vornholt 2025)",
  };
}
