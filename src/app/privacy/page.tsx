import React from "react";
import type { Metadata } from "next";
import { ShieldCheck, Lock, Cookie, FileCheck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { ProtectedLegalEmail } from "@/components/ProtectedLegalEmail";
import { ProtectedLegalNumber } from "@/components/ProtectedLegalNumber";

export const metadata: Metadata = {
  title: "Privacy & Cookieverklaring",
  description:
    "Privacy- en cookieverklaring van Kapendo.nl conform de AVG (GDPR). Geen reclame-trackers of onnodige cookies.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PrivacyPage() {
  return (
    <div>
      <section className="bg-kapendo-charcoal text-white border-b border-white/10 py-14 lg:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-kapendo-goldLight">
            AVG / GDPR Conform
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-white">
            Privacy &amp; Cookieverklaring
          </h1>
          <p className="text-stone-200 text-base sm:text-lg leading-relaxed">
            Kapendo.nl respecteert uw privacy. Wij maken geen gebruik van
            advertentie-trackers, retargeting-pixels of doorverkoop van
            persoonsgegevens.
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
        {/* 1. Verwerkingsverantwoordelijke */}
        <article className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-kapendo-charcoal text-kapendo-goldLight flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              1. Wie is verantwoordelijk voor uw gegevens?
            </h2>
          </div>

          <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
            <strong>{siteConfig.businessAddress.companyName}</strong> (actief in{" "}
            {siteConfig.region}, ingeschreven bij de Kamer van Koophandel onder{" "}
            <ProtectedLegalNumber
              type="kvk"
              className="text-stone-900 font-semibold"
            />
            ) is verantwoordelijk voor de verwerking van persoonsgegevens zoals
            weergegeven in deze privacyverklaring. Voor alle vragen over uw
            privacy kunt u ons bereiken via het{" "}
            <a href="/contact" className="underline font-semibold text-stone-900">
              online contactformulier
            </a>{" "}
            of ons wettelijk contactadres: <ProtectedLegalEmail />.
          </p>
        </article>

        {/* 2. Welke gegevens verwerken wij en waarom? */}
        <article className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-kapendo-forest text-kapendo-goldLight flex items-center justify-center shrink-0">
              <FileCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              2. Welke gegevens verwerken wij en met welk doel?
            </h2>
          </div>

          <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
            Wij verwerken uitsluitend de gegevens die u zelf aan ons verstrekt
            wanneer u een bestelling plaatst in onze meubelbeslag webshop of een
            offerte aanvraagt voor keukenmontage:
          </p>

          <ul className="list-disc list-inside space-y-2 text-sm text-stone-700">
            <li>
              <strong>Naam en adresgegevens (straat, postcode, woonplaats):</strong>{" "}
              Noodzakelijk om uw meubelbeslag bestelling te kunnen verzenden of
              om een offerte voor keukenmontage op uw locatie op te stellen.
            </li>
            <li>
              <strong>E-mailadres:</strong> Om uw orderbevestiging,
              verzendstatus of aangevraagde keukenofferte toe te sturen.
            </li>
            <li>
              <strong>Betaalgegevens (via Mollie):</strong> Voor het veilig
              afhandelen van iDEAL- en online betalingen. De betaling verloopt
              via onze gecertificeerde betaaldienstverlener{" "}
              <strong>Mollie B.V.</strong>
            </li>
          </ul>
        </article>

        {/* 3. Cookies & Lokale Opslag */}
        <article className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-kapendo-gold text-kapendo-charcoal flex items-center justify-center shrink-0">
              <Cookie className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              3. Cookies &amp; Functionele Opslag (Geen Tracking)
            </h2>
          </div>

          <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
            Kapendo.nl plaatst <strong>geen</strong> tracking-cookies,
            advertentie-cookies of social-media-volgscripts van derden.
          </p>

          <ul className="list-disc list-inside space-y-2 text-sm text-stone-700">
            <li>
              <strong>Winkelwagen (Functioneel):</strong> Wij gebruiken alleen
              de lokale opslag van uw eigen browser (
              <code className="font-mono text-xs bg-stone-100 px-1.5 py-0.5 rounded">
                kapendo_cart_v1
              </code>
              ) om de door u geselecteerde producten in uw winkelwagen te
              onthouden tijdens uw bezoek.
            </li>
            <li>
              <strong>Geen cookiebanner-overlast:</strong> Omdat wij uitsluitend
              strikt noodzakelijke, functionele opslag gebruiken en geen
              volgprofielen opbouwen, blijft uw bezoek vrij van opdringerige
              tracking-scripts.
            </li>
          </ul>
        </article>

        {/* 4. Bewaartermijn en Uw Rechten */}
        <article className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-stone-100 text-stone-900 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              4. Bewaartermijnen &amp; Uw AVG-rechten
            </h2>
          </div>

          <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
            Factuur- en bestelgegevens bewaren wij conform de wettelijke
            fiscale bewaarplicht van de Belastingdienst gedurende 7 jaar.
            Vrijblijvende offerteaanvragen die niet tot een opdracht leiden,
            worden uiterlijk na 12 maanden verwijderd.
          </p>
          <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
            U heeft te allen tijde het recht om uw persoonsgegevens in te zien,
            te laten corrigeren of te laten verwijderen (voor zover dit niet in
            strijd is met de wettelijke fiscale bewaarplicht). Dien hiervoor een
            verzoek in via ons{" "}
            <a href="/contact" className="underline font-semibold text-stone-900">
              contactformulier
            </a>
            .
          </p>
        </article>
      </section>
    </div>
  );
}
