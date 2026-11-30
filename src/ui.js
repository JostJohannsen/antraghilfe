// Oberfläche der Antraghilfe. Die Entscheidungslogik läuft auf dem Server (/api/*).
const $ = (id) => document.getElementById(id);
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const speicher = {
  lesen(k) {
    try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; }
  },
  schreiben(k, v) {
    try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* privat/gesperrt */ }
  },
};

function meldung(text, art = "warn") {
  const box = $("meldung");
  box.textContent = text;
  box.classList.toggle("hidden", !text);
  box.dataset.art = art;
}

async function apiAufruf(pfad, body) {
  const res = await fetch(pfad, body
    ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
    : undefined);
  const daten = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(daten.fehler ?? "Unbekannter Fehler");
  return daten;
}

function konfidenzBadge(k) {
  const label = k === "unsicher" ? "fachlich unsicher" : k === "sicher" ? "rechtlich belegt" : "fachlich belegt";
  return `<span class="badge ${esc(k)}">${label}</span>`;
}

const euro = (cent) => (cent / 100).toLocaleString("de-DE", { style: "currency", currency: "EUR" });

/* ---------------- Schritt 1 ---------------- */

const wuchsformSelect = $("wuchsform");
const feldGruppen = {
  einzelbaum: $("felder-einzelbaum"),
  mehrstaemmig: $("felder-mehrstaemmig"),
  baumgruppe_reihe: $("felder-gruppe"),
  hecke: $("felder-hecke"),
};
function updateFelder() {
  Object.entries(feldGruppen).forEach(([key, el]) => el.classList.toggle("hidden", key !== wuchsformSelect.value));
}
wuchsformSelect.addEventListener("change", updateFelder);
updateFelder();

$("istObstbaum").addEventListener("change", () => {
  $("row-walnuss").classList.toggle("hidden", !$("istObstbaum").checked);
});

const parseList = (str) =>
  (str || "").split(/[,;]/).map((s) => parseFloat(s.trim().replace(/\s/g, ""))).filter((n) => !isNaN(n));
const num = (id) => {
  const v = parseFloat($(id).value);
  return isNaN(v) ? 0 : v;
};

function leseSchritt1() {
  const wuchsform = wuchsformSelect.value;
  const s1 = {
    wuchsform,
    ist_obstbaum: $("istObstbaum").checked,
    ist_walnuss_oder_esskastanie: $("istWalnussEsskastanie").checked,
    ist_verkaufsware: $("istVerkaufsware").checked,
  };
  if (wuchsform === "einzelbaum") s1.stammumfang_cm = num("stammumfang");
  if (wuchsform === "mehrstaemmig") s1.stammumfaenge_cm = parseList($("staemme").value);
  if (wuchsform === "baumgruppe_reihe") {
    s1.stammumfaenge_cm = parseList($("staemmeGruppe").value);
    s1.stammumfang_cm = num("eigenerUmfang");
    s1.kronen_beruehren_sich = $("kronenBeruehren").checked;
  }
  if (wuchsform === "hecke") s1.hoehe_cm = num("hoehe");
  return s1;
}

let aktuelleEingaben = null;

