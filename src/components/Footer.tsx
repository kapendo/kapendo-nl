import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, MapPin, Mail, ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { ProtectedLegalNumber } from "@/components/ProtectedLegalNumber";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-kapendo-charcoal text-stone-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Kolom 1: Merk & Vakmanschap */}
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-kapendo-gold rounded-sm"
              aria-label="Kapendo – Keukens & Kasten Home"
            >
              <Image
                src="/images/kapendo-logo-forest-bold.png"
                alt="Kapendo – Keukens & Kasten"
                width={846}
                height={208}
                className="h-14 w-auto object-contain"
              />
            </Link>
            <p className="text-sm text-stone-300 leading-relaxed">
              Vakkundige keukenmontage, keukenrenovatie, maatwerk kastenbouw en
              een zorgvuldig geselecteerde collectie meubelbeslag.
            </p>
            <div className="flex items-center gap-2 text-xs text-kapendo-goldLight pt-1">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>14 dagen bedenktijd op standaard meubelbeslag</span>
            </div>
          </div>

          {/* Kolom 2: Navigatie */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Keukens &amp; Webshop
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/keukens"
                  className="hover:text-kapendo-goldLight transition-colors"
                >
                  Keukenmontage &amp; Renovatie
                </Link>
              </li>
              <li>
                <Link
                  href="/keukens#offerte"
                  className="hover:text-kapendo-goldLight transition-colors"
                >
                  Offerte Aanvragen
                </Link>
              </li>
              <li>
                <Link
                  href="/shop"
                  className="hover:text-kapendo-goldLight transition-colors"
                >
                  Meubelbeslag Collectie
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?categorie=Keukengrepen"
                  className="hover:text-kapendo-goldLight transition-colors"
                >
                  Keukengrepen &amp; Stanggrepen
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?categorie=Komgrepen"
                  className="hover:text-kapendo-goldLight transition-colors"
                >
                  Landelijke Komgrepen
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?categorie=Scharnieren"
                  className="hover:text-kapendo-goldLight transition-colors"
                >
                  Soft-Close Scharnieren
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom 3: Klantenservice & Voorwaarden */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Service &amp; Juridisch
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/contact"
                  className="hover:text-kapendo-goldLight transition-colors"
                >
                  Contact &amp; Advies
                </Link>
              </li>
              <li>
                <Link
                  href="/algemene-voorwaarden"
                  className="hover:text-kapendo-goldLight transition-colors"
                >
                  Algemene Voorwaarden
                </Link>
              </li>
              <li>
                <Link
                  href="/retourbeleid"
                  className="hover:text-kapendo-goldLight transition-colors"
                >
                  Verzending &amp; Retourbeleid (14 dagen)
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-kapendo-goldLight transition-colors"
                >
                  Privacy &amp; Cookieverklaring
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom 4: Zakelijke Gegevens */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Bedrijfsgegevens
            </h2>
            <dl className="space-y-2.5 text-sm text-stone-300">
              <div className="flex items-start gap-2.5">
                <MapPin
                  className="w-4 h-4 text-kapendo-goldLight shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <dt className="sr-only">Werkgebied</dt>
                  <dd className="font-medium text-white">
                    {siteConfig.businessAddress.companyName}
                  </dd>
                  <dd className="text-stone-300">{siteConfig.region}</dd>
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <Mail
                  className="w-4 h-4 text-kapendo-goldLight shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <dt className="sr-only">Zakelijk contact</dt>
                  <dd>
                    <Link
                      href="/contact"
                      className="inline-flex items-center gap-1 text-kapendo-goldLight hover:underline font-medium"
                    >
                      <span>Online Contactformulier &amp; Advies</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </dd>
                </div>
              </div>

              <div className="pt-3 mt-3 border-t border-white/10 text-xs space-y-1 text-stone-300">
                <div className="flex justify-between">
                  <dt>KvK-nummer:</dt>
                  <dd>
                    <ProtectedLegalNumber
                      type="kvk"
                      className="text-stone-200"
                    />
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>Btw-identificatienummer:</dt>
                  <dd>
                    <ProtectedLegalNumber
                      type="btw"
                      className="text-stone-200"
                    />
                  </dd>
                </div>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-400">
          <p>
            &copy; {currentYear} {siteConfig.name} ({siteConfig.domain}). Alle
            rechten voorbehouden. Alle prijzen zijn inclusief{" "}
            {siteConfig.vatRatePercent}% btw.
          </p>
          <p>
            Veilig afrekenen via iDEAL &amp; Mollie &bull; Geen tracking cookies
          </p>
        </div>
      </div>
    </footer>
  );
}
