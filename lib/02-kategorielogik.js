/**
 * Schritt 2 – Maßnahmen an geschützten Bäumen/Hecken.
 *
 * Konfidenzstufen:
 *   "sicher"           – direkt aus Verordnungstext bzw. Norm
 *   "grundsatz_sicher" – Grundsatz belegt, Einzelheiten aus Praxis/Fachwissen
 *   "unsicher"         – fachlich nicht gesichert
 *
 * Abgeglichen mit dem amtlichen Text der BaumschutzVO (HmbGVBl. Nr. 10 vom
 * 07.03.2023, S. 81–88) und dem Skill „Fachbauleitung Baumschutz“ (DIN 18920:2026-06).
 */

const VO = "BaumschutzVO vom 28.02.2023 (HmbGVBl. Nr. 10/2023, S. 81)";

const GEBUEHR =
  "Verwaltungsgebühr für die Zulassung einer Ausnahme nach § 6: 25 bis 2.000 € (Anlage 1 Nr. 7.24.2 Umweltgebührenordnung in der Fassung von Art. 2 der Verordnung vom 28.02.2023; spätere Änderungen möglich)";

const ARTENSCHUTZ =
  "Unabhängig von der BaumschutzVO gilt der Artenschutz (§ 44 BNatSchG) ganzjährig, z. B. für Brutvögel und Fledermäuse.";

/* ------------------------------------------------------------------ */
/* Schnitt an Krone und Ästen                                          */
/* ------------------------------------------------------------------ */

/**
 * @param {"weg"|"gebaeude"|"formschnitt"|"anders"|boolean} grund
 *   weg         – Freihalten über Wegen zur Erfüllung von § 23 Abs. 5 HWG
 *   gebaeude    – Äste bis 15 cm Umfang, bis 1,5 m von Wand/Dach/Vorbau
 *   formschnitt – regelmäßiger Schnitt von Formbäumen, Hecken, Kopfbäumen
 *   anders      – sonstiger Kronenschnitt
 *   (boolean aus älteren Aufrufen: true = weg, false = anders)
 */
export function schritt2_lichtraumprofil(grund) {
  if (grund === true) grund = "weg";
  if (grund === false || grund === undefined) grund = "anders";
  const ausfuehrung = "Ausführung fachgerecht nach ZTV-Baumpflege; lieber hochbinden als schneiden.";

  if (grund === "weg") {
    return {
      genehmigungspflichtig: false,
      ergebnis: "Freigestellt: fachgerechte Schnittmaßnahmen zur Erfüllung der Pflichten nach § 23 Abs. 5 Hamburgisches Wegegesetz.",
      hinweis: `Freigestellt ist nur der Schnitt, der zur Erfüllung dieser Pflicht nötig ist. Im Zweifel beim Bezirksamt nachfragen, ob die Pflicht hier greift. ${ausfuehrung} Lichtraumprofil i. d. R. 4,5 m über Fahrbahnen, 2,5 m über Gehwegen (Lichtenauer et al. 2023, Kap. 5.5.7).`,
      konfidenz: "sicher",
      quelle: `§ 5 Nr. 2 ${VO}`,
    };
  }
  if (grund === "gebaeude") {
    return {
      genehmigungspflichtig: false,
      ergebnis: "Freigestellt: fachgerechtes Entfernen von Zweigen und Ästen bis 15 cm Umfang in bis zu 1,5 m Abstand von Gebäudewand, Dachüberstand oder Vorbauten (z. B. Balkon, Wintergarten).",
      hinweis: `Stärkere Äste oder Schnitte in größerem Abstand sind nicht freigestellt und brauchen eine Ausnahme nach § 6. ${ausfuehrung}`,
      konfidenz: "sicher",
      quelle: `§ 5 Nr. 4 ${VO}`,
    };
  }
  if (grund === "formschnitt") {
    return {
      genehmigungspflichtig: false,
      ergebnis: "Freigestellt: regelmäßiges fachgerechtes Beschneiden zur Beseitigung des jährlichen Zuwachses von Formbäumen und Hecken sowie des Zuwachses von Kopfbäumen.",
      hinweis: "Bei Hecken: Nach § 39 Abs. 5 BNatSchG sind vom 1. März bis 30. September nur schonende Form- und Pflegeschnitte zulässig. " + ARTENSCHUTZ,
      konfidenz: "sicher",
      quelle: `§ 5 Nr. 1 ${VO}`,
    };
  }
  return {
    genehmigungspflichtig: true,
    ergebnis: "Nicht freigestellt: Ein Kronenschnitt, der nicht unter § 5 fällt, ist eine verbotene Beschädigung nach § 4 Abs. 1 und braucht eine Ausnahmegenehmigung nach § 6.",
    hinweis: "Mögliche Ausnahmegründe u. a.: erhebliche Beeinträchtigung einer zulässigen Grundstücksnutzung (§ 6 Abs. 2 Nr. 1), Maßnahme dient der Erhaltung des Baumes (§ 6 Abs. 2 Nr. 5).",
    zusatzauflagen: [GEBUEHR],
    konfidenz: "sicher",
    quelle: `§§ 4 Abs. 1, 5, 6 ${VO}`,
  };
}