$("btn-pruefen").addEventListener("click", async () => {
  meldung("");
  try {
    const eingaben = { schritt1: leseSchritt1() };
    const r = await apiAufruf("/api/schnellcheck", { eingaben });
    aktuelleEingaben = r.eingaben;
    speicher.schreiben("eingaben", aktuelleEingaben);

    const box = $("ergebnis-schritt1");
    box.className = "result " + (r.schritt1.geschuetzt ? "crit" : "ok");
    box.innerHTML = `
      <div class="result-headline">${r.schritt1.geschuetzt ? "Geschützt – Eingriffe brauchen in der Regel eine Genehmigung" : "Nicht geschützt nach der BaumschutzVO"}</div>
      <p>${konfidenzBadge(r.schritt1.konfidenz)}</p>
      <p>${esc(r.schritt1.ergebnis)}</p>
      ${r.schritt1.geschuetzt ? "" : "<p>Artenschutz (z. B. Brutvögel) gilt trotzdem. Im Zweifel fachlich beraten lassen.</p>"}
      ${(r.schritt1.hinweise ?? []).map((h) => `<p class="klein-hinweis">${esc(h)}</p>`).join("")}
      <div class="quelle-box"><strong>Quelle:</strong> ${esc(r.schritt1.quelle)}</div>`;

    const card2 = $("card-schritt2");
    card2.classList.toggle("hidden", !r.schritt1.geschuetzt);
    if (!r.schritt1.geschuetzt) {
      $("unterfragen").innerHTML = "";
      $("ergebnis-schritt2").classList.add("hidden");
    } else {
      card2.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  } catch (e) {
    meldung(e.message);
  }
});

/* ---------------- Schritt 2 ---------------- */

const unterfragen = {
  lichtraumprofil: {
    html: `
      <div class="field">
        <label for="schnittgrund">Was soll geschnitten werden?</label>
        <select id="schnittgrund">
          <option value="weg">Äste über Gehweg oder Straße freischneiden (Anliegerpflicht nach Wegegesetz)</option>
          <option value="gebaeude">Äste bis 15 cm Umfang, bis 1,5 m vor Hauswand, Dach oder Balkon</option>
          <option value="formschnitt">jährlicher Formschnitt von Hecke, Formbaum oder Kopfbaum</option>
          <option value="anders">anderer Kronen- oder Astschnitt</option>
        </select>
      </div>`,
    lesen: () => ({ kategorie: "lichtraumprofil", grund: $("schnittgrund").value }),
  },
  wurzelraum: {
    html: `
      <div class="field">
        <label for="imWurzelbereich">Wo wird gearbeitet?</label>
        <select id="imWurzelbereich">
          <option value="ja">unter der Krone oder bis 1,5 m darüber hinaus (bei Hecken bis 0,5 m)</option>
          <option value="nein">weiter entfernt</option>
        </select>
      </div>
      <div class="field">
        <label for="art">Art der Arbeiten</label>
        <select id="art">
          <option value="grabung">Graben, Ausschachten, Leitungen verlegen</option>
          <option value="auffuellung">Boden aufschütten</option>
        </select>
      </div>`,
    lesen: () => ({ kategorie: "wurzelraum", art: $("art").value, imWurzelbereich: $("imWurzelbereich").value === "ja" }),
  },
  baumschaeden: {
    html: `
      <div class="field">
        <label for="entscheidung">Vorgehen</label>
        <select id="entscheidung">
          <option value="untersuchung">Baum zunächst untersuchen lassen</option>
          <option value="faellung">Baum fällen</option>
          <option value="abgestorben">Baum ist abgestorben oder umgestürzt</option>
          <option value="gefahr">akute Gefahr – sofortiges Handeln nötig</option>
        </select>
      </div>
      <div class="field hidden" id="datum-feld">
        <label for="datum">Geplantes Datum</label>
        <input type="date" id="datum">
      </div>`,
    init: () => {
      const sel = $("entscheidung");
      sel.addEventListener("change", () => $("datum-feld").classList.toggle("hidden", !["faellung", "abgestorben"].includes(sel.value)));
    },
    lesen: () => ({ kategorie: "baumschaeden", entscheidung: $("entscheidung").value, datum: $("datum").value || undefined }),
  },
};

let aktiveKategorie = null;

document.querySelectorAll(".cat-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".cat-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    $("ergebnis-schritt2").classList.add("hidden");
    aktiveKategorie = btn.dataset.cat;
    const cfg = unterfragen[aktiveKategorie];
    $("unterfragen").innerHTML = cfg.html + `<button class="primary" id="btn-sub">Kostenlos prüfen</button>`;
    cfg.init?.();
    $("btn-sub").addEventListener("click", pruefeSchritt2);
  });
});

async function pruefeSchritt2() {
  meldung("");
  try {
    const eingaben = { schritt1: leseSchritt1(), schritt2: unterfragen[aktiveKategorie].lesen() };
    const r = await apiAufruf("/api/schnellcheck", { eingaben });
    aktuelleEingaben = r.eingaben;
    speicher.schreiben("eingaben", aktuelleEingaben);

    const s2 = r.schritt2;
    const box = $("ergebnis-schritt2");
    const headline =
      s2.genehmigungspflichtig === null ? "Noch kein Antrag nötig – zuerst untersuchen lassen"
      : s2.genehmigungspflichtig ? "Genehmigung erforderlich"
      : "Voraussichtlich keine Genehmigung erforderlich";
    box.className = "result " + (s2.genehmigungspflichtig ? "crit" : "ok");
    box.innerHTML = `
      <div class="result-headline">${headline}</div>
      <p>${konfidenzBadge(s2.konfidenz)}</p>
      <div class="gesperrt">
        <p><strong>Im Antragspaket enthalten:</strong></p>
        <ul>${s2.gesperrt.map((g) => `<li>🔒 ${esc(g)}</li>`).join("")}</ul>
        <button class="primary" id="btn-zu-tarifen">Antrag erstellen</button>
      </div>`;
    $("btn-zu-tarifen").addEventListener("click", () => $("card-tarife").scrollIntoView({ behavior: "smooth" }));
  } catch (e) {
    meldung(e.message);
  }
}

/* ---------------- Tarife & Kauf ---------------- */

let gewaehlterTarif = null;
let bezahlungAktiv = false;

