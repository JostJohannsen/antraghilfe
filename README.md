# Antraghilfe – Genehmigungsprüfung Baumschutz Hamburg

Internes Arbeitswerkzeug: Entscheidungsbaum zur Frage, ob eine Maßnahme an Bäumen/Hecken nach der
Hamburgischen Baumschutzverordnung (HmbBaumSchVO) 2023 genehmigungspflichtig ist.

**Keine Rechtsberatung.** Ergebnisse vor Antragstellung gegen den Verordnungstext im Original prüfen.
Quellen und Konfidenzstufen: [`00-README-quellenbasis.md`](00-README-quellenbasis.md).

## Ablauf

1. **Schritt 1 – Grundprüfung:** Wuchsform (Einzelbaum, mehrstämmig, Gruppe/Reihe, Hecke),
   Stammumfang bzw. Höhe, Obstbaum-Ausnahme → geschützt ja/nein.
2. **Schritt 2 – Kategorie** (nur bei geschützten Gehölzen): Lichtraumprofil, Eingriff in den
   Wurzelraum oder Baumschäden (Untersuchung/Fällung inkl. Schonzeitprüfung).

## Struktur

```
index.html                    Oberfläche
src/01-genehmigungspflicht.js Schritt 1 (reine Logik)
src/02-kategorielogik.js      Schritt 2 (reine Logik)
src/ui.js                     DOM-Verdrahtung
src/style.css                 Gestaltung (hell/dunkel)
test/logik.test.js            Unit-Tests der Logik
```

## Nutzung

Wegen ES-Modulen über einen lokalen Server öffnen, z. B.:

```bash
python3 -m http.server 8000   # dann http://localhost:8000
```

Tests (Node ≥ 18, keine Abhängigkeiten):

```bash
npm test
```
