"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Wrench } from "lucide-react";

interface SafeProductImageProps {
  src: string;
  alt: string;
  title?: string;
  category?: string;
  finish?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
}

export function SafeProductImage({
  src,
  alt,
  title,
  category,
  finish,
  priority = false,
  className = "",
  imgClassName = "object-contain p-4",
}: SafeProductImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-stone-100 via-stone-50 to-stone-200/80 text-center p-6 select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-12 h-12 rounded-full bg-kapendo-charcoal/5 border border-kapendo-gold/30 flex items-center justify-center mb-3 text-kapendo-goldDark">
          <Wrench className="w-5 h-5" aria-hidden="true" />
        </div>
        <span className="text-[11px] font-semibold uppercase tracking-widest text-kapendo-emerald mb-1">
          {category || "Kapendo Meubelbeslag"}
        </span>
        {title && (
          <p className="text-xs font-medium text-stone-700 line-clamp-2 max-w-[200px]">
            {title}
          </p>
        )}
        {finish && (
          <span className="mt-2 inline-block text-[11px] text-stone-500 bg-white/80 px-2.5 py-0.5 rounded-full border border-stone-200">
            {finish}
          </span>
        )}
      </div>
    );
  }

  const isDataOrRemote =
    src.startsWith("data:") ||
    src.startsWith("http://") ||
    src.startsWith("https://");

  return (
    <div className={`relative overflow-hidden bg-stone-100 ${className}`}>
      {isDataOrRemote ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          className={`w-full h-full transition-transform duration-300 ${imgClassName}`}
          onError={() => setHasError(true)}
        />
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          priority={priority}
          {...(priority ? { fetchPriority: "high" } : {})}
          className={`transition-transform duration-300 ${imgClassName}`}
          onError={() => setHasError(true)}
        />
      )}
    </div>
  );
}
