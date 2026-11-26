"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Lock,
  CheckCircle2,
  ArrowLeft,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import { useCart, formatEur } from "@/context/CartContext";
import { siteConfig } from "@/config/site";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status");
  const orderParam = searchParams.get("order");

  const {
    items,
    totalItemsCount,
    subtotalInclVat,
    subtotalExclVat,
    vatAmount,
    shippingCost,
    grandTotal,
    isHydrated,
    clearCart,
  } = useCart();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("Nederland");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("ideal");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<{
    orderNumber: string;
    mode: string;
    message?: string;
  } | null>(null);

  // Als de bezoeker terugkeert vanaf Mollie of demo-redirect
  if (
    statusParam === "betaald" ||
    statusParam === "demo-succes" ||
    completedOrder
  ) {
    const finalOrderNum =
      completedOrder?.orderNumber || orderParam || "KAP-ORD-GEREGISTREERD";
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div
          role="status"
          aria-live="polite"
          className="bg-white rounded-2xl border-2 border-kapendo-emerald/30 p-8 sm:p-10 shadow-sm space-y-5 text-center"
        >
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-kapendo-emerald flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
          </div>

          <span className="inline-block text-xs font-bold uppercase tracking-widest text-kapendo-emerald">
            Bestelling Ontvangen
          </span>

          <h1 className="font-serif text-3xl font-bold text-stone-900">
            Hartelijk dank voor uw bestelling bij Kapendo.nl
          </h1>

          <p className="text-stone-700 leading-relaxed">
            Uw bestelling is geregistreerd onder bestelnummer{" "}
            <span className="font-mono font-bold bg-stone-100 px-2.5 py-1 rounded border border-stone-300">
              {finalOrderNum}
            </span>
            .
          </p>

          {completedOrder?.mode === "sandbox_stub" && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs text-left space-y-1">
              <p className="font-bold">
                Ontwikkelaarsmelding (Mollie Demo-modus):
              </p>
              <p>
                {completedOrder.message} Zodra u in Vercel uw{" "}
                <code className="font-mono">MOLLIE_API_KEY</code> toevoegt,
                wordt de klant hier automatisch doorgestuurd naar de live Mollie
                iDEAL-betaalpagina.
              </p>
            </div>
          )}

          <p className="text-sm text-stone-600">
            Heeft u vragen over uw bestelling? Neem gerust contact op via ons
            contactformulier of{" "}
            <strong className="text-stone-900">
              {siteConfig.contactEmail}
            </strong>{" "}
            onder vermelding van uw bestelnummer.
          </p>

          <div className="pt-4">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-kapendo-charcoal hover:bg-kapendo-forest text-white font-bold text-sm transition-colors"
            >
              Terug naar de webshop
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isHydrated) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-stone-600">
        Afrekenpagina laden...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-stone-900">
          Geen artikelen om af te rekenen
        </h1>
        <p className="text-stone-600">
          Uw winkelwagen is leeg. Voeg eerst meubelbeslag toe voordat u naar
          afrekenen gaat.
        </p>
        <Link
          href="/shop"
          className="inline-flex items-center px-6 py-3 rounded-xl bg-kapendo-charcoal text-white font-semibold text-sm"
        >
          Bekijk meubelbeslag
        </Link>
      </div>
    );
  }

  const handleCheckoutSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/mollie/create-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            name,
            email,
            streetAddress,
            postalCode,
            city,
            country,
            notes,
            paymentMethod,
          },
          items: items.map((i) => ({
            id: i.product.id,
            name: i.product.name,
            priceEur: i.product.priceEur,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Betaling kon niet worden gestart. Controleer uw invoer."
        );
      }

      if (data.mode === "live_mollie" && data.checkoutUrl) {
        clearCart();
        window.location.href = data.checkoutUrl;
        return;
      }

      // Sandbox / demo afhandeling
      clearCart();
      setCompletedOrder({
        orderNumber: data.orderNumber,
        mode: data.mode,
        message: data.message,
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Er is een fout opgetreden tijdens het afrekenen."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="mb-8">
        <Link
          href="/winkelwagen"
          className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-stone-900"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Terug naar winkelwagen</span>
        </Link>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 mt-2">
          Veilig Afrekenen
        </h1>
      </div>

      <form
        onSubmit={handleCheckoutSubmit}
        action="/api/mollie/create-payment"
        method="POST"
        className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
      >
        {/* Linkerkolom: Bezorgadres & Betaalmethode */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-6">
            <h2 className="font-serif text-2xl font-bold text-stone-900 border-b border-stone-100 pb-3">
              1. Uw Gegevens &amp; Bezorgadres
            </h2>

            {/* Enkel naamveld voor optimale autofill en internationale ondersteuning */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="checkout-name"
                className="text-sm font-semibold text-stone-900"
              >
                Volledige naam{" "}
                <span className="text-red-700" aria-hidden="true">
                  *
                </span>
              </label>
              <input
                type="text"
                id="checkout-name"
                name="name"
                required
                autoComplete="name"
                enterKeyHint="next"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Voor- en achternaam"
                className="form-input w-full rounded-lg border border-stone-400 px-3.5 py-2.5 text-stone-900"
              />
              <div className="error-msg text-xs text-red-700 font-medium">
                <span role="img" aria-label="Fout">
                  ❌
                </span>{" "}
                Vul uw volledige naam in.
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="checkout-email"
                className="text-sm font-semibold text-stone-900"
              >
                E-mailadres (voor orderbevestiging){" "}
                <span className="text-red-700" aria-hidden="true">
                  *
                </span>
              </label>
              <span id="checkout-email-hint" className="text-xs text-stone-500">
                Format: naam@voorbeeld.nl
              </span>
              <input
                type="email"
                id="checkout-email"
                name="email"
                required
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="next"
                aria-describedby="checkout-email-hint"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="naam@voorbeeld.nl"
                className="form-input w-full rounded-lg border border-stone-400 px-3.5 py-2.5 text-stone-900"
              />
              <div className="error-msg text-xs text-red-700 font-medium">
                <span role="img" aria-label="Fout">
                  ❌
                </span>{" "}
                Vul een geldig e-mailadres in.
              </div>
            </div>

            {/* Straat en huisnummer als flexibel textarea met street-address autocomplete */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="checkout-street"
                className="text-sm font-semibold text-stone-900"
              >
                Straatnaam en huisnummer{" "}
                <span className="text-red-700" aria-hidden="true">
                  *
                </span>
              </label>
              <textarea
                id="checkout-street"
                name="streetAddress"
                required
                rows={2}
                autoComplete="street-address"
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
                placeholder="Bijv. Voorbeeldstraat 12A"
                className="form-input w-full rounded-lg border border-stone-400 px-3.5 py-2.5 text-stone-900"
              />
              <div className="error-msg text-xs text-red-700 font-medium">
                <span role="img" aria-label="Fout">
                  ❌
                </span>{" "}
                Vul uw straatnaam en huisnummer in.
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="checkout-postal"
                  className="text-sm font-semibold text-stone-900"
                >
                  Postcode{" "}
                  <span className="text-red-700" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  type="text"
                  id="checkout-postal"
                  name="postalCode"
                  required
                  autoComplete="postal-code"
                  enterKeyHint="next"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="1234 AB"
                  className="form-input w-full rounded-lg border border-stone-400 px-3.5 py-2.5 text-stone-900"
                />
                <div className="error-msg text-xs text-red-700 font-medium">
                  <span role="img" aria-label="Fout">
                    ❌
                  </span>{" "}
                  Vul uw postcode in.
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="checkout-city"
                  className="text-sm font-semibold text-stone-900"
                >
                  Woonplaats{" "}
                  <span className="text-red-700" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  type="text"
                  id="checkout-city"
                  name="city"
                  required
                  autoComplete="address-level2"
                  enterKeyHint="next"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Woonplaats"
                  className="form-input w-full rounded-lg border border-stone-400 px-3.5 py-2.5 text-stone-900"
                />
                <div className="error-msg text-xs text-red-700 font-medium">
                  <span role="img" aria-label="Fout">
                    ❌
                  </span>{" "}
                  Vul uw woonplaats in.
                </div>
              </div>
            </div>

            {/* Landkeuze als radio buttons (2 opties) */}
            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold text-stone-900">
                Land
              </legend>
              <div className="flex flex-wrap gap-4 pt-1">
                {["Nederland", "België"].map((land) => (
                  <div key={land} className="flex items-center gap-2">
                    <input
                      type="radio"
                      id={`country-${land}`}
                      name="country"
                      value={land}
                      checked={country === land}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-4 h-4 accent-kapendo-emerald"
                    />
                    <label
                      htmlFor={`country-${land}`}
                      className="text-sm font-medium text-stone-800 cursor-pointer"
                    >
                      {land}
                    </label>
                  </div>
                ))}
              </div>
            </fieldset>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="checkout-notes"
                className="text-sm font-semibold text-stone-900"
              >
                Opmerking bij uw bestelling (optioneel)
              </label>
              <textarea
                id="checkout-notes"
                name="notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Bijv. afwijkende frontdikte of bezorginstructie"
                className="form-input w-full rounded-lg border border-stone-400 px-3.5 py-2.5 text-stone-900"
              />
            </div>
          </div>

          {/* Betaalmethode (Mollie) */}
          <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="font-serif text-2xl font-bold text-stone-900 border-b border-stone-100 pb-3">
              2. Betaalmethode (via Mollie)
            </h2>

            <fieldset className="space-y-3">
              <legend className="sr-only">Kies uw betaalmethode</legend>

              <div
                className={`flex items-center gap-3 p-4 rounded-xl border ${
                  paymentMethod === "ideal"
                    ? "border-kapendo-emerald bg-emerald-50/40"
                    : "border-stone-300"
                }`}
              >
                <input
                  type="radio"
                  id="pay-ideal"
                  name="paymentMethod"
                  value="ideal"
                  checked={paymentMethod === "ideal"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-4 h-4 accent-kapendo-emerald"
                />
                <label
                  htmlFor="pay-ideal"
                  className="flex-1 flex items-center justify-between cursor-pointer"
                >
                  <span className="font-semibold text-stone-900 text-sm">
                    iDEAL (Direct en veilig via uw eigen Nederlandse bank)
                  </span>
                  <span className="text-xs font-bold px-2.5 py-1 rounded bg-kapendo-charcoal text-kapendo-goldLight">
                    Mollie
                  </span>
                </label>
              </div>

              <div
                className={`flex items-center gap-3 p-4 rounded-xl border ${
                  paymentMethod === "bancontact"
                    ? "border-kapendo-emerald bg-emerald-50/40"
                    : "border-stone-300"
                }`}
              >
                <input
                  type="radio"
                  id="pay-bancontact"
                  name="paymentMethod"
                  value="bancontact"
                  checked={paymentMethod === "bancontact"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-4 h-4 accent-kapendo-emerald"
                />
                <label
                  htmlFor="pay-bancontact"
                  className="flex-1 flex items-center justify-between cursor-pointer"
                >
                  <span className="font-semibold text-stone-900 text-sm">
                    Bancontact / Overige Mollie betaalmethoden
                  </span>
                  <span className="text-xs text-stone-500">Mollie Checkout</span>
                </label>
              </div>
            </fieldset>
          </div>
        </div>

        {/* Rechterkolom: Samenvatting & Exacte Betaalknop */}
        <aside className="lg:col-span-5 bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-6 sticky top-28">
          <h2 className="font-serif text-2xl font-bold text-stone-900 border-b border-stone-100 pb-3">
            Uw Bestelling ({totalItemsCount})
          </h2>

          <ul className="divide-y divide-stone-100 max-h-72 overflow-y-auto pr-1">
            {items.map(({ product, quantity }) => (
              <li
                key={product.id}
                className="py-3 flex items-start justify-between gap-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-stone-900">{product.name}</p>
                  <p className="text-xs text-stone-500">
                    Aantal: {quantity} &times; {formatEur(product.priceEur)}
                  </p>
                </div>
                <span className="font-bold text-stone-900 shrink-0">
                  {formatEur(product.priceEur * quantity)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="space-y-2.5 text-sm border-t border-stone-200 pt-4">
            <div className="flex justify-between text-stone-600">
              <dt>Subtotaal</dt>
              <dd className="font-semibold text-stone-900">
                {formatEur(subtotalInclVat)}
              </dd>
            </div>
            <div className="flex justify-between text-stone-600">
              <dt>Verzendkosten</dt>
              <dd className="font-semibold text-stone-900">
                {shippingCost === 0 ? (
                  <span className="text-kapendo-emerald">Gratis</span>
                ) : (
                  formatEur(shippingCost)
                )}
              </dd>
            </div>
            <div className="flex justify-between text-xs text-stone-500 pt-2 border-t border-stone-100">
              <dt>Totaal excl. btw</dt>
              <dd>{formatEur(subtotalExclVat)}</dd>
            </div>
            <div className="flex justify-between text-xs text-stone-500">
              <dt>Inbegrepen btw ({siteConfig.vatRatePercent}%)</dt>
              <dd>{formatEur(vatAmount)}</dd>
            </div>
            <div className="flex justify-between items-baseline text-base pt-2 border-t border-stone-200">
              <dt className="font-bold text-stone-900">Totaal te betalen</dt>
              <dd className="text-2xl font-bold text-stone-900">
                {formatEur(grandTotal)}
              </dd>
            </div>
          </dl>

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs"
            >
              <AlertCircle
                className="w-4 h-4 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Betaalknop met exact bedrag volgens modern-web-guidance forms */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-kapendo-charcoal hover:bg-kapendo-forest disabled:opacity-60 text-white font-bold text-base transition-colors shadow-md"
          >
            <Lock
              className="w-4 h-4 text-kapendo-goldLight"
              aria-hidden="true"
            />
            <span>
              {isSubmitting
                ? "Betaalsessie starten..."
                : `Betaal ${formatEur(grandTotal)} veilig via Mollie`}
            </span>
          </button>

          <p className="text-xs text-stone-500 leading-relaxed">
            Door uw bestelling af te ronden gaat u akkoord met ons{" "}
            <Link
              href="/retourbeleid"
              className="underline font-medium text-stone-700"
            >
              retourbeleid (14 dagen bedenktijd)
            </Link>{" "}
            en onze{" "}
            <Link
              href="/privacy"
              className="underline font-medium text-stone-700"
            >
              privacyverklaring
            </Link>
            .
          </p>

          <div className="flex items-center gap-2 text-xs text-stone-600 bg-stone-50 p-3 rounded-lg border border-stone-200">
            <ShieldCheck
              className="w-4 h-4 text-kapendo-emerald shrink-0"
              aria-hidden="true"
            />
            <span>
              SSL-beveiligde transactie &bull; Geen verborgen kosten
            </span>
          </div>
        </aside>
      </form>
    </div>
  );
}

export default function AfrekenenPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-stone-600">
          Afrekenpagina laden...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
