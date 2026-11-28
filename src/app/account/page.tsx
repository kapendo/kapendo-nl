"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  User,
  LogOut,
  ShoppingBag,
  ShieldCheck,
  MapPin,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { formatEur } from "@/context/CartContext";
import { DutchAddressFields } from "@/components/DutchAddressFields";

export default function AccountPage() {
  const {
    user,
    isLoading,
    signIn,
    signUp,
    signInWithGoogle,
    updateSavedAddress,
    signOut,
  } = useAuth();
  const { orders } = useStore();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Adres opslaan in account
  const [street, setStreet] = useState(user?.streetAddress || "");
  const [postal, setPostal] = useState(user?.postalCode || "");
  const [city, setCity] = useState(user?.city || "");
  const [addressSaved, setAddressSaved] = useState(false);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-stone-600">
        Account laden...
      </div>
    );
  }

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      if (mode === "login") {
        await signIn(email, password);
      } else {
        await signUp(name, email, password);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Authenticatie mislukt. Controleer uw gegevens."
      );
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 lg:py-20">
        <div className="bg-white rounded-2xl border border-stone-200 p-7 sm:p-8 shadow-sm space-y-6">
          <div className="text-center space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-widest text-kapendo-emerald">
              Kapendo.nl Klantportaal
            </span>
            <h1 className="font-serif text-3xl font-bold text-stone-900">
              {mode === "login" ? "Inloggen" : "Account Aanmaken"}
            </h1>
            <p className="text-xs text-stone-500">
              U kunt bij Kapendo altijd zonder account{" "}
              <strong>als gast afrekenen</strong>, of hieronder een account
              gebruiken om uw bestellingen en bezorgadres te bewaren.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 bg-stone-100 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setErrorMsg(null);
              }}
              className={`py-2 rounded-lg text-xs font-bold transition-colors ${
                mode === "login"
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-stone-600"
              }`}
            >
              Inloggen
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setErrorMsg(null);
              }}
              className={`py-2 rounded-lg text-xs font-bold transition-colors ${
                mode === "register"
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-stone-600"
              }`}
            >
              Nieuw Account
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {mode === "register" && (
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="acc-name"
                  className="text-sm font-semibold text-stone-900"
                >
                  Volledige naam *
                </label>
                <input
                  type="text"
                  id="acc-name"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Voor- en achternaam"
                  className="form-input rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm"
                />
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="acc-email"
                className="text-sm font-semibold text-stone-900"
              >
                E-mailadres *
              </label>
              <input
                type="email"
                id="acc-email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="naam@voorbeeld.nl"
                className="form-input rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="acc-pass"
                className="text-sm font-semibold text-stone-900"
              >
                Wachtwoord *
              </label>
              <input
                type="password"
                id="acc-pass"
                required
                minLength={4}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimaal 6 tekens"
                className="form-input rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-kapendo-charcoal hover:bg-kapendo-forest text-white font-bold text-sm transition-colors"
            >
              {mode === "login" ? "Inloggen" : "Account Aanmaken"}
            </button>
          </form>

          <div className="pt-2 border-t border-stone-100 text-center">
            <button
              type="button"
              onClick={async () => {
                setErrorMsg(null);
                try {
                  await signInWithGoogle();
                } catch (err) {
                  setErrorMsg(
                    err instanceof Error ? err.message : "Google login mislukt"
                  );
                }
              }}
              className="w-full py-2.5 px-4 rounded-xl border border-stone-300 hover:bg-stone-50 text-xs font-semibold text-stone-700 transition-colors"
            >
              Doorgaan met Google
            </button>
          </div>
        </div>
      </div>
    );
  }

  const myOrders = orders.filter(
    (o) =>
      o.userId === user.uid ||
      o.customer.email.toLowerCase() === user.email.toLowerCase()
  );

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSavedAddress({
      streetAddress: street,
      postalCode: postal,
      city,
      country: "Nederland",
    });
    setAddressSaved(true);
    window.setTimeout(() => setAddressSaved(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-kapendo-charcoal text-kapendo-goldLight flex items-center justify-center">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-bold text-stone-900">
              Welkom, {user.displayName}
            </h1>
            <p className="text-xs text-stone-500">{user.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {user.isAdmin && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-kapendo-gold text-kapendo-charcoal text-xs font-bold"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Naar Admin Beheerpaneel</span>
            </Link>
          )}
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-300 hover:bg-stone-100 text-xs font-semibold text-stone-700"
          >
            <LogOut className="w-4 h-4" />
            <span>Uitloggen</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Mijn Bestellingen */}
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-stone-900 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-kapendo-emerald" />
            <span>Mijn Bestellingen ({myOrders.length})</span>
          </h2>

          {myOrders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center space-y-3">
              <p className="text-stone-600 text-sm">
                U heeft nog geen bestellingen geplaatst met dit account.
              </p>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-kapendo-charcoal text-white text-xs font-bold"
              >
                <span>Bekijk Meubelbeslag Collectie</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            myOrders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between border-b border-stone-100 pb-2.5">
                  <span className="font-mono font-bold text-sm text-stone-900">
                    {ord.orderNumber}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-kapendo-emerald border border-emerald-200">
                    Status: {ord.status}
                  </span>
                </div>
                <ul className="text-sm space-y-1">
                  {ord.items.map((item) => (
                    <li key={item.id} className="flex justify-between">
                      <span>
                        {item.quantity}x {item.name}
                      </span>
                      <span className="font-semibold">
                        {formatEur(item.priceEur * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="pt-2 border-t border-stone-100 flex justify-between text-sm font-bold">
                  <span>Totaalbedrag:</span>
                  <span>{formatEur(ord.grandTotal)}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Standaard Bezorgadres */}
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-stone-900 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-kapendo-emerald" />
            <span>Standaard Bezorgadres</span>
          </h2>

          <form
            onSubmit={handleSaveAddress}
            className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-4"
          >
            <DutchAddressFields
              streetAddress={street}
              postalCode={postal}
              city={city}
              country="Nederland"
              showCountrySelector={false}
              onChange={(fields) => {
                setStreet(fields.streetAddress);
                setPostal(fields.postalCode);
                setCity(fields.city);
              }}
            />

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-kapendo-charcoal hover:bg-kapendo-forest text-white font-bold text-xs transition-colors flex items-center justify-center gap-2"
            >
              {addressSaved ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-kapendo-goldLight" />
                  <span>Adres Opgeslagen</span>
                </>
              ) : (
                <span>Adres Opslaan voor Volgende Bestelling</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
