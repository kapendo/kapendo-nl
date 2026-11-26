import React from "react";
import Link from "next/link";
import {
  Hammer,
  Sparkles,
  ShoppingBag,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Ruler,
  Wrench,
} from "lucide-react";
import { getFeaturedProducts } from "@/data/products";
import { projects } from "@/data/projects";
import { ProductCard } from "@/components/ProductCard";
import { ProjectCard } from "@/components/ProjectCard";
import { siteConfig } from "@/config/site";

export default function HomePage() {
  const featuredProducts = getFeaturedProducts(4);

  return (
    <div>
      {/* Hero Sectie — Hoog contrast op donker antraciet/leisteen */}
      <section className="relative bg-kapendo-charcoal text-white overflow-hidden border-b border-white/10">
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 25%, #2A5C46 0%, transparent 50%), radial-gradient(circle at 80% 75%, #C5A059 0%, transparent 45%)",
          }}
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-kapendo-gold/40 text-kapendo-goldLight text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Keukenmontage &bull; Maatwerk &bull; Meubelbeslag</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-[1.12]">
                Vakkundige Keukenmontage &amp;{" "}
                <span className="text-kapendo-goldLight">
                  Exclusief Meubelbeslag
                </span>
              </h1>

              <p className="text-lg sm:text-xl text-stone-200 leading-relaxed max-w-2xl">
                Van het millimeterprecies monteren en renoveren van uw keuken
                tot een zorgvuldig samengestelde collectie keukengrepen,
                komgrepen en soft-close scharnieren. Vakmanschap zonder
                compromissen.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <Link
                  href="/keukens#offerte"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-xl bg-kapendo-gold hover:bg-kapendo-goldLight text-kapendo-charcoal font-bold text-base transition-all shadow-lg"
                >
                  <span>Vraag een offerte aan</span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </Link>

                <Link
                  href="/shop"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/25 font-semibold text-base transition-all"
                >
                  <ShoppingBag
                    className="w-5 h-5 text-kapendo-goldLight"
                    aria-hidden="true"
                  />
                  <span>Bekijk meubelbeslag</span>
                </Link>
              </div>

              <div className="pt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-white/10 text-sm text-stone-200">
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-kapendo-goldLight shrink-0"
                    aria-hidden="true"
                  />
                  <span>Actief in {siteConfig.region}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-kapendo-goldLight shrink-0"
                    aria-hidden="true"
                  />
                  <span>Alle merken &amp; IKEA keukens</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-kapendo-goldLight shrink-0"
                    aria-hidden="true"
                  />
                  <span>14 dagen retour op beslag</span>
                </div>
              </div>
            </div>

            {/* Rechter visual / vakmanschap overzichtskaart */}
            <div className="lg:col-span-5">
              <div className="bg-kapendo-slate/90 border border-white/15 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <span className="text-xs uppercase tracking-widest text-kapendo-goldLight font-semibold">
                      Kapendo Kwaliteitsgarantie
                    </span>
                    <h2 className="font-serif text-2xl font-bold text-white mt-0.5">
                      Eén aanspreekpunt voor uw keuken
                    </h2>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-kapendo-forest border border-kapendo-gold/30 flex items-center justify-center text-kapendo-goldLight">
                    <Wrench className="w-6 h-6" aria-hidden="true" />
                  </div>
                </div>

                <ul className="space-y-4">
                  <li className="flex items-start gap-3.5">
                    <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-kapendo-goldLight shrink-0 mt-0.5">
                      <Hammer className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white text-base">
                        Complete Keukenmontage
                      </h3>
                      <p className="text-sm text-stone-300 mt-0.5">
                        Strakke plaatsing van kasten, werkbladen, kookeilanden
                        en paslijsten, inclusief modulaire en IKEA keukens.
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3.5">
                    <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-kapendo-goldLight shrink-0 mt-0.5">
                      <Ruler className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white text-base">
                        Keukenrenovatie &amp; Maatwerk
                      </h3>
                      <p className="text-sm text-stone-300 mt-0.5">
                        Geef uw bestaande keuken een tweede leven met nieuwe
                        soft-close scharnieren, grepen en maatwerk kastenbouw.
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3.5">
                    <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-kapendo-goldLight shrink-0 mt-0.5">
                      <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white text-base">
                        Direct Bestelbaar Meubelbeslag
                      </h3>
                      <p className="text-sm text-stone-300 mt-0.5">
                        Massieve stanggrepen, antiek-bronzen komgrepen en
                        professionele scharnieren die wij zelf dagelijks
                        monteren.
                      </p>
                    </div>
                  </li>
                </ul>

                <div className="pt-2">
                  <Link
                    href="/keukens"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-white/10 hover:bg-white/15 text-kapendo-goldLight font-semibold text-sm transition-colors"
                  >
                    <span>Ontdek onze werkwijze bij keukens</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Drie Kerndiensten Sectie */}
      <section className="py-16 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-kapendo-emerald">
            Onze Expertise
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">
            Vakwerk voor elke keuken en kastenwand
          </h2>
          <p className="text-stone-600 text-base sm:text-lg">
            Of u nu een compleet nieuwe keuken laat plaatsen, uw huidige
            keukenkasten wilt upgraden of los meubelbeslag zoekt: Kapendo levert
            duurzame kwaliteit.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Dienst 1 */}
          <div className="bg-white rounded-2xl border border-stone-200 p-8 shadow-sm flex flex-col justify-between hover:border-kapendo-gold transition-colors">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-kapendo-charcoal text-kapendo-goldLight flex items-center justify-center">
                <Hammer className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-stone-900">
                1. Keukenmontage
              </h3>
              <p className="text-stone-600 text-sm leading-relaxed">
                Vakkundige montage van nieuwe keukens, kookeilanden en
                kastenwanden. Wij hebben ruime ervaring met zowel luxe
                speciaalzaak-keukens als modulaire en IKEA METOD keukens.
              </p>
              <ul className="space-y-2 text-sm text-stone-700 pt-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-kapendo-emerald shrink-0"
                    aria-hidden="true"
                  />
                  <span>Waterpas stellen &amp; haakse montage</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-kapendo-emerald shrink-0"
                    aria-hidden="true"
                  />
                  <span>Werkbladen, plinten &amp; paslijsten op maat</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-kapendo-emerald shrink-0"
                    aria-hidden="true"
                  />
                  <span>Inbouwapparatuur netjes geplaatst</span>
                </li>
              </ul>
            </div>

            <div className="pt-6 mt-6 border-t border-stone-100">
              <Link
                href="/keukens#offerte"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-kapendo-forest hover:text-kapendo-charcoal"
              >
                <span>Montage offerte aanvragen</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Dienst 2 */}
          <div className="bg-white rounded-2xl border border-stone-200 p-8 shadow-sm flex flex-col justify-between hover:border-kapendo-gold transition-colors">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-kapendo-forest text-kapendo-goldLight flex items-center justify-center">
                <Ruler className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-stone-900">
                2. Keukenrenovatie &amp; Maatwerk
              </h3>
              <p className="text-stone-600 text-sm leading-relaxed">
                Is de basis van uw keuken nog goed, maar klemmen de deuren of
                wilt u een nieuwe uitstraling? Wij vernieuwen scharnieren,
                ladegeleiders, grepen en realiseren maatwerk kasten.
              </p>
              <ul className="space-y-2 text-sm text-stone-700 pt-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-kapendo-emerald shrink-0"
                    aria-hidden="true"
                  />
                  <span>Upgrade naar 110° of 155° soft-close</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-kapendo-emerald shrink-0"
                    aria-hidden="true"
                  />
                  <span>Maatwerk bijkeukens &amp; wasmachinekasten</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-kapendo-emerald shrink-0"
                    aria-hidden="true"
                  />
                  <span>Herstel van hangende kastdeuren</span>
                </li>
              </ul>
            </div>

            <div className="pt-6 mt-6 border-t border-stone-100">
              <Link
                href="/keukens"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-kapendo-forest hover:text-kapendo-charcoal"
              >
                <span>Meer over renovatie &amp; maatwerk</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Dienst 3 */}
          <div className="bg-white rounded-2xl border border-stone-200 p-8 shadow-sm flex flex-col justify-between hover:border-kapendo-gold transition-colors">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-kapendo-gold text-kapendo-charcoal flex items-center justify-center">
                <ShoppingBag className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-stone-900">
                3. Meubelbeslag Webshop
              </h3>
              <p className="text-stone-600 text-sm leading-relaxed">
                Bestel ons professionele meubelbeslag eenvoudig online. Van
                tweekleurige nikkel-goud stanggrepen en antiek-bronzen
                komgrepen tot gedempte potscharnieren.
              </p>
              <ul className="space-y-2 text-sm text-stone-700 pt-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-kapendo-emerald shrink-0"
                    aria-hidden="true"
                  />
                  <span>Geleverd inclusief M4 montageschroeven</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-kapendo-emerald shrink-0"
                    aria-hidden="true"
                  />
                  <span>Snelle verzending door heel Nederland</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-kapendo-emerald shrink-0"
                    aria-hidden="true"
                  />
                  <span>14 dagen wettelijke bedenktijd</span>
                </li>
              </ul>
            </div>

            <div className="pt-6 mt-6 border-t border-stone-100">
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-kapendo-forest hover:text-kapendo-charcoal"
              >
                <span>Naar de meubelbeslag shop</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Uitgelicht Meubelbeslag */}
      <section className="py-16 lg:py-24 bg-kapendo-stone/60 border-y border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-kapendo-emerald">
                Webshop Collectie
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 mt-1">
                Uitgelicht Meubelbeslag
              </h2>
              <p className="text-stone-600 text-base mt-1">
                Massieve keukengrepen, komgrepen en soft-close scharnieren uit
                eigen voorraad.
              </p>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-kapendo-charcoal hover:bg-kapendo-forest text-white text-sm font-semibold transition-colors shrink-0"
            >
              <span>Bekijk alle {15} artikelen</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                priority={index < 2}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Projecten & Vakwerk Galerij */}
      <section className="py-16 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-kapendo-emerald">
              Kwaliteit in de praktijk
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 mt-1">
              Projecten &amp; Keukenrealisaties
            </h2>
            <p className="text-stone-600 text-base mt-1">
              Een impressie van onze keukenmontages, renovaties en maatwerk
              interieurbouw.
            </p>
          </div>
          <Link
            href="/keukens"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-stone-800 text-sm font-semibold transition-colors shrink-0"
          >
            <span>Meer over keukenmontage</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>

      {/* CTA Banner onderaan */}
      <section className="bg-kapendo-charcoal text-white border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-2 max-w-2xl text-center lg:text-left">
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-kapendo-goldLight font-semibold">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Persoonlijk &amp; Vakkundig Advies
            </span>
            <h2 className="font-serif text-3xl font-bold text-white">
              Klaar om uw keuken te laten monteren of vernieuwen?
            </h2>
            <p className="text-stone-300 text-base">
              Vraag vrijblijvend een prijsindicatie aan voor uw keukenproject in{" "}
              {siteConfig.region} of bestel direct uw nieuwe meubelbeslag in
              onze webshop.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0">
            <Link
              href="/keukens#offerte"
              className="px-6 py-3.5 rounded-xl bg-kapendo-gold hover:bg-kapendo-goldLight text-kapendo-charcoal font-bold text-sm transition-colors"
            >
              Offerte aanvragen
            </Link>
            <Link
              href="/contact"
              className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/20 font-semibold text-sm transition-colors"
            >
              Stel een vraag
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