/* ------------------------------------------------------------------ */
/* Arbeiten im Wurzelbereich                                           */
/* ------------------------------------------------------------------ */

/** Zu schützender Wurzelbereich nach § 4 Abs. 2 Satz 2 BaumschutzVO. */
export const WURZELBEREICH = Object.freeze({ baum_zuschlag_m: 1.5, hecke_zuschlag_m: 0.5 });

/**
 * @param {"grabung"|"auffuellung"} art
 * @param {boolean} [imWurzelbereich=true] innerhalb Kronentraufe + 1,5 m (Hecke + 0,5 m)?
 */
export function schritt2_wurzelraumeingriff(art, imWurzelbereich = true) {
  if (!imWurzelbereich) {
    return {
      genehmigungspflichtig: false,
      ergebnis: "Keine Störung des zu schützenden Wurzelbereichs (außerhalb Kronentraufe + 1,5 m bzw. bei Hecken + 0,5 m).",
      hinweis: "Das allgemeine Verbot, geschützte Bäume zu beschädigen oder zu beeinträchtigen (§ 4 Abs. 1), gilt weiter. Der tatsächliche Wurzelbereich kann über die Kronentraufe hinausreichen (DIN 18920:2026-06, Abschn. 3.12).",
      konfidenz: "grundsatz_sicher",
      quelle: `§ 4 Abs. 1 und Abs. 2 Satz 2 ${VO}; DIN 18920:2026-06, Abschn. 3.12`,
    };
  }
  const ausnahmegruende =
    "Rechtsanspruch auf die Ausnahme u. a., wenn ein zulässiges Bauvorhaben sonst nicht oder nur mit unzumutbaren Beschränkungen verwirklicht werden kann (§ 6 Abs. 1 Nr. 1) oder Maßnahmen an Ver- und Entsorgungsleitungen unvermeidbar sind (§ 6 Abs. 1 Nr. 2); sonst Ermessen (§ 6 Abs. 2 Nr. 1 bzw. Nr. 2). Leitungsunternehmen können nur nach § 6 Abs. 2 Nr. 2 beantragen (§ 6 Abs. 3).";

  if (art === "grabung") {
    return {
      genehmigungspflichtig: true,
      ergebnis: "Abgrabungen, Ausschachtungen und das Verlegen von Leitungen im zu schützenden Wurzelbereich sind Störungen nach § 4 Abs. 2 – Ausnahmegenehmigung nach § 6 erforderlich.",
      zusatzauflagen: [
        "Mindestabstand Wurzelanlauf ↔ Baugrube/Graben/Mulde: 4-facher Stammumfang (gemessen in 1,00 m Höhe), bei Bäumen unter 20 cm Stammdurchmesser mind. 2,50 m (DIN 18920:2026-06, Abschn. 7.5.1)",
        "Bei Unterschreitung des Mindestabstands: Standsicherheitsprüfung; ist der Verlust von Wurzeln ≥ 2 cm zu erwarten, Wurzelvorhang (Breite mind. 0,25 m, möglichst eine Vegetationsperiode vor Baubeginn) (DIN 18920:2026-06, Abschn. 7.5.2)",
        "Aushub nur durch Absaugen oder in Handarbeit; Grob- und Starkwurzeln ≥ 2 cm nicht durchtrennen; Leitungen möglichst grabenlos (DIN 18920:2026-06, Abschn. 7.5.1)",
        "artenschutzrechtliche Vorprüfung nach § 44 BNatSchG, bei mehreren Bäumen je Standort einzeln (eigene Praxis)",
        GEBUEHR,
      ],
      hinweis: ausnahmegruende,
      konfidenz: "sicher",
      quelle: `§ 4 Abs. 2 Satz 3 Nr. 1 und 2, § 6 ${VO}; DIN 18920:2026-06, Abschn. 7.5.1/7.5.2`,
    };
  }
  return {
    genehmigungspflichtig: true,
    ergebnis: "Aufschüttungen im zu schützenden Wurzelbereich sind eine Störung nach § 4 Abs. 2 – Ausnahmegenehmigung nach § 6 erforderlich, auch bei geringer Schichtdicke.",
    zusatzauflagen: [
      "Ausführung nach DIN 18920:2026-06, Abschn. 7.4: nur grobkörnige, luft- und wasserdurchlässige Böden; Vegetationstragschicht nicht näher als 1,00 m am Stammfuß",
      GEBUEHR,
    ],
    hinweis: "Die Verordnung nennt Aufschüttungen ohne Mindestmaß. " + ausnahmegruende,
    konfidenz: "sicher",
    quelle: `§ 4 Abs. 2 Satz 3 Nr. 1, § 6 ${VO}; DIN 18920:2026-06, Abschn. 7.4`,
  };
}

