# Quellenbasis

Die Entscheidungslogik in `src/` stützt sich auf:

1. **Hamburgische Baumschutzverordnung vom 28.02.2023**, HmbGVBl. Nr. 10 vom 07.03.2023, S. 81–88 (amtlich).
2. **DIN 18920:2026-06** (gültige Fassung; ersetzt DIN 18920:2014-07).
3. **FLL-Baumkontrollrichtlinien 2020**.
4. **Lichtenauer, Gaiser, Streckenbach (2023):** Praxishandbuch Bäume und Baustellen.
5. **Vornholt (2025):** Baumschutzvorschriften & aktuelle Urteile (Vortrag).
6. Eigene frühere Antragsunterlagen des Büros.
7. **Keine Inhalte aus Drittgutachten.**

Rangfolge bei Widersprüchen: BaumschutzVO → DIN 18920:2026-06 → FLL → Praxishandbuch → Vorträge.

## Konfidenzstufen

| Stufe              | Bedeutung                                                         |
|--------------------|-------------------------------------------------------------------|
| `sicher`           | direkt aus Verordnungstext bzw. Norm belegt                       |
| `grundsatz_sicher` | Grundsatz belegt, Einzelheiten aus eigener Praxis bzw. Fachwissen |
| `unsicher`         | fachlich nicht gesichert, nur als Hinweis verwenden               |

## Abgleich mit dem Skill „Fachbauleitung Baumschutz“ (29.11.2026)

Grundlage: Quellenverzeichnis des Skills, Stand 12.11.2026. Nicht gegen die Originaldokumente
geprüft (Ordner `G:\Meine Ablage\BaumpflgeJohannsen\Sachverständiger` war in dieser Sitzung nicht verbunden).

### Bestätigt und Quelle ergänzt

| Regel | Fundstelle laut Skill |
|---|---|
| Zu schützender Wurzelbereich = Kronentraufe + 1,5 m, Hecken + 0,5 m | § 4 Abs. 2 BaumschutzVO |
| Abgrabungen, Aufschüttungen, Leitungen, Versiegelung, Verdichtung u. a. sind Störungen des Wurzelbereichs | § 4 Abs. 2 BaumschutzVO |
| Ausnahme im Einzelfall, Leitungen: Anspruch Abs. 1 Nr. 2 / Ermessen Abs. 2 Nr. 2, Leitungsunternehmen nur Abs. 2 Nr. 2 | § 6 Abs. 1–3 BaumschutzVO |
| Antragsinhalte (Standort, Art, Stammumfang, Kronendurchmesser, Grund, Zeitpunkt, Ersatzpflanzung) | § 6 Abs. 4 BaumschutzVO |
| Abstand Wurzelanlauf ↔ Baugrube: 4-facher Stammumfang (1,00 m Höhe), bei < 20 cm Stammdurchmesser mind. 2,50 m | DIN 18920:2026-06, Abschn. 7.5.1 |
| Unterschreitung → Standsicherheitsprüfung; Wurzelverlust ≥ 2 cm → Wurzelvorhang | DIN 18920:2026-06, Abschn. 7.5.2 |
| Wurzeln ≥ 2 cm nicht durchtrennen; Aushub absaugen/Handarbeit | DIN 18920:2026-06, Abschn. 7.5.1 |
| Ausführung Bodenauftrag | DIN 18920:2026-06, Abschn. 7.4 |
| Eingehende Untersuchung erst bei Zweifeln nach der Regelkontrolle | FLL-Baumkontrollrichtlinien 2020, Abschn. 5.1, Kap. 6 |
| Sperrzeit für Fällungen ergibt sich aus § 39 Abs. 5 BNatSchG, Artenschutz aus § 44 | Vornholt 2025 |

### Korrigiert

| Vorher | Jetzt | Grund |
|---|---|---|
| Wurzelvorhang „im Traufbereich (4× Stammumfang, min. 2,50 m)“, Quelle „eigene Anträge“ | Abstand zum **Wurzelanlauf**, Stammumfang in 1,00 m Höhe, 2,50 m bei < 20 cm Stammdurchmesser; Wurzelvorhang erst bei Unterschreitung und Wurzelverlust ≥ 2 cm | Normformulierung DIN 18920:2026-06, 7.5.1/7.5.2 |
| Auffüllung: „20-cm-Wert aus DIN/FLL nur Ausführungsstandard“ | entfernt | Ein 20-cm-Wert für Bodenauftrag steht in keiner Skill-Quelle. 20 cm kommen in der DIN nur beim Aufbau für befristete Belastung vor (7.7). |
| Schonzeit mit Quelle „HmbBaumSchVO“ | Quelle § 39 Abs. 5 BNatSchG, Hinweis auf § 44 | Die Regel stammt aus dem BNatSchG |
| keine Prüfung, ob der Eingriff im Wurzelbereich liegt | neue Frage „innerhalb Kronentraufe + 1,5 m?“ | § 4 Abs. 2 BaumschutzVO |