async function ladeTarife() {
  try {
    const { tarife, bezahlungAktiv: aktiv } = await apiAufruf("/api/tarife");
    bezahlungAktiv = aktiv;
    $("tarife").innerHTML = tarife.map((t) => `
      <div class="tarif ${t.id === "antragspaket" ? "empfohlen" : ""}">
        ${t.id === "antragspaket" ? '<span class="tarif-band">Beliebt</span>' : ""}
        <h3>${esc(t.name)}</h3>
        <p class="preis">${t.kostenlos ? "kostenlos" : t.preisCent ? euro(t.preisCent) : "Preis folgt"}</p>
        <p class="steuer">${esc(t.steuerhinweis)}</p>
        <p class="tarif-desc">${esc(t.beschreibung)}</p>
        <ul>${t.leistungen.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>
        ${t.kostenlos
          ? `<button class="secondary" data-start>Jetzt prüfen</button>`
          : `<button class="primary" data-tarif="${esc(t.id)}" data-name="${esc(t.name)}" data-preis="${t.preisCent ?? ""}" ${t.preisCent && aktiv && !t.pausiertBis && !t.ausgebuchtBis ? "" : "disabled"}>${t.pausiertBis ? `Pausiert bis ${esc(t.pausiertBis)}` : t.ausgebuchtBis ? "Diese Woche ausgebucht" : t.preisCent && aktiv ? "Auswählen" : "Bald verfügbar"}</button>${t.ausgebuchtBis ? `<p class="klein">Die Prüfungen dieser Woche sind vergeben. Wieder buchbar ab ${esc(t.ausgebuchtBis)}. Das Antragspaket ist weiter verfügbar.</p>` : ""}${t.pausiertBis ? `<p class="klein">Wegen Abwesenheit ist die Prüfung bis ${esc(t.pausiertBis)} nicht buchbar. Das Antragspaket ist weiter verfügbar.</p>` : ""}`}
      </div>`).join("");

    $("tarife").querySelector("[data-start]")?.addEventListener("click", () =>
      $("card-schritt1").scrollIntoView({ behavior: "smooth" }));
    $("tarife").querySelectorAll("[data-tarif]").forEach((b) =>
      b.addEventListener("click", () => {
        gewaehlterTarif = b.dataset.tarif;
        $("kauf").classList.remove("hidden");
        $("kauf-text").innerHTML = `Gewählt: <strong>${esc(b.dataset.name)}</strong> für ${euro(Number(b.dataset.preis))}.` +
          (aktuelleEingaben?.schritt2 ? "" : " <em>Bitte zuerst Schritt 1 und 2 oben ausfüllen und prüfen.</em>");
        $("kauf").scrollIntoView({ behavior: "smooth", block: "center" });
      }));
  } catch {
    $("tarife").innerHTML = "<p>Die Tarife konnten nicht geladen werden.</p>";
  }
}

$("btn-kaufen").addEventListener("click", async () => {
  meldung("");
  if (!aktuelleEingaben?.schritt2) return meldung("Bitte zuerst Schritt 1 und 2 ausfüllen und prüfen.");
  if (!$("zustimmung").checked) return meldung("Bitte bestätigen Sie AGB und Widerrufshinweis.");
  const btn = $("btn-kaufen");
  btn.disabled = true;
  btn.textContent = "Weiterleitung …";
  try {
    const { url } = await apiAufruf("/api/checkout", { tarif: gewaehlterTarif, eingaben: aktuelleEingaben, zustimmung: true });
    window.location.href = url;
  } catch (e) {
    meldung(e.message);
    btn.disabled = false;
    btn.textContent = "Weiter zur Zahlung";
  }
});

/* ---------------- Nach der Zahlung ---------------- */

let vollDaten = null;

function renderVoll(d) {
  const s1 = d.schritt1;
  const s2 = d.schritt2;
  let html = `
    <div class="result ${s1.geschuetzt ? "crit" : "ok"}">
      <div class="result-headline">Schutzstatus</div>
      <p>${konfidenzBadge(s1.konfidenz)} ${esc(s1.ergebnis)}</p>
      <div class="quelle-box"><strong>Quelle:</strong> ${esc(s1.quelle)}</div>
    </div>`;
  if (s2) {
    const liste = (titel, arr) => arr?.length ? `<p><strong>${titel}</strong></p><ul>${arr.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>` : "";
    html += `
      <div class="result ${s2.genehmigungspflichtig ? "crit" : "ok"}" style="margin-top:14px">
        <div class="result-headline">Maßnahme</div>
        <p>${konfidenzBadge(s2.konfidenz)} ${esc(s2.ergebnis)}</p>
        ${s2.zeitraumHinweis ? `<p>${esc(s2.zeitraumHinweis)}</p>` : ""}
        ${liste("Auflagen und Anforderungen:", s2.zusatzauflagen)}
        ${s2.naechsterSchritt ? `<p><strong>Nächster Schritt:</strong> ${esc(s2.naechsterSchritt)}</p>` : ""}
        ${s2.hinweis ? `<div class="hinweis-box"><strong>Hinweis:</strong> ${esc(s2.hinweis)}</div>` : ""}
        <div class="quelle-box"><strong>Quelle:</strong> ${esc(s2.quelle)}</div>
      </div>`;
  }
  $("voll-ergebnis").innerHTML = html;
  $("voll-tarif").textContent = `Gebucht: ${d.tarifName}`;

  // Formularfelder vorbelegen bzw. aus dem Browser wiederherstellen
  const gespeichert = speicher.lesen("antragsdaten") ?? {};
  document.querySelectorAll("#antrag-form [id^=a_]").forEach((el) => {
    if (gespeichert[el.id] !== undefined) el.value = gespeichert[el.id];
    el.addEventListener("input", () => {
      const daten = speicher.lesen("antragsdaten") ?? {};
      daten[el.id] = el.value;
      speicher.schreiben("antragsdaten", daten);
    });
  });

  ladeKatalog();

  const ent = d.eingaben.schritt2?.entscheidung;
  $("foto-pflicht").classList.toggle("hidden", !(d.eingaben.schritt2?.kategorie === "baumschaeden" && ["faellung", "abgestorben", "gefahr"].includes(ent)));
  initKarte();

  if (d.eingaben.schritt2?.kategorie === "baumschaeden" && d.eingaben.schritt2.entscheidung === "faellung") {
    $("card-wertpunkte").classList.remove("hidden");
  }

  if (d.tarif === "pruefung") {
    const link = $("btn-pruefauftrag");
    link.classList.remove("hidden");
    link.addEventListener("click", (ev) => {
      if (!d.kontaktEmail) {
        ev.preventDefault();
        meldung("Das Sachverständigenbüro meldet sich innerhalb von bis zu 5 Werktagen bei Ihnen über die bei der Zahlung angegebene E-Mail-Adresse.", "ok");
        return;
      }
      link.href = `mailto:${encodeURIComponent(d.kontaktEmail)}?subject=${encodeURIComponent("Prüfauftrag Antraghilfe")}&body=${encodeURIComponent(antragAlsText())}`;
    });
  }
}

