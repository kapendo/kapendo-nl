"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { ProductCard } from "@/components/ProductCard";

export default function ProductDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const { products, isLoading } = useStore();
  const product = products.find((p) => p.slug === params.slug);

  if (isLoading && !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-stone-600">
        Productgegevens laden...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-stone-900">
          Product niet gevonden
        </h1>
        <p className="text-sm text-stone-600">
          Dit artikel is mogelijk verplaatst of verwijderd uit de collectie.
        </p>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-kapendo-charcoal text-white text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Terug naar de webshop</span>
        </Link>
      </div>
    );
  }

  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  return (
    <div>
      <ProductDetailClient product={product} />

      {relatedProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="border-t border-stone-200 pt-12">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 mb-6">
              Bijpassend in {product.category}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
