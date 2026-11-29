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

## Stufen

| Stufe | Inhalt | Preis |
|---|---|---|
| Schnellcheck | Schutzstatus + Genehmigungspflicht ja/nein mit Begründung | kostenlos |
| Antragspaket | vollständige Auswertung (Auflagen, Hinweise, Quellen) + Antragsentwurf nach § 6 Abs. 4 | `PREIS_ANTRAGSPAKET_CENT` |
| Antrag + Sachverständigenprüfung | wie Antragspaket, zusätzlich Prüfung durch das Büro | `PREIS_PRUEFUNG_CENT` |

Die Entscheidungslogik liegt nur auf dem Server (`lib/`), der Browser bekommt
im Schnellcheck nur das Kernergebnis. Nach der Zahlung prüft der Server die
Stripe-Session und liefert die vollständige Auswertung. Persönliche
Antragsdaten bleiben im Browser des Kunden.

## Konfiguration (Railway → Variables)

| Variable | Bedeutung |
|---|---|
| `STRIPE_SECRET_KEY` | `sk_test_…` zum Testen, `sk_live_…` für echte Zahlungen. Ohne: Bezahlstufen „Bald verfügbar“ |
| `PREIS_ANTRAGSPAKET_CENT` | Preis in Cent, z. B. `2900` |
| `PREIS_PRUEFUNG_CENT` | Preis in Cent |
| `PREISE_INKL_MWST` | `ja` (Standard) oder `nein` (Kleinunternehmer § 19 UStG) |
| `PUBLIC_URL` | `https://antraghilfe-production.up.railway.app` |
| `KONTAKT_EMAIL` | Empfänger für Prüfaufträge der Stufe 3 |

## Struktur

```
index.html, rechtliches.html  Oberfläche, Rechtstexte (Entwurf)
server.js                     Webserver + API (/api/tarife, /schnellcheck, /checkout, /ergebnis)
lib/                          Entscheidungslogik, Tarife, Stripe (nur serverseitig)
src/ui.js, src/style.css      Browser-Code und Gestaltung
test/                         Unit-, API- und Servertests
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
