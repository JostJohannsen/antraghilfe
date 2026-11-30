/**
 * Gestaffeltes Angebot. Preise kommen ausschließlich aus Umgebungsvariablen
 * (Railway → Variables), damit hier keine Zahlen fest im Code stehen.
 *
 *   PREIS_ANTRAGSPAKET_CENT   z. B. 2900 für 29,00 €
 *   PREIS_PRUEFUNG_CENT       z. B. 8900 für 89,00 €
 *   PREISE_INKL_MWST          "ja" (Standard) oder "nein" (Kleinunternehmer § 19 UStG)
 */

export const TARIFE = Object.freeze({
  schnellcheck: {
    id: "schnellcheck",
    name: "Schnellcheck",
    beschreibung: "Ist der Baum geschützt? Ist die Maßnahme genehmigungspflichtig? Ergebnis mit Begründung.",
    leistungen: ["Schutzstatus nach BaumschutzVO", "Genehmigungspflicht ja/nein", "Begründung mit Schwellenwert"],
    kostenlos: true,
  },
  antragspaket: {
    id: "antragspaket",
    name: "Antragspaket",
    beschreibung: "Vollständige Auswertung und druckfertiger Antragsentwurf zum Selbsteinreichen.",
    leistungen: [
      "alles aus dem Schnellcheck",
      "Auflagen, Hinweise und Fristen",
      "Rechtsgrundlagen und Normen mit Fundstelle",
      "Antragsentwurf nach § 6 Abs. 4 BaumschutzVO (drucken oder als PDF speichern)",
    ],
    envPreis: "PREIS_ANTRAGSPAKET_CENT",
  },
  pruefung: {
    id: "pruefung",
    name: "Antrag + Sachverständigen-Prüfung",
    beschreibung: "Wie das Antragspaket – zusätzlich prüft das Sachverständigenbüro Ihren Antrag vor der Einreichung.",
    leistungen: [
      "alles aus dem Antragspaket",
      "fachliche Prüfung des Antrags durch das Sachverständigenbüro",
      "Rückmeldung mit Ergänzungen vor der Einreichung, Bearbeitungszeit bis zu 3 Werktage",
    ],
    envPreis: "PREIS_PRUEFUNG_CENT",
  },
});

export function preisCent(tarifId, env = process.env) {
  const t = TARIFE[tarifId];
  if (!t || t.kostenlos) return 0;
  const n = Number.parseInt(env[t.envPreis] ?? "", 10);
  return Number.isInteger(n) && n >= 50 ? n : null; // null = noch nicht konfiguriert
}

/** Öffentliche Sicht auf die Tarife für die Oberfläche. */
export function tarifUebersicht(env = process.env) {
  const inklMwst = (env.PREISE_INKL_MWST ?? "ja").toLowerCase() !== "nein";
  return Object.values(TARIFE).map((t) => ({
    id: t.id,
    name: t.name,
    beschreibung: t.beschreibung,
    leistungen: t.leistungen,
    kostenlos: !!t.kostenlos,
    preisCent: t.kostenlos ? 0 : preisCent(t.id, env),
    steuerhinweis: t.kostenlos ? "" : inklMwst ? "inkl. 19 % MwSt." : "gemäß § 19 UStG wird keine Umsatzsteuer berechnet",
  }));
}