/* ------------------------------------------------------------------ */
/* Baumschäden, Fällung                                                */
/* ------------------------------------------------------------------ */

/** Sperrzeit nach § 39 Abs. 5 BNatSchG: 1. März – 30. September (Monat 3–9). */
export function liegtInSchonzeit(datumIso) {
  const monat = Number(String(datumIso).slice(5, 7));
  return monat >= 3 && monat <= 9;
}

function zeitraum(datumIso) {
  if (!datumIso) return null;
  return liegtInSchonzeit(datumIso)
    ? "Das geplante Datum liegt zwischen 1. März und 30. September (§ 39 Abs. 5 BNatSchG). In diesem Zeitraum ist das Fällen regulär nicht zulässig. Ob die Sperrzeit für den Standort gilt (Ausnahme u. a. für gärtnerisch genutzte Grundflächen), im Einzelfall prüfen. " + ARTENSCHUTZ
    : "Das geplante Datum liegt außerhalb der Sperrzeit nach § 39 Abs. 5 BNatSchG (Oktober–Februar). " + ARTENSCHUTZ;
}

/**
 * @param {"untersuchung"|"faellung"|"abgestorben"|"gefahr"} entscheidung
 * @param {string|null} [datumIso] geplantes Fälldatum, Format YYYY-MM-DD
 */
