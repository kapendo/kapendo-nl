"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShoppingBag, Check, Ruler, ArrowRight } from "lucide-react";
import { Product, formatBoormaat } from "@/data/products";
import { useCart, formatEur, calcExclVat } from "@/context/CartContext";
import { SafeProductImage } from "./SafeProductImage";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const boormaatInfo = formatBoormaat(product.boormaatMm);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem(product, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <article className="group bg-white rounded-xl border border-stone-200/90 shadow-sm hover:shadow-md hover:border-kapendo-gold/60 transition-all duration-200 flex flex-col overflow-hidden">
      <Link
        href={`/shop/${product.slug}`}
        className="relative block aspect-[4/3] bg-stone-100 overflow-hidden"
      >
        <SafeProductImage
          src={product.images[0] || ""}
          alt={product.name}
          title={product.name}
          category={product.category}
          finish={product.finish}
          priority={priority}
          className="w-full h-full"
          imgClassName="object-contain p-4 group-hover:scale-105"
        />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="px-2.5 py-1 rounded-md bg-kapendo-charcoal/90 text-white text-[11px] font-medium tracking-wide">
            {product.category}
          </span>
        </div>

        <div className="absolute bottom-2.5 right-2.5">
          <span className="px-2.5 py-1 rounded-md bg-white/95 backdrop-blur-sm border border-stone-200 text-stone-700 text-[11px] font-medium shadow-sm">
            {product.finish}
          </span>
        </div>
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-mono text-stone-500">{product.sku}</span>
            {product.inStock && (product.stockCount ?? 25) > 0 ? (
              <span className="inline-flex items-center gap-1 text-emerald-800 font-medium bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                Op voorraad ({product.stockCount ?? 25})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-red-800 font-medium bg-red-50 px-2 py-0.5 rounded-full border border-red-200">
                <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
                Tijdelijk uitverkocht
              </span>
            )}
          </div>

          <h3 className="font-serif font-bold text-stone-900 text-lg leading-snug group-hover:text-kapendo-forest transition-colors">
            <Link href={`/shop/${product.slug}`} className="hover:underline">
              {product.name}
            </Link>
          </h3>

          <p className="text-sm text-stone-600 line-clamp-2 leading-relaxed">
            {product.shortDescription}
          </p>

          {/* Boormaat / Hart-op-hart badge */}
          <div className="pt-1">
            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${
                boormaatInfo.isAvailable
                  ? "bg-stone-100 text-stone-800 border-stone-300"
                  : "bg-amber-50/90 text-amber-900 border-amber-200"
              }`}
            >
              <Ruler className="w-3.5 h-3.5 shrink-0 text-kapendo-goldDark" aria-hidden="true" />
              <span>
                Boormaat:{" "}
                <strong className="font-semibold">{boormaatInfo.label}</strong>
              </span>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-3">
          <div>
            <span className="block text-xl font-bold text-stone-900">
              {formatEur(product.priceEur)}{" "}
              <span className="text-[11px] font-normal text-stone-500">
                incl. btw
              </span>
            </span>
            <span className="block text-xs font-medium text-stone-500">
              {formatEur(calcExclVat(product.priceEur))} excl. btw
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/shop/${product.slug}`}
              className="p-2.5 rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-100 hover:text-stone-900 transition-colors"
              aria-label={`Bekijk details van ${product.name}`}
              title="Bekijk details"
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!product.inStock || (product.stockCount ?? 25) <= 0}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed ${
                added
                  ? "bg-kapendo-emerald text-white"
                  : "bg-kapendo-charcoal hover:bg-kapendo-forest text-white"
              }`}
            >
              {added ? (
                <>
                  <Check className="w-4 h-4 text-kapendo-goldLight" aria-hidden="true" />
                  <span>Toegevoegd</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4 text-kapendo-goldLight" aria-hidden="true" />
                  <span>In winkelwagen</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
