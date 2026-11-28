import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  FileText,
  Layers,
  CreditCard,
  Truck,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { ProtectedLegalNumber } from "@/components/ProtectedLegalNumber";

export const metadata: Metadata = {
  title: "Algemene Voorwaarden",
  description:
    "Algemene voorwaarden van Kapendo voor de verkoop van meubelbeslag, keukenmontage, keukenrenovatie en maatwerk interieurbouw.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AlgemeneVoorwaardenPage() {
  return (
    <div>
      <section className="bg-kapendo-charcoal text-white border-b border-white/10 py-14 lg:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-kapendo-goldLight">
            Juridische Voorwaarden &bull; {siteConfig.name}
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-white">
            Algemene Voorwaarden
          </h1>
          <p className="text-stone-200 text-base sm:text-lg leading-relaxed">
            Duidelijke en eerlijke voorwaarden voor zowel bestellingen in onze
            meubelbeslag webshop als opdrachten voor keukenmontage, renovatie
            en maatwerk timmerwerk.
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
        {/* Artikel 1: Identiteit van de ondernemer */}
        <article className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-kapendo-charcoal text-kapendo-goldLight flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              Artikel 1 – Identiteit van de ondernemer
            </h2>
          </div>

          <div className="text-sm sm:text-base text-stone-700 leading-relaxed space-y-3">
            <p>
              Deze algemene voorwaarden worden gehanteerd door{" "}
              <strong>{siteConfig.name}</strong>:
            </p>
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-stone-50 rounded-xl border border-stone-200 p-4 text-sm">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Onderneming
                </dt>
                <dd className="font-bold text-stone-900 mt-0.5">
                  {siteConfig.name}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  KvK Nummer
                </dt>
                <dd className="mt-0.5">
                  <ProtectedLegalNumber
                    type="kvk"
                    className="text-stone-900 font-bold"
                  />
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  BTW Nummer
                </dt>
                <dd className="mt-0.5">
                  <ProtectedLegalNumber
                    type="btw"
                    className="text-stone-900 font-bold"
                  />
                </dd>
              </div>
            </dl>
          </div>
        </article>

        {/* Artikel 2: Toepasselijkheid & Aanbod */}
        <article className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-kapendo-forest text-kapendo-goldLight flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              Artikel 2 – Toepasselijkheid &amp; Aanbod
            </h2>
          </div>

          <div className="text-sm sm:text-base text-stone-700 leading-relaxed space-y-3">
            <p>
              Deze algemene voorwaarden zijn van toepassing op elk aanbod van{" "}
              <strong>{siteConfig.name}</strong> en op elke tot stand gekomen
              overeenkomst tussen ondernemer en klant, waarbij onderscheid wordt
              gemaakt tussen twee categorieën:
            </p>
            <ul className="list-disc list-inside space-y-2 text-sm text-stone-700">
              <li>
                <strong>Standaard webshop meubelbeslag:</strong> De online
                verkoop van voorraadartikelen zoals keukengrepen, komgrepen,
                scharnieren en bevestigingsmateriaal via de webshop. Het aanbod
                bevat een volledige en nauwkeurige omschrijving van de
                technische specificaties (zoals boormaat/hartafstand in mm en
                potmaat).
              </li>
              <li>
                <strong>
                  Maatwerk keukenmontage, renovatie &amp; kastenbouw:
                </strong>{" "}
                Werkzaamheden op locatie en volgens klantspecificatie
                vervaardigde of bewerkte onderdelen (zoals maatwerk kasten,
                paslijsten, zaagwerk en keukenopstellingen). Offertes voor
                maatwerk en montage zijn vrijblijvend en 30 kalenderdagen
                geldig, tenzij anders overeengekomen.
              </li>
            </ul>
          </div>
        </article>

        {/* Artikel 3: Prijzen & Betaling */}
        <article className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-kapendo-gold text-kapendo-charcoal flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              Artikel 3 – Prijzen &amp; Betaling
            </h2>
          </div>

          <ul className="list-disc list-inside space-y-2 text-sm text-stone-700 leading-relaxed">
            <li>
              <strong>Prijzen inclusief 21% btw:</strong> Alle in de webshop
              vermelde verkoopprijzen zijn in euro&apos;s en inclusief{" "}
              {siteConfig.vatRatePercent}% Nederlandse btw. Op de productpagina,
              in de winkelwagen en bij het afrekenen wordt tevens een
              specificatie van het bedrag exclusief btw getoond.
            </li>
            <li>
              <strong>Verzendkosten:</strong> De standaard verzendbijdrage voor
              meubelbeslag bedraagt &euro;{" "}
              {siteConfig.shipping.standardCostEur.toFixed(2).replace(".", ",")}{" "}
              (incl. btw). Bestellingen vanaf &euro;{" "}
              {siteConfig.shipping.freeShippingThresholdEur
                .toFixed(2)
                .replace(".", ",")}{" "}
              worden gratis verzonden.
            </li>
            <li>
              <strong>Veilige online betaling (Mollie / iDEAL):</strong>{" "}
              Betaling van webshopbestellingen vindt plaats via een beveiligde
              verbinding met iDEAL of Bancontact, afgehandeld door onze
              gecertificeerde betaaldienstverlener <strong>Mollie B.V.</strong>
            </li>
            <li>
              <strong>Betaling maatwerk &amp; montage:</strong> Voor
              keukenmontage en maatwerkprojecten gelden de betalingsafspraken en
              eventuele aanbetalingstermijnen zoals schriftelijk vastgelegd in
              de goedgekeurde offerte.
            </li>
          </ul>
        </article>

        {/* Artikel 4: Levering & Uitvoering */}
        <article className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-kapendo-charcoal text-kapendo-goldLight flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              Artikel 4 – Levering &amp; Uitvoering
            </h2>
          </div>

          <ul className="list-disc list-inside space-y-2 text-sm text-stone-700 leading-relaxed">
            <li>
              <strong>Levering webshopbestellingen:</strong> Voorradig
              meubelbeslag wordt met de grootste zorg verpakt en doorgaans
              binnen {siteConfig.shipping.deliveryTimeDays} verzonden naar het
              door de klant opgegeven afleveradres.
            </li>
            <li>
              <strong>Uitvoering keukenmontage &amp; maatwerk:</strong>{" "}
              Montagewerkzaamheden worden uitgevoerd op de in overleg geplande
              datum. De opdrachtgever draagt er zorg voor dat de werkruimte vrij,
              schoon, goed toegankelijk en voorzien van de benodigde, veilig
              werkende aansluitpunten is.
            </li>
          </ul>
        </article>

        {/* Artikel 5: Herroepingsrecht & Uitzonderingen */}
        <article className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-kapendo-emerald flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              Artikel 5 – Herroepingsrecht &amp; Uitzonderingen
            </h2>
          </div>

          <div className="text-sm sm:text-base text-stone-700 leading-relaxed space-y-3">
            <p>
              <strong>14 dagen bedenktijd op standaard meubelbeslag:</strong>{" "}
              Voor standaard meubelbeslag uit onze webshop geldt het wettelijke
              herroepingsrecht van 14 kalenderdagen na ontvangst van de
              bestelling. Binnen deze termijn kan de consument de aankoop zonder
              opgave van redenen herroepen, mits het artikel onbeschadigd en
              ongemonteerd wordt geretourneerd.
            </p>
            <p>
              <strong>
                Uitzondering voor maatwerk (Art. 6:230p sub f BW):
              </strong>{" "}
              Producten die volgens specificaties van de klant zijn vervaardigd,
              op maat zijn gezaagd, gefreesd of bewerkt (waaronder maatwerk
              keukenkasten, paslijsten, werkbladen en specifiek bestelde
              interieuronderdelen) zijn wettelijk uitgesloten van het
              herroepingsrecht.
            </p>
            <p>
              Raadpleeg voor de volledige retourvoorwaarden en instructies ons{" "}
              <Link
                href="/retourbeleid"
                className="underline font-semibold text-stone-900 hover:text-kapendo-emerald"
              >
                Verzending &amp; Retourbeleid (/retourbeleid)
              </Link>
              .
            </p>
          </div>
        </article>

        {/* Artikel 6: Garantie & Klachten */}
        <article className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              Artikel 6 – Garantie &amp; Klachten
            </h2>
          </div>

          <div className="text-sm sm:text-base text-stone-700 leading-relaxed space-y-3">
            <p>
              <strong>Wettelijke garantie:</strong> {siteConfig.name} staat
              ervoor in dat geleverde producten en uitgevoerde
              montagewerkzaamheden voldoen aan de overeenkomst en aan de
              wettelijke eisen van deugdelijkheid en vakmanschap.
            </p>
            <p>
              <strong>Klachtenprocedure:</strong> Heeft u een vraag over een
              levering, wilt u aanspraak maken op garantie of heeft u een klacht
              over een product of montage? Meld dit dan uitsluitend via ons
              interactieve formulier op de pagina{" "}
              <Link
                href="/contact"
                className="underline font-semibold text-stone-900 hover:text-kapendo-emerald"
              >
                Contact &amp; Advies (/contact)
              </Link>
              . Wij behandelen uw melding zorgvuldig en reageren uiterlijk
              binnen 14 kalenderdagen met een passende oplossing. Op alle
              overeenkomsten is uitsluitend Nederlands recht van toepassing.
            </p>
          </div>
        </article>
      </section>
    </div>
  );
}