let wertpunkte = null;

$("btn-wertpunkte").addEventListener("click", async () => {
  meldung("");
  const s1 = vollDaten.eingaben.schritt1;
  const baum = {
    baumtyp: $("w_baumtyp").value,
    kronendurchmesser_m: parseFloat($("w_krone").value) || 0,
    zustand: $("w_zustand").value,
    zuschlag_saeule: num("w_saeule"),
    zuschlag_ortsbild: num("w_ortsbild"),
    zuschlag_artenschutz: num("w_arten"),
    zuschlag_besonderheit: num("w_besonders"),
    abschlag: num("w_abschlag"),
  };
  if (s1.wuchsform === "mehrstaemmig") baum.staemme_cm = s1.stammumfaenge_cm;
  else baum.stammumfang_cm = s1.stammumfang_cm ?? 0;
  try {
    const r = await apiAufruf("/api/wertpunkte", { session_id: new URLSearchParams(location.search).get("session_id"), baum });
    wertpunkte = r;
    const box = $("wertpunkte-ergebnis");
    box.classList.remove("hidden");
    box.innerHTML = `
      <table class="wp-tabelle">
        ${r.posten.map(([n, p]) => `<tr><td>${esc(n)}</td><td>${p}</td></tr>`).join("")}
        <tr class="summe"><td>Summe Wertpunkte</td><td>${r.summe}</td></tr>
      </table>
      <p class="wp-ergebnis">Voraussichtlich ${r.ersatzbaeume} Ersatzbaum/-bäume (${esc(r.stufe)})</p>
      <p>${esc(r.qualitaet)}</p>
      <p>${esc(r.alternativen)}</p>
      ${r.hinweise.map((h) => `<div class="hinweis-box">${esc(h)}</div>`).join("")}
      <div class="quelle-box"><strong>Quelle:</strong> ${esc(r.quelle)}</div>`;
    if (!$("a_ersatz_anzahl").value) $("a_ersatz_anzahl").value = r.ersatzbaeume;
    if (!$("a_krone").value) $("a_krone").value = $("w_krone").value;
  } catch (e) {
    meldung(e.message);
  }
});

const wert = (id) => $(id).value.trim();
const oder = (v, platzhalter = "__________") => (v ? esc(v) : `<span class="luecke">${platzhalter}</span>`);

function baumMasse() {
  const s1 = vollDaten.eingaben.schritt1;
  if (s1.wuchsform === "hecke") return `Hecke, Höhe ${s1.hoehe_cm} cm`;
  if (s1.wuchsform === "mehrstaemmig") return `mehrstämmig, Stammumfänge ${s1.stammumfaenge_cm.join(" / ")} cm`;
  return `Stammumfang ${s1.stammumfang_cm} cm`;
}

function massnahmeText() {
  const s2 = vollDaten.eingaben.schritt2;
  if (!s2) return "";
  if (s2.kategorie === "wurzelraum") return s2.art === "auffuellung" ? "Bodenauftrag im Wurzelbereich" : "Abgrabung / Leitungsarbeiten im Wurzelbereich";
  if (s2.kategorie === "lichtraumprofil") return "Kronen- bzw. Astschnitt";
  return { faellung: "Fällung", abgestorben: "Beseitigung eines abgestorbenen Baumes", gefahr: "Maßnahme zur Gefahrenabwehr" }[s2.entscheidung] ?? "eingehende Untersuchung";
}

// --- Karte: Adresssuche und Markierung des Baumstandortes ---
let karte = null;
let baumMarker = null;

function speichereKoordinaten(lat, lon) {
  $("a_lat").value = lat.toFixed(6);
  $("a_lon").value = lon.toFixed(6);
  const daten = speicher.lesen("antragsdaten") ?? {};
  daten.a_lat = $("a_lat").value;
  daten.a_lon = $("a_lon").value;
  speicher.schreiben("antragsdaten", daten);
  $("karte-koord").textContent = `Markierter Baumstandort: ${$("a_lat").value}, ${$("a_lon").value} (WGS 84)`;
}

