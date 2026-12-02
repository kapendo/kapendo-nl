"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Lock,
  CheckCircle2,
  ArrowLeft,
  AlertCircle,
  ShieldCheck,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { useCart, formatEur, calcExclVat } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { siteConfig } from "@/config/site";
import { DutchAddressFields } from "@/components/DutchAddressFields";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status");
  const orderParam = searchParams.get("order");

  const {
    items,
    totalItemsCount,
    subtotalInclVat,
    subtotalExclVat,
    productsExclVat,
    shippingCost,
    shippingExclVat,
    vatAmount,
    grandTotal,
    isHydrated,
    clearCart,
  } = useCart();

  const { user, signIn, signUp } = useAuth();
  const { recordOrder } = useStore();

  // Gast vs Account keuze tijdens afrekenen
  const [checkoutType, setCheckoutType] = useState<
    "guest" | "create_account" | "login"
  >("guest");
  const [accountPassword, setAccountPassword] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("Nederland");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("ideal");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<{
    orderNumber: string;
    mode: string;
    message?: string;
  } | null>(null);

  // Vul automatisch adresgegevens in wanneer de klant is ingelogd
  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.displayName || "");
      setEmail((prev) => prev || user.email || "");
      setStreetAddress((prev) => prev || user.streetAddress || "");
      setPostalCode((prev) => prev || user.postalCode || "");
      setCity((prev) => prev || user.city || "");
      setCountry((prev) => prev || user.country || "Nederland");
    }
  }, [user]);

  const handleInlineLogin = async () => {
    setErrorMessage(null);
    setAuthNotice(null);
    try {
      const profile = await signIn(loginEmail, loginPass);
      setAuthNotice(`Welkom terug, ${profile.displayName}!`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Inloggen mislukt."
      );
    }
  };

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

          {user && (
            <p className="text-xs text-kapendo-emerald font-semibold">
              Deze bestelling is gekoppeld aan uw account ({user.email}). U kunt
              de status volgen via{" "}
              <Link href="/account" className="underline">
                Mijn Account
              </Link>
              .
            </p>
          )}

          {completedOrder?.mode === "sandbox_stub" && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs text-left space-y-1">
              <p className="font-bold">
                Ontwikkelaarsmelding (Mollie Demo-modus):
              </p>
              <p>
                {completedOrder.message} De bestelling en voorraadverlaging zijn
                direct zichtbaar in het{" "}
                <Link href="/admin" className="underline font-bold">
                  Admin Beheerpaneel (/admin)
                </Link>
                .
              </p>
            </div>
          )}

          <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-kapendo-charcoal hover:bg-kapendo-forest text-white font-bold text-sm transition-colors"
            >
              Terug naar de webshop
            </Link>
            {user && (
              <Link
                href="/account"
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl border border-stone-300 hover:bg-stone-100 text-stone-800 font-bold text-sm transition-colors"
              >
                Bekijk Mijn Bestellingen
              </Link>
            )}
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
    if (!acceptedTerms) {
      setErrorMessage(
        "U dient akkoord te gaan met de Algemene Voorwaarden en het Retourbeleid om uw bestelling af te ronden."
      );
      return;
    }
    setIsSubmitting(true);

    try {
      let activeUser = user;

      // Indien klant koos voor "Account aanmaken tijdens afrekenen"
      if (!activeUser && checkoutType === "create_account") {
        if (accountPassword.length < 4) {
          throw new Error(
            "Kies een wachtwoord van minimaal 4 tekens voor uw nieuwe account."
          );
        }
        activeUser = await signUp(name, email, accountPassword, {
          streetAddress,
          postalCode,
          city,
          country,
        });
      }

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

      // Sla de bestelling op in Firestore (`kapendo_orders`) + verlaag voorraad
      await recordOrder({
        orderNumber: data.orderNumber,
        checkoutMode: activeUser ? "account" : "guest",
        userId: activeUser?.uid || null,
        molliePaymentId: data.paymentId || null,
        paymentStatus:
          data.mode === "live_mollie" ? "in_afwachting" : "demo",
        customer: {
          name,
          email,
          streetAddress,
          postalCode,
          city,
          country,
          notes,
        },
        items: items.map((i) => ({
          id: i.product.id,
          name: i.product.name,
          sku: i.product.sku,
          priceEur: i.product.priceEur,
          quantity: i.quantity,
        })),
        subtotalInclVat,
        shippingCost,
        grandTotal,
        status: "nieuw",
      });

      if (data.mode === "live_mollie" && data.checkoutUrl) {
        clearCart();
        window.location.href = data.checkoutUrl;
        return;
      }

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

      {/* Keuze: Als Gast afrekenen of met Account (alleen tonen wanneer nog niet ingelogd) */}
      {!user ? (
        <div className="mb-8 bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-4">
          <h2 className="font-serif text-xl font-bold text-stone-900">
            Hoe wilt u afrekenen?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setCheckoutType("guest")}
              className={`p-4 rounded-xl border text-left transition-all ${
                checkoutType === "guest"
                  ? "border-kapendo-emerald bg-emerald-50/50 ring-1 ring-kapendo-emerald"
                  : "border-stone-200 hover:border-stone-300"
              }`}
            >
              <span className="block font-bold text-sm text-stone-900">
                1. Als gast afrekenen
              </span>
              <span className="block text-xs text-stone-600 mt-1">
                Direct bestellen zonder account of wachtwoord.
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCheckoutType("create_account")}
              className={`p-4 rounded-xl border text-left transition-all ${
                checkoutType === "create_account"
                  ? "border-kapendo-emerald bg-emerald-50/50 ring-1 ring-kapendo-emerald"
                  : "border-stone-200 hover:border-stone-300"
              }`}
            >
              <span className="block font-bold text-sm text-stone-900 flex items-center gap-1.5">
                <UserPlus className="w-4 h-4 text-kapendo-emerald" />
                <span>2. Nieuw account aanmaken</span>
              </span>
              <span className="block text-xs text-stone-600 mt-1">
                Sla uw adres op en volg uw bestelling online.
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCheckoutType("login")}
              className={`p-4 rounded-xl border text-left transition-all ${
                checkoutType === "login"
                  ? "border-kapendo-emerald bg-emerald-50/50 ring-1 ring-kapendo-emerald"
                  : "border-stone-200 hover:border-stone-300"
              }`}
            >
              <span className="block font-bold text-sm text-stone-900 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-kapendo-emerald" />
                <span>3. Bestaande klant inloggen</span>
              </span>
              <span className="block text-xs text-stone-600 mt-1">
                Log in zodat uw adres direct wordt ingevuld.
              </span>
            </button>
          </div>

          {checkoutType === "login" && (
            <div className="pt-3 border-t border-stone-100 flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
              <div className="flex-1">
                <label
                  htmlFor="inline-login-email"
                  className="text-xs font-bold text-stone-700 block mb-1"
                >
                  E-mailadres
                </label>
                <input
                  type="email"
                  id="inline-login-email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="naam@voorbeeld.nl"
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex-1">
                <label
                  htmlFor="inline-login-pass"
                  className="text-xs font-bold text-stone-700 block mb-1"
                >
                  Wachtwoord
                </label>
                <input
                  type="password"
                  id="inline-login-pass"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="Wachtwoord"
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="button"
                onClick={handleInlineLogin}
                className="px-5 py-2.5 rounded-lg bg-kapendo-charcoal text-white text-xs font-bold hover:bg-kapendo-forest"
              >
                Inloggen
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="mb-8 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-sm flex items-center justify-between">
          <span className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-kapendo-emerald" />
            <span>
              U rekent af met uw account: <strong>{user.displayName}</strong> (
              {user.email})
            </span>
          </span>
          {authNotice && (
            <span className="text-xs font-bold text-kapendo-emerald">
              {authNotice}
            </span>
          )}
        </div>
      )}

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

            {!user && checkoutType === "create_account" && (
              <div className="flex flex-col gap-1.5 p-4 rounded-xl bg-emerald-50/50 border border-emerald-200">
                <label
                  htmlFor="checkout-new-password"
                  className="text-sm font-semibold text-stone-900"
                >
                  Kies een wachtwoord voor uw nieuwe Kapendo account *
                </label>
                <input
                  type="password"
                  id="checkout-new-password"
                  required
                  minLength={4}
                  autoComplete="new-password"
                  value={accountPassword}
                  onChange={(e) => setAccountPassword(e.target.value)}
                  placeholder="Minimaal 6 tekens"
                  className="form-input w-full rounded-lg border border-stone-400 bg-white px-3.5 py-2.5 text-stone-900"
                />
              </div>
            )}

            {/* Automatische Nederlandse Postcode + Huisnummer & Straatzoeker (PDOK Kadaster) */}
            <DutchAddressFields
              streetAddress={streetAddress}
              postalCode={postalCode}
              city={city}
              country={country}
              onChange={(fields) => {
                setStreetAddress(fields.streetAddress);
                setPostalCode(fields.postalCode);
                setCity(fields.city);
                setCountry(fields.country);
              }}
            />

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
            {items.map(({ product, quantity }) => {
              const unitExcl = calcExclVat(product.priceEur);
              const lineIncl = product.priceEur * quantity;
              const lineExcl = unitExcl * quantity;
              return (
                <li
                  key={product.id}
                  className="py-3 flex items-start justify-between gap-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-stone-900">
                      {product.name}
                    </p>
                    <p className="text-xs text-stone-600 mt-0.5">
                      Aantal: {quantity} &times; {formatEur(product.priceEur)}{" "}
                      incl. btw ({formatEur(unitExcl)} excl. btw)
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="block font-bold text-stone-900">
                      {formatEur(lineIncl)}
                    </span>
                    <span className="block text-[11px] font-medium text-stone-500">
                      {formatEur(lineExcl)} excl. btw
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>

          <dl className="space-y-2.5 text-sm border-t border-stone-200 pt-4">
            <div className="flex justify-between text-stone-700">
              <dt>Artikelen excl. btw</dt>
              <dd className="font-semibold text-stone-900">
                {formatEur(productsExclVat)}
              </dd>
            </div>
            <div className="flex justify-between text-xs text-stone-500">
              <dt>Artikelen incl. 21% btw</dt>
              <dd>{formatEur(subtotalInclVat)}</dd>
            </div>
            <div className="flex justify-between text-stone-700 pt-2 border-t border-stone-100">
              <dt>Verzendkosten</dt>
              <dd className="font-semibold text-stone-900">
                {shippingCost === 0 ? (
                  <span className="text-kapendo-emerald">Gratis</span>
                ) : (
                  <span>
                    {formatEur(shippingCost)}{" "}
                    <span className="text-xs font-normal text-stone-500">
                      ({formatEur(shippingExclVat)} excl. btw)
                    </span>
                  </span>
                )}
              </dd>
            </div>
            <div className="flex justify-between text-xs font-medium text-stone-600 pt-2 border-t border-stone-200">
              <dt>Totaal exclusief btw (artikelen + verzending)</dt>
              <dd>{formatEur(subtotalExclVat)}</dd>
            </div>
            <div className="flex justify-between text-xs font-medium text-stone-600">
              <dt>Totaal btw ({siteConfig.vatRatePercent}%)</dt>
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

          {/* Verplichte Wettelijke Akkoordverklaring (ACM / Burgerlijk Wetboek) */}
          <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200">
            <div className="flex items-start gap-2.5">
              <input
                type="checkbox"
                id="accept-terms-checkbox"
                name="acceptedTerms"
                required
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="w-4 h-4 mt-0.5 accent-kapendo-emerald shrink-0 cursor-pointer"
              />
              <label
                htmlFor="accept-terms-checkbox"
                className="text-xs text-stone-700 leading-relaxed cursor-pointer"
              >
                Ik ga akkoord met de{" "}
                <Link
                  href="/algemene-voorwaarden"
                  target="_blank"
                  className="underline font-bold text-stone-900"
                >
                  algemene voorwaarden
                </Link>{" "}
                (inclusief het{" "}
                <Link
                  href="/retourbeleid"
                  target="_blank"
                  className="underline font-semibold text-stone-800"
                >
                  retourbeleid
                </Link>{" "}
                en de{" "}
                <Link
                  href="/privacy"
                  target="_blank"
                  className="underline font-semibold text-stone-800"
                >
                  privacyverklaring
                </Link>
                ). <span className="text-red-700 font-bold">*</span>
              </label>
            </div>
          </div>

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
                : `Bestelling plaatsen & Betaal ${formatEur(grandTotal)}`}
            </span>
          </button>

          <p className="text-[11px] text-center text-stone-500 font-medium">
            Bestelling met betalingsverplichting &bull; Veilig afrekenen via
            Mollie (iDEAL / Bancontact)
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
