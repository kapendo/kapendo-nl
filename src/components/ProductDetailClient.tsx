"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Check,
  Ruler,
  Truck,
  ShieldCheck,
  Plus,
  Minus,
  Wrench,
  ArrowLeft,
} from "lucide-react";
import { Product, formatBoormaat } from "@/data/products";
import { useCart, formatEur, calcExclVat } from "@/context/CartContext";
import { useStore } from "@/context/StoreContext";
import { SafeProductImage } from "@/components/SafeProductImage";
import { siteConfig } from "@/config/site";

export function ProductDetailClient({
  product: initialProduct,
}: {
  product: Product;
}) {
  const { products } = useStore();
  const product =
    products.find(
      (p) => p.id === initialProduct.id || p.slug === initialProduct.slug
    ) || initialProduct;
  const { addItem } = useCart();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const boormaatInfo = formatBoormaat(product.boormaatMm);
  const activeImage =
    product.images[selectedImageIndex] || product.images[0] || "";

  const handleAdd = () => {
    addItem(product, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="mb-6">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-stone-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Terug naar meubelbeslag overzicht</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 lg:p-10 shadow-sm">
        {/* Linkerkolom: Afbeeldingengalerij */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-stone-200 bg-stone-100">
            <SafeProductImage
              src={activeImage}
              alt={`${product.name} - afbeelding ${selectedImageIndex + 1}`}
              title={product.name}
              category={product.category}
              finish={product.finish}
              priority
              className="w-full h-full"
              imgClassName={
                activeImage.includes("kast")
                  ? "object-cover"
                  : "object-contain p-4"
              }
            />
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {product.images.map((imgSrc, idx) => {
                const isSelected = idx === selectedImageIndex;
                const badgeLabel = imgSrc.includes("technisch")
                  ? "Technische tekening"
                  : imgSrc.includes("kast")
                  ? "Op kast / lade"
                  : `Hoek ${idx + 1}`;
                return (
                  <button
                    key={imgSrc + idx}
                    type="button"
                    onClick={() => setSelectedImageIndex(idx)}
                    aria-label={`Toon productfoto ${idx + 1} (${badgeLabel})`}
                    aria-pressed={isSelected}
                    className={`group relative aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all ${
                      isSelected
                        ? "border-kapendo-gold ring-2 ring-kapendo-gold/30"
                        : "border-stone-200 opacity-85 hover:opacity-100"
                    }`}
                  >
                    <SafeProductImage
                      src={imgSrc}
                      alt={`${product.name} miniatuur ${idx + 1}`}
                      title={product.name}
                      category={product.category}
                      className="w-full h-full"
                      imgClassName={
                        imgSrc.includes("kast")
                          ? "object-cover"
                          : "object-contain p-1.5"
                      }
                    />
                    <span className="absolute bottom-1 inset-x-1 truncate rounded bg-kapendo-charcoal/85 text-white text-[10px] font-medium px-1.5 py-0.5 text-center">
                      {badgeLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Rechterkolom: Productinformatie & Winkelwagen */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-md bg-kapendo-charcoal text-kapendo-goldLight text-xs font-semibold">
                {product.category}
              </span>
              <span className="font-mono text-xs text-stone-500">
                Artikelnr: {product.sku}
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 leading-tight">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-baseline gap-3 pt-1">
              <div>
                <span className="text-3xl font-bold text-stone-900">
                  {formatEur(product.priceEur)}
                </span>
                <span className="ml-2 text-xs text-stone-500">
                  incl. {siteConfig.vatRatePercent}% btw
                </span>
                <span className="block text-sm font-medium text-stone-600 mt-0.5">
                  {formatEur(calcExclVat(product.priceEur))} excl. btw (per stuk)
                </span>
              </div>
              {product.inStock && (product.stockCount ?? 25) > 0 ? (
                <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  Op voorraad ({product.stockCount ?? 25} stuks)
                </span>
              ) : (
                <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-red-800 bg-red-50 px-2.5 py-1 rounded-full border border-red-200">
                  <span className="w-2 h-2 rounded-full bg-red-600" />
                  Tijdelijk uitverkocht
                </span>
              )}
            </div>

            <p className="text-stone-700 text-base leading-relaxed pt-2">
              {product.description}
            </p>

            {/* Specificatietabel inclusief Boormaat (Hart-op-hart) */}
            <div className="bg-stone-50 rounded-xl border border-stone-200 p-4 sm:p-5 space-y-3 mt-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-stone-700 flex items-center gap-2">
                <Ruler
                  className="w-4 h-4 text-kapendo-goldDark"
                  aria-hidden="true"
                />
                <span>Technische Specificaties &amp; Maatvoering</span>
              </h2>

              <dl className="divide-y divide-stone-200/80 text-sm">
                <div className="py-2 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-stone-600 font-medium">
                    Boormaat (hart-op-hart):
                  </dt>
                  <dd className="font-semibold text-stone-900">
                    {boormaatInfo.isAvailable ? (
                      <span>{boormaatInfo.label}</span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded bg-amber-100 text-amber-900 text-xs font-semibold border border-amber-300">
                        {boormaatInfo.label}
                      </span>
                    )}
                  </dd>
                </div>

                <div className="py-2 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-stone-600 font-medium">
                    Kleur / Afwerking:
                  </dt>
                  <dd className="font-semibold text-stone-900">
                    {product.finish}
                  </dd>
                </div>

                <div className="py-2 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-stone-600 font-medium">Materiaal:</dt>
                  <dd className="font-semibold text-stone-900">
                    {product.material}
                  </dd>
                </div>

                <div className="py-2 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="text-stone-600 font-medium">
                    Meegeleverd bevestigingsmateriaal:
                  </dt>
                  <dd className="font-semibold text-stone-900">
                    {product.includedFasteners}
                  </dd>
                </div>

                {product.dimensions &&
                  product.dimensions.map((dim) => (
                    <div
                      key={dim.label}
                      className="py-2 flex flex-col sm:flex-row sm:justify-between gap-1"
                    >
                      <dt className="text-stone-600 font-medium">
                        {dim.label}:
                      </dt>
                      <dd className="font-semibold text-stone-900">
                        {dim.value}
                      </dd>
                    </div>
                  ))}
              </dl>
            </div>
          </div>

          {/* Aantal & Bestelknop */}
          <div className="pt-4 border-t border-stone-200 space-y-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex items-center justify-between border border-stone-300 rounded-xl px-2 py-1.5 bg-stone-50 sm:w-36">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Aantal verlagen"
                  className="p-2 rounded-lg text-stone-700 hover:bg-stone-200 transition-colors"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span
                  className="font-bold text-stone-900 text-base px-2"
                  aria-live="polite"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Aantal verhogen"
                  className="p-2 rounded-lg text-stone-700 hover:bg-stone-200 transition-colors"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                disabled={!product.inStock || (product.stockCount ?? 25) <= 0}
                className={`flex-1 inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl font-bold text-base transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed ${
                  added
                    ? "bg-kapendo-emerald text-white"
                    : "bg-kapendo-charcoal hover:bg-kapendo-forest text-white"
                }`}
              >
                {added ? (
                  <>
                    <Check
                      className="w-5 h-5 text-kapendo-goldLight"
                      aria-hidden="true"
                    />
                    <span>Toegevoegd aan uw winkelwagen</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag
                      className="w-5 h-5 text-kapendo-goldLight"
                      aria-hidden="true"
                    />
                    <span>
                      In winkelwagen &bull;{" "}
                      {formatEur(product.priceEur * quantity)}
                    </span>
                  </>
                )}
              </button>
            </div>

            {added && (
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-950">
                <span>Artikel is toegevoegd aan uw winkelwagen.</span>
                <Link
                  href="/winkelwagen"
                  className="font-bold text-kapendo-forest underline hover:text-kapendo-charcoal"
                >
                  Bekijk winkelwagen &rarr;
                </Link>
              </div>
            )}

            {/* Voordelen onder de bestelknop */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-stone-600">
              <div className="flex items-center gap-2">
                <Truck
                  className="w-4 h-4 text-kapendo-emerald shrink-0"
                  aria-hidden="true"
                />
                <span>
                  Levertijd: {siteConfig.shipping.deliveryTimeDays} (Gratis
                  verzending vanaf{" "}
                  {formatEur(siteConfig.shipping.freeShippingThresholdEur)})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck
                  className="w-4 h-4 text-kapendo-emerald shrink-0"
                  aria-hidden="true"
                />
                <span>14 dagen herroepingsrecht op standaard beslag</span>
              </div>
              <div className="flex items-center gap-2 sm:col-span-2">
                <Wrench
                  className="w-4 h-4 text-kapendo-emerald shrink-0"
                  aria-hidden="true"
                />
                <span>
                  Wilt u dit beslag direct door Kapendo laten monteren op uw
                  keuken?{" "}
                  <Link
                    href="/keukens#offerte"
                    className="font-semibold text-kapendo-forest underline"
                  >
                    Vraag een montage-offerte aan
                  </Link>
                  .
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
