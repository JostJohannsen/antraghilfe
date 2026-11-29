/**
 * Schritt 1 – Ist der Baum / das Gehölz nach der Hamburgischen
 * Baumschutzverordnung (BaumschutzVO) vom 28.02.2023 geschützt?
 *
 * Abgeglichen mit dem amtlichen Text: HmbGVBl. Nr. 10 vom 07.03.2023, S. 81–88.
 */

export const SCHWELLEN = Object.freeze({
  einzelbaum_umfang_cm: 80, //            § 1 Abs. 1 Satz 1 Nr. 1
  gruppe_ein_stamm_cm: 50, //             § 1 Abs. 1 Satz 1 Nr. 2
  gruppe_mindestumfang_cm: 30, //         § 1 Abs. 1 Satz 1 Nr. 2
  gruppe_mindestanzahl: 3, //             § 1 Abs. 1 Satz 1 Nr. 2
  mehrstaemmig_ein_stamm_cm: 50, //       § 1 Abs. 1 Satz 1 Nr. 3
  hecke_hoehe_cm: 80, //                  § 1 Abs. 2
  messhoehe_cm: 130, //                   § 1 Abs. 1 Satz 2
});

const VO = "BaumschutzVO vom 28.02.2023 (HmbGVBl. Nr. 10/2023, S. 81)";

export const MESSHINWEIS =
  "Der Stammumfang wird in 130 cm Höhe über dem Boden gemessen; liegt der Kronenansatz tiefer, unmittelbar unter dem Kronenansatz (§ 1 Abs. 1 Satz 2 BaumschutzVO).";

export const ANWENDUNGSBEREICH =
  "Die BaumschutzVO gilt nicht für Bäume und Hecken in Wald, im Nationalpark Hamburgisches Wattenmeer, in Naturschutzgebieten, als Naturdenkmal und in den meisten Landschaftsschutzgebieten – dort gelten eigene Vorschriften (§ 2 BaumschutzVO).";

/**
 * @param {object} input
 * @param {"einzelbaum"|"mehrstaemmig"|"baumgruppe_reihe"|"hecke"} input.wuchsform
 * @param {boolean} [input.ist_obstbaum]
 * @param {boolean} [input.ist_walnuss_oder_esskastanie]
 * @param {boolean} [input.ist_verkaufsware]       Verkaufsware in Baumschule/Gärtnerei/Gartenfachhandel
 * @param {number}  [input.stammumfang_cm]          Einzelbaum bzw. betroffener Baum der Gruppe
 * @param {number[]} [input.stammumfaenge_cm]       Stämme (mehrstämmig) bzw. Bäume der Gruppe/Reihe
 * @param {boolean} [input.kronen_beruehren_sich]   Gruppe/Reihe: Kronenbereiche berühren sich oder gehen ineinander über
 * @param {number}  [input.hoehe_cm]                Hecke
 */
export function pruefeGenehmigungspflicht(input) {
  const hinweise = [ANWENDUNGSBEREICH];
  const ergebnis = (geschuetzt, text, quelle) => ({
    geschuetzt,
    genehmigungspflichtig: geschuetzt,
    ergebnis: text,
    hinweise,
    konfidenz: "sicher",
    quelle: `${quelle} ${VO}`,
  });

  if (input.ist_verkaufsware) {
    return ergebnis(false, "Für den Verkauf vorgesehene Bäume in Baumschulen, Gärtnereien und im Gartenfachhandel sind nicht geschützt.", "§ 1 Abs. 3 Nr. 1");
  }
  if (input.ist_obstbaum && !input.ist_walnuss_oder_esskastanie) {
    return ergebnis(false, "Obstbäume sind nicht geschützt – ausgenommen Walnussbäume und Esskastanien.", "§ 1 Abs. 3 Nr. 2");
  }

  switch (input.wuchsform) {
    case "einzelbaum": {
      const u = input.stammumfang_cm ?? 0;
      hinweise.push(MESSHINWEIS);
      const ja = u >= SCHWELLEN.einzelbaum_umfang_cm;
      return ergebnis(ja, `${ja ? "Geschützt" : "Nicht geschützt"}: Einzelbaum, Stammumfang ${u} cm (Schwelle: 80 cm).`, "§ 1 Abs. 1 Satz 1 Nr. 1");
    }
    case "mehrstaemmig": {
      const staemme = input.stammumfaenge_cm ?? [];
      const dickster = Math.max(0, ...staemme);
      hinweise.push(MESSHINWEIS);
      const ja = dickster >= SCHWELLEN.mehrstaemmig_ein_stamm_cm;
      return ergebnis(ja, `${ja ? "Geschützt" : "Nicht geschützt"}: Mehrstämmiger Baum, stärkster Stamm ${dickster} cm (Schwelle: mindestens ein Stamm 50 cm).`, "§ 1 Abs. 1 Satz 1 Nr. 3");
    }
    case "baumgruppe_reihe": {
      const baeume = input.stammumfaenge_cm ?? [];
      const eigen = input.stammumfang_cm ?? 0;
      hinweise.push(MESSHINWEIS);
      // Ein Baum ab 80 cm ist unabhängig von der Gruppe als Einzelbaum geschützt.
      if (eigen >= SCHWELLEN.einzelbaum_umfang_cm) {
        return ergebnis(true, `Geschützt: Der betroffene Baum hat ${eigen} cm Stammumfang und ist damit schon als Einzelbaum geschützt (Schwelle: 80 cm).`, "§ 1 Abs. 1 Satz 1 Nr. 1");
      }
      const anzahlOk = baeume.length >= SCHWELLEN.gruppe_mindestanzahl;
      const kronenOk = input.kronen_beruehren_sich === true;
      const einerOk = baeume.some((u) => u >= SCHWELLEN.gruppe_ein_stamm_cm);
      const eigenOk = eigen >= SCHWELLEN.gruppe_mindestumfang_cm;
      const ja = anzahlOk && kronenOk && einerOk && eigenOk;
      const gruende = [
        `${baeume.length} Bäume (mindestens 3: ${anzahlOk ? "ja" : "nein"})`,
        `Kronen berühren sich: ${kronenOk ? "ja" : "nein"}`,
        `ein Baum mit mindestens 50 cm: ${einerOk ? "ja" : "nein"}`,
        `betroffener Baum ${eigen} cm (mindestens 30 cm: ${eigenOk ? "ja" : "nein"})`,
      ].join("; ");
      return ergebnis(ja, `${ja ? "Geschützt" : "Nicht geschützt"} als Baumgruppe/-reihe: ${gruende}.`, "§ 1 Abs. 1 Satz 1 Nr. 2");
    }
    case "hecke": {
      const h = input.hoehe_cm ?? 0;
      const ja = h >= SCHWELLEN.hecke_hoehe_cm;
      return ergebnis(ja, `${ja ? "Geschützt" : "Nicht geschützt"}: Hecke, Höhe ${h} cm (Mindesthöhe: 80 cm).`, "§ 1 Abs. 2");
    }
    default:
      throw new Error(`Unbekannte Wuchsform: ${input.wuchsform}`);
  }
}
