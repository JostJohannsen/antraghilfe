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

### Nicht prüfbar – keine gesicherte Quelle im Skill

Diese Werte stehen weiter im Code. Der Skill enthält dazu **keine Angaben**. Vor dem produktiven Einsatz am Verordnungstext prüfen:

- Schutzschwellen: Einzelbaum 80 cm, mehrstämmig 50 cm, Baumgruppe 50/30 cm, Hecke 80 cm Höhe.
- **Messhöhe des Stammumfangs:** Die Oberfläche nennt 130 cm, DIN 18920:2026-06 (3.14) misst in 1 m Höhe. Welche Höhe die BaumschutzVO vorschreibt, ist im Skill nicht belegt.
- Ausnahme für Obstbäume, ausgenommen Walnuss und Esskastanie.
- Freistellung Lichtraumprofil nach § 5 Nr. 2 BaumschutzVO i. V. m. § 23 Abs. 5 HWG (§ 5 ist im Skill nicht ausgewertet).
- Fundstelle „§ 4 Abs. 2 Satz 3 Nr. 1“ (der Skill bestätigt den Inhalt, nicht Satz und Nummer; im Code jetzt nur noch „§ 4 Abs. 2“).
- Kriterien des Wertpunkte-Systems für die Ersatzpflanzung (Anlage BaumschutzVO, Tab. 1.1–1.6 und Tab. 2).
- Ausnahme von der Sperrzeit nach § 39 Abs. 5 BNatSchG für gärtnerisch genutzte Grundflächen: Das ist nicht aus dem Skill, sondern allgemeines Wissen und muss am Gesetzestext geprüft werden.
- Gebührenrahmen der Bezirksämter.
