# Quellenbasis

Die Entscheidungslogik in `src/` stützt sich ausschließlich auf:

1. **HmbBaumSchVO 2023 – amtlicher Verordnungstext** (HmbGVBl. Nr. 10/2023, S. 81) samt Begründung
   (amtliches Werk, § 5 UrhG).
2. **Eigene frühere Antragsunterlagen** des Büros sowie allgemeines Fachwissen.
3. **Keine Inhalte aus Drittgutachten.**

## Konfidenzstufen

| Stufe              | Bedeutung                                                         |
|--------------------|-------------------------------------------------------------------|
| `sicher`           | direkt aus dem Verordnungstext ableitbar                          |
| `grundsatz_sicher` | Grundsatz belegt, Einzelheiten aus eigener Praxis bzw. Fachwissen |
| `unsicher`         | fachlich nicht gesichert, nur als Hinweis verwenden               |

## Zuordnung der Regeln

| Regel                                                   | Datei                           | Quelle / Konfidenz            |
|---------------------------------------------------------|---------------------------------|-------------------------------|
| Schwellen Einzelbaum 80 cm, mehrstämmig 50 cm, Gruppe 50/30 cm, Hecke 80 cm Höhe | `01-genehmigungspflicht.js` | VO-Text · sicher |
| Obstbäume ausgenommen, Walnuss/Esskastanie geschützt    | `01-genehmigungspflicht.js`     | VO-Text · sicher              |
| Lichtraumprofil: Freistellung nur bei Anliegerpflicht (§ 5 Nr. 2 i. V. m. § 23 Abs. 5 HWG) | `02-kategorielogik.js` | VO-Text · sicher |
| Auffüllung: Genehmigung ohne Bagatellgrenze (§ 4 Abs. 2 Satz 3 Nr. 1) | `02-kategorielogik.js` | VO-Text · sicher |
| Grabung: Wurzelvorhang, Artenschutz-Vorprüfung          | `02-kategorielogik.js`          | eigene Anträge · grundsatz_sicher |
| Baumschäden: Untersuchungsmethoden                       | `02-kategorielogik.js`          | Branchenstandard · grundsatz_sicher |
| Fällung: Schonzeit 1.3.–30.9., Ersatzpflanzung Wertpunkte | `02-kategorielogik.js`        | VO-Text · grundsatz_sicher    |

## Offen / nicht verlässlich bekannt

- Gebührenrahmen der Bezirksämter – separat prüfen.
- Die Schwellenwerte und Paragrafenverweise wurden aus dem vorherigen Arbeitsstand übernommen und in
  diesem Repository **nicht erneut gegen den Originaltext abgeglichen**. Vor produktiver Nutzung
  gegen die aktuelle Fassung der HmbBaumSchVO prüfen.
- Die Schonzeit ergibt sich aus § 39 Abs. 5 BNatSchG, nicht aus der HmbBaumSchVO selbst.
  Ob die Quellenangabe im Ergebnis angepasst werden soll, ist noch offen.
