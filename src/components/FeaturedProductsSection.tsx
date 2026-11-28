"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";

export function FeaturedProductsSection() {
  const { products } = useStore();
  const featuredProducts = products.filter((p) => p.featured).slice(0, 4);

  return (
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
            <span>Bekijk alle {products.length} artikelen</span>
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
  );
}
