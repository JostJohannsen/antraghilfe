/**
 * Schritt 1 – Grundprüfung: Ist der Baum / das Gehölz nach der
 * Hamburgischen Baumschutzverordnung (HmbBaumSchVO) 2023 geschützt?
 *
 * Quellenbasis: siehe 00-README-quellenbasis.md
 * Inhalt unverändert übernommen aus dem Artifact
 * „Genehmigungsprüfung Baumschutz Hamburg“ (Stand 2026-11-29).
 */

export const SCHWELLEN = Object.freeze({
  einzelbaum_umfang_cm: 80,
  mehrstaemmig_dickster_stamm_cm: 50,
  gruppe_ein_stamm_cm: 50,
  gruppe_mindestumfang_cm: 30,
  hecke_hoehe_cm: 80,
});

const QUELLE_VO = "HmbBaumSchVO 2023, amtlicher Verordnungstext";

/**
 * @param {object} input
 * @param {"einzelbaum"|"mehrstaemmig"|"baumgruppe_reihe"|"hecke"} input.wuchsform
 * @param {boolean} [input.ist_obstbaum]
 * @param {boolean} [input.ist_walnuss_oder_esskastanie]
 * @param {number}  [input.stammumfang_cm]   Einzelbaum bzw. geprüfter Baum in Gruppe (130 cm Höhe)
 * @param {number[]} [input.stammumfaenge_cm] Mehrstämmig bzw. alle Bäume der Gruppe/Reihe
 * @param {number}  [input.hoehe_cm]          Hecke
 */
export function pruefeGenehmigungspflicht(input) {
  const hinweise = [];

  if (input.ist_obstbaum && !input.ist_walnuss_oder_esskastanie) {
    return {
      geschuetzt: false,
      genehmigungspflichtig: false,
      ergebnis: "Obstbaum (kein Walnuss/keine Esskastanie) – nicht durch die HmbBaumSchVO geschützt.",
      hinweise,
      konfidenz: "sicher",
      quelle: QUELLE_VO,
    };
  }

  let geschuetzt = false;
  let schutzgrund = "";

  switch (input.wuchsform) {
    case "einzelbaum": {
      const u = input.stammumfang_cm ?? 0;
      geschuetzt = u >= SCHWELLEN.einzelbaum_umfang_cm;
      schutzgrund = `Einzelbaum, Stammumfang ${u} cm (Schwelle: ${SCHWELLEN.einzelbaum_umfang_cm} cm)`;
      break;
    }
    case "mehrstaemmig": {
      const staemme = input.stammumfaenge_cm ?? [];
      const dickster = Math.max(0, ...staemme);
      geschuetzt = dickster >= SCHWELLEN.mehrstaemmig_dickster_stamm_cm;
      schutzgrund = `Mehrstämmiger Baum, dickster Stamm ${dickster} cm (Schwelle: ${SCHWELLEN.mehrstaemmig_dickster_stamm_cm} cm)`;
      break;
    }
    case "baumgruppe_reihe": {
      const staemme = input.stammumfaenge_cm ?? [];
      const gruppeGeschuetzt = staemme.some((u) => u >= SCHWELLEN.gruppe_ein_stamm_cm);
      const eigenerUmfang = input.stammumfang_cm ?? 0;
      geschuetzt = gruppeGeschuetzt && eigenerUmfang >= SCHWELLEN.gruppe_mindestumfang_cm;
      schutzgrund = `Baumgruppe/-reihe: Gruppenschwelle ${gruppeGeschuetzt ? "erreicht" : "nicht erreicht"}, eigener Umfang ${eigenerUmfang} cm (Mindestmaß: ${SCHWELLEN.gruppe_mindestumfang_cm} cm)`;
      break;
    }
    case "hecke": {
      const h = input.hoehe_cm ?? 0;
      geschuetzt = h >= SCHWELLEN.hecke_hoehe_cm;
      schutzgrund = `Hecke, Höhe ${h} cm (Schwelle: ${SCHWELLEN.hecke_hoehe_cm} cm)`;
      break;
    }
    default:
      throw new Error(`Unbekannte Wuchsform: ${input.wuchsform}`);
  }

  hinweise.push("HmbBaumSchVO 2023, amtlicher Verordnungstext/Begründung");

  return {
    geschuetzt,
    genehmigungspflichtig: geschuetzt,
    ergebnis: geschuetzt ? `Geschützt: ${schutzgrund}.` : `Nicht geschützt: ${schutzgrund}.`,
    hinweise,
    konfidenz: "sicher",
    quelle: QUELLE_VO,
  };
}
