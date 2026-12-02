"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Package,
  PlusCircle,
  ShoppingBag,
  FileText,
  Save,
  Trash2,
  Upload,
  Camera,
  Sparkles,
  Smartphone,
  Plus,
  Minus,
  CheckCircle2,
  Database,
  LogOut,
  AlertCircle,
  ExternalLink,
  X,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { formatEur } from "@/context/CartContext";
import { Product, ProductCategory } from "@/data/products";
import { SafeProductImage } from "@/components/SafeProductImage";
import {
  KAPENDO_COLLECTIONS,
  KAPENDO_STORAGE_FOLDER,
} from "@/lib/firebase";

const CATEGORIES: ProductCategory[] = [
  "Keukengrepen",
  "Komgrepen",
  "Scharnieren",
];

// Preset afbeeldingen uit public/images/products/studio/ voor snelle selectie
const STUDIO_IMAGE_PRESETS = [
  {
    label: "Nikkel & Goud Greep (Studio 1)",
    path: "/images/products/studio/greep-nikkel-goud-studio-1.jpg",
  },
  {
    label: "Nikkel & Goud Greep (Op Kast)",
    path: "/images/products/studio/greep-nikkel-goud-kast-donker.jpg",
  },
  {
    label: "Komgreep Antiek Messing (Studio)",
    path: "/images/products/studio/komgreep-antiek-messing-studio.jpg",
  },
  {
    label: "Komgreep Antiek Messing (Op Eiken Lade)",
    path: "/images/products/studio/komgreep-antiek-messing-kast-eiken.jpg",
  },
  {
    label: "Houtmozaïek Greep (Studio)",
    path: "/images/products/studio/greep-hout-mozaiek-voor.jpg",
  },
  {
    label: "Houtmozaïek Greep (Op Shaker Lade)",
    path: "/images/products/studio/greep-hout-mozaiek-kast.jpg",
  },
  {
    label: "Mat Zwarte Greep (Studio)",
    path: "/images/products/studio/greep-mat-zwart-schuin.jpg",
  },
  {
    label: "Chroom Golfgreep (Studio)",
    path: "/images/products/studio/greep-chroom-golf-studio.jpg",
  },
  {
    label: "Scharnier 110° Volledige Opdek",
    path: "/images/products/studio/scharnier-opdek-boven.jpg",
  },
  {
    label: "Scharnier 110° Halve Opdek",
    path: "/images/products/studio/scharnier-halfopdek-boven.jpg",
  },
  {
    label: "Scharnier 110° Inliggend",
    path: "/images/products/studio/scharnier-inliggend-zijkant.jpg",
  },
  {
    label: "Groothoekscharnier 155°",
    path: "/images/products/studio/scharnier-groothoek-open.jpg",
  },
];

