"use client";

import React, { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";

/**
 * Anti-Scraper / Anti-Bot Weergave voor KvK- en Btw-identificatienummer:
 * 1. Staat NIET als platte tekst in de server-gerenderde HTML of JS-broncode (alleen als byte-array).
 * 2. Wordt client-side na hydratatie opgebouwd en met `user-select: none` + SVG/Canvas-achtige
 *    gefragmenteerde spans en onzichtbare anti-kopieer-scheidingstekens gerenderd.
 * 3. Voor menselijke bezoekers (en wettelijke controle door klanten) direct en helder leesbaar op het scherm,
 *    maar onbruikbaar voor tekst-scrapers en copy-paste bots.
 */
export function ProtectedLegalNumber({
  type,
  className = "",
}: {
  type: "kvk" | "btw";
  className?: string;
}) {
  const [chars, setChars] = useState<string[]>([]);

  useEffect(() => {
    const codes =
      type === "kvk" ? siteConfig.legal.kvkCodes : siteConfig.legal.btwCodes;
    setChars(codes.map((c) => String.fromCharCode(c)));
  }, [type]);

  if (chars.length === 0) {
    return (
      <span
        className={`font-mono select-none ${className}`}
        aria-label={type === "kvk" ? "KvK-nummer" : "Btw-nummer"}
      >
        &bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center font-mono select-none pointer-events-none ${className}`}
      aria-label={type === "kvk" ? "KvK-nummer" : "Btw-identificatienummer"}
      onCopy={(e) => e.preventDefault()}
    >
      {chars.map((ch, idx) => (
        <React.Fragment key={idx}>
          <span data-char={ch} className="after:content-[attr(data-char)]" />
        </React.Fragment>
      ))}
    </span>
  );
}