function setzeMarker(lat, lon) {
  if (!baumMarker) {
    baumMarker = window.L.marker([lat, lon], { draggable: true }).addTo(karte);
    baumMarker.on("dragend", (e) => {
      const p = e.target.getLatLng();
      speichereKoordinaten(p.lat, p.lng);
    });
  } else {
    baumMarker.setLatLng([lat, lon]);
  }
  speichereKoordinaten(lat, lon);
}

function ladeSkript(src) {
  return new Promise((ok, fehler) => {
    const el = document.createElement("script");
    el.src = src;
    el.onload = ok;
    el.onerror = fehler;
    document.head.appendChild(el);
  });
}

// Leaflet von unpkg; falls blockiert, zweiter Versuch über jsDelivr.
async function sorgeFuerLeaflet() {
  if (window.L) return true;
  try {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(css);
    await ladeSkript("https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js");
  } catch { /* Meldung unten */ }
  return Boolean(window.L);
}

async function initKarte() {
  if (karte) return;
  if (!(await sorgeFuerLeaflet())) {
    $("karte-hinweis").textContent = "Die Karte konnte nicht geladen werden (Kartenbibliothek blockiert, z. B. durch Werbeblocker oder Netzwerk). Beschreiben Sie den Standort bitte im Textfeld oben.";
    return;
  }
  if (karte) return;
  karte = window.L.map("karte").setView([53.55, 9.99], 11);
  const kacheln = window.L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "© OpenStreetMap-Mitwirkende",
    referrerPolicy: "strict-origin-when-cross-origin",
  }).addTo(karte);
  kacheln.once("tileerror", () => {
    $("karte-hinweis").textContent = "Die Kartenkacheln konnten nicht geladen werden. Beschreiben Sie den Standort bitte zusätzlich im Textfeld oben.";
  });
  karte.on("click", (e) => setzeMarker(e.latlng.lat, e.latlng.lng));
  if ($("a_lat").value && $("a_lon").value) {
    const lat = Number($("a_lat").value);
    const lon = Number($("a_lon").value);
    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      setzeMarker(lat, lon);
      karte.setView([lat, lon], 18);
    }
  }
  setTimeout(() => karte.invalidateSize(), 200);
  window.addEventListener("resize", () => karte.invalidateSize());
}

$("btn-karte-suche").addEventListener("click", async () => {
  await initKarte();
  if (!karte) return;
  const q = `${wert("a_strasse")}, ${wert("a_plz")} Hamburg`;
  if (!wert("a_strasse")) {
    $("karte-hinweis").textContent = "Bitte zuerst Straße und Hausnummer im Feld „Straße“ weiter oben eintragen, dann erneut suchen.";
    $("a_strasse").scrollIntoView({ block: "center", behavior: "smooth" });
    $("a_strasse").focus();
    return;
  }
  $("karte-hinweis").textContent = "Suche läuft …";
  try {
    const basis = "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=de&addressdetails=0&";
    const plz = wert("a_plz");
    const versuche = [
      basis + new URLSearchParams({ street: wert("a_strasse"), city: "Hamburg", ...(plz ? { postalcode: plz } : {}) }),
      basis + new URLSearchParams({ q: `${wert("a_strasse")}, ${plz} Hamburg`.replace(/\s+,/g, ",") }),
      basis + new URLSearchParams({ q: `${wert("a_strasse")}, Hamburg` }),
    ];
    let treffer = [];
    for (const url of versuche) {
      const antwort = await fetch(url);
      if (!antwort.ok) throw new Error(`HTTP ${antwort.status}`);
      treffer = await antwort.json();
      if (treffer.length) break;
    }
    if (!treffer.length) {
      $("karte-hinweis").textContent = "Adresse nicht gefunden. Bitte Schreibweise prüfen (z. B. „Binsenort 7c“) oder die Karte von Hand verschieben und den Baum antippen.";
      return;
    }
    const lat = Number(treffer[0].lat);
    const lon = Number(treffer[0].lon);
    karte.setView([lat, lon], 19);
    setzeMarker(lat, lon);
    $("karte-hinweis").textContent = "Adresse gefunden. Tippen Sie auf die Karte oder verschieben Sie den Marker auf den Baum.";
  } catch (e) {
    $("karte-hinweis").textContent = `Die Adresssuche ist gerade nicht erreichbar (${e.message}). Sie können den Baum trotzdem auf der Karte antippen.`;
  }
});

// --- Kartenausschnitt als Bild im Antragsdokument (Druck/PDF) ---
let kartePromise = Promise.resolve();
window.druckeAntrag = async () => {
  await kartePromise;
  window.print();
};

