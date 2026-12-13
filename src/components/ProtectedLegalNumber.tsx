import React from "react";
import { siteConfig } from "@/config/site";

/**
 * Weergave voor KvK- en Btw-identificatienummer als leesbare platte tekst
 * (server-side gerenderd zodat klanten en betaalproviders zoals Mollie
 * de registratiegegevens direct kunnen verifiëren).
 */
export function ProtectedLegalNumber({
  type,
  className = "",
}: {
  type: "kvk" | "btw";
  className?: string;
}) {
  const codes =
    type === "kvk" ? siteConfig.legal.kvkCodes : siteConfig.legal.btwCodes;
  const value = String.fromCharCode(...codes);

  return (
    <span
      className={`font-mono ${className}`}
      aria-label={type === "kvk" ? "KvK-nummer" : "Btw-identificatienummer"}
    >
      {value}
    </span>
  );
}
