import React from "react";
import type { Metadata } from "next";
import { Mail, MapPin, ShieldCheck, Clock } from "lucide-react";
import { QuoteForm } from "@/components/QuoteForm";
import { siteConfig } from "@/config/site";
import { ProtectedLegalNumber } from "@/components/ProtectedLegalNumber";

export const metadata: Metadata = {
  title: "Contact & Offerte Aanvragen",
  description:
    "Neem contact op met Kapendo.nl voor keukenmontage, keukenrenovatie, maatwerk kasten of vragen over ons meubelbeslag assortiment.",
};

export default function ContactPage() {
  return (
    <div>
      <section className="bg-kapendo-charcoal text-white border-b border-white/10 py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-widest text-kapendo-goldLight">
            Persoonlijk Contact
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-white mt-1">
            Contact &amp; Advies
          </h1>
          <p className="text-stone-200 text-base sm:text-lg mt-3 max-w-2xl leading-relaxed">
            Heeft u een vraag over keukenmontage, wilt u de exacte boormaat van
            een keukengreep weten of zoekt u advies voor een keukenrenovatie?
            Stuur ons een bericht via onderstaand formulier.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Zakelijke contactgegevens (zonder privégegevens) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-6">
              <h2 className="font-serif text-2xl font-bold text-stone-900 border-b border-stone-100 pb-3">
                Zakelijke Gegevens
              </h2>

              <dl className="space-y-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-kapendo-charcoal text-kapendo-goldLight flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <dt className="font-bold text-stone-900">
                      Direct Online Contact &amp; Klantenservice
                    </dt>
                    <dd className="text-stone-700 mt-0.5 font-medium">
                      Via het contact- en offerteformulier op deze pagina
                    </dd>
                    <dd className="text-xs text-stone-500 mt-0.5">
                      Om spam te voorkomen werken wij met een direct beveiligd
                      contactformulier. Uw bericht komt rechtstreeks binnen bij
                      onze keuken- en meubelbeslagspecialist.
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-kapendo-forest text-kapendo-goldLight flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <dt className="font-bold text-stone-900">
                      Werkgebied &amp; Levering
                    </dt>
                    <dd className="text-stone-700 mt-0.5 font-medium">
                      {siteConfig.region}
                    </dd>
                    <dd className="text-xs text-stone-500 mt-0.5">
                      Keukenmontage en renovatie op locatie in Gelderland,
                      Overijssel en omliggende regio&apos;s. Verzending van
                      meubelbeslag door heel Nederland en België.
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-kapendo-gold text-kapendo-charcoal flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <dt className="font-bold text-stone-900">Reactietijd</dt>
                    <dd className="text-stone-700 mt-0.5">
                      Op werkdagen doorgaans binnen 24 tot 48 uur een
                      inhoudelijke reactie of offerte-inschatting.
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="pt-5 border-t border-stone-200 space-y-2 text-xs text-stone-600">
                <div className="flex items-center gap-2 font-semibold text-stone-900">
                  <ShieldCheck
                    className="w-4 h-4 text-kapendo-emerald"
                    aria-hidden="true"
                  />
                  <span>Registratiegegevens</span>
                </div>
                <div className="flex justify-between">
                  <span>Handelsnaam:</span>
                  <span className="font-medium text-stone-900">
                    {siteConfig.businessAddress.companyName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>KvK-nummer:</span>
                  <ProtectedLegalNumber
                    type="kvk"
                    className="text-stone-900 font-semibold"
                  />
                </div>
                <div className="flex justify-between">
                  <span>Btw-identificatienummer:</span>
                  <ProtectedLegalNumber
                    type="btw"
                    className="text-stone-900 font-semibold"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Formulier */}
          <div className="lg:col-span-7">
            <QuoteForm defaultTopic="webshop-order" mode="contact" />
          </div>
        </div>
      </section>
    </div>
  );
}
