"use client";

import React, { useState, useEffect, useRef } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

interface AddressSuggestion {
  id: string;
  label: string;
  street: string;
  houseNumber: string;
  streetAddress: string;
  postalCode: string;
  city: string;
  score: number;
}

interface DutchAddressFieldsProps {
  streetAddress: string;
  postalCode: string;
  city: string;
  country: string;
  onChange: (fields: {
    streetAddress: string;
    postalCode: string;
    city: string;
    country: string;
  }) => void;
  showCountrySelector?: boolean;
}

/**
 * Berekent hoe exact een PDOK-resultaat overeenkomt met wat de klant daadwerkelijk typt.
 * Zo staat "Zuider Parallelweg" ALTIJD vóór "Parallelweg Zuid", en worden dubbele straat-postcodes gefilterd.
 */
function rankAndFilterResults(
  docs: Array<Record<string, unknown>>,
  rawQuery: string,
  hasNumberInQuery: boolean
): AddressSuggestion[] {
  const qLower = rawQuery.trim().toLowerCase();
  const qWords = qLower.split(/\s+/).filter(Boolean);
  const seenKeys = new Set<string>();
  const list: AddressSuggestion[] = [];

  for (const d of docs) {
    const type = String(d.type || "");
    const street = String(d.straatnaam || "");
    const num = String(d.huis_nlt || d.huisnummer || "");
    const pc = String(d.postcode || "");
    const formattedPc =
      pc.length === 6 ? `${pc.slice(0, 4)} ${pc.slice(4)}` : pc;
    const foundCity = String(d.woonplaatsnaam || d.gemeentenaam || "");

    if (!street && !foundCity) continue;

    // Als de gebruiker nog GEEN huisnummer typt, groepeer op unieke (straat + woonplaats) zodat niet 6x dezelfde straat met andere postcodes verschijnt
    const dedupeKey = hasNumberInQuery
      ? `${street.toLowerCase()}|${num.toLowerCase()}|${formattedPc}|${foundCity.toLowerCase()}`
      : `${street.toLowerCase()}|${foundCity.toLowerCase()}`;

    if (seenKeys.has(dedupeKey)) continue;
    seenKeys.add(dedupeKey);

    const streetLower = street.toLowerCase();
    const fullAddr = num ? `${street} ${num}`.trim() : street;
    const fullLower = fullAddr.toLowerCase();

    // Relevantie-score: exacte prefix-match krijgt de hoogste prioriteit
    let score = 0;
    if (fullLower.startsWith(qLower) || streetLower.startsWith(qLower)) {
      score += 1000;
    }
    if (qWords.length > 0 && streetLower.startsWith(qWords[0])) {
      score += 500;
    }
    // Controleer of de woorden in exact dezelfde volgorde voorkomen ("zuider parallelweg" vs "parallelweg zuid")
    const joinedStreetWords = qWords.filter((w) => !/^\d/.test(w)).join(" ");
    if (joinedStreetWords && streetLower.includes(joinedStreetWords)) {
      score += 400;
    }
    if (hasNumberInQuery && type === "adres" && num) {
      score += 300;
    }

    const label = hasNumberInQuery && num
      ? `${street} ${num}, ${formattedPc} ${foundCity}`
      : street
      ? `${street}, ${foundCity}`
      : `${formattedPc} ${foundCity}`;

    list.push({
      id: String(d.id || dedupeKey),
      label,
      street,
      houseNumber: hasNumberInQuery ? num : "",
      streetAddress: hasNumberInQuery && num ? `${street} ${num}`.trim() : `${street} `,
      postalCode: hasNumberInQuery ? formattedPc : "",
      city: foundCity,
      score,
    });
  }

  return list.sort((a, b) => b.score - a.score).slice(0, 6);
}