export default function AdminDashboardPage() {
  const { user, isLoading: authLoading, signIn, signOut } = useAuth();
  const {
    products,
    orders,
    quotes,
    isUsingFirebase,
    isRealtimeConnected,
    firebaseSyncWarning,
    refreshStoreData,
    quickUpdateProduct,
    bulkQuickUpdateProducts,
    upsertProduct,
    deleteProduct,
    seedInitialProductsToFirebase,
    uploadProductImage,
    updateOrderStatus,
    updateQuoteStatus,
  } = useStore();

  const [activeTab, setActiveTab] = useState<
    "products" | "add" | "orders" | "quotes"
  >("products");
  const [showPwaGuide, setShowPwaGuide] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const newOrdersCount = orders.filter((o) => o.status === "nieuw").length;

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await refreshStoreData();
    window.setTimeout(() => setIsRefreshing(false), 500);
  };

  // Admin Login Form State
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  // Quick-Edit Draft State per product ID
  const [drafts, setDrafts] = useState<
    Record<
      string,
      {
        priceEur: string;
        stockCount: string;
        boormaatMm: string;
        featured: boolean;
      }
    >
  >({});
  const [savedBadgeId, setSavedBadgeId] = useState<string | null>(null);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);

  // New Product Form State
  const [newName, setNewName] = useState("");
  const [newSku, setNewSku] = useState("");
  const [newCategory, setNewCategory] =
    useState<ProductCategory>("Keukengrepen");
  const [newFinish, setNewFinish] = useState("");
  const [newMaterial, setNewMaterial] = useState("Massief metaal");
  const [newPrice, setNewPrice] = useState("12.95");
  const [newStock, setNewStock] = useState("25");
  const [newBoormaat, setNewBoormaat] = useState("");
  const [newShortDesc, setNewShortDesc] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newFasteners, setNewFasteners] = useState(
    "Inclusief 2x M4 montageschroeven (25 mm)"
  );
  const [newFeatured, setNewFeatured] = useState(false);
  const [newImages, setNewImages] = useState<string[]>([]);
  const [autoStudioEnhance, setAutoStudioEnhance] = useState(true);
  const [isUploadingImg, setIsUploadingImg] = useState(false);
  const [addSuccessMsg, setAddSuccessMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    try {
      const profile = await signIn(loginEmail, loginPass);
      if (!profile.isAdmin) {
        setLoginError(
          "Dit e-mailadres heeft geen beheerdersrechten. Log in met uw Kapendo beheerdersaccount."
        );
      }
    } catch (err) {
      setLoginError(
        err instanceof Error
          ? err.message
          : "Inloggen mislukt. Controleer uw gegevens."
      );
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-stone-600">
        Kapendo App laden...
      </div>
    );
  }

  // Niet ingelogd of geen admin -> Toon Admin Login Scherm
  if (!user || !user.isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-12 lg:py-24">
        <div className="bg-white rounded-2xl border border-stone-200 p-7 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-kapendo-charcoal text-kapendo-goldLight flex items-center justify-center font-serif font-bold text-2xl shadow-sm">
              K
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-kapendo-emerald">
                Kapendo Mobile &amp; Web Admin
              </span>
              <h1 className="font-serif text-2xl font-bold text-stone-900">
                Beheerder Inloggen
              </h1>
            </div>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-email"
                className="text-sm font-semibold text-stone-900"
              >
                Beheerder E-mailadres
              </label>
              <input
                type="email"
                id="admin-email"
                required
                autoComplete="username"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="Beheerder e-mail"
                className="form-input w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-pass"
                className="text-sm font-semibold text-stone-900"
              >
                Wachtwoord
              </label>
              <input
                type="password"
                id="admin-pass"
                required
                autoComplete="current-password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="Voer uw wachtwoord in"
                className="form-input w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            {loginError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-kapendo-charcoal hover:bg-kapendo-forest text-white font-bold text-sm transition-colors shadow-sm"
            >
              Inloggen op Kapendo App
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Helper om draft waarde van een rij op te halen
  const getRowValues = (p: Product) => {
    const d = drafts[p.id];
    return {
      priceEur: d ? d.priceEur : String(p.priceEur),
      stockCount: d ? d.stockCount : String(p.stockCount ?? 25),
      boormaatMm: d
        ? d.boormaatMm
        : p.boormaatMm !== null && p.boormaatMm !== undefined
        ? String(p.boormaatMm)
        : "",
      featured: d ? d.featured : Boolean(p.featured),
    };
  };

  const handleRowChange = (
    p: Product,
    field: "priceEur" | "stockCount" | "boormaatMm" | "featured",
    value: string | boolean
  ) => {
    const current = getRowValues(p);
    setDrafts((prev) => ({
      ...prev,
      [p.id]: {
        ...current,
        [field]: value,
      },
    }));
  };

  const parseRowDraft = (
    p: Product,
    vals: {
      priceEur: string;
      stockCount: string;
      boormaatMm: string;
      featured: boolean;
    }
  ) => {
    const parsedPrice = parseFloat(String(vals.priceEur).replace(",", "."));
    const parsedStock = parseInt(String(vals.stockCount), 10);
    const cleanBoormaat = String(vals.boormaatMm).trim();
    const numericBoormaat =
      /^\d+$/.test(cleanBoormaat) ? Number(cleanBoormaat) : cleanBoormaat;

    return {
      priceEur: isNaN(parsedPrice) ? p.priceEur : parsedPrice,
      stockCount: isNaN(parsedStock) ? 0 : Math.max(0, parsedStock),
      boormaatMm: cleanBoormaat === "" ? null : numericBoormaat,
      featured: vals.featured,
    };
  };

  // Sla zowel de aangeklikte rij ALS eventuele andere gewijzigde rijen in één keer op!
  const handleSaveRow = async (p: Product) => {
    const updatesById: Record<
      string,
      {
        priceEur?: number;
        stockCount?: number;
        boormaatMm?: string | number | null;
        featured?: boolean;
      }
    > = {};

    // Neem de aangeklikte rij op
    updatesById[p.id] = parseRowDraft(p, getRowValues(p));

    // Neem ook alle andere rijen op waar de gebruiker iets heeft ingevuld in `drafts`
    Object.keys(drafts).forEach((draftProdId) => {
      const targetProd = products.find((item) => item.id === draftProdId);
      if (targetProd) {
        updatesById[draftProdId] = parseRowDraft(
          targetProd,
          getRowValues(targetProd)
        );
      }
    });

    await bulkQuickUpdateProducts(updatesById);

    // Maak drafts leeg zodat de velden direct de opgeslagen productstatus tonen
    setDrafts({});
    setSavedBadgeId(p.id);
    setSeedMessage("Alle ingevulde productwijzigingen zijn opgeslagen!");
    window.setTimeout(() => {
      setSavedBadgeId(null);
      setSeedMessage(null);
    }, 2500);
  };

  const handleSaveAllRows = async () => {
    const updatesById: Record<
      string,
      {
        priceEur?: number;
        stockCount?: number;
        boormaatMm?: string | number | null;
        featured?: boolean;
      }
    > = {};

    products.forEach((p) => {
      updatesById[p.id] = parseRowDraft(p, getRowValues(p));
    });

    await bulkQuickUpdateProducts(updatesById);
    setDrafts({});
    setSeedMessage(
      `Alle ${products.length} producten en maatvoeringen zijn succesvol opgeslagen!`
    );
    window.setTimeout(() => setSeedMessage(null), 3500);
  };

  const handleOneTapStockDelta = async (p: Product, delta: number) => {
    const vals = getRowValues(p);
    const currentStock = parseInt(vals.stockCount, 10) || 0;
    const nextStock = Math.max(0, currentStock + delta);
    handleRowChange(p, "stockCount", String(nextStock));
    await quickUpdateProduct(p.id, {
      stockCount: nextStock,
    });
    setSavedBadgeId(p.id);
    window.setTimeout(() => setSavedBadgeId(null), 1200);
  };

  const handleSeedProducts = async () => {
    // Sla eerst alle openstaande wijzigingen in de tabel op voordat er naar Firebase wordt gesynchroniseerd
    await handleSaveAllRows();
    const count = await seedInitialProductsToFirebase();
    setSeedMessage(
      `Alle ${count} producten (inclusief uw wijzigingen) zijn opgeslagen en gesynchroniseerd naar ${
        isUsingFirebase
          ? `Firestore (${KAPENDO_COLLECTIONS.PRODUCTS})`
          : "uw lokale opslag"
      }.`
    );
    window.setTimeout(() => setSeedMessage(null), 4000);
  };

  const handleImageFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingImg(true);
    try {
      const uploadedUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const url = await uploadProductImage(files[i], autoStudioEnhance);
        uploadedUrls.push(url);
      }
      setNewImages((prev) => [...prev, ...uploadedUrls]);
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Afbeelding uploaden mislukt."
      );
    } finally {
      setIsUploadingImg(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
      if (cameraInputRef.current) cameraInputRef.current.value = "";
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = newName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const priceNum = parseFloat(newPrice.replace(",", ".")) || 12.95;
    const stockNum = Math.max(0, parseInt(newStock, 10) || 0);

    const newProd: Product = {
      id: `kap-${Date.now().toString().slice(-5)}`,
      slug: `${slug}-${Date.now().toString().slice(-3)}`,
      sku: newSku.trim() || `KAP-${Date.now().toString().slice(-4)}`,
      name: newName.trim(),
      shortDescription:
        newShortDesc.trim() || `${newName.trim()} (${newFinish.trim()})`,
      description:
        newDesc.trim() ||
        newShortDesc.trim() ||
        `Hoogwaardig meubelbeslag van Kapendo.nl in de afwerking ${newFinish}.`,
      category: newCategory,
      finish: newFinish.trim() || "Geborsteld metaal",
      material: newMaterial.trim() || "Massief metaal",
      priceEur: priceNum,
      stockCount: stockNum,
      inStock: stockNum > 0,
      featured: newFeatured,
      boormaatMm: newBoormaat.trim() === "" ? null : newBoormaat.trim(),
      images:
        newImages.length > 0
          ? newImages
          : ["/images/products/studio/greep-nikkel-goud-studio-1.jpg"],
      includedFasteners: newFasteners.trim(),
    };

    await upsertProduct(newProd);
    setAddSuccessMsg(`Product "${newProd.name}" is direct gepubliceerd!`);
    setNewName("");
    setNewSku("");
    setNewFinish("");
    setNewBoormaat("");
    setNewShortDesc("");
    setNewDesc("");
    setNewImages([]);
    window.setTimeout(() => {
      setAddSuccessMsg(null);
      setActiveTab("products");
    }, 1400);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 pb-28 md:pb-12">
      {/* Woo-Style Mobile & Desktop App Header */}
      <div className="bg-kapendo-charcoal text-white rounded-2xl p-5 sm:p-7 mb-6 border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1">
          <div className="inline-flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-kapendo-goldLight">
            <ShieldCheck className="w-4 h-4" />
            <span>Kapendo Woo-Mobile App</span>
            <span className="px-2 py-0.5 rounded bg-white/10 text-[11px] font-mono">
              {isUsingFirebase
                ? `Firebase (${KAPENDO_STORAGE_FOLDER}/)`
                : "Lokaal & Klaar voor Firebase"}
            </span>
            {isRealtimeConnected && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Live
              </span>
            )}
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold">
            Snel Producten, Voorraad &amp; Orders
          </h1>
          <p className="text-xs sm:text-sm text-stone-300">
            Fotografeer direct met uw telefooncamera, pas voorraad met één tik
            aan en beheer bestellingen.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleManualRefresh}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white border border-white/15 transition-colors"
            title="Ververs bestellingen en producten"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`}
            />
            <span>Vernieuwen</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPwaGuide((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-kapendo-emerald/40 hover:bg-kapendo-emerald/60 text-xs font-bold text-white border border-kapendo-gold/40 transition-colors"
          >
            <Smartphone className="w-4 h-4 text-kapendo-goldLight" />
            <span>Installeer op Telefoon</span>
          </button>

          <button
            type="button"
            onClick={handleSeedProducts}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-kapendo-goldLight border border-white/15 transition-colors"
          >
            <Database className="w-3.5 h-3.5" />
            <span>Sync 10 Producten</span>
          </button>

          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-kapendo-gold text-kapendo-charcoal text-xs font-bold hover:bg-kapendo-goldLight transition-colors"
          >
            <span>Webshop</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-red-950/60 hover:bg-red-900/70 text-red-200 text-xs font-semibold border border-red-800/40 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Uitloggen</span>
          </button>
        </div>
      </div>

      {/* Uitlegkaart voor installatie als Mobiele App (zoals Woo) */}
      {showPwaGuide && (
        <div className="mb-6 bg-white rounded-2xl border-2 border-kapendo-gold p-5 shadow-md space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-stone-900 flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-kapendo-emerald" />
              <span>
                Kapendo Beheer als App op uw iPhone of Android zetten (zoals
                WooCommerce)
              </span>
            </h2>
            <button
              type="button"
              onClick={() => setShowPwaGuide(false)}
              className="p-1 text-stone-400 hover:text-stone-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-stone-700">
            <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-1">
              <p className="font-bold text-stone-900">Op iPhone (Safari):</p>
              <p>
                1. Open <strong>kapendo.nl/admin</strong> in Safari op uw
                iPhone.
                <br />
                2. Tik onderaan op het <strong>Deel-icoon</strong> (vierkantje
                met pijltje omhoog).
                <br />
                3. Kies <strong>&ldquo;Zet op beginscherm&rdquo;</strong> (Ana
                Ekrana Ekle).
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-1">
              <p className="font-bold text-stone-900">Op Android (Chrome):</p>
              <p>
                1. Open <strong>kapendo.nl/admin</strong> in Chrome.
                <br />
                2. Tik rechtsboven op het menu (3 puntjes).
                <br />
                3. Kies <strong>&ldquo;App installeren&rdquo;</strong> of{" "}
                <strong>&ldquo;Toevoegen aan startscherm&rdquo;</strong>.
              </p>
            </div>
          </div>
        </div>
      )}

      {seedMessage && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-kapendo-emerald shrink-0" />
          <span>{seedMessage}</span>
        </div>
      )}

      {firebaseSyncWarning && (
        <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-amber-700 shrink-0" />
          <span>{firebaseSyncWarning}</span>
        </div>
      )}

      {/* Desktop Navigatie Tabs */}
      <div className="hidden md:flex flex-wrap gap-2 mb-8 border-b border-stone-200 pb-4">
        <button
          type="button"
          onClick={() => setActiveTab("products")}
          className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition-all ${
            activeTab === "products"
              ? "bg-kapendo-charcoal text-kapendo-goldLight shadow-sm"
              : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-100"
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Voorraad &amp; Prijzen ({products.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("add")}
          className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition-all ${
            activeTab === "add"
              ? "bg-kapendo-charcoal text-kapendo-goldLight shadow-sm"
              : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-100"
          }`}
        >
          <Camera className="w-4 h-4" />
          <span>+ Nieuw Product &amp; Camera</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition-all ${
            activeTab === "orders"
              ? "bg-kapendo-charcoal text-kapendo-goldLight shadow-sm"
              : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-100"
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Bestellingen ({orders.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("quotes")}
          className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition-all ${
            activeTab === "quotes"
              ? "bg-kapendo-charcoal text-kapendo-goldLight shadow-sm"
              : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-100"
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Keuken Offertes ({quotes.length})</span>
        </button>
      </div>

      {/* TAB 1: SNEL VOORRAAD & PRIJZEN (Mobiele Woo-Kaarten + Desktop Tabel) */}
      {activeTab === "products" && (
        <div className="space-y-4">
          {/* Mobiele Woo-stijl Productkaarten met 1-tik +/- voorraad */}
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {products.map((product) => {
              const row = getRowValues(product);
              const isSaved = savedBadgeId === product.id;

              return (
                <div
                  key={product.id}
                  className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-stone-200 shrink-0 bg-stone-100">
                      <SafeProductImage
                        src={product.images[0] || ""}
                        alt={product.name}
                        className="w-full h-full"
                        imgClassName="object-contain p-1"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[11px] font-bold uppercase text-kapendo-emerald">
                        {product.category} &bull; {product.sku}
                      </span>
                      <h3 className="font-serif font-bold text-stone-900 text-base truncate">
                        {product.name}
                      </h3>
                      <span className="text-xs text-stone-500">
                        {product.finish}
                      </span>
                    </div>
                  </div>

                  {/* Snel Prijs & Voorraad +/- knoppen voor telefoon */}
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-stone-100">
                    <div>
                      <label className="text-[11px] font-bold uppercase text-stone-500 block mb-1">
                        Prijs (€ incl.)
                      </label>
                      <input
                        type="number"
                        step="0.05"
                        value={row.priceEur}
                        onChange={(e) =>
                          handleRowChange(product, "priceEur", e.target.value)
                        }
                        className="w-full rounded-xl border border-stone-300 px-3 py-2 text-base font-bold text-stone-900"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold uppercase text-stone-500 block mb-1">
                        Voorraad (stuks)
                      </label>
                      <div className="flex items-center justify-between border border-stone-300 rounded-xl bg-stone-50 px-1 py-1">
                        <button
                          type="button"
                          onClick={() => handleOneTapStockDelta(product, -1)}
                          className="p-2 rounded-lg bg-white border border-stone-200 text-stone-800 active:bg-stone-200"
                          aria-label="Voorraad -1"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <input
                          type="number"
                          value={row.stockCount}
                          onChange={(e) =>
                            handleRowChange(
                              product,
                              "stockCount",
                              e.target.value
                            )
                          }
                          className="w-12 text-center bg-transparent font-bold text-base text-stone-900 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleOneTapStockDelta(product, 1)}
                          className="p-2 rounded-lg bg-white border border-stone-200 text-stone-800 active:bg-stone-200"
                          aria-label="Voorraad +1"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      placeholder="Boormaat (bijv. 128 mm)"
                      value={row.boormaatMm}
                      onChange={(e) =>
                        handleRowChange(product, "boormaatMm", e.target.value)
                      }
                      className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-xs text-stone-900"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveRow(product)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold ${
                        isSaved
                          ? "bg-kapendo-emerald text-white"
                          : "bg-kapendo-charcoal text-white"
                      }`}
                    >
                      {isSaved ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-kapendo-goldLight" />
                          <span>Opgeslagen</span>
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4 text-kapendo-goldLight" />
                          <span>Opslaan</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Quick-Edit Tabel */}
          <div className="hidden md:block bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-stone-100 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-stone-900">
                  Producten Snel Bewerken (Quick-Edit)
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Wijzig direct de prijs (€), het aantal op voorraad of de
                  boormaat (mm) en klik op <strong>Opslaan</strong>.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleSaveAllRows}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-kapendo-charcoal text-white text-xs font-bold hover:bg-kapendo-forest transition-colors shadow-sm"
                >
                  <Save className="w-4 h-4 text-kapendo-goldLight" />
                  <span>Alle Wijzigingen Opslaan</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("add")}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-kapendo-emerald text-white text-xs font-bold hover:bg-kapendo-forest transition-colors"
                >
                  <Camera className="w-4 h-4" />
                  <span>+ Nieuw Product Fotograferen / Toevoegen</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-stone-50 border-b border-stone-200 text-xs font-bold uppercase tracking-wider text-stone-600">
                    <th className="py-3.5 px-4">Product</th>
                    <th className="py-3.5 px-3">Categorie</th>
                    <th className="py-3.5 px-3 w-32">Prijs (€ incl.)</th>
                    <th className="py-3.5 px-3 w-40">Voorraad (st.)</th>
                    <th className="py-3.5 px-3 w-48">Boormaat (bijv. 128)</th>
                    <th className="py-3.5 px-3 text-center">Homepagina</th>
                    <th className="py-3.5 px-4 text-right">Actie</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {products.map((product) => {
                    const row = getRowValues(product);
                    const isSaved = savedBadgeId === product.id;

                    return (
                      <tr
                        key={product.id}
                        className="hover:bg-stone-50/80 transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="relative w-14 h-12 rounded-lg overflow-hidden border border-stone-200 shrink-0 bg-stone-100">
                              <SafeProductImage
                                src={product.images[0] || ""}
                                alt={product.name}
                                className="w-full h-full"
                                imgClassName="object-contain p-1"
                              />
                            </div>
                            <div className="min-w-0">
                              <Link
                                href={`/shop/${product.slug}`}
                                className="font-bold text-stone-900 hover:underline block truncate max-w-xs"
                              >
                                {product.name}
                              </Link>
                              <span className="text-xs font-mono text-stone-500">
                                {product.sku} &bull; {product.finish}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-3">
                          <span className="px-2.5 py-1 rounded-md bg-stone-100 text-stone-700 text-xs font-medium">
                            {product.category}
                          </span>
                        </td>

                        <td className="py-3.5 px-3">
                          <input
                            type="number"
                            step="0.05"
                            min="0"
                            aria-label={`Prijs voor ${product.name}`}
                            value={row.priceEur}
                            onChange={(e) =>
                              handleRowChange(
                                product,
                                "priceEur",
                                e.target.value
                              )
                            }
                            className="w-24 rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm font-bold text-stone-900"
                          />
                        </td>

                        <td className="py-3.5 px-3">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                handleOneTapStockDelta(product, -1)
                              }
                              className="p-1.5 rounded-lg border border-stone-300 hover:bg-stone-100 text-stone-700"
                              title="-1 voorraad"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <input
                              type="number"
                              step="1"
                              min="0"
                              aria-label={`Voorraad voor ${product.name}`}
                              value={row.stockCount}
                              onChange={(e) =>
                                handleRowChange(
                                  product,
                                  "stockCount",
                                  e.target.value
                                )
                              }
                              className={`w-16 text-center rounded-lg border px-2 py-1.5 text-sm font-bold ${
                                Number(row.stockCount) === 0
                                  ? "border-red-300 bg-red-50 text-red-800"
                                  : "border-stone-300 text-stone-900"
                              }`}
                            />
                            <button
                              type="button"
                              onClick={() => handleOneTapStockDelta(product, 1)}
                              className="p-1.5 rounded-lg border border-stone-300 hover:bg-stone-100 text-stone-700"
                              title="+1 voorraad"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>

                        <td className="py-3.5 px-3">
                          <input
                            type="text"
                            placeholder="Volgt binnenkort"
                            aria-label={`Boormaat voor ${product.name}`}
                            value={row.boormaatMm}
                            onChange={(e) =>
                              handleRowChange(
                                product,
                                "boormaatMm",
                                e.target.value
                              )
                            }
                            className="w-44 rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs text-stone-900 placeholder:text-stone-400"
                          />
                        </td>

                        <td className="py-3.5 px-3 text-center">
                          <input
                            type="checkbox"
                            aria-label={`Toon ${product.name} op homepagina`}
                            checked={row.featured}
                            onChange={(e) =>
                              handleRowChange(
                                product,
                                "featured",
                                e.target.checked
                              )
                            }
                            className="w-4 h-4 accent-kapendo-emerald cursor-pointer"
                          />
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleSaveRow(product)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                                isSaved
                                  ? "bg-kapendo-emerald text-white"
                                  : "bg-kapendo-charcoal hover:bg-kapendo-forest text-white"
                              }`}
                            >
                              {isSaved ? (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5 text-kapendo-goldLight" />
                                  <span>Opgeslagen</span>
                                </>
                              ) : (
                                <>
                                  <Save className="w-3.5 h-3.5 text-kapendo-goldLight" />
                                  <span>Opslaan</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                if (
                                  window.confirm(
                                    `Weet u zeker dat u "${product.name}" wilt verwijderen?`
                                  )
                                ) {
                                  deleteProduct(product.id);
                                }
                              }}
                              aria-label={`Verwijder ${product.name}`}
                              className="p-1.5 rounded-lg text-stone-400 hover:text-red-700 hover:bg-red-50 transition-colors"
                              title="Verwijderen"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: NIEUW PRODUCT & TELEFOONCAMERA MET STUDIO-RETOUCHE */}
      {activeTab === "add" && (
        <form
          onSubmit={handleCreateProduct}
          className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-8 shadow-sm space-y-6 max-w-4xl"
        >
          <div className="border-b border-stone-100 pb-4">
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              Nieuw Product Toevoegen (Camera &amp; Studio-Retouche)
            </h2>
            <p className="text-sm text-stone-600 mt-1">
              Maak direct een foto met uw telefooncamera of kies foto&apos;s uit
              uw galerij. De app verheldert automatisch de achtergrond en slaat
              de foto op in{" "}
              <code className="font-mono text-xs bg-stone-100 px-1.5 py-0.5 rounded">
                {KAPENDO_STORAGE_FOLDER}/
              </code>
              .
            </p>
          </div>

          {/* Woo-Style Camera & Foto Sectie bovenaan voor mobiel gemak */}
          <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <Camera className="w-4 h-4 text-kapendo-emerald" />
                <span>1. Productfoto&apos;s maken of uploaden</span>
              </span>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-kapendo-emerald cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoStudioEnhance}
                  onChange={(e) => setAutoStudioEnhance(e.target.checked)}
                  className="w-4 h-4 accent-kapendo-emerald"
                />
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  Automatische Studio-Achtergrond &amp; Contrast Verbetering
                </span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Directe Telefooncamera Knop */}
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleImageFileUpload}
                className="hidden"
                id="camera-direct-capture"
              />
              <label
                htmlFor="camera-direct-capture"
                className="flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-xl bg-kapendo-gold hover:bg-kapendo-goldLight text-kapendo-charcoal text-xs font-bold cursor-pointer transition-colors shadow-sm"
              >
                <Camera className="w-4 h-4" />
                <span>
                  {isUploadingImg
                    ? "Bezig met studio-filter..."
                    : "Maak Foto met Camera"}
                </span>
              </label>

              {/* Galerij / Computer Upload */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageFileUpload}
                className="hidden"
                id="product-image-upload"
              />
              <label
                htmlFor="product-image-upload"
                className="flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl bg-kapendo-charcoal hover:bg-kapendo-forest text-white text-xs font-bold cursor-pointer transition-colors"
              >
                <Upload className="w-4 h-4 text-kapendo-goldLight" />
                <span>Kies uit Fotogalerij</span>
              </label>

              {/* Bestaande Studiofoto's */}
              <select
                aria-label="Kies bestaande studiofoto"
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) {
                    setNewImages((prev) => [...prev, e.target.value]);
                    e.target.value = "";
                  }
                }}
                className="rounded-xl border border-stone-300 bg-white px-3 py-3 text-xs font-medium text-stone-700"
              >
                <option value="">+ Of kies bestaande studiofoto...</option>
                {STUDIO_IMAGE_PRESETS.map((p) => (
                  <option key={p.path} value={p.path}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            {newImages.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {newImages.map((imgUrl, idx) => (
                  <div
                    key={imgUrl + idx}
                    className="relative aspect-[4/3] rounded-xl border border-stone-200 overflow-hidden bg-white shadow-sm"
                  >
                    <SafeProductImage
                      src={imgUrl}
                      alt={`Upload ${idx + 1}`}
                      className="w-full h-full"
                      imgClassName="object-contain p-2"
                    />
                    <span className="absolute bottom-1 left-1 px-2 py-0.5 rounded bg-kapendo-charcoal/80 text-white text-[10px] font-bold">
                      Foto {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setNewImages((prev) =>
                          prev.filter((_, i) => i !== idx)
                        )
                      }
                      aria-label="Verwijder foto"
                      className="absolute top-1.5 right-1.5 p-1 rounded-full bg-kapendo-charcoal/80 text-white hover:bg-red-700"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label
                htmlFor="new-name"
                className="text-sm font-semibold text-stone-900"
              >
                Productnaam *
              </label>
              <input
                type="text"
                id="new-name"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Bijv. Design Keukengreep Geborsteld Messing 160 mm"
                className="form-input rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="new-category"
                className="text-sm font-semibold text-stone-900"
              >
                Categorie *
              </label>
              <select
                id="new-category"
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(e.target.value as ProductCategory)
                }
                className="form-input rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="new-sku"
                className="text-sm font-semibold text-stone-900"
              >
                Artikelnummer (SKU)
              </label>
              <input
                type="text"
                id="new-sku"
                value={newSku}
                onChange={(e) => setNewSku(e.target.value)}
                placeholder="Automatisch indien leeg"
                className="form-input rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="new-price"
                className="text-sm font-semibold text-stone-900"
              >
                Prijs in € (incl. 21% btw) *
              </label>
              <input
                type="number"
                step="0.05"
                min="0"
                id="new-price"
                required
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="form-input rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm font-bold"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="new-stock"
                className="text-sm font-semibold text-stone-900"
              >
                Aantal op voorraad (stuks) *
              </label>
              <input
                type="number"
                step="1"
                min="0"
                id="new-stock"
                required
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                className="form-input rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm font-bold"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="new-finish"
                className="text-sm font-semibold text-stone-900"
              >
                Kleur / Afwerking *
              </label>
              <input
                type="text"
                id="new-finish"
                required
                value={newFinish}
                onChange={(e) => setNewFinish(e.target.value)}
                placeholder="Bijv. Mat zwart, Geborsteld nikkel, Antiek brons"
                className="form-input rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="new-boormaat"
                className="text-sm font-semibold text-stone-900"
              >
                Boormaat / Hart-op-hart (optioneel)
              </label>
              <input
                type="text"
                id="new-boormaat"
                value={newBoormaat}
                onChange={(e) => setNewBoormaat(e.target.value)}
                placeholder="Bijv. 128 mm (laat leeg voor 'Maatvoering volgt')"
                className="form-input rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="new-short"
              className="text-sm font-semibold text-stone-900"
            >
              Korte samenvatting (voor op de productkaart) *
            </label>
            <input
              type="text"
              id="new-short"
              required
              value={newShortDesc}
              onChange={(e) => setNewShortDesc(e.target.value)}
              placeholder="1 korte zin over het product..."
              className="form-input rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="new-desc"
              className="text-sm font-semibold text-stone-900"
            >
              Uitgebreide productomschrijving
            </label>
            <textarea
              id="new-desc"
              rows={3}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Beschrijf materiaal, toepassing op keukenkasten en montage..."
              className="form-input rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <input
              type="checkbox"
              id="new-featured"
              checked={newFeatured}
              onChange={(e) => setNewFeatured(e.target.checked)}
              className="w-4 h-4 accent-kapendo-emerald"
            />
            <label
              htmlFor="new-featured"
              className="text-sm font-medium text-stone-800 cursor-pointer"
            >
              Toon dit product ook bij &ldquo;Uitgelicht Meubelbeslag&rdquo; op
              de homepagina
            </label>
          </div>

          {addSuccessMsg && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-sm font-bold flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-kapendo-emerald" />
              <span>{addSuccessMsg}</span>
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-kapendo-gold hover:bg-kapendo-goldLight text-kapendo-charcoal font-bold text-sm transition-colors shadow-sm"
            >
              Product Direct Publiceren
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: BESTELLINGEN */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center space-y-2">
              <p className="font-serif text-xl font-bold text-stone-900">
                Nog geen webshop bestellingen ontvangen
              </p>
              <p className="text-sm text-stone-600">
                Zodra een klant (als gast of met account) afrekent, verschijnt
                de bestelling direct hier.
              </p>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-base text-stone-900">
                        {order.orderNumber}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-stone-100 text-stone-700">
                        {order.checkoutMode === "account"
                          ? "Klantaccount"
                          : "Gastbestelling"}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          order.paymentStatus === "betaald"
                            ? "bg-emerald-100 text-emerald-800"
                            : order.paymentStatus === "mislukt"
                              ? "bg-red-100 text-red-800"
                              : order.paymentStatus === "in_afwachting"
                                ? "bg-amber-100 text-amber-900"
                                : "bg-stone-200 text-stone-700"
                        }`}
                      >
                        {order.paymentStatus === "betaald"
                          ? "Betaald (Mollie)"
                          : order.paymentStatus === "mislukt"
                            ? "Betaling mislukt"
                            : order.paymentStatus === "in_afwachting"
                              ? "Wacht op betaling"
                              : "Demo-bestelling"}
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Datum:{" "}
                      {new Date(order.createdAt).toLocaleString("nl-NL")}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <label
                      htmlFor={`status-${order.id}`}
                      className="text-xs font-bold uppercase text-stone-500"
                    >
                      Status:
                    </label>
                    <select
                      id={`status-${order.id}`}
                      value={order.status}
                      onChange={(e) =>
                        updateOrderStatus(
                          order.id,
                          e.target.value as typeof order.status
                        )
                      }
                      className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold text-stone-900"
                    >
                      <option value="nieuw">Nieuw</option>
                      <option value="in_behandeling">In behandeling</option>
                      <option value="verzonden">Verzonden</option>
                      <option value="afgerond">Afgerond</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                      Klant &amp; Bezorgadres
                    </h3>
                    <p className="font-bold text-stone-900">
                      {order.customer.name}
                    </p>
                    <p className="text-stone-700">{order.customer.email}</p>
                    <p className="text-stone-700 mt-1">
                      {order.customer.streetAddress}
                      <br />
                      {order.customer.postalCode} {order.customer.city} (
                      {order.customer.country})
                    </p>
                    {order.customer.notes && (
                      <p className="text-xs text-stone-600 mt-2 bg-stone-50 p-2 rounded border border-stone-200">
                        <strong>Opmerking:</strong> {order.customer.notes}
                      </p>
                    )}
                  </div>

                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                      Bestelde Artikelen
                    </h3>
                    <ul className="divide-y divide-stone-100">
                      {order.items.map((item) => (
                        <li
                          key={item.id}
                          className="py-1.5 flex justify-between"
                        >
                          <span>
                            {item.quantity}x {item.name}
                          </span>
                          <span className="font-semibold">
                            {formatEur(item.priceEur * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="pt-2 mt-2 border-t border-stone-200 flex justify-between font-bold text-stone-900">
                      <span>Totaal (incl. verzending &amp; btw):</span>
                      <span>{formatEur(order.grandTotal)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: KEUKEN OFFERTES */}
      {activeTab === "quotes" && (
        <div className="space-y-4">
          {quotes.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center space-y-2">
              <p className="font-serif text-xl font-bold text-stone-900">
                Nog geen offerteaanvragen ontvangen
              </p>
              <p className="text-sm text-stone-600">
                Offerteaanvragen vanaf /keukens en /contact verschijnen direct
                in dit overzicht.
              </p>
            </div>
          ) : (
            quotes.map((q) => (
              <div
                key={q.id}
                className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
                  <div>
                    <span className="font-mono font-bold text-sm text-stone-900">
                      {q.referenceId}
                    </span>{" "}
                    &bull;{" "}
                    <span className="font-bold text-kapendo-emerald text-sm">
                      {q.projectType}
                    </span>
                    <p className="text-xs text-stone-500">
                      {new Date(q.createdAt).toLocaleString("nl-NL")}
                    </p>
                  </div>

                  <select
                    aria-label="Offerte status"
                    value={q.status}
                    onChange={(e) =>
                      updateQuoteStatus(
                        q.id,
                        e.target.value as typeof q.status
                      )
                    }
                    className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold text-stone-900 self-start sm:self-auto"
                  >
                    <option value="nieuw">Nieuw</option>
                    <option value="beantwoord">Beantwoord</option>
                    <option value="afgerond">Afgerond</option>
                  </select>
                </div>

                <div className="text-sm space-y-1">
                  <p>
                    <strong>Naam:</strong> {q.name} &bull;{" "}
                    <strong>E-mail:</strong> {q.email} &bull;{" "}
                    <strong>Plaats:</strong> {q.postalCity}
                  </p>
                  <p className="text-stone-700 bg-stone-50 p-3 rounded-lg border border-stone-200 mt-2 whitespace-pre-line">
                    {q.dimensionsNotes}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* WOO-STYLE MOBILE BOTTOM NAVIGATION BAR */}
      <nav
        aria-label="Mobiele App Navigatie"
        className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-kapendo-charcoal border-t border-white/15 text-white grid grid-cols-4 h-16 shadow-2xl"
      >
        <button
          type="button"
          onClick={() => setActiveTab("products")}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-bold ${
            activeTab === "products"
              ? "text-kapendo-goldLight bg-white/5"
              : "text-stone-400"
          }`}
        >
          <Package className="w-5 h-5" />
          <span>Voorraad ({products.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("add")}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-bold ${
            activeTab === "add"
              ? "text-kapendo-goldLight bg-white/5"
              : "text-stone-400"
          }`}
        >
          <PlusCircle className="w-5 h-5" />
          <span>+ Camera</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`relative flex flex-col items-center justify-center gap-1 text-[11px] font-bold ${
            activeTab === "orders"
              ? "text-kapendo-goldLight bg-white/5"
              : "text-stone-400"
          }`}
        >
          <ShoppingBag className="w-5 h-5" />
          <span>Orders ({orders.length})</span>
          {newOrdersCount > 0 && (
            <span className="absolute top-1.5 right-4 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
              {newOrdersCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("quotes")}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-bold ${
            activeTab === "quotes"
              ? "text-kapendo-goldLight bg-white/5"
              : "text-stone-400"
          }`}
        >
          <FileText className="w-5 h-5" />
          <span>Offertes ({quotes.length})</span>
        </button>
      </nav>
    </div>
  );
}