export function schritt2_baumschaeden(entscheidung, datumIso) {
  if (entscheidung === "untersuchung") {
    return {
      genehmigungspflichtig: null,
      ergebnis: "Noch kein Antrag nötig: Zunächst den Baum eingehend untersuchen lassen (z. B. Zugversuch/SIA-Methode, Schalltomographie).",
      naechsterSchritt: "Je nach Ergebnis: Erhalt mit Maßnahmen oder Antrag auf Fällung – fehlende Stand- oder Bruchsicherheit begründet einen Rechtsanspruch auf die Ausnahme (§ 6 Abs. 1 Nr. 3). Die Behörde kann Gutachten verlangen (§ 6 Abs. 4 Satz 3).",
      konfidenz: "grundsatz_sicher",
      quelle: `FLL-Baumkontrollrichtlinien 2020, Abschn. 5.1 und Kap. 6; § 6 ${VO}`,
    };
  }
  if (entscheidung === "abgestorben") {
    return {
      genehmigungspflichtig: false,
      ergebnis: "Freigestellt: Die Beseitigung abgestorbener Bäume, Äste und Hecken sowie umgestürzter Bäume braucht keine Genehmigung.",
      hinweis: "Den abgestorbenen Zustand vorher mit Fotos dokumentieren, damit er später nachweisbar ist. Totholz ist häufig Lebensstätte geschützter Arten – " + ARTENSCHUTZ,
      zeitraumHinweis: zeitraum(datumIso),
      konfidenz: "sicher",
      quelle: `§ 5 Nr. 3 ${VO}`,
    };
  }
  if (entscheidung === "gefahr") {
    return {
      genehmigungspflichtig: false,
      ergebnis: "Freigestellt nur bei unaufschiebbaren Maßnahmen zur Abwehr einer unmittelbar drohenden Gefahr für Personen oder zur Vermeidung erheblicher Sachschäden – mit Anzeigepflicht.",
      zusatzauflagen: [
        "Maßnahme und Gefahrensituation unverzüglich der zuständigen Behörde anzeigen (Eigentümer/in bzw. dinglich Berechtigte/r)",
        "Dokumentation, unterschrieben von der ausführenden Person, mit: Standort, Stammumfang, Kronendurchmesser, Art des Gehölzes, Prüfergebnis zur Gefahrensituation, abgeleitete Notmaßnahmen, Datum der Ausführung",
        "Unterlassene Anzeige ist eine Ordnungswidrigkeit (§ 12 Abs. 1 Nr. 3)",
      ],
      hinweis: "Ist die Gefahr nicht unmittelbar, gilt das normale Verfahren: Antrag nach § 6 (fehlende Stand- oder Bruchsicherheit: Rechtsanspruch nach § 6 Abs. 1 Nr. 3).",
      konfidenz: "sicher",
      quelle: `§ 5 Nr. 12, § 12 Abs. 1 Nr. 3 ${VO}`,
    };
  }
  // Fällung
  return {
    genehmigungspflichtig: true,
    ergebnis: "Ausnahmegenehmigung nach § 6 erforderlich.",
    zeitraumHinweis: zeitraum(datumIso),
    zusatzauflagen: [
      "Ausnahmegründe mit Rechtsanspruch: u. a. zulässiges Bauvorhaben sonst nicht verwirklichbar (§ 6 Abs. 1 Nr. 1), fehlende Stand- oder Bruchsicherheit mit erheblicher Gefahr, die nicht anders zumutbar zu beheben ist (§ 6 Abs. 1 Nr. 3)",
      "Ausnahmegründe nach Ermessen: u. a. erhebliche Beeinträchtigung einer zulässigen Grundstücksnutzung (§ 6 Abs. 2 Nr. 1), Baum ist krank (§ 6 Abs. 2 Nr. 4), invasive Art der EU-Unionsliste (§ 6 Abs. 2 Nr. 6)",
      "Antrag begründen mit Standort und Art des Baumes, Stammumfang, Kronendurchmesser, Grund und Zeitpunkt der Maßnahme, Umfang und Standort der Ersatzpflanzung sowie den Eigentumsverhältnissen (§ 6 Abs. 4)",
      "Ersatzpflanzung nach Wertpunkten der Anlage zur BaumschutzVO (§ 7); ist sie auf dem Grundstück nicht möglich, Ersatzzahlung (§ 8)",
      GEBUEHR,
    ],
    konfidenz: "sicher",
    quelle: `§§ 6–8 und Anlage ${VO}; § 39 Abs. 5, § 44 BNatSchG`,
  };
}