## Abgleich mit dem amtlichen Verordnungstext (29.11.2026)

Grundlage: BaumschutzVO vom 28.02.2023, HmbGVBl. Nr. 10 vom 07.03.2023, S. 81–88
(von JJ hochgeladenes PDF, vollständig gelesen inkl. Anlage).

### Bestätigt

| Regel im Code | Fundstelle |
|---|---|
| Einzelbaum ab 80 cm Stammumfang | § 1 Abs. 1 Satz 1 Nr. 1 |
| Baumgruppe/-reihe: einer ≥ 50 cm, geschützt nur Bäume ≥ 30 cm | § 1 Abs. 1 Satz 1 Nr. 2 |
| Mehrstämmig: wenigstens ein Stamm ≥ 50 cm | § 1 Abs. 1 Satz 1 Nr. 3 |
| **Messhöhe 130 cm**, bei tieferem Kronenansatz unmittelbar darunter | § 1 Abs. 1 Satz 2 |
| Hecken ab 80 cm Höhe | § 1 Abs. 2 |
| Obstbäume nicht geschützt, außer Walnuss und Esskastanie | § 1 Abs. 3 Nr. 2 |
| Wurzelbereich = Kronentraufe + 1,5 m, Hecke + 0,5 m | § 4 Abs. 2 Satz 2 |
| Abgrabungen, Ausschachtungen, **Aufschüttungen** als Störung | § 4 Abs. 2 Satz 3 Nr. 1 (die ursprüngliche Fundstelle war richtig) |
| Rückschnitt zur Erfüllung von § 23 Abs. 5 HWG freigestellt | § 5 Nr. 2 |
| Ausnahmen, Antragsberechtigung, Antragsinhalte | § 6 Abs. 1–4 |
| Ersatzpflanzung nach Wertpunkten (Baumtyp, Stammumfang, Krone, Zustand, Zu-/Abschläge) | § 7, Anlage Teil I |

### Korrigiert bzw. ergänzt

| Vorher | Jetzt | Fundstelle |
|---|---|---|
| Baumgruppe ohne Mindestanzahl und Kronenbedingung | mind. 3 Bäume, Kronenbereiche berühren sich oder gehen ineinander über; ab 80 cm immer als Einzelbaum geschützt | § 1 Abs. 1 Satz 1 Nr. 1 und 2 |
| – | Verkaufsware in Baumschulen/Gärtnereien nicht geschützt | § 1 Abs. 3 Nr. 1 |
| – | Hinweis Anwendungsbereich (Wald, NSG, Naturdenkmal, die meisten LSG) | § 2 |
| Schnitt: nur Weg/sonstiges | zusätzlich freigestellt: Äste bis 15 cm Umfang bis 1,5 m vor Gebäude; Formschnitt von Hecken, Form- und Kopfbäumen | § 5 Nr. 4, Nr. 1 |
| Baumschäden: Untersuchung/Fällung | zusätzlich: abgestorbene/umgestürzte Bäume freigestellt; akute Gefahr freigestellt mit Anzeige- und Dokumentationspflicht | § 5 Nr. 3, Nr. 12, § 12 Abs. 1 Nr. 3 |
| Fällung ohne Ausnahmegründe | Rechtsanspruch (§ 6 Abs. 1 Nr. 1, 3) und Ermessen (§ 6 Abs. 2 Nr. 1, 4, 6) benannt | § 6 |
| Antragsangaben ohne Eigentumsverhältnisse | Eigentumsverhältnisse ergänzt | § 6 Abs. 4 |
| „Gebührenrahmen nicht verlässlich bekannt“ | 25 bis 2.000 € | Anlage 1 Nr. 7.24.2 Umweltgebührenordnung i. d. F. von Art. 2 der VO vom 28.02.2023 |
| – | Rechner Ersatzpflanzung nach Wertpunkten (Tab. 1.1–1.7, Tab. 2) | Anlage Teil I |

### Weiterhin offen / Auslegung

- Gebührenrahmen: Stand der Verordnung von 2023; spätere Änderungen der Umweltgebührenordnung wurden nicht geprüft.
- Anlage Tab. 1.4: Bei „sehr schlecht, absterbend“ werden „die bis dahin erreichten Wertpunkte“ auf 5 begrenzt.
  Ob Zu- und Abschläge danach noch hinzukommen, regelt der Text nicht ausdrücklich. Der Rechner rechnet sie hinzu und weist darauf hin.
- Zu- und Abschläge sind Ermessenswerte der Behörde („bis zu“); der Rechner liefert eine Abschätzung.
- Ausnahme von der Sperrzeit nach § 39 Abs. 5 BNatSchG für gärtnerisch genutzte Grundflächen: allgemeines Wissen, am Gesetzestext prüfen.
- Ob spätere Änderungen der BaumschutzVO nach März 2023 existieren, wurde nicht geprüft (§ 13 ist am 08.03.2026 außer Kraft getreten).
