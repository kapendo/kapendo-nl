"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  addDoc,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import {
  db,
  storage,
  isFirebaseConfigured,
  KAPENDO_COLLECTIONS,
  KAPENDO_STORAGE_FOLDER,
} from "@/lib/firebase";
import { products as initialProducts, Product } from "@/data/products";

export interface KapendoOrderItem {
  id: string;
  name: string;
  sku: string;
  priceEur: number;
  quantity: number;
}

export interface KapendoOrder {
  id: string;
  orderNumber: string;
  createdAt: string;
  checkoutMode: "guest" | "account";
  userId?: string | null;
  customer: {
    name: string;
    email: string;
    streetAddress: string;
    postalCode: string;
    city: string;
    country: string;
    notes?: string;
  };
  items: KapendoOrderItem[];
  subtotalInclVat: number;
  shippingCost: number;
  grandTotal: number;
  status: "nieuw" | "in_behandeling" | "verzonden" | "afgerond";
}

export interface KapendoQuote {
  id: string;
  referenceId: string;
  createdAt: string;
  projectType: string;
  name: string;
  email: string;
  postalCity: string;
  dimensionsNotes: string;
  status: "nieuw" | "beantwoord" | "afgerond";
}

interface StoreContextValue {
  products: Product[];
  orders: KapendoOrder[];
  quotes: KapendoQuote[];
  isLoading: boolean;
  isUsingFirebase: boolean;
  upsertProduct: (product: Product) => Promise<void>;
  quickUpdateProduct: (
    productId: string,
    updates: {
      priceEur?: number;
      stockCount?: number;
      boormaatMm?: string | number | null;
      inStock?: boolean;
      featured?: boolean;
    }
  ) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  seedInitialProductsToFirebase: () => Promise<number>;
  uploadProductImage: (
    file: File,
    autoStudioClean?: boolean
  ) => Promise<string>;
  recordOrder: (
    orderData: Omit<KapendoOrder, "id" | "createdAt">
  ) => Promise<KapendoOrder>;
  updateOrderStatus: (
    orderId: string,
    status: KapendoOrder["status"]
  ) => Promise<void>;
  recordQuote: (
    quoteData: Omit<KapendoQuote, "id" | "createdAt" | "status">
  ) => Promise<KapendoQuote>;
  updateQuoteStatus: (
    quoteId: string,
    status: KapendoQuote["status"]
  ) => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const LS_PRODUCTS_KEY = "kapendo_store_products_v4";
const LS_ORDERS_KEY = "kapendo_store_orders_v1";
const LS_QUOTES_KEY = "kapendo_store_quotes_v1";

/**
 * Comprimeert een afbeelding client-side op een HTML5 canvas en voert optioneel
 * automatische Studio-verbetering uit (achtergrond oplichten naar #F9F8F6, contrast
 * van meubelbeslag versterken en 4:3 studio-framing) voor directe mobiele camerafoto's.
 */
async function compressImageClientSide(
  file: File,
  maxWidth = 1200,
  quality = 0.88,
  autoStudioClean = true
): Promise<{ blob: Blob; dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new window.Image();
      img.onload = () => {
        // Standaard 4:3 studio canvas (1200 x 900)
        const targetW = maxWidth;
        const targetH = Math.round((maxWidth * 3) / 4);
        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas context niet beschikbaar"));
          return;
        }

        // Vul met warm studio-alabaster (#F9F8F6)
        ctx.fillStyle = "#F9F8F6";
        ctx.fillRect(0, 0, targetW, targetH);

        // Schaal de foto netjes gecentreerd binnen het 4:3 frame
        const scale = Math.min(
          targetW / Math.max(img.width, 1),
          targetH / Math.max(img.height, 1)
        );
        const drawW = Math.round(img.width * scale);
        const drawH = Math.round(img.height * scale);
        const offsetX = Math.round((targetW - drawW) / 2);
        const offsetY = Math.round((targetH - drawH) / 2);

        ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

        // Automatische studio-retouche voor telefoonfoto's op een tafel/bureau
        if (autoStudioClean) {
          try {
            const imgData = ctx.getImageData(0, 0, targetW, targetH);
            const d = imgData.data;

            // Schat de gemiddelde achtergrondhelderheid aan de randen
            let borderSum = 0;
            let borderCount = 0;
            for (let y = 0; y < targetH; y += 8) {
              for (let x = 0; x < targetW; x += 8) {
                if (
                  x < targetW * 0.12 ||
                  x > targetW * 0.88 ||
                  y < targetH * 0.12 ||
                  y > targetH * 0.88
                ) {
                  const idx = (y * targetW + x) * 4;
                  const luma =
                    0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2];
                  if (luma > 100) {
                    borderSum += luma;
                    borderCount++;
                  }
                }
              }
            }
            const avgBg = borderCount > 20 ? borderSum / borderCount : 205;
            const gain = Math.min(1.45, Math.max(1.0, 246 / avgBg));

            for (let i = 0; i < d.length; i += 4) {
              const r = d[i];
              const g = d[i + 1];
              const b = d[i + 2];
              const luma = 0.299 * r + 0.587 * g + 0.114 * b;
              const chroma = Math.max(r, g, b) - Math.min(r, g, b);
              const ratio = luma / avgBg;

              let nr = Math.min(255, r * gain);
              let ng = Math.min(255, g * gain);
              let nb = Math.min(255, b * gain);

              if (ratio > 0.83 && chroma < 24) {
                // Verzacht tafelachtergrond naar schoon #F9F8F6 studio-papier
                const blend = Math.min(1, Math.max(0, (ratio - 0.83) / 0.13));
                nr = nr * (1 - blend) + 249 * blend;
                ng = ng * (1 - blend) + 248 * blend;
                nb = nb * (1 - blend) + 246 * blend;
              } else {
                // Versterk metaal- en houtcontrast van het product
                const c = 1.1;
                nr = Math.min(255, Math.max(0, (nr - 124) * c + 124));
                ng = Math.min(255, Math.max(0, (ng - 124) * c + 124));
                nb = Math.min(255, Math.max(0, (nb - 124) * c + 124));
              }

              d[i] = Math.round(nr);
              d[i + 1] = Math.round(ng);
              d[i + 2] = Math.round(nb);
            }
            ctx.putImageData(imgData, 0, 0);
          } catch {
            // Behoud standaard afbeelding indien pixelbewerking niet mogelijk is
          }
        }

        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Afbeelding comprimeren mislukt"));
              return;
            }
            resolve({ blob, dataUrl });
          },
          "image/jpeg",
          quality
        );
      };
      img.onerror = () => reject(new Error("Ongeldig afbeeldingsbestand"));
      img.src = String(e.target?.result || "");
    };
    reader.onerror = () => reject(new Error("Bestand lezen mislukt"));
    reader.readAsDataURL(file);
  });
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<KapendoOrder[]>([]);
  const [quotes, setQuotes] = useState<KapendoQuote[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const saveLocalProducts = (list: Product[]) => {
    setProducts(list);
    try {
      window.localStorage.setItem(LS_PRODUCTS_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage quota
    }
  };

  const saveLocalOrders = (list: KapendoOrder[]) => {
    setOrders(list);
    try {
      window.localStorage.setItem(LS_ORDERS_KEY, JSON.stringify(list));
    } catch {}
  };

  const saveLocalQuotes = (list: KapendoQuote[]) => {
    setQuotes(list);
    try {
      window.localStorage.setItem(LS_QUOTES_KEY, JSON.stringify(list));
    } catch {}
  };

  const loadData = useCallback(async () => {
    setIsLoading(true);
    // 1. Laad eerst lokale cache indien aanwezig
    try {
      const lp = window.localStorage.getItem(LS_PRODUCTS_KEY);
      if (lp) {
        const parsed = JSON.parse(lp);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setProducts(parsed);
        }
      }
      const lo = window.localStorage.getItem(LS_ORDERS_KEY);
      if (lo) setOrders(JSON.parse(lo));
      const lq = window.localStorage.getItem(LS_QUOTES_KEY);
      if (lq) setQuotes(JSON.parse(lq));
    } catch {}

    // 2. Indien Firebase is geconfigureerd, haal live data op uit kapendo_* collecties
    if (isFirebaseConfigured && db) {
      try {
        const prodSnap = await getDocs(
          collection(db, KAPENDO_COLLECTIONS.PRODUCTS)
        );
        if (!prodSnap.empty) {
          const remoteProducts = prodSnap.docs.map(
            (d) => ({ ...(d.data() as Product), id: d.id })
          );
          setProducts(remoteProducts);
        }

        const ordSnap = await getDocs(
          collection(db, KAPENDO_COLLECTIONS.ORDERS)
        );
        if (!ordSnap.empty) {
          const remoteOrders = ordSnap.docs
            .map((d) => ({ ...(d.data() as KapendoOrder), id: d.id }))
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          setOrders(remoteOrders);
        }

        const quoteSnap = await getDocs(
          collection(db, KAPENDO_COLLECTIONS.QUOTES)
        );
        if (!quoteSnap.empty) {
          const remoteQuotes = quoteSnap.docs
            .map((d) => ({ ...(d.data() as KapendoQuote), id: d.id }))
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          setQuotes(remoteQuotes);
        }
      } catch (err) {
        console.warn(
          "Kon Firestore collecties niet laden, lokale fallback actief:",
          err
        );
      }
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const upsertProduct = async (product: Product) => {
    const normalized: Product = {
      ...product,
      stockCount:
        typeof product.stockCount === "number" ? product.stockCount : 25,
      inStock:
        typeof product.stockCount === "number"
          ? product.stockCount > 0
          : product.inStock,
    };

    const next = products.some((p) => p.id === normalized.id)
      ? products.map((p) => (p.id === normalized.id ? normalized : p))
      : [normalized, ...products];
    saveLocalProducts(next);

    if (isFirebaseConfigured && db) {
      await setDoc(
        doc(db, KAPENDO_COLLECTIONS.PRODUCTS, normalized.id),
        normalized
      );
    }
  };

  const quickUpdateProduct = async (
    productId: string,
    updates: {
      priceEur?: number;
      stockCount?: number;
      boormaatMm?: string | number | null;
      inStock?: boolean;
      featured?: boolean;
    }
  ) => {
    const target = products.find((p) => p.id === productId);
    if (!target) return;

    const newStockCount =
      updates.stockCount !== undefined
        ? updates.stockCount
        : target.stockCount ?? 25;
    const updatedProduct: Product = {
      ...target,
      ...updates,
      stockCount: newStockCount,
      inStock:
        updates.inStock !== undefined ? updates.inStock : newStockCount > 0,
    };

    await upsertProduct(updatedProduct);
  };

  const deleteProduct = async (productId: string) => {
    const next = products.filter((p) => p.id !== productId);
    saveLocalProducts(next);
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, KAPENDO_COLLECTIONS.PRODUCTS, productId));
    }
  };

  const seedInitialProductsToFirebase = async (): Promise<number> => {
    saveLocalProducts(initialProducts);
    if (isFirebaseConfigured && db) {
      for (const item of initialProducts) {
        await setDoc(doc(db, KAPENDO_COLLECTIONS.PRODUCTS, item.id), item);
      }
    }
    return initialProducts.length;
  };

  const uploadProductImage = async (
    file: File,
    autoStudioClean = true
  ): Promise<string> => {
    const { blob, dataUrl } = await compressImageClientSide(
      file,
      1200,
      0.88,
      autoStudioClean
    );

    if (isFirebaseConfigured && storage) {
      const safeName = file.name
        .toLowerCase()
        .replace(/[^a-z0-9._-]/g, "-")
        .replace(/-+/g, "-");
      const storagePath = `${KAPENDO_STORAGE_FOLDER}/${Date.now()}-${safeName}`;
      const storageRef = ref(storage, storagePath);
      await uploadBytes(storageRef, blob, { contentType: "image/jpeg" });
      return await getDownloadURL(storageRef);
    }

    // Lokaal zonder Firebase keys: retourneer gecomprimeerde Data-URL zodat u direct kunt testen
    return dataUrl;
  };

  const recordOrder = async (
    orderData: Omit<KapendoOrder, "id" | "createdAt">
  ): Promise<KapendoOrder> => {
    const newOrder: KapendoOrder = {
      ...orderData,
      id: `ord-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    // Verlaag automatisch de voorraad (stockCount) van bestelde producten
    const updatedProducts = products.map((p) => {
      const orderedItem = orderData.items.find((i) => i.id === p.id);
      if (!orderedItem) return p;
      const currentStock = typeof p.stockCount === "number" ? p.stockCount : 25;
      const nextStock = Math.max(0, currentStock - orderedItem.quantity);
      return {
        ...p,
        stockCount: nextStock,
        inStock: nextStock > 0,
      };
    });
    saveLocalProducts(updatedProducts);

    const nextOrders = [newOrder, ...orders];
    saveLocalOrders(nextOrders);

    if (isFirebaseConfigured && db) {
      try {
        const docRef = await addDoc(
          collection(db, KAPENDO_COLLECTIONS.ORDERS),
          newOrder
        );
        newOrder.id = docRef.id;
      } catch (err) {
        console.warn("Kon bestelling niet in Firestore opslaan:", err);
      }
    }

    return newOrder;
  };

  const updateOrderStatus = async (
    orderId: string,
    status: KapendoOrder["status"]
  ) => {
    const next = orders.map((o) => (o.id === orderId ? { ...o, status } : o));
    saveLocalOrders(next);
    const target = next.find((o) => o.id === orderId);
    if (isFirebaseConfigured && db && target) {
      await setDoc(doc(db, KAPENDO_COLLECTIONS.ORDERS, orderId), target);
    }
  };

  const recordQuote = async (
    quoteData: Omit<KapendoQuote, "id" | "createdAt" | "status">
  ): Promise<KapendoQuote> => {
    const newQuote: KapendoQuote = {
      ...quoteData,
      id: `quo-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: "nieuw",
    };

    const nextQuotes = [newQuote, ...quotes];
    saveLocalQuotes(nextQuotes);

    if (isFirebaseConfigured && db) {
      try {
        const docRef = await addDoc(
          collection(db, KAPENDO_COLLECTIONS.QUOTES),
          newQuote
        );
        newQuote.id = docRef.id;
      } catch (err) {
        console.warn("Kon offerte niet in Firestore opslaan:", err);
      }
    }

    return newQuote;
  };

  const updateQuoteStatus = async (
    quoteId: string,
    status: KapendoQuote["status"]
  ) => {
    const next = quotes.map((q) => (q.id === quoteId ? { ...q, status } : q));
    saveLocalQuotes(next);
    const target = next.find((q) => q.id === quoteId);
    if (isFirebaseConfigured && db && target) {
      await setDoc(doc(db, KAPENDO_COLLECTIONS.QUOTES, quoteId), target);
    }
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        orders,
        quotes,
        isLoading,
        isUsingFirebase: isFirebaseConfigured,
        upsertProduct,
        quickUpdateProduct,
        deleteProduct,
        seedInitialProductsToFirebase,
        uploadProductImage,
        recordOrder,
        updateOrderStatus,
        recordQuote,
        updateQuoteStatus,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore moet binnen een StoreProvider gebruikt worden");
  }
  return ctx;
}
