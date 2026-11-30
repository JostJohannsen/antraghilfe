// Maßnahmenkatalog nach ZTV-Baumpflege 2017 (FLL). Eigene Kurzfassung mit Fundstelle, kein Auszug.
// ausgewertet: true = Abschnittstext wurde gelesen; false = nur Überschrift bekannt, Inhalt vor Verwendung nachlesen.
export const QUELLE = "ZTV-Baumpflege 2017 (FLL)";

export const ALLGEMEIN = [
  { ztv: "3.1.1", text: "Das Arbeitsverfahren wird so gewählt, dass Schäden am Baum, im Wurzelbereich und im Baumumfeld vermieden werden." },
  { ztv: "3.1.1", text: "Bei Seilklettertechnik werden Kambiumschoner verwendet; Steigeisen sind bei Baumpflegearbeiten unzulässig." },
  { ztv: "3.1.2", text: "Artenschutzrechtliche Belange sind während der Ausführung zu beachten." },
  { ztv: "3.1.3", text: "Schnitte erhalten den Astring. Starkäste werden nicht abgeschnitten, bei schwach abschottenden Arten (z. B. Aesculus, Betula, Populus, Salix) auch keine Grobäste." },
  { ztv: "1.1", text: "Gesetzliche Bestimmungen und Baumschutzsatzungen bleiben von der ZTV unberührt; die Genehmigung nach der BaumschutzVO muss vor Ausführung vorliegen." },
];

export const MASSNAHMEN = [
  { id: "jungbaumpflege", ztv: "3.2.1", titel: "Jungbaumpflege (Erziehungs- und Aufbauschnitt)", ausgewertet: true,
    kurz: "Schnitt im Fein- und Schwachastbereich: Konkurrenten zum Leittrieb, tote, gebrochene, reibende und einwachsende Schwachäste entfernen; Baumbindungen prüfen." },
  { id: "kronenpflege", ztv: "3.2.2", titel: "Kronenpflege", ausgewertet: true,
    kurz: "Art- bzw. sortentypisches Erscheinungsbild erhalten; Totholz (3–10 cm), Bruchäste und Äste mit Einwuchsrinde entfernen oder einkürzen." },
  { id: "lichtraumprofil", ztv: "3.2.3", titel: "Lichtraumprofilschnitt", ausgewertet: true,
    kurz: "Schnitt zur Erhaltung oder Herstellung des Lichten Raumes im Fein- und Schwachastbereich, bei effektiv abschottenden Arten auch im Grobastbereich." },
  { id: "totholz", ztv: "3.2.4", titel: "Totholzentfernung", ausgewertet: true,
    kurz: "Tote Äste von 3 bis 10 cm Basisdurchmesser entfernen; keine Wundbehandlungsstoffe." },
  { id: "austriebe", ztv: "3.2.5", titel: "Entfernung von Stamm- und Stockaustrieben", ausgewertet: true,
    kurz: "Von Hand abstreifen oder flach an der Basis schneiden; keine Motorsägen oder Freischneider." },
  { id: "formschnitt", ztv: "3.2.6", titel: "Formschnitt", ausgewertet: true,
    kurz: "Zuwachs über die vorgegebene Form hinaus entfernen, mit Heckenschere oder Handschere." },
  { id: "kopfbaum", ztv: "3.2.7", titel: "Kopfbaumschnitt", ausgewertet: true,
    kurz: "Triebe auf dem Kopf flach an der Basis ohne Verletzung des Kopfes abschneiden, in der Vegetationsruhe." },
  { id: "einkuerzung", ztv: "3.3.1", titel: "Einkürzung (Äste, Kronenteile, Krone)", ausgewertet: true,
    kurz: "Stark eingreifend: Äste bis maximal Grobaststärke einkürzen oder entnehmen, Schnitt auf Zugast/Versorgungsast." },
  { id: "sofort", ztv: "3.3.2", titel: "Sofortmaßnahmen nach Sturm- oder Eisbruch", ausgewertet: true,
    kurz: "Einkürzung nach den Erfordernissen der Verkehrssicherheit; Bruchstellen ab 3 cm glatt nachschneiden." },
  { id: "staender", ztv: "3.3.3", titel: "Nachbehandlung geschädigter Bäume mit Ständerbildung", ausgewertet: true,
    kurz: "Ständer einkürzen oder entfernen, sodass allmählich eine Sekundärkrone entsteht." },
  { id: "kronensicherung", ztv: "3.4", titel: "Kronensicherung", ausgewertet: false, kurz: "Einbau und Wartung; Inhalt vor Verwendung in der ZTV nachlesen." },
  { id: "baumstuetze", ztv: "3.5", titel: "Baumstützen / Aststützen", ausgewertet: false, kurz: "Inhalt vor Verwendung in der ZTV nachlesen." },
  { id: "rindenablösung", ztv: "3.7.1", titel: "Behandlung frischer und flächiger Rindenablösungen (z. B. Anfahrschäden)", ausgewertet: false, kurz: "Inhalt vor Verwendung in der ZTV nachlesen." },
  { id: "wurzelschaeden", ztv: "3.7.2", titel: "Behandlung von Wurzelschäden", ausgewertet: false, kurz: "Inhalt vor Verwendung in der ZTV nachlesen." },
  { id: "rindenschutz", ztv: "3.8", titel: "Schutz vor Rindenschäden", ausgewertet: false, kurz: "Inhalt vor Verwendung in der ZTV nachlesen." },
  { id: "fremdbewuchs", ztv: "3.10", titel: "Entfernung baumfremden Bewuchses", ausgewertet: false, kurz: "Inhalt vor Verwendung in der ZTV nachlesen." },
  { id: "wurzelbereich", ztv: "3.12", titel: "Verbesserung des Wurzelbereichs", ausgewertet: false, kurz: "Inhalt vor Verwendung in der ZTV nachlesen." },
];

export function katalog() {
  return { quelle: QUELLE, hinweis: "Fällungen sind keine ZTV-Baumpflege-Maßnahme und stehen deshalb nicht im Katalog.", allgemein: ALLGEMEIN, massnahmen: MASSNAHMEN };
}
