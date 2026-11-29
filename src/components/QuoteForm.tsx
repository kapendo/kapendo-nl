"use client";

import React, { useState, useEffect, useRef } from "react";
import { CheckCircle2, Send, AlertCircle } from "lucide-react";
import { useStore } from "@/context/StoreContext";

const PROJECT_TYPES = [
  {
    id: "webshop-order",
    value: "Webshop Bestelling / Vraag of Retour",
    label: "Webshop Bestelling / Vraag of Retour",
    isWebshop: true,
  },
  {
    id: "advies",
    value: "Productadvies / Boormaat & Meubelbeslag",
    label: "Productadvies / Boormaat & Meubelbeslag",
    isWebshop: true,
  },
  {
    id: "montage",
    value: "Keukenmontage (Nieuwe of IKEA keuken)",
    label: "Keukenmontage (Nieuwe of IKEA keuken)",
    isWebshop: false,
  },
  {
    id: "renovatie",
    value: "Keukenrenovatie & Nieuw Meubelbeslag",
    label: "Keukenrenovatie & Nieuw Meubelbeslag",
    isWebshop: false,
  },
  {
    id: "maatwerk",
    value: "Maatwerk Kastenwand / Bijkeuken",
    label: "Maatwerk Kastenwand / Bijkeuken",
    isWebshop: false,
  },
  {
    id: "overig",
    value: "Overige Vraag / Algemeen Contact",
    label: "Overige Vraag / Algemeen Contact",
    isWebshop: true,
  },
];

