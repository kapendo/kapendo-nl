import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Hammer,
  Ruler,
  Wrench,
  CheckCircle2,
  ArrowRight,
  FolderOpen,
} from "lucide-react";
import { projects } from "@/data/projects";
import { ProjectCard } from "@/components/ProjectCard";
import { QuoteForm } from "@/components/QuoteForm";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Keukenmontage, Renovatie & Maatwerk",
  description:
    "Vakkundige keukenmontage (ook IKEA keukens), keukenrenovatie, nieuwe scharnieren en maatwerk kastenbouw door Kapendo.nl in Gelderland, Overijssel en heel Nederland.",
};

export default function KeukensPage() {
  return (
    <div>
      {/* Header banner */}
      <section className="bg-kapendo-charcoal text-white border-b border-white/10 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-kapendo-goldLight">
              Keukens &bull; Montage &bull; Maatwerk Interieur
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-white leading-tight">
              Keukenmontage &amp; Renovatie met Oog voor elk Detail
            </h1>
            <p className="text-lg text-stone-200 leading-relaxed">
              Een keuken staat of valt met de montage. Kapendo verzorgt het
              volledige traject: van het waterpas opbouwen van nieuwe of
              modulaire keukens tot het duurzaam renoveren van bestaande
              keukenkasten in {siteConfig.region}.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href="#offerte"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-kapendo-gold hover:bg-kapendo-goldLight text-kapendo-charcoal font-bold text-sm transition-colors"
              >
                <span>Direct offerte aanvragen</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/20 font-semibold text-sm transition-colors"
              >
                <span>Bekijk ons meubelbeslag</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Uitleg 3 pijlers */}
      <section className="py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Pijler 1 */}
          <div className="bg-white rounded-2xl border border-stone-200 p-7 shadow-sm space-y-4">
            <div className="w-11 h-11 rounded-xl bg-kapendo-charcoal text-kapendo-goldLight flex items-center justify-center">
              <Hammer className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              Complete Keukenmontage (incl. IKEA &amp; Modulair)
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Heeft u een nieuwe keuken gekocht bij een keukenspeciaalzaak of
              een modulaire keuken (zoals IKEA METOD) samengesteld? Wij zorgen
              voor een vakkundige en spanningsvrije opbouw.
            </p>
            <ul className="space-y-2 text-sm text-stone-700 pt-2">
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="w-4 h-4 text-kapendo-emerald shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>
                  Montage van onderkasten, bovenkasten, hoge aparatenkasten en
                  kookeilanden
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="w-4 h-4 text-kapendo-emerald shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>
                  Maatwerk uitsparingen voor spoelbak, kookplaat en kraan
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="w-4 h-4 text-kapendo-emerald shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>
                  Strakke afwerking met paslijsten, plinten en eindpanelen
                </span>
              </li>
            </ul>
          </div>

          {/* Pijler 2 */}
          <div className="bg-white rounded-2xl border border-stone-200 p-7 shadow-sm space-y-4">
            <div className="w-11 h-11 rounded-xl bg-kapendo-forest text-kapendo-goldLight flex items-center justify-center">
              <Wrench className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              Keukenrenovatie &amp; Beslag Upgrade
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Vaak zijn de korpussen van uw bestaande keuken nog in uitstekende
              staat. Met nieuwe scharnieren, ladegeleiders en stijlvolle
              keukengrepen voelt uw keuken weer als nieuw.
            </p>
            <ul className="space-y-2 text-sm text-stone-700 pt-2">
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="w-4 h-4 text-kapendo-emerald shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>
                  Vervangen van versleten scharnieren door 110° of 155°
                  soft-close scharnieren
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="w-4 h-4 text-kapendo-emerald shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>
                  Opnieuw afhangen en millimeterprecies uitlijnen van
                  keukenfronten
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="w-4 h-4 text-kapendo-emerald shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>
                  Montage van nieuwe stanggrepen, komgrepen of push-to-open
                  systemen
                </span>
              </li>
            </ul>
          </div>

          {/* Pijler 3 */}
          <div className="bg-white rounded-2xl border border-stone-200 p-7 shadow-sm space-y-4">
            <div className="w-11 h-11 rounded-xl bg-kapendo-gold text-kapendo-charcoal flex items-center justify-center">
              <Ruler className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              Maatwerk Kasten &amp; Bijkeukens
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Geen standaardmaat past in elke ruimte. Wij maken en monteren
              slimme maatwerkoplossingen voor nissen, bijkeukens en
              kastenwanden tot aan het plafond.
            </p>
            <ul className="space-y-2 text-sm text-stone-700 pt-2">
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="w-4 h-4 text-kapendo-emerald shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>
                  Wasmachine- en drogerkasten op ergonomische werkhoogte
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="w-4 h-4 text-kapendo-emerald shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>
                  Plafondhoge ombouwen en koofafwerking rondom afzuigkappen
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="w-4 h-4 text-kapendo-emerald shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>
                  Vakkundige combinatie van standaard kasten met maatwerk
                  timmerwerk
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Projecten Galerij */}
      <section className="py-16 bg-kapendo-stone/60 border-y border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-kapendo-emerald">
                Referenties &amp; Impressies
              </span>
              <h2 className="font-serif text-3xl font-bold text-stone-900 mt-1">
                Voorbeelden uit de Praktijk
              </h2>
              <p className="text-stone-600 text-sm sm:text-base mt-1">
                Hieronder ziet u recente toepassingen van onze keukenmontage,
                renovatie en meubelbeslag.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 text-xs text-stone-600 bg-white px-3.5 py-2 rounded-lg border border-stone-200">
              <FolderOpen
                className="w-4 h-4 text-kapendo-goldDark shrink-0"
                aria-hidden="true"
              />
              <span>
                Projectfoto&apos;s map:{" "}
                <code className="font-mono text-stone-800">
                  public/images/projects/
                </code>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </div>
      </section>

      {/* Offerte Aanvragen Sectie */}
      <section
        id="offerte"
        className="py-16 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <span className="text-xs font-bold uppercase tracking-widest text-kapendo-emerald">
              Offerte op Maat
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 leading-tight">
              Bespreek uw keukenproject met Kapendo
            </h2>
            <p className="text-stone-600 text-base leading-relaxed">
              Vul het formulier hiernaast in voor een heldere, vrijblijvende
              prijsindicatie. Hoe specifieker u uw wensen of keukenopstelling
              beschrijft, hoe gerichter wij met u mee kunnen denken.
            </p>

            <div className="bg-kapendo-charcoal text-white rounded-2xl p-6 space-y-4 border border-white/10">
              <h3 className="font-serif text-xl font-bold text-kapendo-goldLight">
                Hoe werkt een aanvraag?
              </h3>
              <ol className="space-y-3 text-sm text-stone-200">
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-kapendo-gold text-kapendo-charcoal font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    <strong>Uw wensen doorgeven:</strong> Vermeld het type
                    keuken, globale afmetingen en uw woonplaats.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-kapendo-gold text-kapendo-charcoal font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    <strong>Persoonlijke reactie:</strong> Wij beoordelen uw
                    aanvraag en reageren via{" "}
                    <span className="text-kapendo-goldLight font-medium">
                      {siteConfig.contactEmail}
                    </span>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-kapendo-gold text-kapendo-charcoal font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <span>
                    <strong>Duidelijke afspraken:</strong> Heldere prijsopgave
                    en inplanning op een datum die aansluit bij uw levering.
                  </span>
                </li>
              </ol>
            </div>
          </div>

          <div className="lg:col-span-7">
            <QuoteForm />
          </div>
        </div>
      </section>
    </div>
  );
}
