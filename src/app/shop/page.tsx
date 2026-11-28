"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Search,
  SlidersHorizontal,
  ShoppingBag,
  Ruler,
  RotateCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";
import {
  PRODUCT_CATEGORIES,
  ProductCategory,
} from "@/data/products";
import { ProductCard } from "@/components/ProductCard";
import { useCart, formatEur } from "@/context/CartContext";
import { useStore } from "@/context/StoreContext";
import { siteConfig } from "@/config/site";

function ShopCatalogContent() {
  const { products } = useStore();
  const searchParams = useSearchParams();
  const initialCategoryParam = searchParams.get("categorie");

  const [selectedCategory, setSelectedCategory] = useState<
    "Alle" | ProductCategory
  >("Alle");
  const [selectedFinish, setSelectedFinish] = useState<string>("Alle");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const { totalItemsCount, subtotalInclVat, isHydrated } = useCart();

  useEffect(() => {
    if (
      initialCategoryParam &&
      PRODUCT_CATEGORIES.includes(
        initialCategoryParam as "Alle" | ProductCategory
      )
    ) {
      setSelectedCategory(initialCategoryParam as "Alle" | ProductCategory);
    }
  }, [initialCategoryParam]);

  const allFinishes = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => set.add(p.finish));
    return ["Alle", ...Array.from(set)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "Alle" || product.category === selectedCategory;
      const matchesFinish =
        selectedFinish === "Alle" || product.finish === selectedFinish;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.shortDescription.toLowerCase().includes(q) ||
        product.sku.toLowerCase().includes(q) ||
        product.finish.toLowerCase().includes(q);

      return matchesCategory && matchesFinish && matchesSearch;
    });
  }, [products, selectedCategory, selectedFinish, searchQuery]);

  const resetFilters = () => {
    setSelectedCategory("Alle");
    setSelectedFinish("Alle");
    setSearchQuery("");
  };

  return (
    <div>
      {/* Shop Header */}
      <section className="bg-kapendo-charcoal text-white border-b border-white/10 py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-kapendo-goldLight">
              Kapendo Webshop
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-white">
              Meubelbeslag &amp; Keukengrepen
            </h1>
            <p className="text-stone-200 text-base sm:text-lg leading-relaxed">
              Zorgvuldig geselecteerde keukengrepen, landelijke komgrepen en
              duurzame soft-close scharnieren. Geleverd inclusief bijpassend
              bevestigingsmateriaal.
            </p>
          </div>

          {isHydrated && totalItemsCount > 0 && (
            <Link
              href="/winkelwagen"
              className="inline-flex items-center gap-3 px-5 py-3.5 rounded-xl bg-kapendo-gold hover:bg-kapendo-goldLight text-kapendo-charcoal font-bold text-sm transition-colors shadow-md shrink-0"
            >
              <ShoppingBag className="w-5 h-5" aria-hidden="true" />
              <span>
                Winkelwagen ({totalItemsCount}) &bull;{" "}
                {formatEur(subtotalInclVat)}
              </span>
            </Link>
          )}
        </div>
      </section>

      {/* USP balk */}
      <div className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-medium text-stone-700">
          <div className="flex items-center gap-2">
            <Truck
              className="w-4 h-4 text-kapendo-emerald shrink-0"
              aria-hidden="true"
            />
            <span>
              Verzending {formatEur(siteConfig.shipping.standardCostEur)} (Gratis
              vanaf {formatEur(siteConfig.shipping.freeShippingThresholdEur)})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Ruler
              className="w-4 h-4 text-kapendo-emerald shrink-0"
              aria-hidden="true"
            />
            <span>Inclusief M4 montageschroeven bij elke greep</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck
              className="w-4 h-4 text-kapendo-emerald shrink-0"
              aria-hidden="true"
            />
            <span>14 dagen wettelijke bedenktijd (herroepingsrecht)</span>
          </div>
        </div>
      </div>

      {/* Filter & Zoeksectie wrapped in semantic <search> */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <search
          aria-label="Filter en doorzoek het meubelbeslag assortiment"
          className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-sm space-y-5 mb-10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
            {/* Zoekveld */}
            <div className="lg:col-span-5 flex flex-col gap-1.5">
              <label
                htmlFor="shop-search"
                className="text-xs font-bold uppercase tracking-wider text-stone-700"
              >
                Zoek op naam, kleur of artikelnummer
              </label>
              <div className="relative">
                <Search
                  className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  id="shop-search"
                  name="q"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="Bijv. geborsteld nikkel, komgreep, 110°..."
                  className="w-full rounded-lg border border-stone-300 pl-10 pr-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-kapendo-emerald"
                />
              </div>
            </div>

            {/* Filter op Finish/Kleur (7+ opties -> <select> volgens form guidance) */}
            <div className="lg:col-span-4 flex flex-col gap-1.5">
              <label
                htmlFor="finish-filter"
                className="text-xs font-bold uppercase tracking-wider text-stone-700 flex items-center gap-1.5"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kleur / Afwerking</span>
              </label>
              <select
                id="finish-filter"
                name="finish"
                value={selectedFinish}
                onChange={(e) => setSelectedFinish(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-kapendo-emerald"
              >
                {allFinishes.map((finish) => (
                  <option key={finish} value={finish}>
                    {finish === "Alle" ? "Alle afwerkingen & kleuren" : finish}
                  </option>
                ))}
              </select>
            </div>

            {/* Reset & teller */}
            <div className="lg:col-span-3 flex items-center justify-between lg:justify-end gap-3">
              <span className="text-sm font-medium text-stone-600">
                <strong className="text-stone-900">
                  {filteredProducts.length}
                </strong>{" "}
                {filteredProducts.length === 1 ? "artikel" : "artikelen"}
              </span>

              {(selectedCategory !== "Alle" ||
                selectedFinish !== "Alle" ||
                searchQuery.trim() !== "") && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-100 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Wis filters</span>
                </button>
              )}
            </div>
          </div>

          {/* Categorie tabs (5 opties -> direct zichtbaar zonder klikken) */}
          <div className="pt-4 border-t border-stone-100 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500 mr-2">
              Categorie:
            </span>
            {PRODUCT_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={isActive}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                    isActive
                      ? "bg-kapendo-charcoal text-kapendo-goldLight shadow-sm"
                      : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </search>

        {/* Productgrid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                priority={index < 3}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center max-w-lg mx-auto space-y-4">
            <p className="font-serif text-2xl font-bold text-stone-900">
              Geen meubelbeslag gevonden
            </p>
            <p className="text-sm text-stone-600">
              Er zijn geen artikelen die overeenkomen met uw huidige
              zoekopdracht of filterkeuze.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-kapendo-charcoal text-white text-sm font-semibold hover:bg-kapendo-forest transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Toon alle artikelen</span>
            </button>
          </div>
        )}

        {/* Informatieblok over boormaat (hart-op-hart) */}
        <div className="mt-16 bg-kapendo-charcoal text-white rounded-2xl p-8 border border-white/10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-kapendo-goldLight">
              <Ruler className="w-4 h-4" aria-hidden="true" />
              <span>Hulp bij het kiezen van de juiste boormaat?</span>
            </div>
            <h2 className="font-serif text-2xl font-bold text-white">
              Hart-op-hart (boormaat) of grotere aantallen nodig?
            </h2>
            <p className="text-sm text-stone-300 leading-relaxed">
              De boormaat is de afstand tussen het midden van de twee
              schroefgaten aan de binnenzijde van uw kastdeur of lade. Staat bij
              een greep <em>&ldquo;Maatvoering volgt binnenkort&rdquo;</em> en
              wilt u de exacte millimetermaat direct weten voor uw keuken? Neem
              kort contact met ons op, dan meten wij het exemplaar direct voor u
              na.
            </p>
          </div>
          <Link
            href="/contact"
            className="px-6 py-3.5 rounded-xl bg-kapendo-gold hover:bg-kapendo-goldLight text-kapendo-charcoal font-bold text-sm transition-colors shrink-0"
          >
            Vraag maatvoering of advies aan
          </Link>
        </div>
      </section>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-stone-600">
          Meubelbeslag collectie laden...
        </div>
      }
    >
      <ShopCatalogContent />
    </Suspense>
  );
}
