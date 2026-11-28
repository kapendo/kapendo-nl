"use client";

import React, { useState } from "react";
import { Shield } from "lucide-react";

/**
 * Anti-Spam Wettelijk E-mailadres Component (Hollanda / EU ACM & BW 6:230m conform)
 * - In de broncode (HTML) en bij het eerste paginabezoek staat GEEN plat e-mailadres.
 * - Spam-bots en web-scrapers zien alleen een knop.
 * - Pas wanneer een menselijke bezoeker expliciet klikt, wordt het adres client-side uit
 *   byte-codes opgebouwd en getoond.
 */
export function ProtectedLegalEmail() {
  const [revealed, setRevealed] = useState(false);

  // Byte-array voor het verplichte algemene wettelijke vangnet-adres (niet als platte tekst in de code)
  const getDecodedAddress = () => {
    const codes = [
      105, 110, 102, 111, 64, 107, 97, 112, 101, 110, 100, 111, 46, 110, 108,
    ];
    return String.fromCharCode(...codes);
  };

  if (!revealed) {
    return (
      <button
        type="button"
        onClick={() => setRevealed(true)}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold border border-stone-300 transition-colors"
        title="Klik om het wettelijke contactadres te tonen (anti-spam beveiliging)"
      >
        <Shield className="w-3.5 h-3.5 text-kapendo-emerald shrink-0" aria-hidden="true" />
        <span>Toon wettelijk e-mailadres (anti-spam)</span>
      </button>
    );
  }

  const addr = getDecodedAddress();
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-stone-900 font-mono text-xs select-all">
      {addr}
    </span>
  );
}
