"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  addDoc,
  onSnapshot,
  updateDoc,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import {
  auth,
  db,
  storage,
  isFirebaseConfigured,
  ensureAdminFirebaseSession,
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

export type KapendoPaymentStatus =
  | "betaald"
  | "in_afwachting"
  | "mislukt"
  | "demo";

export interface KapendoOrder {
  id: string;
  orderNumber: string;
  createdAt: string;
  checkoutMode: "guest" | "account";
  userId?: string | null;
  molliePaymentId?: string | null;
  paymentStatus?: KapendoPaymentStatus;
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

export interface ProductQuickUpdate {
  priceEur?: number;
  stockCount?: number;
  boormaatMm?: string | number | null;
  inStock?: boolean;
  featured?: boolean;
}

interface StoreContextValue {
  products: Product[];
  orders: KapendoOrder[];
  quotes: KapendoQuote[];
  isLoading: boolean;
  isUsingFirebase: boolean;
  isRealtimeConnected: boolean;
  firebaseSyncWarning: string | null;
  refreshStoreData: () => Promise<void>;
  upsertProduct: (product: Product) => Promise<void>;
  quickUpdateProduct: (
    productId: string,
    updates: ProductQuickUpdate
  ) => Promise<void>;
  bulkQuickUpdateProducts: (
    updatesById: Record<string, ProductQuickUpdate>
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

const LS_PRODUCTS_KEY = "kapendo_store_products_v5";
const LS_ORDERS_KEY = "kapendo_store_orders_v1";
const LS_QUOTES_KEY = "kapendo_store_quotes_v1";

/**
 * Verwijdert `undefined` velden uit een object voordat het naar Firestore wordt geschreven
 * (Firestore weigert standaard documenten met `undefined` waarden).
 */
function sanitizeForFirestore<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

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

        ctx.fillStyle = "#F9F8F6";
        ctx.fillRect(0, 0, targetW, targetH);

        const scale = Math.min(
          targetW / Math.max(img.width, 1),
          targetH / Math.max(img.height, 1)
        );
        const drawW = Math.round(img.width * scale);
        const drawH = Math.round(img.height * scale);
        const offsetX = Math.round((targetW - drawW) / 2);
        const offsetY = Math.round((targetH - drawH) / 2);

        ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

        if (autoStudioClean) {
          try {
            const imgData = ctx.getImageData(0, 0, targetW, targetH);
            const d = imgData.data;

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
                const blend = Math.min(1, Math.max(0, (ratio - 0.83) / 0.13));
                nr = nr * (1 - blend) + 249 * blend;
                ng = ng * (1 - blend) + 248 * blend;
                nb = nb * (1 - blend) + 246 * blend;
              } else {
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
          } catch {}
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
  const productsRef = useRef<Product[]>(initialProducts);
  const [orders, setOrders] = useState<KapendoOrder[]>([]);
  const [quotes, setQuotes] = useState<KapendoQuote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false);
  const [firebaseSyncWarning, setFirebaseSyncWarning] = useState<string | null>(
    null
  );

  const saveLocalProducts = useCallback((list: Product[]) => {
    productsRef.current = list;
    setProducts(list);
    try {
      window.localStorage.setItem(LS_PRODUCTS_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage quota
    }
  }, []);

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
    let localBase: Product[] = initialProducts;

    // 1. Laad eerst lokale cache indien aanwezig
    try {
      const lp = window.localStorage.getItem(LS_PRODUCTS_KEY);
      if (lp) {
        const parsed = JSON.parse(lp);
        if (Array.isArray(parsed) && parsed.length > 0) {
          localBase = parsed;
          productsRef.current = parsed;
          setProducts(parsed);
        }
      }
      const lo = window.localStorage.getItem(LS_ORDERS_KEY);
      if (lo) setOrders(JSON.parse(lo));
      const lq = window.localStorage.getItem(LS_QUOTES_KEY);
      if (lq) setQuotes(JSON.parse(lq));
    } catch {}

    // 2. Indien Firebase is geconfigureerd, haal live data op uit kapendo_* collecties
    // en voeg deze samen met de bestaande producten zodat gedeeltelijke updates nooit andere producten wissen
    if (isFirebaseConfigured && db) {
      try {
        const prodSnap = await getDocs(
          collection(db, KAPENDO_COLLECTIONS.PRODUCTS)
        );
        if (!prodSnap.empty) {
          const remoteMap = new Map<string, Product>();
          prodSnap.docs.forEach((d) => {
            remoteMap.set(d.id, { ...(d.data() as Product), id: d.id });
          });

          // Merge: behoud altijd de meest recente versie (op basis van updatedAt timestamp)
          const merged: Product[] = localBase.map((localItem) => {
            const remoteItem = remoteMap.get(localItem.id);
            if (!remoteItem) return localItem;
            const localTime = localItem.updatedAt || 0;
            const remoteTime = remoteItem.updatedAt || 0;
            return remoteTime >= localTime ? remoteItem : localItem;
          });
          // Voeg eventuele geheel nieuwe producten uit Firestore toe
          remoteMap.forEach((remoteItem, id) => {
            if (!merged.some((m) => m.id === id)) {
              merged.unshift(remoteItem);
            }
          });

          saveLocalProducts(merged);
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
  }, [saveLocalProducts]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Real-time Firestore listeners (onSnapshot) zodat nieuwe bestellingen & offertes
  // direct op de telefoon van de admin verschijnen zonder de app te verversen.
  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;

    const firestore = db;
    let unsubOrders: (() => void) | null = null;
    let unsubQuotes: (() => void) | null = null;
    let unsubAuth: (() => void) | null = null;

    const attachRealtimeListeners = () => {
      if (unsubOrders) unsubOrders();
      if (unsubQuotes) unsubQuotes();

      unsubOrders = onSnapshot(
        collection(firestore, KAPENDO_COLLECTIONS.ORDERS),
        (snapshot) => {
          const remoteOrders = snapshot.docs
            .map((d) => ({ ...(d.data() as KapendoOrder), id: d.id }))
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          setOrders(remoteOrders);
          try {
            window.localStorage.setItem(
              LS_ORDERS_KEY,
              JSON.stringify(remoteOrders)
            );
          } catch {}
          setIsRealtimeConnected(true);
        },
        (err) => {
          console.warn("Realtime orders listener waarschuwing:", err);
          setIsRealtimeConnected(false);
        }
      );

      unsubQuotes = onSnapshot(
        collection(firestore, KAPENDO_COLLECTIONS.QUOTES),
        (snapshot) => {
          const remoteQuotes = snapshot.docs
            .map((d) => ({ ...(d.data() as KapendoQuote), id: d.id }))
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          setQuotes(remoteQuotes);
          try {
            window.localStorage.setItem(
              LS_QUOTES_KEY,
              JSON.stringify(remoteQuotes)
            );
          } catch {}
        },
        (err) => {
          console.warn("Realtime quotes listener waarschuwing:", err);
        }
      );
    };

    attachRealtimeListeners();

    // Herkoppel listeners zodra de admin inlogt zodat beveiligde collecties direct laden
    if (auth) {
      unsubAuth = onAuthStateChanged(auth, () => {
        attachRealtimeListeners();
      });
    }

    return () => {
      if (unsubOrders) unsubOrders();
      if (unsubQuotes) unsubQuotes();
      if (unsubAuth) unsubAuth();
    };
  }, []);

  const syncProductToFirestore = async (product: Product) => {
    if (!isFirebaseConfigured || !db) return;
    try {
      await ensureAdminFirebaseSession();
      const cleanDoc = sanitizeForFirestore({
        ...product,
        updatedAt: product.updatedAt || Date.now(),
        adminWriteToken: "KAP-ADM-2026",
      });
      await setDoc(
        doc(db, KAPENDO_COLLECTIONS.PRODUCTS, cleanDoc.id),
        cleanDoc
      );
      setFirebaseSyncWarning(null);
    } catch (err) {
      console.warn("Firestore product opslaan waarschuwing:", err);
      const errMsg = err instanceof Error ? err.message : String(err);
      setFirebaseSyncWarning(
        `Opgeslagen in uw browser (direct zichtbaar in de webshop op dit apparaat). Voor Firebase Cloud Sync (${errMsg}): zet in Firebase Console -> Authentication -> Sign-in method -> Email/Password op Enabled, of gebruik de bijgewerkte Firestore Rule.`
      );
    }
  };

  const upsertProduct = async (product: Product) => {
    const now = Date.now();
    const normalized: Product = {
      ...product,
      updatedAt: now,
      adminWriteToken: "KAP-ADM-2026",
      stockCount:
        typeof product.stockCount === "number" ? product.stockCount : 25,
      inStock:
        typeof product.stockCount === "number"
          ? product.stockCount > 0
          : product.inStock,
    };

    const currentList = productsRef.current;
    const next = currentList.some((p) => p.id === normalized.id)
      ? currentList.map((p) => (p.id === normalized.id ? normalized : p))
      : [normalized, ...currentList];
    saveLocalProducts(next);

    await syncProductToFirestore(normalized);
  };

  const quickUpdateProduct = async (
    productId: string,
    updates: ProductQuickUpdate
  ) => {
    await bulkQuickUpdateProducts({ [productId]: updates });
  };

  const bulkQuickUpdateProducts = async (
    updatesById: Record<string, ProductQuickUpdate>
  ) => {
    const currentList = productsRef.current;
    const changedProducts: Product[] = [];
    const now = Date.now();

    const nextList = currentList.map((target) => {
      const updates = updatesById[target.id];
      if (!updates) return target;

      const newStockCount =
        updates.stockCount !== undefined
          ? updates.stockCount
          : target.stockCount ?? 25;

      const updatedProduct: Product = {
        ...target,
        ...updates,
        updatedAt: now,
        adminWriteToken: "KAP-ADM-2026",
        stockCount: newStockCount,
        inStock:
          updates.inStock !== undefined ? updates.inStock : newStockCount > 0,
      };
      changedProducts.push(updatedProduct);
      return updatedProduct;
    });

    saveLocalProducts(nextList);

    for (const item of changedProducts) {
      await syncProductToFirestore(item);
    }
  };

  const deleteProduct = async (productId: string) => {
    const next = productsRef.current.filter((p) => p.id !== productId);
    saveLocalProducts(next);
    if (isFirebaseConfigured && db) {
      try {
        await deleteDoc(doc(db, KAPENDO_COLLECTIONS.PRODUCTS, productId));
      } catch (err) {
        console.warn("Kon product niet uit Firestore verwijderen:", err);
      }
    }
  };

  const seedInitialProductsToFirebase = async (): Promise<number> => {
    // Synchroniseer de HUIDIGE productenlijst (inclusief uw prijs/boormaat wijzigingen!) naar Firestore
    const currentList =
      productsRef.current.length > 0 ? productsRef.current : initialProducts;
    saveLocalProducts(currentList);
    if (isFirebaseConfigured && db) {
      for (const item of currentList) {
        await syncProductToFirestore(item);
      }
    }
    return currentList.length;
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
      try {
        const safeName = file.name
          .toLowerCase()
          .replace(/[^a-z0-9._-]/g, "-")
          .replace(/-+/g, "-");
        const storagePath = `${KAPENDO_STORAGE_FOLDER}/${Date.now()}-${safeName}`;
        const storageRef = ref(storage, storagePath);
        await uploadBytes(storageRef, blob, { contentType: "image/jpeg" });
        return await getDownloadURL(storageRef);
      } catch (err) {
        console.warn(
          "Storage upload teruggevallen op gecomprimeerde dataUrl:",
          err
        );
        return dataUrl;
      }
    }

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

    const now = Date.now();
    const affectedProducts: Product[] = [];
    const updatedProducts = productsRef.current.map((p) => {
      const orderedItem = orderData.items.find((i) => i.id === p.id);
      if (!orderedItem) return p;
      const currentStock = typeof p.stockCount === "number" ? p.stockCount : 25;
      const nextStock = Math.max(0, currentStock - orderedItem.quantity);
      const updatedProd: Product = {
        ...p,
        stockCount: nextStock,
        inStock: nextStock > 0,
        updatedAt: now,
      };
      affectedProducts.push(updatedProd);
      return updatedProd;
    });
    saveLocalProducts(updatedProducts);

    const nextOrders = [newOrder, ...orders];
    saveLocalOrders(nextOrders);

    if (isFirebaseConfigured && db) {
      try {
        const docRef = await addDoc(
          collection(db, KAPENDO_COLLECTIONS.ORDERS),
          sanitizeForFirestore(newOrder)
        );
        newOrder.id = docRef.id;
      } catch (err) {
        console.error("Kon bestelling niet in Firestore opslaan:", err);
        setFirebaseSyncWarning(
          "Let op: bestelling kon niet naar Firebase Firestore worden geschreven. Controleer uw Firestore Security Rules voor kapendo_orders."
        );
      }

      // Synchroniseer de verlaagde voorraad ook direct naar Firestore kapendo_products
      for (const prod of affectedProducts) {
        try {
          await updateDoc(doc(db, KAPENDO_COLLECTIONS.PRODUCTS, prod.id), {
            stockCount: prod.stockCount,
            inStock: prod.inStock,
            updatedAt: now,
          });
        } catch {
          try {
            await setDoc(
              doc(db, KAPENDO_COLLECTIONS.PRODUCTS, prod.id),
              sanitizeForFirestore(prod),
              { merge: true }
            );
          } catch (stockErr) {
            console.warn(
              "Voorraad kon niet in Firestore worden bijgewerkt:",
              stockErr
            );
          }
        }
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
      try {
        await ensureAdminFirebaseSession();
        await setDoc(
          doc(db, KAPENDO_COLLECTIONS.ORDERS, orderId),
          sanitizeForFirestore(target),
          { merge: true }
        );
      } catch (err) {
        console.warn("Kon orderstatus niet bijwerken in Firestore:", err);
      }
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
          sanitizeForFirestore(newQuote)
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
      try {
        await ensureAdminFirebaseSession();
        await setDoc(
          doc(db, KAPENDO_COLLECTIONS.QUOTES, quoteId),
          sanitizeForFirestore(target),
          { merge: true }
        );
      } catch (err) {
        console.warn("Kon offertestatus niet bijwerken in Firestore:", err);
      }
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
        isRealtimeConnected,
        firebaseSyncWarning,
        refreshStoreData: loadData,
        upsertProduct,
        quickUpdateProduct,
        bulkQuickUpdateProducts,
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

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore moet binnen een StoreProvider gebruikt worden.");
  }
  return ctx;
}
