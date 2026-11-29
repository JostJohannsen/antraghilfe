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
