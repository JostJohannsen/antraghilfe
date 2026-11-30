/**
 * Gestaffeltes Angebot. Preise kommen ausschließlich aus Umgebungsvariablen
 * (Railway → Variables), damit hier keine Zahlen fest im Code stehen.
 *
 *   PREIS_ANTRAGSPAKET_CENT   z. B. 2900 für 29,00 €
 *   PREIS_PRUEFUNG_CENT       z. B. 8900 für 89,00 €
 *   PRUEFUNG_PAUSE_BIS        optional, JJJJ-MM-TT: erster Tag, an dem die Prüfstufe wieder buchbar ist (Urlaub)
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
      "Rückmeldung mit Ergänzungen vor der Einreichung, Bearbeitungszeit bis zu 5 Werktage",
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

/**
 * Urlaubspause der Prüfstufe. PRUEFUNG_PAUSE_BIS = erster Tag, an dem wieder gebucht werden kann
 * (Format JJJJ-MM-TT, Datum nach deutscher Zeit). Gibt "TT.MM.JJJJ" zurück, solange pausiert, sonst null.
 */
export function pauseBis(tarifId, env = process.env, jetzt = new Date()) {
  if (tarifId !== "pruefung") return null;
  const wert = (env.PRUEFUNG_PAUSE_BIS ?? "").trim();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(wert);
  if (!m) return null;
  const heute = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(jetzt); // JJJJ-MM-TT
  return heute < wert ? `${m[3]}.${m[2]}.${m[1]}` : null;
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
    pausiertBis: pauseBis(t.id, env),
    preisCent: t.kostenlos ? 0 : preisCent(t.id, env),
    steuerhinweis: t.kostenlos ? "" : inklMwst ? "inkl. 19 % MwSt." : "gemäß § 19 UStG wird keine Umsatzsteuer berechnet",
  }));
}