function ladeKachel(z, x, y) {
  return new Promise((ok, fehler) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => ok(img);
    img.onerror = () => fehler(new Error("Kachel"));
    img.src = `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
  });
}

async function karteAlsBild(lat, lon, z, w, h) {
  const n = 2 ** z;
  const rad = (lat * Math.PI) / 180;
  const fx = ((lon + 180) / 360) * n;
  const fy = ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n;
  const tx = Math.floor(fx);
  const ty = Math.floor(fy);
  const kacheln = [];
  for (let i = -2; i <= 2; i++) {
    for (let j = -2; j <= 2; j++) {
      const px = w / 2 + (tx + i - fx) * 256;
      const py = h / 2 + (ty + j - fy) * 256;
      if (px + 256 > 0 && px < w && py + 256 > 0 && py < h) kacheln.push({ x: tx + i, y: ty + j, px, py });
    }
  }
  const bilder = await Promise.all(kacheln.map((k) => ladeKachel(z, k.x, k.y)));
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  g.fillStyle = "#e8e8e8";
  g.fillRect(0, 0, w, h);
  kacheln.forEach((k, i) => g.drawImage(bilder[i], k.px, k.py));
  // Baumstandort: roter Punkt mit weißem Rand und Fadenkreuz
  g.lineWidth = 3;
  g.strokeStyle = "#fff";
  g.fillStyle = "#c0392b";
  g.beginPath();
  g.arc(w / 2, h / 2, 9, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.strokeStyle = "#c0392b";
  g.lineWidth = 2;
  g.beginPath();
  g.arc(w / 2, h / 2, 18, 0, Math.PI * 2);
  g.stroke();
  // Quellenangabe
  g.font = "12px sans-serif";
  const t = "© OpenStreetMap-Mitwirkende";
  const tb = g.measureText(t).width + 10;
  g.fillStyle = "rgba(255,255,255,.85)";
  g.fillRect(w - tb, h - 20, tb, 20);
  g.fillStyle = "#333";
  g.fillText(t, w - tb + 5, h - 6);
  return c.toDataURL("image/png");
}

async function karteInDokument() {
  const box = $("antrag-karten");
  if (!box) return;
  const lat = Number(wert("a_lat"));
  const lon = Number(wert("a_lon"));
  if (!wert("a_lat") || !Number.isFinite(lat) || !Number.isFinite(lon)) {
    box.innerHTML = '<p class="klein"><span class="luecke">Kein Baumstandort auf der Karte markiert – bitte im Formular markieren oder einen Lageplan beilegen.</span></p>';
    return;
  }
  box.innerHTML = '<p class="klein">Kartenausschnitt wird erstellt …</p>';
  try {
    const [detail, uebersicht] = await Promise.all([karteAlsBild(lat, lon, 18, 640, 400), karteAlsBild(lat, lon, 15, 640, 400)]);
    box.innerHTML = `<p class="klein">Lageplan (roter Punkt = Baumstandort), links Detailausschnitt, rechts Übersicht:</p>
      <div class="karten-paar"><img alt="Detailkarte mit Baumstandort" src="${detail}"><img alt="Übersichtskarte mit Baumstandort" src="${uebersicht}"></div>`;
  } catch {
    box.innerHTML = '<p class="klein"><span class="luecke">Kartenausschnitt konnte nicht erzeugt werden – bitte einen Lageplan mit eingezeichnetem Baumstandort beilegen.</span></p>';
  }
}

// --- Maßnahmenkatalog (ZTV-Baumpflege 2017) ---
let katalogDaten = null;

function gewaehlteMassnahmen() {
  return (speicher.lesen("antragsdaten") ?? {}).massnahmen ?? [];
}

async function ladeKatalog() {
  const box = $("massnahmen-liste");
  try {
    katalogDaten ??= await (await fetch("/api/massnahmenkatalog")).json();
  } catch {
    box.textContent = "Der Katalog ist gerade nicht erreichbar.";
    return;
  }
  const gew = new Set(gewaehlteMassnahmen());
  box.innerHTML = katalogDaten.massnahmen.map((m) =>
    `<label style="display:block;margin:.3rem 0"><input type="checkbox" data-mid="${esc(m.id)}"${gew.has(m.id) ? " checked" : ""}> ` +
    `<strong>${esc(m.titel)}</strong> (ZTV ${esc(m.ztv)})<br><span class="klein">${esc(m.ausgewertet ? m.kurz : "Inhalt nachlesen – nur Überschrift hinterlegt")}</span></label>`).join("");
  box.querySelectorAll("input[data-mid]").forEach((cb) => cb.addEventListener("change", () => {
    const daten = speicher.lesen("antragsdaten") ?? {};
    daten.massnahmen = [...box.querySelectorAll("input[data-mid]:checked")].map((c) => c.dataset.mid);
    speicher.schreiben("antragsdaten", daten);
  }));
}

function massnahmenListe() {
  if (!katalogDaten) return [];
  const gew = new Set(gewaehlteMassnahmen());
  return katalogDaten.massnahmen.filter((m) => gew.has(m.id));
}

function massnahmenHtml() {
  const l = massnahmenListe();
  if (!l.length) return "";
  return `<p>Vorgesehene baumpflegerische Maßnahmen (${esc(katalogDaten.quelle)}):</p><ul>${l.map((m) => `<li>${esc(m.titel)} (Abschn. ${esc(m.ztv)})</li>`).join("")}</ul>` +
    `<p class="klein">Allgemeine Anforderungen: ${katalogDaten.allgemein.filter((a) => a.ztv !== "1.1").map((a) => esc(a.text) + " (Abschn. " + esc(a.ztv) + ")").join(" ")}</p>`;
}

function ausfuehrungText() {
  if ($("a_ausfuehrung").value !== "firma") return "Eine Fachfirma wird nach Erteilung der Genehmigung beauftragt und der Behörde namentlich mitgeteilt.";
  const firma = [wert("a_firma"), wert("a_firma_anschrift")].filter(Boolean).join(", ");
  return `Die Maßnahme wird durch die beauftragte Fachfirma ${firma || "(Name ergänzen)"} ausgeführt. Die Baumpflegearbeiten erfolgen nach ZTV-Baumpflege 2017 durch qualifiziertes Fachpersonal. Das Arbeitsverfahren wird so gewählt, dass Schäden am Baum, im Wurzelbereich und im Baumumfeld vermieden werden (ZTV-Baumpflege 2017, Abschn. 3.1.1); artenschutzrechtliche Belange werden beachtet (Abschn. 3.1.2).`;
}

function antragAlsText() {
  return [
    `Antragsteller/in: ${wert("a_name")}, ${wert("a_anschrift")}, Tel. ${wert("a_telefon")}, ${wert("a_email")}`,
    `Standort: ${wert("a_strasse")}, ${wert("a_plz")} Hamburg, Flurstück ${wert("a_flurstueck")}, Gemarkung ${wert("a_gemarkung")}, Bezirk ${wert("a_bezirk")}`,
    `Genauer Baumstandort: ${wert("a_standort_baum")}${wert("a_lat") ? ` (Koordinaten WGS 84: ${wert("a_lat")}, ${wert("a_lon")})` : ""}`,
    `Baum: ${wert("a_art")}, ${baumMasse()}, Kronendurchmesser ${wert("a_krone")} m`,
    `Maßnahme: ${massnahmeText()}`,
    `Grund: ${wert("a_grund")}`,
    `Zeitpunkt: ${wert("a_zeitpunkt")}`,
    `Ersatzpflanzung: ${wert("a_ersatz_anzahl")} × ${wert("a_ersatz_art")}, Standort ${wert("a_ersatz_ort")}`,
    `Ausführung: ${ausfuehrungText()}`,
    ...(massnahmenListe().length ? [`Baumpflegerische Maßnahmen (ZTV-Baumpflege 2017): ${massnahmenListe().map((m) => `${m.titel} (Abschn. ${m.ztv})`).join("; ")}`] : []),
  ].join("\n");
}

$("btn-drucken").addEventListener("click", () => {
  const heute = new Date().toLocaleDateString("de-DE");
  const s2 = vollDaten.schritt2;
  // In den Antrag gehören nur konkrete Schutzmaßnahmen (DIN 18920), keine internen Hinweise wie Ausnahmegründe oder Gebühren.
  const fotoPflicht = vollDaten.eingaben?.schritt2?.kategorie === "baumschaeden" && ["faellung", "abgestorben", "gefahr"].includes(vollDaten.eingaben.schritt2.entscheidung);
  const schutzmassnahmen = (s2?.zusatzauflagen ?? []).filter((a) => /DIN 18920/.test(a));
  $("antrag-dokument").innerHTML = `
    <div class="absender">${oder(wert("a_name"), "Name")}<br>${oder(wert("a_anschrift"), "Anschrift")}<br>
      ${wert("a_telefon") ? "Tel. " + esc(wert("a_telefon")) + "<br>" : ""}${esc(wert("a_email"))}</div>
    <div class="empfaenger">Bezirksamt ${esc(wert("a_bezirk"))}<br>zuständige Dienststelle Baumschutz</div>
    <p class="datum">Hamburg, ${heute}</p>
    <h1>Antrag auf Ausnahmegenehmigung nach § 6 Hamburgische Baumschutzverordnung</h1>
    <p>Sehr geehrte Damen und Herren,</p>
    <p>hiermit beantrage ich als ${esc(wert("a_rolle"))} eine Ausnahmegenehmigung für die nachfolgend beschriebene Maßnahme.</p>

    <h2>1. Antragsgegenstand</h2>
    <p>${esc(massnahmeText())}</p>

    <h2>2. Standort und Eigentumsverhältnisse</h2>
    <table>
      <tr><th>Anschrift</th><td>${oder(wert("a_strasse"))}, ${oder(wert("a_plz"), "PLZ")} Hamburg</td></tr>
      <tr><th>Flurstück</th><td>${oder(wert("a_flurstueck"))}</td></tr>
      <tr><th>Gemarkung</th><td>${oder(wert("a_gemarkung"))}</td></tr>
      <tr><th>Genauer Baumstandort</th><td>${oder(wert("a_standort_baum"), "Lage des Baumes ergänzen")}</td></tr>
      ${wert("a_lat") ? `<tr><th>Koordinaten</th><td>${esc(wert("a_lat"))}, ${esc(wert("a_lon"))} (WGS 84), <a href="https://www.openstreetmap.org/?mlat=${encodeURIComponent(wert("a_lat"))}&mlon=${encodeURIComponent(wert("a_lon"))}#map=19/${encodeURIComponent(wert("a_lat"))}/${encodeURIComponent(wert("a_lon"))}">Karte</a></td></tr>` : ""}
      <tr><th>Eigentümer/in</th><td>${wert("a_eigentum") ? esc(wert("a_eigentum")) : esc(wert("a_name")) || oder("")} (Antragsteller/in: ${esc(wert("a_rolle"))})</td></tr>
    </table>
    <div id="antrag-karten" class="antrag-karten"></div>

    <h2>3. Baum</h2>
    <table>
      <tr><th>Art</th><td>${oder(wert("a_art"))}</td></tr>
      <tr><th>Maße</th><td>${esc(baumMasse())}</td></tr>
      <tr><th>Kronendurchmesser</th><td>${wert("a_krone") ? esc(wert("a_krone")) + " m" : oder("")}</td></tr>
    </table>

    <h2>4. Grund und Zeitpunkt der Maßnahme</h2>
    <p>${oder(wert("a_grund"), "Begründung ergänzen")}</p>
    <p>Geplanter Zeitpunkt: ${oder(wert("a_zeitpunkt"))}</p>
    ${s2?.zeitraumHinweis ? `<p class="klein">${esc(s2.zeitraumHinweis)}</p>` : ""}

    <h2>5. Ersatzpflanzung</h2>
    <p>Vorgeschlagen: ${oder(wert("a_ersatz_anzahl"), "Anzahl")} × ${oder(wert("a_ersatz_art"), "Art")}, Standort: ${oder(wert("a_ersatz_ort"))}.
    ${wertpunkte ? `Grundlage: ${wertpunkte.summe} Wertpunkte nach der Anlage zur BaumschutzVO (${esc(wertpunkte.stufe)}). ` : ""}Art und Umfang der Ersatzpflanzung legt die Behörde in der Ausnahmegenehmigung fest (§ 7 Abs. 3 BaumschutzVO).</p>

    <h2>6. Ausführung der Maßnahme</h2>
    <p>${$("a_ausfuehrung").value === "firma" && !(wert("a_firma")) ? oder("", "Name der Fachfirma ergänzen") + " – " : ""}${esc(ausfuehrungText())}</p>
    ${massnahmenHtml()}

    ${schutzmassnahmen.length ? `<h2>7. Vorgesehene Schutzmaßnahmen</h2><ul>${schutzmassnahmen.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>` : ""}

    <h2>Anlagen</h2>
    <ul><li>Lageplan: Kartenausschnitt mit eingezeichnetem Baumstandort (Abschnitt 2)${wert("a_lat") ? "" : ' – <span class="luecke">Baum auf der Karte markieren oder Lageplan beilegen</span>'}</li><li>Fotos des Baumes (Gesamtansicht und Maßnahmenbereich)${fotoPflicht ? (wert("a_foto") === "ja" ? " – erforderlich bei Fällung, liegt bei" : ' – <span class="luecke">erforderlich bei Fällung: Foto ergänzen</span>') : ""}</li><li>ggf. Gutachten bzw. Pläne der Baumaßnahme</li></ul>

    <p>Für Rückfragen stehe ich gern zur Verfügung.</p>
    <p>Mit freundlichen Grüßen</p>
    <p class="unterschrift">_______________________________<br>${oder(wert("a_name"), "Unterschrift")}</p>

    <p class="fusszeile">Rechtsgrundlage: § 6 Abs. 4 Hamburgische Baumschutzverordnung vom 28.02.2023 (HmbGVBl. Nr. 10/2023, S. 81). Entwurf erstellt mit der Antraghilfe des Sachverständigenbüros Jost Johannsen – keine Rechtsberatung.</p>
    <div class="button-row no-print"><button class="primary" onclick="druckeAntrag()">Drucken / als PDF speichern</button></div>`;
  $("antrag-dokument").classList.remove("hidden");
  kartePromise = karteInDokument();
  $("antrag-dokument").scrollIntoView({ behavior: "smooth" });
});

async function start() {
  const params = new URLSearchParams(location.search);
  if (params.get("abgebrochen")) meldung("Die Zahlung wurde abgebrochen. Sie können es jederzeit erneut versuchen.");
  const sessionId = params.get("session_id");
  const vorschau = params.get("vorschau");
  if (sessionId || vorschau) {
    try {
      vollDaten = await apiAufruf(vorschau ? `/api/ergebnis?vorschau=${encodeURIComponent(vorschau)}` : `/api/ergebnis?session_id=${encodeURIComponent(sessionId)}`);
      $("bereich-check").classList.add("hidden");
      $("bereich-voll").classList.remove("hidden");
      renderVoll(vollDaten);
      if (!vorschau) meldung("Vielen Dank für Ihre Zahlung. Die Rechnung erhalten Sie per E-Mail. Bitte speichern Sie diese Seite als Lesezeichen, um später wieder darauf zuzugreifen.", "ok");
      return;
    } catch (e) {
      meldung(e.message);
    }
  }
  ladeTarife();
}

start();