export function DutchAddressFields({
  streetAddress,
  postalCode,
  city,
  country,
  onChange,
  showCountrySelector = true,
}: DutchAddressFieldsProps) {
  const [houseNumber, setHouseNumber] = useState("");
  const [streetSuggestions, setStreetSuggestions] = useState<
    AddressSuggestion[]
  >([]);
  const [showStreetDropdown, setShowStreetDropdown] = useState(false);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lookupSuccess, setLookupSuccess] = useState<string | null>(null);

  const streetContainerRef = useRef<HTMLDivElement | null>(null);
  const suppressNextAutocomplete = useRef(false);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        streetContainerRef.current &&
        !streetContainerRef.current.contains(e.target as Node)
      ) {
        setShowStreetDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 1) Postcode (bijv. 6882 AE) + Huisnummer (bijv. 35) -> Vult direct Straat & Woonplaats in
  useEffect(() => {
    if (country !== "Nederland") return;
    const cleanPc = postalCode.replace(/\s+/g, "").toUpperCase();
    const cleanNum = houseNumber.trim();

    if (!/^\d{4}[A-Z]{2}$/.test(cleanPc) || !cleanNum) {
      return;
    }

    const timer = window.setTimeout(async () => {
      setIsLookingUp(true);
      setLookupSuccess(null);
      try {
        const cleanNumMatch = cleanNum.match(/^(\d+)/);
        const baseNum = cleanNumMatch ? cleanNumMatch[1] : cleanNum;
        const pdokUrl = `https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?fq=type:adres&fq=postcode:${encodeURIComponent(
          cleanPc
        )}&fq=huisnummer:${encodeURIComponent(baseNum)}&rows=5`;

        const res = await fetch(pdokUrl, {
          headers: { Accept: "application/json" },
        });
        const data = await res.json();
        const docs = data?.response?.docs || [];
        if (docs.length > 0) {
          const best = docs[0];
          const formattedPc = `${cleanPc.slice(0, 4)} ${cleanPc.slice(4)}`;
          const fullStreet = `${best.straatnaam || ""} ${cleanNum}`.trim();
          const foundCity = best.woonplaatsnaam || best.gemeentenaam || "";

          suppressNextAutocomplete.current = true;
          onChange({
            streetAddress: fullStreet,
            postalCode: formattedPc,
            city: foundCity,
            country,
          });
          setLookupSuccess(`${fullStreet}, ${foundCity}`);
        }
      } catch {
      } finally {
        setIsLookingUp(false);
      }
    }, 240);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postalCode, houseNumber, country]);

  // 2) Rechtstreeks typen in het veld "Straatnaam en huisnummer" -> Slimme exacte suggesties
  useEffect(() => {
    if (country !== "Nederland") return;
    if (suppressNextAutocomplete.current) {
      suppressNextAutocomplete.current = false;
      return;
    }

    const q = streetAddress.trim();
    if (q.length < 3) {
      setStreetSuggestions([]);
      return;
    }

    const hasNumber = /\d/.test(q);
    const fqType = hasNumber ? "adres" : "weg";

    const timer = window.setTimeout(async () => {
      try {
        // Vraag 25 resultaten op zodat we exacte prefix-matches ("Zuider Parallelweg") bovenaan kunnen sorteren
        const pdokUrl = `https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?fq=type:${fqType}&q=${encodeURIComponent(
          q
        )}&rows=25`;
        const res = await fetch(pdokUrl, {
          headers: { Accept: "application/json" },
        });
        const data = await res.json();
        const docs = data?.response?.docs || [];
        const ranked = rankAndFilterResults(docs, q, hasNumber);
        setStreetSuggestions(ranked);
      } catch {}
    }, 200);

    return () => window.clearTimeout(timer);
  }, [streetAddress, country]);

  const handleSelectStreetSuggestion = (s: AddressSuggestion) => {
    suppressNextAutocomplete.current = true;
    if (s.houseNumber) {
      setHouseNumber(s.houseNumber);
    }
    onChange({
      streetAddress: s.streetAddress,
      postalCode: s.postalCode || postalCode,
      city: s.city || city,
      country: "Nederland",
    });
    if (s.postalCode && s.city) {
      setLookupSuccess(`${s.streetAddress}, ${s.city}`);
    }
    setShowStreetDropdown(false);
  };

  return (
    <div className="space-y-4">
      {showCountrySelector && (
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-stone-900">
            Land
          </legend>
          <div className="flex flex-wrap gap-4 pt-1">
            {["Nederland", "België"].map((land) => (
              <div key={land} className="flex items-center gap-2">
                <input
                  type="radio"
                  id={`addr-country-${land}`}
                  name="country"
                  value={land}
                  checked={country === land}
                  onChange={(e) =>
                    onChange({
                      streetAddress,
                      postalCode,
                      city,
                      country: e.target.value,
                    })
                  }
                  className="w-4 h-4 accent-kapendo-emerald"
                />
                <label
                  htmlFor={`addr-country-${land}`}
                  className="text-sm font-medium text-stone-800 cursor-pointer"
                >
                  {land}
                </label>
              </div>
            ))}
          </div>
        </fieldset>
      )}

      {/* Rij 1: Postcode + Huisnummer (Standaard NL Webshop volgorde) */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
        <div className="sm:col-span-5 flex flex-col gap-1.5">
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
            onChange={(e) =>
              onChange({
                streetAddress,
                postalCode: e.target.value.toUpperCase(),
                city,
                country,
              })
            }
            placeholder="Bijv. 6882 AE"
            className="form-input w-full rounded-lg border border-stone-400 px-3.5 py-2.5 text-stone-900 font-mono"
          />
        </div>

        <div className="sm:col-span-3 flex flex-col gap-1.5">
          <label
            htmlFor="checkout-housenumber"
            className="text-sm font-semibold text-stone-900"
          >
            Huisnr. + toev.
          </label>
          <input
            type="text"
            id="checkout-housenumber"
            name="houseNumber"
            enterKeyHint="next"
            value={houseNumber}
            onChange={(e) => setHouseNumber(e.target.value)}
            placeholder="Bijv. 35"
            className="form-input w-full rounded-lg border border-stone-400 px-3.5 py-2.5 text-stone-900"
          />
        </div>

        <div className="sm:col-span-4 flex flex-col justify-end pb-1">
          {isLookingUp && (
            <div className="inline-flex items-center gap-1.5 text-xs text-stone-600 font-medium py-2">
              <Loader2 className="w-4 h-4 animate-spin text-kapendo-emerald" />
              <span>Adres opzoeken...</span>
            </div>
          )}
          {!isLookingUp && lookupSuccess && (
            <div className="inline-flex items-center gap-1.5 text-xs text-kapendo-emerald font-semibold py-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="truncate">{lookupSuccess}</span>
            </div>
          )}
        </div>
      </div>

      {/* Rij 2: Straatnaam en huisnummer (met directe slimme autocomplete dropdown) + Woonplaats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div ref={streetContainerRef} className="relative flex flex-col gap-1.5">
          <label
            htmlFor="checkout-street"
            className="text-sm font-semibold text-stone-900"
          >
            Straatnaam en huisnummer{" "}
            <span className="text-red-700" aria-hidden="true">
              *
            </span>
          </label>
          <input
            type="text"
            id="checkout-street"
            name="streetAddress"
            required
            autoComplete="off"
            enterKeyHint="next"
            value={streetAddress}
            onFocus={() => {
              if (streetSuggestions.length > 0) setShowStreetDropdown(true);
            }}
            onChange={(e) => {
              onChange({
                streetAddress: e.target.value,
                postalCode,
                city,
                country,
              });
              setShowStreetDropdown(true);
            }}
            placeholder="Bijv. Zuider Parallelweg 35"
            className="form-input w-full rounded-lg border border-stone-400 px-3.5 py-2.5 text-stone-900"
          />

          {showStreetDropdown && streetSuggestions.length > 0 && (
            <ul
              role="listbox"
              aria-label="Straat- en adressuggesties"
              className="absolute z-40 top-full mt-1 w-full bg-white rounded-xl border border-stone-300 shadow-2xl divide-y divide-stone-100 max-h-60 overflow-y-auto"
            >
              {streetSuggestions.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelectStreetSuggestion(s);
                    }}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-emerald-50 text-sm text-stone-800 flex items-center justify-between gap-2 transition-colors"
                  >
                    <span className="font-medium truncate">{s.label}</span>
                    <span className="text-[11px] font-semibold text-kapendo-emerald shrink-0">
                      Kies &rarr;
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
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
            onChange={(e) =>
              onChange({
                streetAddress,
                postalCode,
                city: e.target.value,
                country,
              })
            }
            placeholder="Bijv. Velp"
            className="form-input w-full rounded-lg border border-stone-400 px-3.5 py-2.5 text-stone-900"
          />
        </div>
      </div>
    </div>
  );
}
