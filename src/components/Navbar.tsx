"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, Menu, X, FileText, User, ShieldCheck } from "lucide-react";
import { useCart, formatEur } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { siteConfig } from "@/config/site";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Keukens & Montage", href: "/keukens" },
  { label: "Meubelbeslag Shop", href: "/shop" },
  { label: "Contact", href: "/contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const { totalItemsCount, subtotalInclVat, isHydrated } = useCart();
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const hasCartItems = isHydrated && totalItemsCount > 0;

  return (
    <header className="sticky top-0 z-50 bg-kapendo-charcoal/95 backdrop-blur-md border-b border-white/10 text-white">
      {/* Subtiele topbar met regio & gratis verzending */}
      <div className="bg-kapendo-slate border-b border-white/5 text-xs text-stone-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between">
          <p className="truncate">
            Vakmanschap in{" "}
            <span className="text-kapendo-goldLight font-medium">
              {siteConfig.region}
            </span>
          </p>
          <div className="flex items-center gap-4">
            <p className="hidden sm:block text-stone-300">
              Meubelbeslag gratis verzonden vanaf{" "}
              <span className="text-white font-semibold">
                {formatEur(siteConfig.shipping.freeShippingThresholdEur)}
              </span>
            </p>
            <div className="flex items-center gap-3">
              {user?.isAdmin && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1 text-kapendo-goldLight hover:underline font-semibold"
                >
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Beheer</span>
                </Link>
              )}
              <Link
                href="/account"
                className="inline-flex items-center gap-1 text-stone-200 hover:text-white transition-colors"
              >
                <User className="w-3.5 h-3.5 text-kapendo-goldLight" aria-hidden="true" />
                <span>{user ? user.displayName.split(" ")[0] : "Inloggen"}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Hoofdnavigatie */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-3 group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-kapendo-gold rounded-sm"
        >
          <div className="w-10 h-10 rounded bg-gradient-to-br from-kapendo-gold to-kapendo-goldDark flex items-center justify-center text-kapendo-charcoal font-serif font-bold text-xl shadow-sm">
            K
          </div>
          <div className="flex flex-col">
            <span className="font-serif text-xl tracking-wide font-bold text-white group-hover:text-kapendo-goldLight transition-colors">
              KAPENDO<span className="text-kapendo-gold">.NL</span>
            </span>
            <span className="text-[11px] uppercase tracking-widest text-stone-300">
              Keukens &amp; Meubelbeslag
            </span>
          </div>
        </Link>

        {/* Desktop links */}
        <nav aria-label="Hoofdnavigatie" className="hidden md:flex items-center gap-1 lg:gap-2">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`px-3.5 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-white/10 text-kapendo-goldLight"
                    : "text-stone-200 hover:text-white hover:bg-white/5"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Rechts: Offerte CTA + alleen zichtbare winkelwagen wanneer gevuld (of subtiel icoon in shop) */}
        <div className="hidden md:flex items-center gap-3">
          {hasCartItems && (
            <Link
              href="/winkelwagen"
              className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-md bg-kapendo-emerald/30 border border-kapendo-gold/40 text-white hover:bg-kapendo-emerald/50 transition-colors text-sm font-medium"
              aria-label={`Winkelwagen bekijken (${totalItemsCount} artikelen)`}
            >
              <ShoppingBag className="w-4 h-4 text-kapendo-goldLight" aria-hidden="true" />
              <span>{totalItemsCount}</span>
              <span className="text-stone-300">|</span>
              <span className="text-kapendo-goldLight font-semibold">
                {formatEur(subtotalInclVat)}
              </span>
            </Link>
          )}

          <Link
            href="/keukens#offerte"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-kapendo-gold hover:bg-kapendo-goldLight text-kapendo-charcoal font-semibold text-sm transition-colors shadow-sm"
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>Offerte aanvragen</span>
          </Link>
        </div>

        {/* Mobiel menu & winkelwagen knop */}
        <div className="flex items-center gap-2 md:hidden">
          {hasCartItems && (
            <Link
              href="/winkelwagen"
              className="relative inline-flex items-center justify-center p-2.5 rounded-md bg-white/10 text-white"
              aria-label={`Winkelwagen (${totalItemsCount} artikelen)`}
            >
              <ShoppingBag className="w-5 h-5 text-kapendo-goldLight" aria-hidden="true" />
              <span className="ml-1.5 text-xs font-bold text-kapendo-goldLight">
                {totalItemsCount}
              </span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? "Menu sluiten" : "Menu openen"}
            className="p-2.5 rounded-md text-stone-200 hover:text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-kapendo-gold"
          >
            {mobileOpen ? (
              <X className="w-6 h-6" aria-hidden="true" />
            ) : (
              <Menu className="w-6 h-6" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobiel uitklapmenu */}
      {mobileOpen && (
        <nav
          id="mobile-menu"
          aria-label="Mobiele navigatie"
          className="md:hidden bg-kapendo-slate border-t border-white/10 px-4 pt-3 pb-6 space-y-2"
        >
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 rounded-md text-base font-medium ${
                  isActive
                    ? "bg-white/10 text-kapendo-goldLight"
                    : "text-stone-200 hover:bg-white/5 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          {hasCartItems && (
            <Link
              href="/winkelwagen"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between px-3 py-2.5 rounded-md bg-kapendo-emerald/30 border border-kapendo-gold/30 text-white font-medium"
            >
              <span className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-kapendo-goldLight" aria-hidden="true" />
                Winkelwagen ({totalItemsCount})
              </span>
              <span className="text-kapendo-goldLight font-semibold">
                {formatEur(subtotalInclVat)}
              </span>
            </Link>
          )}

          <div className="pt-2">
            <Link
              href="/keukens#offerte"
              onClick={() => setMobileOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-kapendo-gold text-kapendo-charcoal font-semibold text-sm"
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              Vraag een offerte aan
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