export function QuoteForm({
  defaultTopic = "montage",
  mode = "quote",
}: {
  defaultTopic?: "webshop-order" | "advies" | "montage" | "renovatie" | "maatwerk" | "overig";
  mode?: "quote" | "contact";
} = {}) {
  const { recordQuote } = useStore();
  const initialOption =
    PROJECT_TYPES.find((t) => t.id === defaultTopic) || PROJECT_TYPES[0];
  const [projectType, setProjectType] = useState(initialOption.value);
  const [orderNumber, setOrderNumber] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [postalCity, setPostalCity] = useState("");
  const [citySuggestions, setCitySuggestions] = useState<
    Array<{ id: string; label: string; postalCode: string; city: string }>
  >([]);
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const cityDropdownRef = useRef<HTMLDivElement | null>(null);
  const [dimensionsNotes, setDimensionsNotes] = useState("");

  useEffect(() => {
    const q = postalCity.trim();
    if (q.length < 3) {
      setCitySuggestions([]);
      return;
    }
    const timer = window.setTimeout(async () => {
      try {
        const pdokSuggestUrl = `https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?fq=type:(adres OR postcode OR woonplaats)&q=${encodeURIComponent(
          q
        )}&rows=6`;
        const res = await fetch(pdokSuggestUrl, {
          headers: { Accept: "application/json" },
        });
        const data = await res.json();
        const docs = data?.response?.docs || [];
        const mapped = docs
          .map((d: Record<string, unknown>) => {
            const pc = String(d.postcode || "");
            const formattedPc =
              pc.length === 6 ? `${pc.slice(0, 4)} ${pc.slice(4)}` : pc;
            const foundCity = String(d.woonplaatsnaam || d.gemeentenaam || "");
            const label = String(
              d.weergavenaam || `${formattedPc} ${foundCity}`
            );
            const score = label.toLowerCase().startsWith(q.toLowerCase())
              ? 100
              : 10;
            return {
              id: String(d.id || Math.random()),
              label,
              postalCode: formattedPc,
              city: foundCity,
              score,
            };
          })
          .sort((a: { score: number }, b: { score: number }) => b.score - a.score);
        setCitySuggestions(mapped);
      } catch {}
    }, 220);
    return () => window.clearTimeout(timer);
  }, [postalCity]);
  const [honeypot, setHoneypot] = useState("");
  const [formLoadedAt, setFormLoadedAt] = useState<number>(() => Date.now());
  const [turnstileToken, setTurnstileToken] = useState<string>("");
  const turnstileContainerRef = useRef<HTMLDivElement | null>(null);
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

  useEffect(() => {
    setFormLoadedAt(Date.now());
  }, []);

  // Optionele Cloudflare Turnstile widget (wordt alleen geladen wanneer NEXT_PUBLIC_TURNSTILE_SITE_KEY is ingesteld)
  useEffect(() => {
    if (!turnstileSiteKey || !turnstileContainerRef.current) return;

    const win = window as unknown as {
      turnstile?: {
        render: (
          el: HTMLElement,
          opts: {
            sitekey: string;
            theme?: "light" | "dark" | "auto";
            callback?: (token: string) => void;
            "expired-callback"?: () => void;
          }
        ) => string;
        remove?: (widgetId: string) => void;
      };
    };

    let widgetId: string | null = null;

    const renderWidget = () => {
      if (win.turnstile && turnstileContainerRef.current && !widgetId) {
        widgetId = win.turnstile.render(turnstileContainerRef.current, {
          sitekey: turnstileSiteKey,
          theme: "light",
          callback: (token: string) => setTurnstileToken(token),
          "expired-callback": () => setTurnstileToken(""),
        });
      }
    };

    if (win.turnstile) {
      renderWidget();
    } else {
      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[src*="challenges.cloudflare.com/turnstile"]'
      );
      if (existingScript) {
        existingScript.addEventListener("load", renderWidget);
      } else {
        const script = document.createElement("script");
        script.src =
          "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.onload = renderWidget;
        document.head.appendChild(script);
      }
    }

    return () => {
      if (widgetId && win.turnstile?.remove) {
        try {
          win.turnstile.remove(widgetId);
        } catch {}
      }
    };
  }, [turnstileSiteKey]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const elapsedMs = Date.now() - formLoadedAt;
    if (elapsedMs < 2000) {
      setErrorMessage(
        "Uw aanvraag werd te snel verzonden. Wacht een ogenblik en probeer het opnieuw."
      );
      return;
    }

    if (turnstileSiteKey && !turnstileToken) {
      setErrorMessage(
        "Voltooi alstublieft eerst de beveiligingscontrole voordat u het formulier verstuurt."
      );
      return;
    }

    setIsSubmitting(true);

    const combinedNotes = orderNumber.trim()
      ? `[Bestelnummer / Artikel: ${orderNumber.trim()}] ${dimensionsNotes.trim()}`
      : dimensionsNotes.trim();

    try {
      const res = await fetch("/api/offerte", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectType,
          name,
          email,
          postalCity,
          dimensionsNotes: combinedNotes,
          honeypot,
          formLoadedAt,
          elapsedMs,
          turnstileToken,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data.error ||
            "Er is iets misgegaan bij het versturen van uw aanvraag."
        );
      }

      const refId = data.referenceId || "KAP-CONTACT";
      // Sla niet op in de database als de server een honeypot-bot stilzwijgend heeft afgevangen
      if (!honeypot && !data.silentlyRejected) {
        await recordQuote({
          referenceId: refId,
          projectType,
          name: name.trim(),
          email: email.trim(),
          postalCity: postalCity.trim(),
          dimensionsNotes: combinedNotes,
        });
      }
      setSubmittedRef(refId);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Verzenden mislukt. Probeer het later opnieuw."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="bg-white rounded-2xl border-2 border-kapendo-emerald/30 p-8 shadow-sm text-stone-900 space-y-4"
      >
        <div className="w-12 h-12 rounded-full bg-emerald-100 text-kapendo-emerald flex items-center justify-center">
          <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
        </div>
        <h3 className="font-serif text-2xl font-bold text-stone-900">
          Uw offerteaanvraag is ontvangen
        </h3>
        <p className="text-stone-700 leading-relaxed">
          Hartelijk dank, <strong>{name}</strong>. Wij hebben uw aanvraag voor{" "}
          <strong>{projectType}</strong> geregistreerd onder referentie{" "}
          <span className="font-mono text-sm bg-stone-100 px-2 py-0.5 rounded border border-stone-300">
            {submittedRef}
          </span>
          .
        </p>
        <p className="text-sm text-stone-600">
          Wij nemen op werkdagen binnen 24 tot 48 uur persoonlijk contact met u
          op om de mogelijkheden en planning te bespreken.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmittedRef(null);
            setDimensionsNotes("");
          }}
          className="inline-flex items-center px-4 py-2.5 rounded-lg border border-stone-300 text-sm font-semibold text-stone-800 hover:bg-stone-100 transition-colors"
        >
          Nieuwe aanvraag indienen
        </button>
      </div>
    );
  }

  const activeOption =
    PROJECT_TYPES.find((t) => t.value === projectType) || PROJECT_TYPES[0];
  const isWebshopTopic = activeOption.isWebshop;

  return (
    <form
      onSubmit={handleSubmit}
      action="/api/offerte"
      method="POST"
      aria-labelledby="offerte-form-heading"
      className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-6 text-stone-900"
    >
      <div className="border-b border-stone-100 pb-4">
        <h3
          id="offerte-form-heading"
          className="font-serif text-2xl font-bold text-stone-900"
        >
          {mode === "contact"
            ? "Contact, Webshop Bestelling & Offerte"
            : "Vrijblijvende Offerte & Contact"}
        </h3>
        <p className="text-sm text-stone-600 mt-1">
          {mode === "contact"
            ? "Kies uw onderwerp (bijv. een vraag over uw bestelling, retour, meubelbeslag of een keukenproject). Velden met een "
            : "Beschrijf kort uw keukenproject of vraag over ons meubelbeslag. Velden met een "}
          <span className="text-red-700 font-semibold">*</span> zijn verplicht.
        </p>
      </div>

      {/* Honeypot tegen spam */}
      <div className="visually-hidden" aria-hidden="true">
        <label htmlFor="website_url">Laat dit veld leeg</label>
        <input
          type="text"
          id="website_url"
          name="website_url"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {/* Type project als zichtbare radioknoppen (4 opties volgens form-best-practices) */}
      <fieldset className="space-y-2.5">
        <legend className="text-sm font-semibold text-stone-900">
          Waarmee kunnen wij u helpen?{" "}
          <span className="text-red-700" aria-hidden="true">
            *
          </span>
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          {PROJECT_TYPES.map((item) => {
            const isSelected = projectType === item.value;
            return (
              <div
                key={item.id}
                className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                  isSelected
                    ? "border-kapendo-emerald bg-emerald-50/50 text-stone-900"
                    : "border-stone-300 bg-white hover:border-stone-400"
                }`}
              >
                <input
                  type="radio"
                  id={`project-type-${item.id}`}
                  name="projectType"
                  value={item.value}
                  checked={isSelected}
                  onChange={(e) => setProjectType(e.target.value)}
                  className="w-4 h-4 accent-kapendo-emerald"
                  required
                />
                <label
                  htmlFor={`project-type-${item.id}`}
                  className="text-sm font-medium text-stone-800 cursor-pointer flex-1"
                >
                  {item.label}
                </label>
              </div>
            );
          })}
        </div>
      </fieldset>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Volledige naam */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="quote-name"
            className="text-sm font-semibold text-stone-900"
          >
            Uw naam{" "}
            <span className="text-red-700" aria-hidden="true">
              *
            </span>
          </label>
          <input
            type="text"
            id="quote-name"
            name="name"
            required
            autoComplete="name"
            enterKeyHint="next"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Bijv. J. de Vries"
            className="form-input w-full rounded-lg border border-stone-400 px-3.5 py-2.5 text-stone-900 placeholder:text-stone-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-kapendo-emerald"
          />
          <div className="error-msg text-xs text-red-700 font-medium">
            <span role="img" aria-label="Fout">
              ❌
            </span>{" "}
            Vul alstublieft uw naam in.
          </div>
        </div>

        {/* E-mailadres */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="quote-email"
            className="text-sm font-semibold text-stone-900"
          >
            E-mailadres{" "}
            <span className="text-red-700" aria-hidden="true">
              *
            </span>
          </label>
          <span id="quote-email-hint" className="text-xs text-stone-500">
            Format: naam@voorbeeld.nl
          </span>
          <input
            type="email"
            id="quote-email"
            name="email"
            required
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
            aria-describedby="quote-email-hint"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="naam@voorbeeld.nl"
            className="form-input w-full rounded-lg border border-stone-400 px-3.5 py-2.5 text-stone-900 placeholder:text-stone-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-kapendo-emerald"
          />
          <div className="error-msg text-xs text-red-700 font-medium">
            <span role="img" aria-label="Fout">
              ❌
            </span>{" "}
            Vul een geldig e-mailadres in (bijv. naam@voorbeeld.nl).
          </div>
        </div>
      </div>

      {/* Postcode & Woonplaats met PDOK Autocomplete */}
      <div ref={cityDropdownRef} className="relative flex flex-col gap-1.5">
        <label
          htmlFor="quote-location"
          className="text-sm font-semibold text-stone-900"
        >
          Postcode &amp; Woonplaats{" "}
          <span className="text-red-700" aria-hidden="true">
            *
          </span>
        </label>
        <span id="quote-location-hint" className="text-xs text-stone-500">
          Typ uw postcode of plaatsnaam en kies uit de suggesties (bijv. 7311 AA
          Apeldoorn of Zwolle)
        </span>
        <input
          type="text"
          id="quote-location"
          name="postalCity"
          required
          autoComplete="address-level2"
          enterKeyHint="next"
          aria-describedby="quote-location-hint"
          value={postalCity}
          onFocus={() => setShowCityDropdown(true)}
          onBlur={() => window.setTimeout(() => setShowCityDropdown(false), 180)}
          onChange={(e) => {
            setPostalCity(e.target.value);
            setShowCityDropdown(true);
          }}
          placeholder="Typ postcode of woonplaats..."
          className="form-input w-full rounded-lg border border-stone-400 px-3.5 py-2.5 text-stone-900 placeholder:text-stone-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-kapendo-emerald"
        />
        {showCityDropdown && citySuggestions.length > 0 && (
          <ul
            role="listbox"
            className="absolute z-30 top-full mt-1 w-full bg-white rounded-xl border border-stone-200 shadow-xl divide-y divide-stone-100 max-h-52 overflow-y-auto"
          >
            {citySuggestions.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    const formatted = [s.postalCode, s.city]
                      .filter(Boolean)
                      .join(" ")
                      .trim();
                    setPostalCity(formatted || s.label);
                    setShowCityDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2.5 hover:bg-emerald-50 text-sm text-stone-800 flex items-center justify-between gap-2"
                >
                  <span className="truncate">{s.label}</span>
                  <span className="text-xs font-semibold text-kapendo-emerald shrink-0">
                    Selecteer
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="error-msg text-xs text-red-700 font-medium">
          <span role="img" aria-label="Fout">
            ❌
          </span>{" "}
          Vermeld uw postcode of woonplaats.
        </div>
      </div>

      {/* Optioneel Bestelnummer / Artikelnummer wanneer het om een Webshop Bestelling of Productvraag gaat */}
      {isWebshopTopic && (
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="quote-order-number"
            className="text-sm font-semibold text-stone-900"
          >
            Bestelnummer of Artikelnummer{" "}
            <span className="text-xs font-normal text-stone-500">
              (optioneel, bijv. KAP-ORD-... of KAP-KG-0481)
            </span>
          </label>
          <input
            type="text"
            id="quote-order-number"
            name="orderNumber"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Bijv. KAP-ORD-123456 of naam van het artikel"
            className="form-input w-full rounded-lg border border-stone-400 px-3.5 py-2.5 text-stone-900 placeholder:text-stone-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-kapendo-emerald"
          />
        </div>
      )}

      {/* Afmetingen / Bericht & Toelichting */}
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="quote-notes"
          className="text-sm font-semibold text-stone-900"
        >
          {isWebshopTopic
            ? "Uw vraag of bericht"
            : "Globale afmetingen, merk keuken & wensen"}{" "}
          <span className="text-red-700" aria-hidden="true">
            *
          </span>
        </label>
        <span id="quote-notes-hint" className="text-xs text-stone-500">
          {isWebshopTopic
            ? "Stel hier uw vraag over uw bestelling, retourzending, levertijd of boormaat."
            : "Denk aan: opstelling (recht, L-vorm, eiland), aantal kasten, gewenste uitvoerdatum of type meubelbeslag."}
        </span>
        <textarea
          id="quote-notes"
          name="dimensionsNotes"
          required
          rows={4}
          aria-describedby="quote-notes-hint"
          value={dimensionsNotes}
          onChange={(e) => setDimensionsNotes(e.target.value)}
          placeholder={
            isWebshopTopic
              ? "Typ hier uw bericht of vraag..."
              : "Beschrijf hier uw project..."
          }
          className="form-input w-full rounded-lg border border-stone-400 px-3.5 py-2.5 text-stone-900 placeholder:text-stone-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-kapendo-emerald"
        />
        <div className="error-msg text-xs text-red-700 font-medium">
          <span role="img" aria-label="Fout">
            ❌
          </span>{" "}
          Vul alstublieft uw bericht of toelichting in.
        </div>
      </div>

      {turnstileSiteKey && (
        <div className="pt-1">
          <div ref={turnstileContainerRef} className="min-h-[65px]" />
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-4 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-xs text-stone-500">
          Uw gegevens worden veilig en uitsluitend gebruikt voor het
          beantwoorden van uw offerte- of contactaanvraag.
        </p>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-kapendo-charcoal hover:bg-kapendo-forest disabled:opacity-60 text-white font-semibold text-sm transition-colors shadow-sm shrink-0"
        >
          <Send className="w-4 h-4 text-kapendo-goldLight" aria-hidden="true" />
          <span>
            {isSubmitting
              ? "Bericht versturen..."
              : isWebshopTopic
              ? "Bericht versturen"
              : "Offerteaanvraag versturen"}
          </span>
        </button>
      </div>
    </form>
  );
}
