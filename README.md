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

Wegen ES-Modulen über einen Server öffnen:

```bash
npm start          # http://localhost:3000 (Port über Umgebungsvariable PORT)
```

`server.js` ist ein statischer Webserver ohne Abhängigkeiten und liefert nur `index.html` und `src/` aus.

## Deployment auf Railway

1. railway.app → **New Project → Deploy from GitHub repo** → `antraghilfe` wählen.
2. Unter **Settings → Source** den Branch einstellen (derzeit `claude/go-3q78bq`).
3. Railway erkennt Node automatisch und startet mit `npm start`; den `PORT` setzt Railway selbst.
4. **Settings → Networking → Generate Domain** erzeugt den öffentlichen Link.

Hinweis: Der Link ist für jeden erreichbar, der ihn kennt. Die App selbst speichert keine Daten.

Tests (Node ≥ 18, keine Abhängigkeiten):

```bash
npm test
```
