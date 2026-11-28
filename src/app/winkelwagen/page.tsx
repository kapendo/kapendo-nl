"use client";

import React from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useCart, formatEur, calcExclVat } from "@/context/CartContext";
import { SafeProductImage } from "@/components/SafeProductImage";
import { formatBoormaat } from "@/data/products";
import { siteConfig } from "@/config/site";

export default function WinkelwagenPage() {
  const {
    items,
    totalItemsCount,
    subtotalInclVat,
    subtotalExclVat,
    productsExclVat,
    shippingCost,
    shippingExclVat,
    vatAmount,
    grandTotal,
    isHydrated,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  if (!isHydrated) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-stone-600">
        Winkelwagen laden...
      </div>
    );
  }

  const remainingForFreeShipping = Math.max(
    0,
    siteConfig.shipping.freeShippingThresholdEur - subtotalInclVat
  );

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center space-y-5 shadow-sm">
          <div className="w-14 h-14 rounded-full bg-stone-100 text-kapendo-charcoal flex items-center justify-center mx-auto">
            <ShoppingBag className="w-7 h-7" aria-hidden="true" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-stone-900">
            Uw winkelwagen is momenteel leeg
          </h1>
          <p className="text-stone-600 text-base max-w-md mx-auto">
            Ontdek onze collectie keukengrepen, antiek-bronzen komgrepen en
            soft-close keukenscharnieren.
          </p>
          <div className="pt-2">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-kapendo-charcoal hover:bg-kapendo-forest text-white font-bold text-sm transition-colors"
            >
              <span>Naar de meubelbeslag webshop</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-kapendo-emerald">
            Kapendo Webshop
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 mt-1">
            Uw Winkelwagen ({totalItemsCount}{" "}
            {totalItemsCount === 1 ? "artikel" : "artikelen"})
          </h1>
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-stone-900"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Verder winkelen</span>
        </Link>
      </div>

      {/* Gratis verzending voortgangsbalk */}
      <div className="mb-8 bg-white rounded-xl border border-stone-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-sm text-stone-800">
          <Truck
            className="w-5 h-5 text-kapendo-emerald shrink-0"
            aria-hidden="true"
          />
          {remainingForFreeShipping > 0 ? (
            <span>
              Voeg nog{" "}
              <strong className="text-stone-900">
                {formatEur(remainingForFreeShipping)}
              </strong>{" "}
              toe voor <strong>gratis verzending</strong> binnen Nederland.
            </span>
          ) : (
            <span className="font-semibold text-kapendo-emerald">
              Uw bestelling komt in aanmerking voor gratis verzending!
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-medium text-stone-500 hover:text-red-700 underline self-end sm:self-auto"
        >
          Winkelwagen leegmaken
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Artikelenlijst */}
        <div className="lg:col-span-8 space-y-4">
          {items.map(({ product, quantity }) => {
            const boormaatInfo = formatBoormaat(product.boormaatMm);
            return (
              <div
                key={product.id}
                className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 shadow-sm"
              >
                <Link
                  href={`/shop/${product.slug}`}
                  className="relative w-24 h-24 rounded-xl overflow-hidden border border-stone-200 shrink-0 bg-stone-100"
                >
                  <SafeProductImage
                    src={product.images[0] || ""}
                    alt={product.name}
                    title={product.name}
                    category={product.category}
                    className="w-full h-full"
                    imgClassName="object-contain p-2"
                  />
                </Link>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-2 text-xs text-stone-500">
                    <span>{product.category}</span>
                    <span>&bull;</span>
                    <span className="font-mono">{product.sku}</span>
                  </div>
                  <h2 className="font-serif text-lg font-bold text-stone-900 truncate">
                    <Link
                      href={`/shop/${product.slug}`}
                      className="hover:underline"
                    >
                      {product.name}
                    </Link>
                  </h2>
                  <p className="text-xs text-stone-600">
                    Afwerking: <strong>{product.finish}</strong> &bull; Boormaat:{" "}
                    <strong>{boormaatInfo.label}</strong>
                  </p>
                  <p className="text-sm font-semibold text-stone-800 pt-1">
                    {formatEur(product.priceEur)}{" "}
                    <span className="text-xs font-normal text-stone-500">
                      incl. btw ({formatEur(calcExclVat(product.priceEur))} excl.
                      btw) per stuk
                    </span>
                  </p>
                </div>

                {/* Aantal +/- en Verwijderen */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-stone-100">
                  <div className="flex items-center border border-stone-300 rounded-lg bg-stone-50">
                    <button
                      type="button"
                      onClick={() => updateQuantity(product.id, quantity - 1)}
                      aria-label={`Verlaag aantal van ${product.name}`}
                      className="p-2 text-stone-700 hover:bg-stone-200 rounded-l-lg transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="px-3 text-sm font-bold text-stone-900">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(product.id, quantity + 1)}
                      aria-label={`Verhoog aantal van ${product.name}`}
                      className="p-2 text-stone-700 hover:bg-stone-200 rounded-r-lg transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="block text-base font-bold text-stone-900">
                        {formatEur(product.priceEur * quantity)}
                      </span>
                      <span className="block text-[11px] text-stone-500">
                        {formatEur(calcExclVat(product.priceEur * quantity))}{" "}
                        excl. btw
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(product.id)}
                      aria-label={`Verwijder ${product.name} uit winkelwagen`}
                      className="p-1.5 text-stone-400 hover:text-red-700 transition-colors"
                      title="Verwijderen"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Overzicht & BTW specificatie */}
        <aside className="lg:col-span-4 bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-6">
          <h2 className="font-serif text-2xl font-bold text-stone-900 border-b border-stone-100 pb-4">
            Besteloverzicht
          </h2>

          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between text-stone-700">
              <dt>Artikelen excl. btw ({totalItemsCount})</dt>
              <dd className="font-semibold text-stone-900">
                {formatEur(productsExclVat)}
              </dd>
            </div>

            <div className="flex justify-between text-stone-500 text-xs">
              <dt>Artikelen incl. 21% btw</dt>
              <dd>{formatEur(subtotalInclVat)}</dd>
            </div>

            <div className="pt-2 border-t border-stone-100 flex justify-between text-stone-700">
              <dt>Verzendkosten (NL)</dt>
              <dd className="font-semibold text-stone-900">
                {shippingCost === 0 ? (
                  <span className="text-kapendo-emerald">Gratis</span>
                ) : (
                  <span>
                    {formatEur(shippingCost)}{" "}
                    <span className="text-xs font-normal text-stone-500">
                      ({formatEur(shippingExclVat)} excl.)
                    </span>
                  </span>
                )}
              </dd>
            </div>

            <div className="pt-3 border-t border-stone-200 flex justify-between text-stone-600 text-xs font-medium">
              <dt>Totaal exclusief btw</dt>
              <dd>{formatEur(subtotalExclVat)}</dd>
            </div>

            <div className="flex justify-between text-stone-600 text-xs font-medium">
              <dt>Btw ({siteConfig.vatRatePercent}%)</dt>
              <dd>{formatEur(vatAmount)}</dd>
            </div>

            <div className="pt-3 border-t border-stone-200 flex justify-between items-baseline text-base">
              <dt className="font-bold text-stone-900">
                Totaalbedrag (incl. btw)
              </dt>
              <dd className="text-2xl font-bold text-stone-900">
                {formatEur(grandTotal)}
              </dd>
            </div>
          </dl>

          <Link
            href="/afrekenen"
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-kapendo-gold hover:bg-kapendo-goldLight text-kapendo-charcoal font-bold text-base transition-colors shadow-sm"
          >
            <span>Doorgaan naar afrekenen</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>

          <div className="pt-2 space-y-2 text-xs text-stone-500">
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="w-4 h-4 text-kapendo-emerald shrink-0"
                aria-hidden="true"
              />
              <span>Veilig betalen met iDEAL via Mollie</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck
                className="w-4 h-4 text-kapendo-emerald shrink-0"
                aria-hidden="true"
              />
              <span>Levertijd: {siteConfig.shipping.deliveryTimeDays}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
