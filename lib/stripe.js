/**
 * Schlanke Stripe-Anbindung über die REST-API (keine Abhängigkeiten).
 * Benötigt STRIPE_SECRET_KEY (sk_test_… für Testmodus, sk_live_… für echte Zahlungen).
 */
const API = "https://api.stripe.com/v1";

function formKodieren(obj, prefix = "", out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const key = prefix ? `${prefix}[${k}]` : k;
    if (typeof v === "object") formKodieren(v, key, out);
    else out.append(key, String(v));
  }
  return out;
}

export function stripeAktiv(env = process.env) {
  return typeof env.STRIPE_SECRET_KEY === "string" && env.STRIPE_SECRET_KEY.startsWith("sk_");
}

async function aufruf(pfad, { method = "GET", body, env = process.env, fetchFn = fetch } = {}) {
  const res = await fetchFn(API + pfad, {
    method,
    headers: {
      Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      ...(body ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
    },
    body: body ? formKodieren(body).toString() : undefined,
  });
  const daten = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = daten?.error?.message ?? `Stripe-Fehler ${res.status}`;
    throw new Error(msg);
  }
  return daten;
}

/** Legt eine Checkout-Session für eine Einmalzahlung an. */
export function checkoutAnlegen({ tarif, preisCent, eingaben, basisUrl }, opts) {
  return aufruf("/checkout/sessions", {
    method: "POST",
    body: {
      mode: "payment",
      locale: "de",
      line_items: {
        0: {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: preisCent,
            product_data: { name: `Antraghilfe Baumschutz – ${tarif.name}` },
          },
        },
      },
      invoice_creation: { enabled: true },
      success_url: `${basisUrl}/?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${basisUrl}/?abgebrochen=1`,
      metadata: { tarif: tarif.id, eingaben: JSON.stringify(eingaben) },
    },
    ...opts,
  });
}

export function sessionAbrufen(sessionId, opts) {
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) throw new Error("Ungültige Session");
  return aufruf(`/checkout/sessions/${sessionId}`, opts);
}

/**
 * Zählt Buchungen einer Stufe seit einem Zeitpunkt: bezahlte Sessions sowie noch offene der letzten
 * 30 Minuten (reserviert den Platz, bis bezahlt oder verfallen). Höchstens 10 Seiten à 100 Sessions.
 */
export async function buchungenZaehlen(tarifId, seitUnix, opts) {
  const offenAb = Math.floor(Date.now() / 1000) - 30 * 60;
  let anzahl = 0;
  let nach;
  for (let seite = 0; seite < 10; seite++) {
    const q = new URLSearchParams({ limit: "100", "created[gte]": String(seitUnix) });
    if (nach) q.set("starting_after", nach);
    const antwort = await aufruf(`/checkout/sessions?${q}`, opts);
    for (const sess of antwort.data ?? []) {
      if (sess.metadata?.tarif !== tarifId) continue;
      const bezahlt = sess.status === "complete" && sess.payment_status === "paid";
      const offen = sess.status === "open" && sess.created >= offenAb;
      if (bezahlt || offen) anzahl++;
    }
    if (!antwort.has_more || !antwort.data?.length) break;
    nach = antwort.data[antwort.data.length - 1].id;
  }
  return anzahl;
}
