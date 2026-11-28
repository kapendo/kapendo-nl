"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
} from "react";
import { Product } from "@/data/products";
import { siteConfig } from "@/config/site";

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalItemsCount: number;
  subtotalInclVat: number;
  subtotalExclVat: number;
  productsExclVat: number;
  productsVatAmount: number;
  shippingCost: number;
  shippingExclVat: number;
  vatAmount: number;
  grandTotal: number;
  isHydrated: boolean;
  addItem: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

const STORAGE_KEY = "kapendo_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // Ignore corrupt localStorage
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, isHydrated]);

  const addItem = (product: Product, quantity = 1) => {
    if (quantity <= 0) return;
    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }
      return [...prev, { product, quantity }];
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const totals = useMemo(() => {
    const totalItemsCount = items.reduce((acc, item) => acc + item.quantity, 0);
    const subtotalInclVat = items.reduce(
      (acc, item) => acc + item.product.priceEur * item.quantity,
      0
    );

    const shippingCost =
      subtotalInclVat === 0
        ? 0
        : subtotalInclVat >= siteConfig.shipping.freeShippingThresholdEur
        ? 0
        : siteConfig.shipping.standardCostEur;

    const vatDivisor = 1 + siteConfig.vatRatePercent / 100;
    const productsExclVat = subtotalInclVat / vatDivisor;
    const productsVatAmount = subtotalInclVat - productsExclVat;
    const shippingExclVat = shippingCost / vatDivisor;

    const grandTotal = subtotalInclVat + shippingCost;
    const subtotalExclVat = grandTotal / vatDivisor;
    const vatAmount = grandTotal - subtotalExclVat;

    return {
      totalItemsCount,
      subtotalInclVat,
      subtotalExclVat,
      productsExclVat,
      productsVatAmount,
      shippingCost,
      shippingExclVat,
      vatAmount,
      grandTotal,
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        ...totals,
        isHydrated,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart moet binnen een CartProvider gebruikt worden");
  }
  return ctx;
}

export function formatEur(amount: number): string {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}

export function calcExclVat(amountInclVat: number): number {
  return amountInclVat / (1 + siteConfig.vatRatePercent / 100);
}
