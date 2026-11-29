import { pruefeGenehmigungspflicht } from "./01-genehmigungspflicht.js";
import {
  schritt2_lichtraumprofil,
  schritt2_wurzelraumeingriff,
  schritt2_baumschaeden,
} from "./02-kategorielogik.js";

const $ = (id) => document.getElementById(id);

const wuchsformSelect = $("wuchsform");
const feldGruppen = {
  einzelbaum: $("felder-einzelbaum"),
  mehrstaemmig: $("felder-mehrstaemmig"),
  baumgruppe_reihe: $("felder-gruppe"),
  hecke: $("felder-hecke"),
};
function updateFelder() {
  Object.entries(feldGruppen).forEach(([key, el]) => {
    el.classList.toggle("hidden", key !== wuchsformSelect.value);
  });
}
wuchsformSelect.addEventListener("change", updateFelder);
updateFelder();

const istObstbaum = $("istObstbaum");
istObstbaum.addEventListener("change", () => {
  $("row-walnuss").classList.toggle("hidden", !istObstbaum.checked);
});

function parseList(str) {
  return (str || "").split(",").map((s) => parseFloat(s.trim().replace(/\s/g, ""))).filter((n) => !isNaN(n));
}

function konfidenzBadge(k) {
  const label = k === "unsicher" ? "fachlich unsicher" : k === "sicher" ? "sicher" : "grundsatz sicher";
  return `<span class="badge ${k}">${label}</span>`;
}

$("btn-pruefen").addEventListener("click", () => {
  const wuchsform = wuchsformSelect.value;
  const input = {
    wuchsform,
    ist_obstbaum: istObstbaum.checked,
    ist_walnuss_oder_esskastanie: $("istWalnussEsskastanie").checked,
  };

  if (wuchsform === "einzelbaum") {
    input.stammumfang_cm = parseFloat($("stammumfang").value) || 0;
  } else if (wuchsform === "mehrstaemmig") {
    input.stammumfaenge_cm = parseList($("staemme").value);
  } else if (wuchsform === "baumgruppe_reihe") {
    input.stammumfaenge_cm = parseList($("staemmeGruppe").value);
    input.stammumfang_cm = parseFloat($("eigenerUmfang").value) || 0;
  } else if (wuchsform === "hecke") {
    input.hoehe_cm = parseFloat($("hoehe").value) || 0;
  }

  const ergebnis = pruefeGenehmigungspflicht(input);

  const box = $("ergebnis-schritt1");
  box.className = "result " + (ergebnis.geschuetzt ? "crit" : "ok");
  box.innerHTML = `
    <div class="result-headline">${ergebnis.geschuetzt ? "Genehmigungspflichtig" : "Nicht genehmigungspflichtig"}</div>
    <p>${konfidenzBadge(ergebnis.konfidenz)}</p>
    <p>${ergebnis.ergebnis}</p>
    <div class="quelle-box"><strong>Quelle:</strong> ${ergebnis.quelle}</div>
  `;

  const card2 = $("card-schritt2");
  if (ergebnis.geschuetzt) {
    card2.classList.remove("hidden");
  } else {
    card2.classList.add("hidden");
    $("unterfragen").innerHTML = "";
    $("ergebnis-schritt2").classList.add("hidden");
  }
});

function renderErgebnis2(ergebnis) {
  const box = $("ergebnis-schritt2");
  box.className = "result " + (ergebnis.genehmigungspflichtig === true ? "crit" : "ok");

  const zusatz = ergebnis.zusatzauflagen
    ? "<p><strong>Zusätzliche Auflagen:</strong></p><ul>" + ergebnis.zusatzauflagen.map((a) => `<li>${a}</li>`).join("") + "</ul>"
    : "";
  const zeitraum = ergebnis.zeitraumHinweis ? `<p>${ergebnis.zeitraumHinweis}</p>` : "";
  const naechster = ergebnis.naechsterSchritt ? `<p><strong>Nächster Schritt:</strong> ${ergebnis.naechsterSchritt}</p>` : "";
  const hinweis = ergebnis.hinweis ? `<div class="hinweis-box"><strong>Hinweis:</strong> ${ergebnis.hinweis}</div>` : "";
  const headline =
    ergebnis.genehmigungspflichtig === null
      ? "Kein Antrag in diesem Schritt"
      : ergebnis.genehmigungspflichtig
        ? "Genehmigung erforderlich"
        : "Vermutlich freigestellt";

  box.innerHTML = `
    <div class="result-headline">${headline}</div>
    <p>${konfidenzBadge(ergebnis.konfidenz)}</p>
    <p>${ergebnis.ergebnis}</p>
    ${zeitraum}${zusatz}${naechster}${hinweis}
    <div class="quelle-box"><strong>Quelle:</strong> ${ergebnis.quelle}</div>
  `;
}

const unterfragen = {
  lichtraumprofil: {
    html: `
      <div class="field">
        <label for="anliegerpflicht">Grund des Rückschnitts</label>
        <select id="anliegerpflicht">
          <option value="ja">Erfüllung der Anliegerpflicht nach § 23 Abs. 5 Hamburgisches Wegegesetz (Freihaltung Lichtraumprofil über einem Weg)</option>
          <option value="nein">Anderer Grund / keine Anliegerpflicht einschlägig</option>
        </select>
      </div>
      <button class="primary" id="btn-sub">Prüfen</button>`,
    pruefe: () => schritt2_lichtraumprofil($("anliegerpflicht").value === "ja"),
  },
  wurzelraum: {
    html: `
      <div class="field">
        <label for="imWurzelbereich">Lage des Eingriffs</label>
        <select id="imWurzelbereich">
          <option value="ja">innerhalb Kronentraufe + 1,5 m (Hecke: + 0,5 m)</option>
          <option value="nein">außerhalb dieses Bereichs</option>
        </select>
      </div>
      <div class="field">
        <label for="art">Art des Eingriffs</label>
        <select id="art">
          <option value="grabung">Grabung</option>
          <option value="auffuellung">Auffüllung</option>
        </select>
      </div>
      <button class="primary" id="btn-sub">Prüfen</button>`,
    pruefe: () => schritt2_wurzelraumeingriff($("art").value, $("imWurzelbereich").value === "ja"),
  },
  baumschaeden: {
    html: `
      <div class="field">
        <label for="entscheidung">Vorgehen</label>
        <select id="entscheidung">
          <option value="untersuchung">Eingehende Untersuchung</option>
          <option value="faellung">Fällung</option>
        </select>
      </div>
      <div class="field hidden" id="datum-feld">
        <label for="datum">Geplantes Datum</label>
        <input type="date" id="datum">
      </div>
      <button class="primary" id="btn-sub">Prüfen</button>`,
    init: () => {
      const sel = $("entscheidung");
      sel.addEventListener("change", () => $("datum-feld").classList.toggle("hidden", sel.value !== "faellung"));
    },
    pruefe: () => schritt2_baumschaeden($("entscheidung").value, $("datum").value || null),
  },
};

document.querySelectorAll(".cat-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".cat-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    $("ergebnis-schritt2").classList.add("hidden");
    const cfg = unterfragen[btn.dataset.cat];
    $("unterfragen").innerHTML = cfg.html;
    cfg.init?.();
    $("btn-sub").addEventListener("click", () => renderErgebnis2(cfg.pruefe()));
  });
});
