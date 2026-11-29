/**
 * Ersatzbedarf für die Fällung eines Baumes nach der Anlage (Teil I) zur
 * BaumschutzVO vom 28.02.2023 (HmbGVBl. Nr. 10/2023, S. 85–88).
 *
 * Ermessensspielräume der Behörde (Zuschläge „bis zu“, Abschläge) werden als
 * Eingabe übernommen; das Ergebnis ist daher eine Abschätzung.
 */

const ANLAGE = "Anlage Teil I zur BaumschutzVO vom 28.02.2023 (HmbGVBl. Nr. 10/2023, S. 85–88)";

/** Tabelle 1.1 */
export const BAUMTYP = Object.freeze({ laubbaum: 2, nadelbaum: 1, nadelbaum_naturraumtypisch: 2 });

/** Tabelle 1.4 */
export const ZUSTAND = Object.freeze({
  sehr_schlecht: 0, //  sehr schlecht, absterbend – zusätzlich Begrenzung auf höchstens 5
  schlecht: 1, //       sehr stark geschädigt, z. B. altersbedingt
  mittel: 2, //         stark geschädigt
  gut: 3, //            geschädigt
  sehr_gut: 4, //       gesund bis leicht geschädigt
});

/** Tabelle 1.2: Stammumfang */
export function punkteStammumfang(umfangCm) {
  if (umfangCm >= 320) return 5;
  if (umfangCm >= 240) return 4;
  if (umfangCm >= 160) return 3;
  if (umfangCm >= 80) return 2;
  return 1; // * nur Baum in Gruppe/Reihe bzw. mehrstämmig (§ 1 Abs. 1)
}

/** Tabelle 1.2, Absatz zu mehrstämmigen Bäumen */
export function punkteMehrstaemmig(staemmeCm) {
  const sortiert = [...staemmeCm].sort((a, b) => b - a);
  const dickster = sortiert[0] ?? 0;
  if (dickster < 80) return 1;
  const weitere = sortiert.slice(1).filter((u) => u >= 80).length;
  return Math.min(4, punkteStammumfang(dickster) + weitere);
}

/** Tabelle 1.3: Kronendurchmesser */
export function punkteKrone(durchmesserM) {
  if (durchmesserM >= 20) return 5;
  if (durchmesserM >= 15) return 4;
  if (durchmesserM >= 10) return 3;
  if (durchmesserM >= 5) return 2;
  return 1;
}

/** Tabelle 2: Wertpunkte → Anzahl Ersatzbäume */
export function ersatzbaeume(wertpunkte) {
  const stufen = [
    [20, 15, "besonders herausragend"],
    [18, 13, "herausragend"],
    [16, 10, "besonders wertvoll"],
    [14, 7, "sehr wertvoll"],
    [12, 5, "wertvoll"],
    [10, 3, "weniger wertvoll"],
    [8, 2, "noch wertvoll"],
    [5, 1, "untergeordnet"],
  ];
  for (const [ab, anzahl, stufe] of stufen) if (wertpunkte >= ab) return { anzahl, stufe };
  return { anzahl: 0, stufe: "unbedeutend" };
}

const begrenze = (v, min, max) => Math.max(min, Math.min(max, Number(v) || 0));

/**
 * @param {object} e
 * @param {"laubbaum"|"nadelbaum"|"nadelbaum_naturraumtypisch"} e.baumtyp
 * @param {number} [e.stammumfang_cm]          Einzelstamm
 * @param {number[]} [e.staemme_cm]            mehrstämmig (hat Vorrang)
 * @param {number} e.kronendurchmesser_m
 * @param {number} [e.zuschlag_saeule]         0–3 (Tab. 1.3)
 * @param {keyof ZUSTAND} e.zustand
 * @param {number} [e.zuschlag_ortsbild]       0–2 (Tab. 1.5.1)
 * @param {number} [e.zuschlag_artenschutz]    0–3 (Tab. 1.5.2)
 * @param {number} [e.zuschlag_besonderheit]   0–1 (Tab. 1.5.3)
 * @param {number} [e.abschlag]                0–4 (Tab. 1.6, nicht bei Habitatbäumen)
 */
