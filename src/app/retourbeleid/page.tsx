import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { RotateCcw, ShieldAlert, CheckCircle2, Mail, FileText } from "lucide-react";
import { siteConfig } from "@/config/site";
import { ProtectedLegalEmail } from "@/components/ProtectedLegalEmail";
import { ProtectedLegalNumber } from "@/components/ProtectedLegalNumber";

export const metadata: Metadata = {
  title: "Verzending & Retourbeleid (Herroepingsrecht)",
  description:
    "Informatie over verzending, 14 dagen wettelijke bedenktijd (herroepingsrecht) op standaard meubelbeslag en uitzonderingen voor maatwerk bij Kapendo.nl.",
};

export default function RetourbeleidPage() {
  return (
    <div>
      <section className="bg-kapendo-charcoal text-white border-b border-white/10 py-14 lg:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-kapendo-goldLight">
            Klantenservice &amp; Voorwaarden
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-white">
            Verzending &amp; Retourbeleid
          </h1>
          <p className="text-stone-200 text-base sm:text-lg leading-relaxed">
            Heldere afspraken over levering, het 14-daagse wettelijke
            herroepingsrecht op meubelbeslag en de regeling rondom maatwerk.
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
        {/* 1. Wettelijk Herroepingsrecht (14 dagen) */}
        <article className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-kapendo-charcoal text-kapendo-goldLight flex items-center justify-center shrink-0">
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              1. Wettelijke bedenktijd van 14 dagen (Herroepingsrecht)
            </h2>
          </div>

          <p className="text-stone-700 leading-relaxed text-sm sm:text-base">
            Op al het standaard meubelbeslag dat u via de webshop van{" "}
            <strong>{siteConfig.domain}</strong> bestelt (zoals keukengrepen,
            komgrepen, meubelknoppen en scharnieren), geldt het wettelijke
            Nederlandse en Europese <strong>herroepingsrecht</strong>.
          </p>

          <ul className="space-y-2.5 text-sm text-stone-700 pt-1">
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="w-4 h-4 text-kapendo-emerald shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                <strong>14 dagen bedenktijd:</strong> U heeft het recht om
                binnen 14 kalenderdagen na ontvangst van uw bestelling zonder
                opgave van redenen de overeenkomst te herroepen.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="w-4 h-4 text-kapendo-emerald shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                <strong> nog 14 dagen voor retourzending:</strong> Na uw
                herroepingsmelding heeft u nogmaals 14 dagen de tijd om de
                artikelen daadwerkelijk retour te sturen.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="w-4 h-4 text-kapendo-emerald shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                <strong>Staat van het product:</strong> U mag het meubelbeslag
                uit de verpakking halen om het te bekijken en naast uw
                keukenfront te houden, zoals u dat ook in een fysieke showroom
                zou doen. Het artikel dient onbeschadigd, ongemonteerd en
                compleet met de meegeleverde M4-montageschroeven geretourneerd
                te worden.
              </span>
            </li>
          </ul>
        </article>

        {/* 2. Uitzondering voor Maatwerk */}
        <article className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              2. Uitzondering voor Maatwerk &amp; Montage op Locatie
            </h2>
          </div>

          <p className="text-stone-700 leading-relaxed text-sm sm:text-base">
            Conform artikel 6:230p sub f van het Burgerlijk Wetboek is het
            herroepingsrecht <strong>uitgesloten</strong> voor:
          </p>

          <ul className="list-disc list-inside space-y-2 text-sm text-stone-700">
            <li>
              <strong>Maatwerkproducten:</strong> Keukenkasten, werkbladen,
              paslijsten, meubelpanelen of speciaal op klantspecificatie
              gezaagde, geboorde of bewerkte onderdelen die niet geprefabriceerd
              zijn en op basis van een individuele keuze van de klant zijn
              vervaardigd.
            </li>
            <li>
              <strong>Voltooide montagewerkzaamheden:</strong> Keukenmontage en
              renovatie op locatie die met uw uitdrukkelijke voorafgaande
              instemming reeds zijn uitgevoerd.
            </li>
          </ul>
        </article>

        {/* 3. Stappenplan Retour Aanmelden */}
        <article className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-kapendo-forest text-kapendo-goldLight flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              3. Hoe meldt u een retourzending aan?
            </h2>
          </div>

          <ol className="space-y-3 text-sm text-stone-700 list-decimal list-inside">
            <li>
              Meld uw retourzending binnen 14 dagen na ontvangst eenvoudig aan
              via ons{" "}
              <Link
                href="/contact"
                className="underline font-semibold text-stone-900"
              >
                online contactformulier
              </Link>{" "}
              (of via ons wettelijk contactadres:{" "}
              <ProtectedLegalEmail />) onder vermelding van uw bestelnummer en
              welke artikelen u wilt retourneren.
            </li>
            <li>
              U ontvangt van ons per e-mail een retourbevestiging met het
              zakelijke retouradres van{" "}
              <strong>{siteConfig.businessAddress.companyName}</strong> (
              {siteConfig.businessAddress.department}).
            </li>
            <li>
              Verpak het meubelbeslag zorgvuldig zodat de metalen onderdelen
              tijdens het transport niet tegen elkaar kunnen krassen. De
              rechtstreekse kosten voor het terugzenden van het pakket zijn voor
              eigen rekening.
            </li>
            <li>
              <strong>Terugbetaling:</strong> Zodra wij de retourzending in
              goede orde hebben ontvangen, storten wij het aankoopbedrag (bij een
              volledige retour inclusief de standaard heenzendkosten) uiterlijk
              binnen 14 dagen terug via dezelfde betaalmethode (bijv. iDEAL via
              Mollie) waarmee u heeft betaald.
            </li>
          </ol>
        </article>

        {/* 4. Wettelijk Europees Modelformulier voor Herroeping */}
        <article className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-stone-100 text-stone-900 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              4. Wettelijk Modelformulier voor Herroeping
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-stone-600">
            (Dit formulier alleen invullen en terugzenden via ons{" "}
            <Link href="/contact" className="underline font-semibold">
              online contactformulier
            </Link>{" "}
            wanneer u de overeenkomst wilt herroepen)
          </p>

          <div className="p-5 rounded-xl bg-stone-50 border border-stone-200 text-xs sm:text-sm text-stone-800 space-y-2 font-mono">
            <p>
              <strong>Aan:</strong> {siteConfig.businessAddress.companyName} (
              {siteConfig.businessAddress.department}) &bull; KvK:{" "}
              <ProtectedLegalNumber type="kvk" />
            </p>
            <p>
              — Ik/Wij (*) deel/delen (*) u hierbij mede dat ik/wij (*) onze
              overeenkomst betreffende de verkoop van de volgende goederen
              herroep/herroepen (*):
            </p>
            <p>— Besteld op (*) / Ontvangen op (*): [Datum invullen]</p>
            <p>— Bestelnummer: [KAP-ORD-...]</p>
            <p>— Naam/Namen consument(en): [Uw naam]</p>
            <p>— Adres consument(en): [Uw adres, postcode en woonplaats]</p>
            <p>— Datum: [Datum]</p>
            <p className="text-[11px] text-stone-500 pt-1">
              (*) Doorhalen wat niet van toepassing is.
            </p>
          </div>
        </article>
      </section>
    </div>
  );
}