export function berechneWertpunkte(e) {
  if (!(e.baumtyp in BAUMTYP)) throw new Error("Unbekannter Baumtyp");
  if (!(e.zustand in ZUSTAND)) throw new Error("Unbekannter Zustand");

  const posten = [];
  const p11 = BAUMTYP[e.baumtyp];
  posten.push(["1.1 Baumtyp", p11]);

  const p12 = e.staemme_cm?.length > 1 ? punkteMehrstaemmig(e.staemme_cm) : punkteStammumfang(e.stammumfang_cm ?? 0);
  posten.push(["1.2 Stammumfang", p12]);

  const saeule = begrenze(e.zuschlag_saeule, 0, 3);
  const p13 = punkteKrone(e.kronendurchmesser_m ?? 0) + saeule;
  posten.push([`1.3 Kronendurchmesser${saeule ? " inkl. Säulenzuschlag" : ""}`, p13]);

  let zwischensumme = p11 + p12 + p13;
  const p14 = ZUSTAND[e.zustand];
  const hinweise = [];
  if (e.zustand === "sehr_schlecht" && zwischensumme > 5) {
    hinweise.push(`Zustand „sehr schlecht, absterbend“: bis dahin erreichte Wertpunkte von ${zwischensumme} auf höchstens 5 begrenzt (Tab. 1.4).`);
    zwischensumme = 5;
  }
  posten.push(["1.4 Zustand", p14]);

  const z1 = begrenze(e.zuschlag_ortsbild, 0, 2);
  const z2 = begrenze(e.zuschlag_artenschutz, 0, 3);
  const z3 = begrenze(e.zuschlag_besonderheit, 0, 1);
  if (z1) posten.push(["1.5.1 Zuschlag Orts-/Landschaftsbild", z1]);
  if (z2) posten.push(["1.5.2 Zuschlag Artenschutz/Naturschutz", z2]);
  if (z3) posten.push(["1.5.3 Zuschlag Besonderheiten", z3]);

  let ab = begrenze(e.abschlag, 0, 4);
  if (ab && z2) {
    hinweise.push("Abschläge nach Tab. 1.6 gelten nicht für Habitatbäume – bei einem Artenschutz-Zuschlag bitte prüfen, ob der Abschlag zulässig ist.");
  }
  if (ab) posten.push(["1.6 Abschlag", -ab]);

  const summe = zwischensumme + p14 + z1 + z2 + z3 - ab;
  const { anzahl, stufe } = ersatzbaeume(summe);

  if (z1 || z2 || z3 || ab || saeule) {
    hinweise.push("Zu- und Abschläge legt die Behörde nach Einzelfall fest („bis zu“). Das Ergebnis ist eine Abschätzung.");
  }
  if (e.zustand === "sehr_schlecht") {
    hinweise.push("Die Anlage regelt nicht ausdrücklich, ob die Zu- und Abschläge nach der Begrenzung auf 5 noch hinzukommen; hier werden sie hinzugerechnet.");
  }

  return {
    posten,
    summe,
    stufe,
    ersatzbaeume: anzahl,
    qualitaet:
      "Klein- und mittelkronige Arten: Ersatz mit mind. 16–18 cm Stammumfang; großkronige Arten: mind. 18–20 cm; Baumschulware, dreimal verpflanzt mit Ballen. Nur Arten, die im Laufe ihres Wachstums die Schutzkriterien nach § 1 erreichen können.",
    alternativen:
      "Lassen die Grundstücksverhältnisse keine Bäume zu: 15 m Hecke (3 Pflanzen je m, 1–1,25 m hoch) oder 15 m² artenreiche Dachbegrünung (> 20 Arten, mind. 8 cm Substrat) je Ersatzbaum; sonst Ersatzzahlung nach § 8.",
    hinweise,
    quelle: `${ANLAGE}; § 7 BaumschutzVO`,
  };
}
